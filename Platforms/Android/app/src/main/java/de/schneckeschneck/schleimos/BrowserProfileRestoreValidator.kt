package de.schneckeschneck.schleimos

import org.json.JSONArray
import org.json.JSONObject

/**
 * Validates every required section before the restore flow mutates browser preferences or the password vault.
 *
 * A missing password array is not equivalent to an intentionally empty password list: older or malformed backups
 * must never erase the passwords already stored on this device.
 */
internal data class ValidatedProfileSnapshot(
    val preferences: JSONObject,
    val passwords: JSONArray,
    val addons: JSONArray?,
    val windowsExtensionsBackup: Boolean
)

internal object BrowserProfileRestoreValidator {
    fun validate(snapshot: JSONObject): ValidatedProfileSnapshot {
        val preferences = snapshot.optJSONObject("preferences")
            ?: throw IllegalStateException("Die Sicherung enthält keine gültigen Browser-Einstellungen.")

        val passwords = parsePasswords(snapshot.opt("passwords"))
            ?: throw IllegalStateException(
                "Die Sicherung enthält keine lesbare Passwortliste. Bestehende Passwörter wurden nicht verändert."
            )

        for (index in 0 until passwords.length()) {
            val entry = passwords.optJSONObject(index)
                ?: throw IllegalStateException("Die Passwortliste enthält einen ungültigen Eintrag.")
            val origin = entry.opt("origin") as? String
            val password = entry.opt("password") as? String
            require(!origin.isNullOrBlank() && password != null) {
                "Ein gespeichertes Passwort ist unvollständig oder nicht lesbar. Die Wiederherstellung wurde abgebrochen."
            }
        }

        val windowsExtensionsBackup = snapshot.optJSONArray("windowsExtensions") != null
        val addons = snapshot.optJSONArray("addons")
        require(windowsExtensionsBackup || addons != null) {
            "Die Sicherung enthält keine gültigen Erweiterungsdaten. Vorhandene Erweiterungen bleiben erhalten."
        }

        return ValidatedProfileSnapshot(
            preferences = preferences,
            passwords = passwords,
            addons = addons,
            windowsExtensionsBackup = windowsExtensionsBackup
        )
    }

    private fun parsePasswords(value: Any?): JSONArray? = when (value) {
        is JSONArray -> value
        is String -> runCatching { JSONArray(value) }.getOrNull()
        else -> null
    }
}
