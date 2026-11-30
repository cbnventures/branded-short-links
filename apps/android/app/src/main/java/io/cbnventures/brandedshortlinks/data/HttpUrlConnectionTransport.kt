package io.cbnventures.brandedshortlinks.data

import java.io.IOException
import java.io.InputStream
import java.net.ConnectException
import java.net.MalformedURLException
import java.net.NoRouteToHostException
import java.net.SocketTimeoutException
import java.net.URL
import java.net.UnknownHostException
import javax.net.ssl.HttpsURLConnection
import javax.net.ssl.SSLException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * HTTP URL Connection Transport.
 *
 * Sends app API requests with the platform HTTPS stack, never following
 * redirects or caching, so the access key only reaches the Worker entered.
 *
 * @since 2.2.0
 */
public class HttpUrlConnectionTransport : DeploymentTransport {
    /**
     * HTTP URL Connection Transport - Get.
     *
     * Runs the request on the IO dispatcher and maps network exceptions to
     * connection issues the screens can explain.
     *
     * @param request - Request.
     *
     * @return TransportResponse
     *
     * @since 2.2.0
     */
    public override suspend fun get(request: TransportRequest): TransportResponse {
        return withContext(Dispatchers.IO) {
            performRequest(request)
        }
    }

    /**
     * HTTP URL Connection Transport - Perform Request.
     *
     * Opens an HTTPS-only connection with fixed timeouts, reads the status
     * and body, and always disconnects afterwards.
     *
     * @param request - Request.
     *
     * @return TransportResponse
     *
     * @private
     * @since 2.2.0
     */
    private fun performRequest(request: TransportRequest): TransportResponse {
        val requestUrl = try {
            URL(request.url)
        } catch (exception: MalformedURLException) {
            throw DeploymentException(DeploymentIssue.InvalidDeploymentAddress)
        }

        if (requestUrl.protocol != "https") {
            throw DeploymentException(DeploymentIssue.InsecureDeploymentAddress)
        }

        val connection = try {
            requestUrl.openConnection() as HttpsURLConnection
        } catch (exception: IOException) {
            throw DeploymentException(connectionIssue(exception))
        }

        try {
            connection.instanceFollowRedirects = false
            connection.connectTimeout = TIMEOUT_MILLISECONDS
            connection.readTimeout = TIMEOUT_MILLISECONDS
            connection.useCaches = false
            connection.requestMethod = "GET"

            for ((headerName, headerValue) in request.headers) {
                connection.setRequestProperty(headerName, headerValue)
            }

            val statusCode = connection.responseCode
            val body = readBody(connection, statusCode)

            return TransportResponse(statusCode = statusCode, body = body)
        } catch (exception: IOException) {
            throw DeploymentException(connectionIssue(exception))
        } catch (exception: SecurityException) {
            throw DeploymentException(DeploymentIssue.ConnectionFailed(ConnectionFailure.Other, exception.javaClass.simpleName))
        } finally {
            connection.disconnect()
        }
    }

    /**
     * HTTP URL Connection Transport - Read Body.
     *
     * Reads the success or error stream as UTF-8 text, returning an empty
     * body when the Worker sent none.
     *
     * @param connection - Connection.
     * @param statusCode - Status code.
     *
     * @return String
     *
     * @private
     * @since 2.2.0
     */
    private fun readBody(connection: HttpsURLConnection, statusCode: Int): String {
        val bodyStream: InputStream? = if (statusCode >= 400) connection.errorStream else connection.inputStream

        if (bodyStream == null) {
            return ""
        }

        return bodyStream.use { stream ->
            val bodyBytes = stream.readBytes()

            bodyBytes.decodeToString()
        }
    }

    /**
     * HTTP URL Connection Transport - Connection Issue.
     *
     * Groups a network exception into the failure kinds the messages name,
     * keeping the exception name for the catch-all case.
     *
     * @param exception - Exception.
     *
     * @return DeploymentIssue
     *
     * @private
     * @since 2.2.0
     */
    private fun connectionIssue(exception: IOException): DeploymentIssue {
        val failure = when (exception) {
            is UnknownHostException -> {
                ConnectionFailure.HostNotFound
            }

            is SocketTimeoutException -> {
                ConnectionFailure.TimedOut
            }

            is ConnectException -> {
                ConnectionFailure.CannotConnect
            }

            is NoRouteToHostException -> {
                ConnectionFailure.CannotConnect
            }

            is SSLException -> {
                ConnectionFailure.SecureConnectionFailed
            }

            else -> {
                ConnectionFailure.Other
            }
        }

        return DeploymentIssue.ConnectionFailed(failure, exception.javaClass.simpleName)
    }

    /**
     * HTTP URL Connection Transport - Companion.
     *
     * Holds the request limits shared by every connection the transport
     * opens.
     *
     * @private
     * @since 2.2.0
     */
    private companion object {
        /**
         * HTTP URL Connection Transport - Timeout Milliseconds.
         *
         * Caps both connecting and reading at twenty seconds, matching the
         * Apple app's request timeout.
         *
         * @private
         * @since 2.2.0
         */
        private const val TIMEOUT_MILLISECONDS: Int = 20_000
    }
}
