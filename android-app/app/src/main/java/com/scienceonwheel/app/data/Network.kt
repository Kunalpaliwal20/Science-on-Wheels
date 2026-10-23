package com.scienceonwheel.app.data

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

class ConnectivityMonitor(context: Context) {
    private val manager = context.getSystemService(ConnectivityManager::class.java)
    private val _online = MutableStateFlow(manager.activeNetwork != null)
    val online: StateFlow<Boolean> = _online
    private val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) { _online.value = true }
        override fun onLost(network: Network) { _online.value = manager.activeNetwork != null }
    }
    init { manager.registerDefaultNetworkCallback(callback) }
    fun close() { manager.unregisterNetworkCallback(callback) }
}

object ApiClient {
    fun create(baseUrl: String, tokens: SecureTokenStore): ApiService {
        val auth = Interceptor { chain ->
            val token = tokens.read()
            val request = chain.request().newBuilder().apply { if (!token.isNullOrBlank()) addHeader("Authorization", "Bearer $token") }.build()
            chain.proceed(request)
        }
        val client = OkHttpClient.Builder().addInterceptor(auth).build()
        return Retrofit.Builder().baseUrl(if (baseUrl.endsWith('/')) baseUrl else "$baseUrl/").client(client).addConverterFactory(GsonConverterFactory.create()).build().create(ApiService::class.java)
    }
}
