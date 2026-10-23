package com.scienceonwheel.app.data

data class LoginRequest(val email: String, val password: String)
data class AuthResponse(val token: String, val user: User = User("Explorer", ""))
data class User(val name: String, val email: String)
data class Dashboard(val greeting: String, val points: Int, val completedExperiments: Int, val upcomingEvents: Int)
data class Event(val id: String, val title: String, val date: String, val location: String, val description: String = "")
data class Experiment(val id: String, val title: String, val category: String, val durationMinutes: Int, val completed: Boolean = false)
data class Game(val id: String, val title: String, val points: Int, val completed: Boolean = false)
