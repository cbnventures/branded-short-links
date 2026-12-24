package io.cbnventures.brandedshortlinks.ui

import java.io.File
import javax.xml.parsers.DocumentBuilderFactory
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Test
import org.w3c.dom.Element

/**
 * Parity Copy Test.
 *
 * Checks English strings that must read the same as the Apple app.
 *
 * @since 2.3.0
 */
public class ParityCopyTest {
    /**
     * Parity Copy Test - Strings.
     *
     * The English strings by name, read from the values folder.
     *
     * @private
     * @since 2.3.0
     */
    private val strings: Map<String, String> by lazy {
        val stringsFile = File("src/main/res/values/strings.xml")
        val document = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(stringsFile)
        val elements = document.getElementsByTagName("string")

        (0 until elements.length).associate { index ->
            val element = elements.item(index) as Element

            element.getAttribute("name") to element.textContent.replace("\\'", "'")
        }
    }

    /**
     * Parity Copy Test - Demo card has one line.
     *
     * The Demo Worker card shows one sentence, and the separate editing
     * note under it is gone.
     *
     * @since 2.3.0
     */
    @Test
    public fun demoCardHasOneLine() {
        assertEquals(
            "Sample links are stored only on this device, and any changes reset when you exit the demo.",
            this.strings["demo_banner_message"],
        )
        assertFalse(this.strings.containsKey("demo_editing_note"))
    }

    /**
     * Parity Copy Test - Link menu.
     *
     * The link row menu says "Edit Link" and "Delete Link".
     *
     * @since 2.3.0
     */
    @Test
    public fun linkMenu() {
        assertEquals("Edit Link", this.strings["action_edit_link"])
        assertEquals("Delete Link", this.strings["action_delete_link"])
    }

    /**
     * Parity Copy Test - Full App Access footer.
     *
     * @since 2.3.0
     */
    @Test
    public fun fullAppAccessFooter() {
        assertEquals("One-time purchase for all your Workers.", this.strings["full_app_access_settings_footer"])
    }
}
