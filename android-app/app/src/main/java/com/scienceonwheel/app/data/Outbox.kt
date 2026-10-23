package com.scienceonwheel.app.data

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "sync_outbox")
data class OutboxItem(@PrimaryKey(autoGenerate = true) val id: Long = 0, val type: String, val payload: String, val createdAt: Long = System.currentTimeMillis())

@Dao interface OutboxDao {
    @Query("SELECT * FROM sync_outbox ORDER BY createdAt") fun observe(): Flow<List<OutboxItem>>
    @Query("SELECT * FROM sync_outbox ORDER BY createdAt") suspend fun pending(): List<OutboxItem>
    @Insert suspend fun add(item: OutboxItem)
    @Delete suspend fun remove(item: OutboxItem)
}

@Database(entities = [OutboxItem::class], version = 1, exportSchema = false)
abstract class AppDatabase : RoomDatabase() { abstract fun outbox(): OutboxDao
    companion object { fun create(context: android.content.Context) = Room.databaseBuilder(context, AppDatabase::class.java, "science_on_wheel.db").build() }
}
