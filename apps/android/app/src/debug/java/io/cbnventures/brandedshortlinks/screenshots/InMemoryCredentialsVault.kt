package io.cbnventures.brandedshortlinks.screenshots

import io.cbnventures.brandedshortlinks.data.CredentialsVault
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials

/**
 * In Memory Credentials Vault.
 *
 * Hands the screenshot scene its fake Workers and keeps every change in
 * memory, so a scene never reads or writes the Keystore.
 *
 * @since 2.2.0
 */
public class InMemoryCredentialsVault(
    /**
     * In Memory Credentials Vault - Workers.
     *
     * Holds the Workers the vault returns, starting with the scene's fakes.
     *
     * @private
     * @since 2.2.0
     */
    private var workers: List<DeploymentCredentials>,
) : CredentialsVault {
    /**
     * In Memory Credentials Vault - Load.
     *
     * Returns the Workers held in memory.
     *
     * @return List<DeploymentCredentials>
     *
     * @since 2.2.0
     */
    public override suspend fun load(): List<DeploymentCredentials> {
        return this.workers
    }

    /**
     * In Memory Credentials Vault - Save.
     *
     * Replaces the Workers held in memory.
     *
     * @param workers - Workers.
     *
     * @since 2.2.0
     */
    public override suspend fun save(workers: List<DeploymentCredentials>) {
        this.workers = workers
    }

    /**
     * In Memory Credentials Vault - Delete.
     *
     * Forgets every Worker held in memory.
     *
     * @since 2.2.0
     */
    public override suspend fun delete() {
        this.workers = emptyList()
    }
}
