package com.sardar.metal

import android.app.*
import android.content.Context
import android.content.Intent
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationCompat
import okhttp3.*
import java.io.IOException
import java.text.SimpleDateFormat
import java.util.*

class LocationService : Service(), LocationListener {

    private lateinit var locationManager: LocationManager
    private lateinit var handler: Handler
    private lateinit var sendRunnable: Runnable
    private var running = false

    override fun onCreate() {
        super.onCreate()
        locationManager = getSystemService(Context.LOCATION_SERVICE) as LocationManager
        handler = Handler(Looper.getMainLooper())
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        startForegroundService()

        val sharedPref = getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
        val userType = sharedPref.getString("userType", null)
        val dailyOpenDate = sharedPref.getString("dailyOpenDate", null)
        val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

        if (userType == "SALES_PERSON" && dailyOpenDate == today) {
            startLocationUpdates()
            startPeriodicSending()
        } else {
            stopSelf()
        }

        return START_STICKY
    }

    private fun startForegroundService() {
        val channelId = "LocationChannelId"
        val channelName = "Background Location Service"
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            val channel = NotificationChannel(channelId, channelName, NotificationManager.IMPORTANCE_LOW)
            notificationManager.createNotificationChannel(channel)
        }

        val notification = NotificationCompat.Builder(this, channelId)
            .setContentTitle("Tracking Location")
            .setContentText("Your location is being tracked")
            .setSmallIcon(R.mipmap.ic_launcher)
            .build()

        startForeground(1, notification)
    }

    private fun startLocationUpdates() {
        try {
            locationManager.requestLocationUpdates(
                LocationManager.GPS_PROVIDER,
                0L,
                0f,
                this,
                Looper.getMainLooper()
            )
            locationManager.requestLocationUpdates(
                LocationManager.NETWORK_PROVIDER,
                0L,
                0f,
                this,
                Looper.getMainLooper()
            )
        } catch (ex: SecurityException) {
            // Handle missing permissions
        }
    }

    private fun startPeriodicSending() {
        if (running) return
        running = true

        sendRunnable = object : Runnable {
            override fun run() {
                val now = Calendar.getInstance()
                if (now.get(Calendar.HOUR_OF_DAY) == 0 && now.get(Calendar.MINUTE) == 0) {
                    stopSelf()
                    return
                }

                // get last known
                val lastKnown = locationManager.getLastKnownLocation(LocationManager.GPS_PROVIDER)
                    ?: locationManager.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)

                if (lastKnown != null) {
                    saveLocationToPrefs(lastKnown.latitude, lastKnown.longitude)
                    sendLocationToServer(lastKnown.latitude, lastKnown.longitude)
                }

                handler.postDelayed(this, 180_000L) // every 3 min
            }
        }

        handler.post(sendRunnable)
    }

    override fun onLocationChanged(location: Location) {
        saveLocationToPrefs(location.latitude, location.longitude)
    }

    private fun saveLocationToPrefs(lat: Double, lng: Double) {
        val sharedPref = getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
        with(sharedPref.edit()) {
            putString("latitude", lat.toString())
            putString("longitude", lng.toString())
            apply()
        }
    }

    private fun sendLocationToServer(lat: Double, lng: Double) {
        val client = OkHttpClient()
        val sharedPref = getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
        val userToken = sharedPref.getString("userToken", null)

        if (userToken == null) return

        val requestBody = MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart("latitude", lat.toString())
            .addFormDataPart("longitude", lng.toString())
            .build()

        val request = Request.Builder()
            .url("https://sardar.wskart.in/api/sales-person/location")
            .addHeader("Authorization", "Bearer $userToken")
            .post(requestBody)
            .build()

        client.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) { }
            override fun onResponse(call: Call, response: Response) { response.close() }
        })
    }

 override fun onDestroy() {
    super.onDestroy()
    if (running) {
        handler.removeCallbacks(sendRunnable)
        running = false
    }
    locationManager.removeUpdates(this)
    stopForeground(true) // ✅ This removes the notification
    android.util.Log.d("LocationService", "Service destroyed, location updates stopped, notification removed")
}

    override fun onBind(intent: Intent?): IBinder? = null
}




// package com.sardar.metal

// import android.app.*
// import android.content.Context
// import android.content.Intent
// import android.location.Location
// import android.location.LocationListener
// import android.location.LocationManager
// import android.os.IBinder
// import android.os.Looper
// import android.widget.Toast
// import androidx.core.app.NotificationCompat
// import okhttp3.*
// import okhttp3.MediaType.Companion.toMediaTypeOrNull
// import java.io.IOException

// class LocationService : Service(), LocationListener {

//     private lateinit var locationManager: LocationManager

//     override fun onCreate() {
//         super.onCreate()
//         locationManager = getSystemService(Context.LOCATION_SERVICE) as LocationManager
//     }

