package io.cbnventures.brandedshortlinks.data

import android.content.Context
import android.content.SharedPreferences
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.io.IOException
import java.security.GeneralSecurityException
import java.security.KeyStore
import java.security.ProviderException
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import kotlin.io.encoding.Base64
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json

/**
 * Keystore Credentials Vault.
 *
 * Saves the Workers as JSON encrypted with AES/GCM under a key that never
 * leaves the AndroidKeyStore, inside app-private SharedPreferences.
 *
 * @since 2.2.0
 */
public class KeystoreCredentialsVault(
    /**
     * Keystore Credentials Vault - Context.
     *
     * Opens the private preferences file; only the application context is
     * kept so no activity leaks.
     *
     * @since 2.2.0
     */
    context: Context,

    /**
     * Keystore Credentials Vault - IO Dispatcher.
     *
     * Runs every Keystore, cipher, and preferences call off the main thread,
     * since those calls can block for seconds on some devices.
     *
     * @private
     * @since 2.2.0
     */
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO,
) : CredentialsVault {
    /**
     * Keystore Credentials Vault - Application Context.
     *
     * Keeps only the application context, so no activity leaks.
     *
     * @private
     * @since 2.2.0
     */
    private val applicationContext: Context = context.applicationContext

    /**
     * Keystore Credentials Vault - Preferences.
     *
     * Holds the encrypted payload and its IV in a file that backup rules
     * exclude; opened lazily so the first disk read happens on IO.
     *
     * @private
     * @since 2.2.0
     */
    private val preferences: SharedPreferences by lazy {
        this.applicationContext.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
    }

    /**
     * Keystore Credentials Vault - Mutex.
     *
     * Serializes load, save, and delete so two writes never interleave their
     * IV and ciphertext.
     *
     * @private
     * @since 2.2.0
     */
    private val mutex: Mutex = Mutex()

    /**
     * Keystore Credentials Vault - Load.
     *
     * Decrypts the saved Workers on the IO dispatcher, one vault operation
     * at a time.
     *
     * @return List<DeploymentCredentials>
     *
     * @since 2.2.0
     */
    public override suspend fun load(): List<DeploymentCredentials> {
        return withContext(this.ioDispatcher) {
            this@KeystoreCredentialsVault.mutex.withLock {
                this@KeystoreCredentialsVault.loadBlocking()
            }
        }
    }

    /**
     * Keystore Credentials Vault - Save.
     *
     * Encrypts and commits the Workers on the IO dispatcher, throwing a vault
     * exception when they could not be stored.
     *
     * @param workers - Workers.
     *
     * @since 2.2.0
     */
    public override suspend fun save(workers: List<DeploymentCredentials>) {
        withContext(this.ioDispatcher) {
            this@KeystoreCredentialsVault.mutex.withLock {
                this@KeystoreCredentialsVault.saveBlocking(workers)
            }
        }
    }

    /**
     * Keystore Credentials Vault - Delete.
     *
     * Clears the payload and Keystore key on the IO dispatcher.
     *
     * @since 2.2.0
     */
    public override suspend fun delete() {
        withContext(this.ioDispatcher) {
            this@KeystoreCredentialsVault.mutex.withLock {
                this@KeystoreCredentialsVault.deleteBlocking()
            }
        }
    }

    /**
     * Keystore Credentials Vault - Load Blocking.
     *
     * Decrypts and decodes the saved Workers, clearing unreadable data so a
     * lost key does not break every later launch.
     *
     * @return List<DeploymentCredentials>
     *
     * @private
     * @since 2.2.0
     */
    private fun loadBlocking(): List<DeploymentCredentials> {
        val storedInitializationVector = this.preferences.getString(KEY_INITIALIZATION_VECTOR, null)
        val storedCiphertext = this.preferences.getString(KEY_CIPHERTEXT, null)

        if (storedInitializationVector == null || storedCiphertext == null) {
            return emptyList()
        }

        return decodeStoredWorkers(
            decrypt = {
                val secretKey = loadSecretKey() ?: return@decodeStoredWorkers null
                val initializationVector = Base64.Default.decode(storedInitializationVector)
                val ciphertext = Base64.Default.decode(storedCiphertext)
                val cipher = Cipher.getInstance(TRANSFORMATION)
                val parameterSpec = GCMParameterSpec(TAG_LENGTH_BITS, initializationVector)

                cipher.init(Cipher.DECRYPT_MODE, secretKey, parameterSpec)

                cipher.doFinal(ciphertext).decodeToString()
            },
            onCorrupt = {
                this.deleteBlocking()
            },
        )
    }

    /**
     * Keystore Credentials Vault - Save Blocking.
     *
     * Encrypts the Workers with a fresh IV and commits them synchronously, so
     * a failed write can be reported straight away.
     *
     * @param workers - Workers.
     *
     * @private
     * @since 2.2.0
     */
    private fun saveBlocking(workers: List<DeploymentCredentials>) {
        val encodedInitializationVector: String
        val encodedCiphertext: String

        try {
            val secretKey = loadSecretKey() ?: createSecretKey()
            val cipher = Cipher.getInstance(TRANSFORMATION)

            cipher.init(Cipher.ENCRYPT_MODE, secretKey)

            val plaintextJson = json.encodeToString(ListSerializer(DeploymentCredentials.serializer()), workers)
            val plaintext = plaintextJson.encodeToByteArray()
            val ciphertext = cipher.doFinal(plaintext)

            encodedInitializationVector = Base64.Default.encode(cipher.iv)
            encodedCiphertext = Base64.Default.encode(ciphertext)
        } catch (exception: GeneralSecurityException) {
            throw CredentialsVaultException(exception)
        } catch (exception: ProviderException) {
            throw CredentialsVaultException(exception)
        } catch (exception: IOException) {
            throw CredentialsVaultException(exception)
        }

        val didCommit = this.preferences.edit()
            .putString(KEY_INITIALIZATION_VECTOR, encodedInitializationVector)
            .putString(KEY_CIPHERTEXT, encodedCiphertext)
            .commit()

        if (!didCommit) {
            throw CredentialsVaultException(null)
        }
    }

    /**
     * Keystore Credentials Vault - Delete Blocking.
     *
     * Clears the encrypted payload and removes the Keystore key, leaving no
     * trace of any access key on the device.
     *
     * @private
     * @since 2.2.0
     */
    private fun deleteBlocking() {
        this.preferences.edit()
            .clear()
            .commit()

        try {
            val keyStore = openKeyStore()

            keyStore.deleteEntry(KEY_ALIAS)
        } catch (exception: GeneralSecurityException) {
            return
        } catch (exception: IOException) {
            return
        }
    }

    /**
     * Keystore Credentials Vault - Open Key Store.
     *
     * Loads the AndroidKeyStore provider, which needs no password because
     * the system guards the keys it holds.
     *
     * @return KeyStore
     *
     * @private
     * @since 2.2.0
     */
    private fun openKeyStore(): KeyStore {
        val keyStore = KeyStore.getInstance(KEY_STORE_PROVIDER)

        keyStore.load(null)

        return keyStore
    }

    /**
     * Keystore Credentials Vault - Load Secret Key.
     *
     * Returns the existing AES key, or null when none has been generated yet
     * or it was removed.
     *
     * @return SecretKey?
     *
     * @private
     * @since 2.2.0
     */
    private fun loadSecretKey(): SecretKey? {
        val keyStore = openKeyStore()
        val storedKey = keyStore.getKey(KEY_ALIAS, null)

        if (storedKey is SecretKey) {
            return storedKey
        }

        return null
    }

    /**
     * Keystore Credentials Vault - Create Secret Key.
     *
     * Generates a 256-bit AES key for GCM inside the Keystore, so its raw
     * bytes are never available to the app.
     *
     * @return SecretKey
     *
     * @private
     * @since 2.2.0
     */
    private fun createSecretKey(): SecretKey {
        val keyGenerator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEY_STORE_PROVIDER)
        val keyPurposes = KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
        val keySpec = KeyGenParameterSpec.Builder(KEY_ALIAS, keyPurposes)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(KEY_SIZE_BITS)
            .build()

        keyGenerator.init(keySpec)

        return keyGenerator.generateKey()
    }

    /**
     * Keystore Credentials Vault - Companion.
     *
     * Holds the storage names and crypto settings shared by load, save, and
     * delete.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Keystore Credentials Vault - Preferences Name.
         *
         * Names the SharedPreferences file that the backup and data
         * extraction rules exclude.
         *
         * @since 2.2.0
         */
        public const val PREFERENCES_NAME: String = "bsl_credentials"

        /**
         * Keystore Credentials Vault - Key Store Provider.
         *
         * Names the platform provider that keeps the AES key in secure
         * hardware where the device has it.
         *
         * @private
         * @since 2.2.0
         */
        private const val KEY_STORE_PROVIDER: String = "AndroidKeyStore"

        /**
         * Keystore Credentials Vault - Key Alias.
         *
         * Names the AES key inside the Keystore, unique to this app's
         * credential storage.
         *
         * @private
         * @since 2.2.0
         */
        private const val KEY_ALIAS: String = "bsl_workers_key"

        /**
         * Keystore Credentials Vault - Transformation.
         *
         * Selects authenticated AES/GCM, so tampered data fails to decrypt
         * instead of decoding garbage.
         *
         * @private
         * @since 2.2.0
         */
        private const val TRANSFORMATION: String = "AES/GCM/NoPadding"

        /**
         * Keystore Credentials Vault - Tag Length Bits.
         *
         * Uses the full 128-bit GCM authentication tag the Keystore produces
         * by default.
         *
         * @private
         * @since 2.2.0
         */
        private const val TAG_LENGTH_BITS: Int = 128

        /**
         * Keystore Credentials Vault - Key Size Bits.
         *
         * Generates a 256-bit AES key, the strongest size the Keystore
         * supports for GCM.
         *
         * @private
         * @since 2.2.0
         */
        private const val KEY_SIZE_BITS: Int = 256

        /**
         * Keystore Credentials Vault - Key Initialization Vector.
         *
         * Names the preference that stores the Base64 GCM IV generated for
         * the latest save.
         *
         * @private
         * @since 2.2.0
         */
        private const val KEY_INITIALIZATION_VECTOR: String = "workers_iv"

        /**
         * Keystore Credentials Vault - Key Ciphertext.
         *
         * Names the preference that stores the Base64 encrypted JSON list of
         * Workers.
         *
         * @private
         * @since 2.2.0
         */
        private const val KEY_CIPHERTEXT: String = "workers_data"

        /**
         * Keystore Credentials Vault - JSON.
         *
         * Encodes the Worker list, ignoring unknown keys so older saved data
         * still loads after the model grows.
         *
         * @private
         * @since 2.2.0
         */
        private val json: Json = Json {
            ignoreUnknownKeys = true
        }

        /**
         * Keystore Credentials Vault - Decode Stored Workers.
         *
         * Decodes decrypted worker JSON, wiping unreadable data only on
         * permanent corruption or missing/invalidated keys while preserving
         * stored credentials across transient Keystore/IO errors.
         *
         * @param decrypt - Decrypts the stored ciphertext into JSON, or returns null when the key is absent.
         * @param onCorrupt - Invoked only when stored credentials are permanently unreadable.
         *
         * @return List<DeploymentCredentials>
         *
         * @since 2.3.3
         */
        internal fun decodeStoredWorkers(
            decrypt: () -> String?,
            onCorrupt: () -> Unit,
        ): List<DeploymentCredentials> {
            return try {
                val plaintextJson = decrypt()

                if (plaintextJson == null) {
                    onCorrupt()

                    return emptyList()
                }

                json.decodeFromString(ListSerializer(DeploymentCredentials.serializer()), plaintextJson)
            } catch (exception: GeneralSecurityException) {
                onCorrupt()

                emptyList()
            } catch (exception: ProviderException) {
                emptyList()
            } catch (exception: IOException) {
                emptyList()
            } catch (exception: IllegalArgumentException) {
                onCorrupt()

                emptyList()
            }
        }
    }
}
