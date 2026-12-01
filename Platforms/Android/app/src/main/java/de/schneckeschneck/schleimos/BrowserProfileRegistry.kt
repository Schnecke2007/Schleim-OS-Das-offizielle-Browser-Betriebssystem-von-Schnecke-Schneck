package de.schneckeschneck.schleimos

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/** Small local registry. Browser data itself remains in per-profile stores. */
class BrowserProfileRegistry(context: Context) {
    data class Profile(val id: String, val name: String)

    private val prefs = context.applicationContext.getSharedPreferences("schleim_browser_profile_registry_v1", Context.MODE_PRIVATE)

    fun profiles(): List<Profile> {
        val array = runCatching { JSONArray(prefs.getString(KEY_PROFILES, "[]")) }.getOrElse { JSONArray() }
        val result = mutableListOf<Profile>()
        for (index in 0 until array.length()) {
            val item = array.optJSONObject(index) ?: continue
            val id = item.optString("id")
            val name = item.optString("name")
            if (id.matches(Regex("^[a-zA-Z0-9_-]{1,64}$")) && name.isNotBlank()) result.add(Profile(id, name))
        }
        return result
    }

    fun ensureDefault(): List<Profile> {
        val current = profiles()
        if (current.any { it.id == DEFAULT_ID }) return current
        val updated = listOf(Profile(DEFAULT_ID, "Standard")) + current
        save(updated)
        return updated
    }

    fun create(name: String): Profile {
        val clean = name.trim().take(40)
        require(clean.isNotBlank()) { "Bitte gib einen Profilnamen ein." }
        val current = profiles()
        require(current.none { it.name.equals(clean, ignoreCase = true) }) { "Dieser Profilname ist bereits vergeben." }
        require(current.size < 12) { "Maximal 12 lokale Profile sind möglich." }
        val profile = Profile(UUID.randomUUID().toString(), clean)
        save(current + profile)
        return profile
    }

    private fun save(profiles: List<Profile>) {
        val array = JSONArray()
        profiles.forEach { array.put(JSONObject().put("id", it.id).put("name", it.name)) }
        check(prefs.edit().putString(KEY_PROFILES, array.toString()).commit()) { "Profilübersicht konnte nicht gespeichert werden." }
    }

    companion object {
        const val DEFAULT_ID = "default"
        private const val KEY_PROFILES = "profiles"
    }
}
