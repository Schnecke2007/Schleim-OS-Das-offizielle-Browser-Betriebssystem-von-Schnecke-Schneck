package de.schneckeschneck.schleimos

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test
import java.util.Base64

class BrowserCloudSyncEnvelopeTest {
    private fun envelope(): JSONObject = JSONObject()
        .put("format", "schleim-browser-encrypted-profile")
        .put("schemaVersion", 1)
        .put("cipher", "AES-256-GCM")
        .put("kdf", "PBKDF2WithHmacSHA256")
        .put("iterations", 180000)
        .put("salt", "AAAAAAAAAAAAAAAAAAAAAA==")
        .put("iv", "AAAAAAAAAAAAAAAA")
        .put("ciphertext", "AAAAAAAAAAAAAAAAAAAAAA==")

    @Test
    fun acceptsRawEncryptedEnvelope() {
        val expected = envelope()

        val result = parseEncryptedProfileBackupResponse(expected.toString())

        assertEquals(expected.toString(), result.toString())
    }

    @Test
    fun decodesContentsApiBase64FileResponse() {
        val expected = envelope()
        val encoded = Base64.getEncoder().encodeToString(expected.toString().toByteArray(Charsets.UTF_8))
        val response = JSONObject()
            .put("type", "file")
            .put("encoding", "base64")
            .put("content", encoded.chunked(64).joinToString("\n"))

        val result = parseEncryptedProfileBackupResponse(response.toString())

        assertEquals(expected.toString(), result.toString())
    }

    @Test
    fun rejectsMalformedJsonAndUnknownPayloads() {
        assertThrows(IllegalStateException::class.java) {
            parseEncryptedProfileBackupResponse("not-json")
        }
        assertThrows(IllegalArgumentException::class.java) {
            parseEncryptedProfileBackupResponse(JSONObject().put("encoding", "base64").put("content", "e30=").toString())
        }
    }

    @Test
    fun rejectsInvalidBase64Contents() {
        assertThrows(IllegalStateException::class.java) {
            parseEncryptedProfileBackupResponse(
                JSONObject().put("encoding", "base64").put("content", "!!").toString()
            )
        }
    }
}
