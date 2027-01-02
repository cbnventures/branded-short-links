package io.cbnventures.brandedshortlinks.data

import java.io.IOException
import java.security.GeneralSecurityException
import java.security.ProviderException
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Keystore Credentials Vault Test.
 *
 * Verifies transient Keystore and IO failures preserve saved Workers instead
 * of wiping the vault, while permanent corruption still clears unreadable data.
 *
 * @since 2.3.3
 */
public class KeystoreCredentialsVaultTest {
    /**
     * Keystore Credentials Vault Test - Decodes Stored Workers On Happy Path.
     *
     * Verifies valid decrypted JSON decodes into the saved Worker list without
     * invoking corruption cleanup.
     *
     * @since 2.3.3
     */
    @Test
    public fun decodesStoredWorkersOnHappyPath() {
        var didDelete = false
        val result = KeystoreCredentialsVault.decodeStoredWorkers(
            decrypt = {
                """[{"deployment_url":"https://links.example.com","username":"alex","access_key":"secret-key"}]"""
            },
            onCorrupt = { didDelete = true },
        )

        assertEquals(
            listOf(
                DeploymentCredentials(
                    deploymentUrl = "https://links.example.com",
                    username = "alex",
                    accessKey = "secret-key",
                ),
            ),
            result,
        )
        assertFalse(didDelete)
    }

    /**
     * Keystore Credentials Vault Test - Clears Vault When Key Is Missing.
     *
     * Verifies a null decryption result invokes corruption cleanup and returns
     * an empty Worker list.
     *
     * @since 2.3.3
     */
    @Test
    public fun clearsVaultWhenKeyIsMissing() {
        var didDelete = false
        val result = KeystoreCredentialsVault.decodeStoredWorkers(
            decrypt = { null },
            onCorrupt = { didDelete = true },
        )

        assertEquals(emptyList<DeploymentCredentials>(), result)
        assertTrue(didDelete)
    }

    /**
     * Keystore Credentials Vault Test - Preserves Vault On Transient Provider Exception.
     *
     * Verifies a transient Keystore ProviderException returns an empty list
     * without clearing stored credentials.
     *
     * @since 2.3.3
     */
    @Test
    public fun preservesVaultOnTransientProviderException() {
        var didDelete = false
        val result = KeystoreCredentialsVault.decodeStoredWorkers(
            decrypt = { throw ProviderException("Keystore temporarily busy") },
            onCorrupt = { didDelete = true },
        )

        assertEquals(emptyList<DeploymentCredentials>(), result)
        assertFalse(didDelete)
    }

    /**
     * Keystore Credentials Vault Test - Preserves Vault On Transient IO Exception.
     *
     * Verifies a transient IOException returns an empty list without clearing
     * stored credentials.
     *
     * @since 2.3.3
     */
    @Test
    public fun preservesVaultOnTransientIOException() {
        var didDelete = false
        val result = KeystoreCredentialsVault.decodeStoredWorkers(
            decrypt = { throw IOException("Keystore IO error") },
            onCorrupt = { didDelete = true },
        )

        assertEquals(emptyList<DeploymentCredentials>(), result)
        assertFalse(didDelete)
    }

    /**
     * Keystore Credentials Vault Test - Clears Vault On Permanent Security Failure.
     *
     * Verifies a GeneralSecurityException invokes corruption cleanup and
     * returns an empty Worker list.
     *
     * @since 2.3.3
     */
    @Test
    public fun clearsVaultOnPermanentSecurityFailure() {
        var didDelete = false
        val result = KeystoreCredentialsVault.decodeStoredWorkers(
            decrypt = { throw GeneralSecurityException("Bad GCM tag") },
            onCorrupt = { didDelete = true },
        )

        assertEquals(emptyList<DeploymentCredentials>(), result)
        assertTrue(didDelete)
    }

    /**
     * Keystore Credentials Vault Test - Clears Vault On Corrupt JSON.
     *
     * Verifies malformed JSON invokes corruption cleanup and returns an empty
     * Worker list.
     *
     * @since 2.3.3
     */
    @Test
    public fun clearsVaultOnCorruptJson() {
        var didDelete = false
        val result = KeystoreCredentialsVault.decodeStoredWorkers(
            decrypt = { "{not valid json" },
            onCorrupt = { didDelete = true },
        )

        assertEquals(emptyList<DeploymentCredentials>(), result)
        assertTrue(didDelete)
    }
}
