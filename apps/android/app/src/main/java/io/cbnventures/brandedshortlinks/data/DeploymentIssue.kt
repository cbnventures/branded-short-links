package io.cbnventures.brandedshortlinks.data

/**
 * Deployment Issue.
 *
 * Names every reason adding a Worker or loading its links can fail, so the
 * screens can explain each problem with the same wording as the Apple app.
 *
 * @since 2.2.0
 */
public sealed interface DeploymentIssue {
    /**
     * Deployment Issue - Missing Deployment Address.
     *
     * Raised when the Worker URL field is empty, so the form can ask for the
     * domain before contacting anything.
     *
     * @since 2.2.0
     */
    public data object MissingDeploymentAddress : DeploymentIssue

    /**
     * Deployment Issue - Insecure Deployment Address.
     *
     * Raised when the Worker URL names a scheme other than HTTPS, because the
     * access key must never travel over a plain connection.
     *
     * @since 2.2.0
     */
    public data object InsecureDeploymentAddress : DeploymentIssue

    /**
     * Deployment Issue - Invalid Deployment Address.
     *
     * Raised when the Worker URL cannot be read as a domain name, such as a
     * single label, a stray character, or a malformed port.
     *
     * @since 2.2.0
     */
    public data object InvalidDeploymentAddress : DeploymentIssue

    /**
     * Deployment Issue - Missing Username.
     *
     * Raised when the username field is empty after trimming, before any
     * request reaches the Worker.
     *
     * @since 2.2.0
     */
    public data object MissingUsername : DeploymentIssue

    /**
     * Deployment Issue - Missing Access Key.
     *
     * Raised when the access key field is empty after trimming, before any
     * request reaches the Worker.
     *
     * @since 2.2.0
     */
    public data object MissingAccessKey : DeploymentIssue

    /**
     * Deployment Issue - Unrecognized Setup Code.
     *
     * Raised when Scan QR Code reads a code that is not a Branded Short Links
     * setup link, so Step 1 can say so instead of filling anything in.
     *
     * @since 2.2.0
     */
    public data object UnrecognizedSetupCode : DeploymentIssue

    /**
     * Deployment Issue - Invalid Credentials.
     *
     * Raised when the Worker answers HTTP 401, which means the username or the
     * access key does not match its app access settings.
     *
     * @since 2.2.0
     */
    public data object InvalidCredentials : DeploymentIssue

    /**
     * Deployment Issue - Key Changed.
     *
     * Raised when the Worker answers HTTP 401 with the "key_changed" reason:
     * a deploy replaced this access key, so the person scans the new QR code
     * from the terminal.
     *
     * @since UNRELEASED
     */
    public data object KeyChanged : DeploymentIssue

    /**
     * Deployment Issue - App Access Unavailable.
     *
     * Raised when the Worker answers HTTP 404, either because app access is
     * off or because the URL is not a Branded Short Links Worker.
     *
     * @since 2.2.0
     */
    public data object AppAccessUnavailable : DeploymentIssue

    /**
     * Deployment Issue - Redirected.
     *
     * Raised when the Worker answers with a redirect, which is never followed
     * so the access key cannot leak to another host.
     *
     * @since 2.2.0
     */
    public data class Redirected(
        /**
         * Deployment Issue - Redirected - Status Code.
         *
         * Keeps the redirect status so the message can show which HTTP code
         * the Worker URL answered with.
         *
         * @since 2.2.0
         */
        public val statusCode: Int,
    ) : DeploymentIssue

    /**
     * Deployment Issue - Unexpected Status.
     *
     * Raised for any status code the app API does not define, so the message
     * can still name the code for troubleshooting.
     *
     * @since 2.2.0
     */
    public data class UnexpectedStatus(
        /**
         * Deployment Issue - Unexpected Status - Status Code.
         *
         * Keeps the unexpected status so the message can show the exact code
         * the Worker returned.
         *
         * @since 2.2.0
         */
        public val statusCode: Int,
    ) : DeploymentIssue

    /**
     * Deployment Issue - Unreadable Response.
     *
     * Raised when a successful response is not the JSON document the app API
     * promises, including a missing or malformed version number.
     *
     * @since 2.2.0
     */
    public data object UnreadableResponse : DeploymentIssue

    /**
     * Deployment Issue - Unsupported API Version.
     *
     * Raised when the Worker reports an app API version this build does not
     * understand, so the person knows to update the app.
     *
     * @since 2.2.0
     */
    public data class UnsupportedApiVersion(
        /**
         * Deployment Issue - Unsupported API Version - API Version.
         *
         * Keeps the version the Worker reported so the message can name the
         * newer API that needs an app update.
         *
         * @since 2.2.0
         */
        public val apiVersion: Int,
    ) : DeploymentIssue

    /**
     * Deployment Issue - Connection Failed.
     *
     * Raised when the request never produced an HTTP response, with the kind
     * of failure picked from the underlying network exception.
     *
     * @since 2.2.0
     */
    public data class ConnectionFailed(
        /**
         * Deployment Issue - Connection Failed - Failure.
         *
         * Groups the network exception into the cases the message wording
         * distinguishes, such as a missing host or a timeout.
         *
         * @since 2.2.0
         */
        public val failure: ConnectionFailure,

        /**
         * Deployment Issue - Connection Failed - Detail.
         *
         * Names the underlying exception for the catch-all message, so an
         * unusual failure can still be reported precisely.
         *
         * @since 2.2.0
         */
        public val detail: String,
    ) : DeploymentIssue
}

/**
 * Connection Failure.
 *
 * Lists the network failures that get their own sentence, mirroring the
 * groups the Apple app makes from URL error codes.
 *
 * @since 2.2.0
 */
public enum class ConnectionFailure {
    /**
     * Connection Failure - Offline.
     *
     * Used when the request failed while the device had no usable network,
     * so the app shows "You're offline" and turns editing off.
     *
     * @since UNRELEASED
     */
    Offline,

    /**
     * Connection Failure - Host Not Found.
     *
     * Used when the Worker domain does not resolve, which is also what an
     * offline device reports on Android.
     *
     * @since 2.2.0
     */
    HostNotFound,

    /**
     * Connection Failure - Cannot Connect.
     *
     * Used when the host resolves but refuses or drops the connection before
     * the request can be sent.
     *
     * @since 2.2.0
     */
    CannotConnect,

    /**
     * Connection Failure - Timed Out.
     *
     * Used when connecting or reading takes longer than the twenty second
     * limit the request sets.
     *
     * @since 2.2.0
     */
    TimedOut,

    /**
     * Connection Failure - Secure Connection Failed.
     *
     * Used when the TLS handshake fails, such as an untrusted or expired
     * certificate on the Worker domain.
     *
     * @since 2.2.0
     */
    SecureConnectionFailed,

    /**
     * Connection Failure - Other.
     *
     * Used for every remaining network exception, paired with the exception
     * name so the message stays specific.
     *
     * @since 2.2.0
     */
    Other,
}

/**
 * Deployment Exception.
 *
 * Carries a deployment issue through code that throws, so callers can catch
 * one type and still learn exactly what went wrong.
 *
 * @since 2.2.0
 */
public class DeploymentException(
    /**
     * Deployment Exception - Issue.
     *
     * Holds the reason for the failure, which the screens turn into the
     * matching message from the string resources.
     *
     * @since 2.2.0
     */
    public val issue: DeploymentIssue,
) : Exception(issue.toString())
