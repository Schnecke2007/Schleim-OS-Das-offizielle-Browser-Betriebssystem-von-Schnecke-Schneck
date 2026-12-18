package de.schneckeschneck.schleimos

import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

class BrowserProfileRestoreValidatorTest {
    private fun validSnapshot(): JSONObject = JSONObject()
        .put("preferences", JSONObject().put("browser_bookmarks", "[]"))
        .put("passwords", JSONArray().put(
            JSONObject()
                .put("origin", "https://example.com")
                .put("username", "test-user")
                .put("password", "test-password")
        ))
        .put("addons", JSONArray())

    @Test
    fun validAndroidBackupKeepsPasswordsAndAddons() {
        val result = BrowserProfileRestoreValidator.validate(validSnapshot())

        assertEquals(1, result.passwords.length())
        assertEquals("https://example.com", result.passwords.getJSONObject(0).getString("origin"))
        assertNotNull(result.addons)
        assertFalse(result.windowsExtensionsBackup)
    }

    @Test
    fun missingPasswordListIsRejectedInsteadOfBecomingAnEmptyVault() {
        val snapshot = validSnapshot().apply { remove("passwords") }

        val error = assertThrows(IllegalStateException::class.java) {
            BrowserProfileRestoreValidator.validate(snapshot)
        }

        assertTrue(error.message.orEmpty().contains("Bestehende Passwörter wurden nicht verändert"))
    }

    @Test
    fun malformedPasswordEntryIsRejected() {
        val snapshot = validSnapshot().put("passwords", JSONArray().put(JSONObject().put("origin", "https://example.com")))

        assertThrows(IllegalArgumentException::class.java) {
            BrowserProfileRestoreValidator.validate(snapshot)
        }
    }

    @Test
    fun stringEncodedPasswordListRemainsCompatible() {
        val snapshot = validSnapshot().put(
            "passwords",
            """[{"origin":"https://example.org","username":"legacy","password":"legacy-secret"}]"""
        )

        val result = BrowserProfileRestoreValidator.validate(snapshot)

        assertEquals("https://example.org", result.passwords.getJSONObject(0).getString("origin"))
    }

    @Test
    fun windowsProfileCanOmitAndroidXpiAddons() {
        val snapshot = validSnapshot()
        snapshot.remove("addons")
        snapshot.put("windowsExtensions", JSONArray())

        val result = BrowserProfileRestoreValidator.validate(snapshot)

        assertTrue(result.windowsExtensionsBackup)
        assertEquals(null, result.addons)
    }

    @Test
    fun androidProfileWithoutAddonMetadataIsRejected() {
        val snapshot = validSnapshot()
        snapshot.remove("addons")

        assertThrows(IllegalArgumentException::class.java) {
            BrowserProfileRestoreValidator.validate(snapshot)
        }
    }

    @Test
    fun missingPreferencesAreRejectedBeforeRestore() {
        val snapshot = validSnapshot()
        snapshot.remove("preferences")

        assertThrows(IllegalStateException::class.java) {
            BrowserProfileRestoreValidator.validate(snapshot)
        }
    }
}
