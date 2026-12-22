package io.cbnventures.brandedshortlinks.data

/**
 * Link Save Target.
 *
 * What saving a link form sends: a new link, a change based on the link
 * the form holds, or nothing because the link was deleted elsewhere.
 *
 * @since UNRELEASED
 */
public sealed interface LinkSaveTarget {
    /**
     * Link Save Target - Add.
     *
     * @since UNRELEASED
     */
    public data object Add : LinkSaveTarget

    /**
     * Link Save Target - Update.
     *
     * @since UNRELEASED
     */
    public data class Update(
        /**
         * Link Save Target - Update - Link.
         *
         * The link the form is based on; its ETag goes in If-Match.
         *
         * @since UNRELEASED
         */
        val link: DeploymentLink,
    ) : LinkSaveTarget

    /**
     * Link Save Target - Removed.
     *
     * @since UNRELEASED
     */
    public data object Removed : LinkSaveTarget
}

/**
 * Link Edit Base.
 *
 * Keeps a link form tied to the version it opened with. A refresh that
 * brings a newer ETag doesn't move the form forward, so saving can't
 * silently overwrite another device's change. After a conflict has been
 * shown, the form takes the newer version once; any later change waits
 * for its own conflict.
 *
 * @since UNRELEASED
 */
public data class LinkEditBase(
    /**
     * Link Edit Base - Link.
     *
     * The version the form saves against, or null when adding.
     *
     * @since UNRELEASED
     */
    val link: DeploymentLink?,

    /**
     * Link Edit Base - Is Adopting Latest.
     *
     * Whether a shown conflict is waiting to move the form to the latest
     * version.
     *
     * @since UNRELEASED
     */
    val isAdoptingLatest: Boolean = false,
) {
    /**
     * Link Edit Base - Save Target.
     *
     * @param latestLink - Same link in the latest list, or null when it's gone.
     *
     * @return LinkSaveTarget
     *
     * @since UNRELEASED
     */
    public fun saveTarget(latestLink: DeploymentLink?): LinkSaveTarget {
        val baseLink = this.link

        if (baseLink == null) {
            return LinkSaveTarget.Add
        }

        if (latestLink == null) {
            return LinkSaveTarget.Removed
        }

        return LinkSaveTarget.Update(baseLink)
    }

    /**
     * Link Edit Base - Conflict Shown.
     *
     * Marks that a 412 is on screen, so the next adopt moves the form to
     * the latest version.
     *
     * @return LinkEditBase
     *
     * @since UNRELEASED
     */
    public fun conflictShown(): LinkEditBase {
        return this.copy(isAdoptingLatest = true)
    }

    /**
     * Link Edit Base - Adopt Latest.
     *
     * Takes the latest version once per shown conflict, making the next
     * save a deliberate overwrite of what the user saw. Without a pending
     * conflict, or while the link is missing, nothing changes.
     *
     * @param latestLink - Same link in the latest list, or null when it's gone.
     *
     * @return LinkEditBase
     *
     * @since UNRELEASED
     */
    public fun adoptLatest(latestLink: DeploymentLink?): LinkEditBase {
        if (!this.isAdoptingLatest || latestLink == null) {
            return this
        }

        return LinkEditBase(link = latestLink, isAdoptingLatest = false)
    }
}
