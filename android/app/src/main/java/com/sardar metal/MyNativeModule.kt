package com.sardar.metal

import android.content.Context
import android.util.Log
import com.facebook.react.bridge.*
import com.facebook.react.module.annotations.ReactModule

@ReactModule(name = MyNativeModule.NAME)
class MyNativeModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val NAME = "MyNativeModule"
    }

    override fun getName(): String {
        return NAME
    }

    @ReactMethod
    fun saveUserToken(token: String) {
        val sharedPref = reactApplicationContext.getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
        with(sharedPref.edit()) {
            putString("userToken", token)
            apply()
        }
        Log.d("MyNativeModule", "Saved user token: $token")
    }

    
    @ReactMethod
    fun saveUserPrefs(userType: String, dailyOpenDate: String, userToken: String) {
        val sharedPref = reactApplicationContext.getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
        with(sharedPref.edit()) {
            putString("userType", userType)
            putString("dailyOpenDate", dailyOpenDate)
            putString("userToken", userToken)
            apply()
        }
        Log.d("MyNativeModule", "Saved userType: $userType, dailyOpenDate: $dailyOpenDate, userToken: $userToken")
    }

    @ReactMethod
    fun getLatestLocation(promise: Promise) {
        val sharedPref = reactApplicationContext.getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
        val lat = sharedPref.getString("latitude", null)
        val lng = sharedPref.getString("longitude", null)

        val map = Arguments.createMap()
        map.putString("latitude", lat)
        map.putString("longitude", lng)

        promise.resolve(map)
    }

    @ReactMethod
    fun getLastApiStatus(promise: Promise) {
        val sharedPref = reactApplicationContext.getSharedPreferences("MyLocationPref", Context.MODE_PRIVATE)
        val status = sharedPref.getString("lastApiStatus", "No status yet")
        promise.resolve(status)
    }

    @ReactMethod
    fun startLocationService() {
        val context = reactApplicationContext
        val intent = android.content.Intent(context, LocationService::class.java)
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            context.startForegroundService(intent)
        } else {
            context.startService(intent)
        }
    }

    @ReactMethod
    fun stopLocationService() {
        val context = reactApplicationContext
        val intent = android.content.Intent(context, LocationService::class.java)
        context.stopService(intent)
        Log.d("MyNativeModule", "Stopped LocationService")
    }
}