//     override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
//         startForegroundService()
//         startLocationUpdates()
//         return START_STICKY
//     }

//     private fun startForegroundService() {
//         val channelId = "LocationChannelId"
//         val channelName = "Background Location Service"
//         val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

//         if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
//             val channel = NotificationChannel(
//                 channelId,
//                 channelName,
//                 NotificationManager.IMPORTANCE_LOW
//             )
//             notificationManager.createNotificationChannel(channel)
//         }

//         val notification = NotificationCompat.Builder(this, channelId)
//             .setContentTitle("Tracking Location")
//             .setContentText("Your location is being tracked")
//             .setSmallIcon(R.mipmap.ic_launcher)
//             .build()

//         startForeground(1, notification)
//     }

//     private fun startLocationUpdates() {
//         try {
//             val lastKnownGps = locationManager.getLastKnownLocation(LocationManager.GPS_PROVIDER)
//             if (lastKnownGps != null) {
//                 // Log.d("LocationService", "Last known GPS -> Lat: ${lastKnownGps.latitude}, Lng: ${lastKnownGps.longitude}")
//                 saveLocationToPrefs(lastKnownGps.latitude, lastKnownGps.longitude)
//             }

//             val lastKnownNetwork = locationManager.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
//             if (lastKnownNetwork != null) {
//                 // Log.d("LocationService", "Last known Network -> Lat: ${lastKnownNetwork.latitude}, Lng: ${lastKnownNetwork.longitude}")
//                 saveLocationToPrefs(lastKnownNetwork.latitude, lastKnownNetwork.longitude)
//             }

//             locationManager.requestLocationUpdates(
//                 LocationManager.GPS_PROVIDER,
//                 30_000L,
//                 0f,
//                 this,
//                 Looper.getMainLooper()
//             )
//             locationManager.requestLocationUpdates(
//                 LocationManager.NETWORK_PROVIDER,
//                 30_000L,
//                 0f,
//                 this,
//                 Looper.getMainLooper()
//             )
//             // Log.d("LocationService", "Started location updates every 30 sec from GPS and NETWORK")
//         } catch (ex: SecurityException) {
//             // Log.e("LocationService", "Permission not granted", ex)
//         }
//     }

//     override fun onLocationChanged(location: Location) {
//         // Log.d("LocationService", "New Location -> Lat: ${location.latitude}, Lng: ${location.longitude}")

//         /*
//         Toast.makeText(
//             this,
//             "Lat: ${location.latitude}, Lng: ${location.longitude}",
//             Toast.LENGTH_LONG
//         ).show()
//         */

//         saveLocationToPrefs(location.latitude, location.longitude)
//         sendLocationToServer(location.latitude, location.longitude)
//     }

//     private fun saveLocationToPrefs(lat: Double, lng: Double) {
//         val sharedPref = getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
//         with (sharedPref.edit()) {
//             putString("latitude", lat.toString())
//             putString("longitude", lng.toString())
//             apply()
//         }
//         // Log.d("LocationService", "Saved in SharedPreferences -> Lat: $lat, Lng: $lng")
//     }

//     private fun sendLocationToServer(lat: Double, lng: Double) {
//         val client = OkHttpClient()

//         val sharedPref = getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
//         val userToken = sharedPref.getString("userToken", null)

//         if (userToken == null) {
//             // Log.e("LocationService", "User token missing, cannot send location.")
//             with(sharedPref.edit()) {
//                 putString("lastApiStatus", "Token missing, not sent")
//                 apply()
//             }
//             return
//         }

//         val requestBody = MultipartBody.Builder()
//             .setType(MultipartBody.FORM)
//             .addFormDataPart("latitude", lat.toString())
//             .addFormDataPart("longitude", lng.toString())
//             .build()

//         val request = Request.Builder()
//             .url("https://sardar.wskart.in/api/sales-person/location")
//             .addHeader("Authorization", "Bearer $userToken")
//             .post(requestBody)
//             .build()

//         client.newCall(request).enqueue(object : Callback {
//             override fun onFailure(call: Call, e: IOException) {
//                 // Log.e("LocationService", "Failed to send location", e)
//                 with(sharedPref.edit()) {
//                     putString("lastApiStatus", "Failure: ${e.localizedMessage}")
//                     apply()
//                 }
//             }

//             override fun onResponse(call: Call, response: Response) {
//                 // Log.d("LocationService", "Location sent. Server response: ${response.code}")
//                 with(sharedPref.edit()) {
//                     putString("lastApiStatus", "Success: ${response.code}")
//                     apply()
//                 }
//             }
//         })
//     }

//     override fun onBind(intent: Intent?): IBinder? {
//         return null
//     }

//     override fun onDestroy() {
//         super.onDestroy()
//         locationManager.removeUpdates(this)
//         // Log.d("LocationService", "Stopped location updates")
//     }
// }
