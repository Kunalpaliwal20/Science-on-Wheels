package com.scienceonwheel.app.data

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

interface SecureTokenStore { fun read(): String?; fun save(token: String); fun clear() }

class AndroidSecureTokenStore(context: Context) : SecureTokenStore {
    private val key = MasterKey.Builder(context).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build()
    private val prefs = EncryptedSharedPreferences.create(context, "secure_session", key,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM)
    override fun read() = prefs.getString("access_token", null)
    override fun save(token: String) { prefs.edit().putString("access_token", token).apply() }
    override fun clear() { prefs.edit().remove("access_token").apply() }
}
