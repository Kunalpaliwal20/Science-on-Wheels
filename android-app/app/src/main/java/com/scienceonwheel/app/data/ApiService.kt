package com.scienceonwheel.app.data

import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST

interface ApiService {
    @POST("api/auth/login") suspend fun login(@Body request: LoginRequest): AuthResponse
    @GET("api/dashboard") suspend fun dashboard(): Dashboard
    @GET("api/events") suspend fun events(): List<Event>
    @GET("api/experiments") suspend fun experiments(): List<Experiment>
    @GET("api/games") suspend fun games(): List<Game>
    @POST("api/sync") suspend fun sync(@Body payload: Map<String, Any>): Map<String, Any>
}
