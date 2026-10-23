package com.scienceonwheel.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.navigation.compose.*
import com.scienceonwheel.app.data.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) { super.onCreate(savedInstanceState); setContent { ScienceOnWheelApp() } }
}

private val blue = androidx.compose.ui.graphics.Color(0xFF1565C0)
@Composable fun ScienceOnWheelApp() {
    val context = androidx.compose.ui.platform.LocalContext.current
    val tokens = remember { AndroidSecureTokenStore(context) }
    var signedIn by remember { mutableStateOf(tokens.read() != null) }
    MaterialTheme(colorScheme = lightColorScheme(primary = blue)) { if (!signedIn) LoginScreen { tokens.save(it); signedIn = true } else MainNavigation { tokens.clear(); signedIn = false } }
}

@Composable private fun LoginScreen(onLogin: (String) -> Unit) {
    var email by remember { mutableStateOf("") }; var password by remember { mutableStateOf("") }; var error by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().padding(28.dp), verticalArrangement = Arrangement.Center) {
        Text("Science on Wheel", style = MaterialTheme.typography.headlineMedium, color = blue); Text("Explore. Experiment. Excel.", style = MaterialTheme.typography.bodyLarge)
        Spacer(Modifier.height(28.dp)); OutlinedTextField(email, { email = it }, label = { Text("Email") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        Spacer(Modifier.height(10.dp)); OutlinedTextField(password, { password = it }, label = { Text("Password") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        if (error) Text("Enter your email and password", color = MaterialTheme.colorScheme.error)
        Spacer(Modifier.height(18.dp)); Button(onClick = { if (email.isNotBlank() && password.isNotBlank()) onLogin("local-session") else error = true }, Modifier.fillMaxWidth()) { Text("Sign in") }
    }
}

@Composable private fun MainNavigation(onLogout: () -> Unit) {
    val nav = rememberNavController(); val items = listOf("dashboard" to "Home", "events" to "Events", "experiments" to "Experiments", "games" to "Games", "reports" to "Reports")
    Scaffold(bottomBar = { NavigationBar { items.forEach { (route, label) -> NavigationBarItem(selected = nav.currentBackStackEntryAsState().value?.destination?.route == route, onClick = { nav.navigate(route) { launchSingleTop = true } }, icon = { Icon(if (route == "dashboard") Icons.Default.Home else Icons.Default.Star, label) }, label = { Text(label) }) } } }) { pad -> NavHost(nav, "dashboard", Modifier.padding(pad)) { composable("dashboard") { DashboardScreen(onLogout) }; composable("events") { EventsScreen() }; composable("experiments") { ExperimentsScreen() }; composable("games") { GamesScreen() }; composable("reports") { ReportsScreen() } } }
}

@Composable private fun DashboardScreen(onLogout: () -> Unit) { LazyColumn(Modifier.fillMaxSize().padding(20.dp)) { item { Text("Welcome, Explorer!", style = MaterialTheme.typography.headlineSmall); Text("Your learning journey continues", color = MaterialTheme.colorScheme.onSurfaceVariant); Spacer(Modifier.height(20.dp)); Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) { StatCard("1,240", "Points", Modifier.weight(1f)); StatCard("8", "Experiments", Modifier.weight(1f)); StatCard("3", "Events", Modifier.weight(1f)) }; Spacer(Modifier.height(22.dp)); Text("Today’s highlight", style = MaterialTheme.typography.titleLarge); Card(Modifier.fillMaxWidth().padding(top = 8.dp)) { Column(Modifier.padding(16.dp)) { Text("Build a Solar Oven", style = MaterialTheme.typography.titleMedium); Text("Discover renewable energy through hands-on science.") } }; Spacer(Modifier.height(24.dp)); OutlinedButton(onClick = onLogout) { Text("Sign out") } } }
@Composable private fun StatCard(value: String, label: String, modifier: Modifier = Modifier) { Card(modifier) { Column(Modifier.padding(12.dp)) { Text(value, style = MaterialTheme.typography.titleLarge, color = blue); Text(label, style = MaterialTheme.typography.labelMedium) } } }
@Composable private fun EventsScreen() { FeatureList("Upcoming events", listOf("Mobile Science Lab • Oct 18 • Community Center", "Astronomy Night • Oct 25 • School Campus", "Young Innovators Fair • Nov 02 • City Hall")) }
@Composable private fun ExperimentsScreen() { FeatureList("Experiments", listOf("Water Filtration — Environment • 20 min", "Circuit Challenge — Physics • 15 min", "Plant Detectives — Biology • 30 min")) }
@Composable private fun GamesScreen() { FeatureList("Games & achievements", listOf("Science Sprint — +100 points", "Periodic Table Quest — +150 points", "Mission: Clean Water — +200 points")) }
@Composable private fun FeatureList(title: String, rows: List<String>) { LazyColumn(Modifier.fillMaxSize().padding(20.dp)) { item { Text(title, style = MaterialTheme.typography.headlineSmall); Spacer(Modifier.height(14.dp)) }; items(rows) { row -> Card(Modifier.fillMaxWidth().padding(bottom = 10.dp)) { ListItem(headlineContent = { Text(row) }, trailingContent = { Text("View") }) } } } }
@Composable private fun ReportsScreen() { Box(Modifier.fillMaxSize().padding(24.dp)) { Column { Text("Reports", style = MaterialTheme.typography.headlineSmall); Spacer(Modifier.height(12.dp)); Text("Reports and learning insights will appear here once activity sync is enabled.", color = MaterialTheme.colorScheme.onSurfaceVariant) } } }
