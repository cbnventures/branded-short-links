package io.cbnventures.brandedshortlinks.data

import java.io.ByteArrayOutputStream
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
public class HttpUrlConnectionTransport(
    /**
     * HTTP URL Connection Transport - Is Network Available.
     *
     * Reports whether the device has a usable network, so a failed request
     * while offline says "You're offline" instead of naming the exception.
     *
     * @private
     * @since 2.3.0
     */
    private val isNetworkAvailable: () -> Boolean = { true },
) : DeploymentTransport {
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
            connection.requestMethod = request.method

            for ((headerName, headerValue) in request.headers) {
                connection.setRequestProperty(headerName, headerValue)
            }

            val requestBody = request.body

            if (requestBody != null) {
                val requestBodyBytes = requestBody.encodeToByteArray()

                connection.doOutput = true
                connection.setFixedLengthStreamingMode(requestBodyBytes.size)

                connection.outputStream.use { stream ->
                    stream.write(requestBodyBytes)
                }
            }

            val statusCode = connection.responseCode

            if (connection.contentLengthLong > MAX_RESPONSE_BODY_BYTES.toLong()) {
                throw IOException("Response body exceeded $MAX_RESPONSE_BODY_BYTES bytes.")
            }

            val body = readBody(connection, statusCode)
            val headers = readHeaders(connection)

            return TransportResponse(statusCode = statusCode, body = body, headers = headers)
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
            readBoundedBody(stream, MAX_RESPONSE_BODY_BYTES)
        }
    }

    /**
     * HTTP URL Connection Transport - Read Headers.
     *
     * Collects the response headers under lowercase names, keeping the first
     * value of each, and skipping the status line.
     *
     * @param connection - Connection.
     *
     * @return Map<String, String>
     *
     * @private
     * @since 2.3.0
     */
    private fun readHeaders(connection: HttpsURLConnection): Map<String, String> {
        val headers = mutableMapOf<String, String>()

        for ((headerName, headerValues) in connection.headerFields) {
            if (headerName == null || headerValues.isEmpty()) {
                continue
            }

            headers[headerName.lowercase()] = headerValues[0]
        }

        return headers.toMap()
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
        if (!this.isNetworkAvailable()) {
            return DeploymentIssue.ConnectionFailed(ConnectionFailure.Offline, exception.javaClass.simpleName)
        }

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
     * @since 2.2.0
     */
    internal companion object {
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

        /**
         * HTTP URL Connection Transport - Max Response Body Bytes.
         *
         * Caps API response reads at 10 MiB so an oversized response cannot
         * exhaust app memory.
         *
         * @since 2.3.3
         */
        internal const val MAX_RESPONSE_BODY_BYTES: Int = 10 * 1024 * 1024

        /**
         * HTTP URL Connection Transport - Read Buffer Bytes.
         *
         * Chunk size used while reading the bounded response stream.
         *
         * @private
         * @since 2.3.3
         */
        private const val READ_BUFFER_BYTES: Int = 8_192

        /**
         * HTTP URL Connection Transport - Read Bounded Body.
         *
         * Reads UTF-8 text from the response stream up to maxBytes, throwing
         * IOException before buffering past the cap.
         *
         * @param stream - Response input stream.
         * @param maxBytes - Maximum allowed response body size in bytes.
         *
         * @return String
         *
         * @since 2.3.3
         */
        internal fun readBoundedBody(
            stream: InputStream,
            maxBytes: Int = MAX_RESPONSE_BODY_BYTES,
        ): String {
            val output = ByteArrayOutputStream()
            val buffer = ByteArray(READ_BUFFER_BYTES)
            var totalBytes = 0L

            while (true) {
                val readCount = stream.read(buffer)

                if (readCount < 0) {
                    break
                }

                totalBytes += readCount.toLong()

                if (totalBytes > maxBytes.toLong()) {
                    throw IOException("Response body exceeded $maxBytes bytes.")
                }

                output.write(buffer, 0, readCount)
            }

            return output.toByteArray().decodeToString()
        }
    }
}
