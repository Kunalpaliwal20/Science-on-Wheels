package com.scienceonwheel.app.data

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.scienceonwheel.app.BuildConfig
import retrofit2.HttpException

class SyncWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        val db = AppDatabase.create(applicationContext)
        val tokenStore = AndroidSecureTokenStore(applicationContext)
        val api = ApiClient.create(BuildConfig.API_BASE_URL, tokenStore)
        return try { db.outbox().pending().forEach { item -> api.sync(mapOf("type" to item.type, "payload" to item.payload)); db.outbox().remove(item) }; Result.success() }
        catch (_: HttpException) { Result.retry() } catch (_: Exception) { Result.failure() }
    }
}
