package io.cbnventures.brandedshortlinks.data

/**
 * Credentials Vault.
 *
 * Abstracts where added Workers and their access keys are kept; every call
 * suspends so crypto and disk work never run on the main thread.
 *
 * @since 2.2.0
 */
public interface CredentialsVault {
    /**
     * Credentials Vault - Load.
     *
     * Returns every saved Worker, or an empty list when nothing is saved or
     * the saved data can no longer be decrypted.
     *
     * @return List<DeploymentCredentials>
     *
     * @since 2.2.0
     */
    public suspend fun load(): List<DeploymentCredentials>

    /**
     * Credentials Vault - Save.
     *
     * Replaces the saved Workers with the given list, throwing a vault
     * exception when they could not be stored.
     *
     * @param workers - Workers.
     *
     * @since 2.2.0
     */
    public suspend fun save(workers: List<DeploymentCredentials>)

    /**
     * Credentials Vault - Delete.
     *
     * Removes every saved Worker and access key from this device, used when
     * the last Worker is removed.
     *
     * @since 2.2.0
     */
    public suspend fun delete()
}

/**
 * Credentials Vault Exception.
 *
 * Signals that the Workers could not be encrypted or written, which the
 * store reports with the "Workers Not Saved" alert.
 *
 * @since 2.2.0
 */
public class CredentialsVaultException(
    /**
     * Credentials Vault Exception - Cause.
     *
     * Keeps the underlying storage or crypto failure for debugging, never
     * shown to the person directly.
     *
     * @since 2.2.0
     */
    cause: Throwable?,
) : Exception("The Workers could not be saved.", cause)
