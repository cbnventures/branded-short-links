package io.cbnventures.brandedshortlinks.data

import java.io.ByteArrayInputStream
import java.io.IOException
import java.io.InputStream
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * HTTP URL Connection Transport Test.
 *
 * Verifies bounded response body reading stops before exhausting memory on
 * oversized responses.
 *
 * @since 2.3.3
 */
public class HttpUrlConnectionTransportTest {
    /**
     * HTTP URL Connection Transport Test - Reads Body Up To Exact Byte Cap.
     *
     * Verifies a response body whose length equals the byte cap is returned
     * intact without throwing.
     *
     * @since 2.3.3
     */
    @Test
    public fun readsBodyUpToExactByteCap() {
        val payload = "a".repeat(128)
        val result = HttpUrlConnectionTransport.readBoundedBody(
            stream = ByteArrayInputStream(payload.encodeToByteArray()),
            maxBytes = 128,
        )

        assertEquals(payload, result)
    }

    /**
     * HTTP URL Connection Transport Test - Throws IOException Without Reading Past Cap.
     *
     * Verifies an unbounded stream throws IOException and stops reading near
     * the configured cap.
     *
     * @since 2.3.3
     */
    @Test
    public fun throwsIOExceptionWithoutReadingPastCap() {
        var bytesServed = 0
        val infiniteStream = object : InputStream() {
            override fun read(): Int {
                bytesServed += 1
                return 'x'.code
            }

            override fun read(b: ByteArray, off: Int, len: Int): Int {
                val chunk = minOf(len, 64)
                for (index in 0 until chunk) {
                    b[off + index] = 'x'.code.toByte()
                }
                bytesServed += chunk
                return chunk
            }
        }

        assertThrows(IOException::class.java) {
            HttpUrlConnectionTransport.readBoundedBody(stream = infiniteStream, maxBytes = 128)
        }

        assertTrue("Expected stream reading to halt near cap, served $bytesServed bytes", bytesServed <= 256)
    }
}
