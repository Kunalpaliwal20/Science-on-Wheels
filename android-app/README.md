# Science on Wheel Android app

This is a self-contained Jetpack Compose + Material 3 Android client in package `com.scienceonwheel.app`. It does not modify the existing web or API applications.

## Requirements

- Android Studio Koala (2024.1.1) or newer
- JDK 17
- Android SDK Platform 35 and Build Tools 35.x

## Open and build

1. Open the `android-app/` directory in Android Studio (not the repository root).
2. Allow Gradle sync to download the Android Gradle Plugin, Kotlin, Compose, Room, WorkManager, Retrofit, and security-crypto dependencies.
3. Create an emulator with API 35, or connect an Android 8.0+ device.
4. Run `./gradlew :app:assembleDebug` (Windows PowerShell: `gradlew.bat :app:assembleDebug`).
5. Install with `./gradlew :app:installDebug`, or press Run in Android Studio.

This repository intentionally does not check in a Gradle wrapper binary. If `gradlew` is not present after opening in Android Studio, use the IDE's Gradle tool window or install Gradle 8.7 and run `gradle :app:assembleDebug` from `android-app/`.

## API base URL

The default debug URL is `http://10.0.2.2:3000/`, which reaches a server on the host from the Android emulator. Change `buildConfigField("String", "API_BASE_URL", "..." )` in `app/build.gradle.kts` for a device or deployed API. Keep the trailing slash. No credentials or secrets are stored in this project.

The Retrofit client exposes auth, dashboard, events, experiments, games, and sync endpoints. The local Room outbox stores pending actions and `SyncWorker` provides the retryable WorkManager sync skeleton. Token storage uses Android Keystore-backed encrypted preferences. The UI currently uses a local session token so it remains usable offline; wire `ApiService.login` into the login action when the API contract is deployed.

## Offline behavior

`ConnectivityMonitor` exposes a `StateFlow<Boolean>` for online/offline state. Queue user actions in `AppDatabase.outbox()` and enqueue `SyncWorker` with a network constraint from the host application when enabling background sync.
