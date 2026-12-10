package com.fitplanner.ai

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Build
import androidx.core.content.ContextCompat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object StepCounterManager : SensorEventListener {
    private const val PREFS_NAME = "fitplanner_step_counter"
    private const val KEY_DATE = "step_date"
    private const val KEY_BASELINE = "step_baseline"
    private const val KEY_TODAY_STEPS = "today_steps"

    @Volatile
    private var appContext: Context? = null
    @Volatile
    private var registered = false

    fun registerListenerIfPermitted(context: Context) {
        appContext = context.applicationContext
        if (registered) return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.ACTIVITY_RECOGNITION
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            return
        }
        val sm = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager ?: return
        val sensor = sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) ?: return
        registered = sm.registerListener(this, sensor, SensorManager.SENSOR_DELAY_NORMAL)
    }

    fun getTodaySteps(context: Context): Int {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val today = todayDateKey()
        val storedDate = prefs.getString(KEY_DATE, "")
        if (storedDate != today) {
            return 0
        }
        return prefs.getInt(KEY_TODAY_STEPS, 0).coerceAtLeast(0)
    }

    override fun onSensorChanged(event: SensorEvent?) {
        val ctx = appContext ?: return
        if (event?.sensor?.type != Sensor.TYPE_STEP_COUNTER) return
        val totalSinceBoot = event.values.firstOrNull()?.toInt() ?: return
        val prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val today = todayDateKey()
        val storedDate = prefs.getString(KEY_DATE, "")
        var baseline = prefs.getInt(KEY_BASELINE, -1)

        if (storedDate != today || baseline < 0 || totalSinceBoot < baseline) {
            baseline = totalSinceBoot
            prefs.edit()
                .putString(KEY_DATE, today)
                .putInt(KEY_BASELINE, baseline)
                .putInt(KEY_TODAY_STEPS, 0)
                .apply()
            return
        }

        val todaySteps = (totalSinceBoot - baseline).coerceAtLeast(0)
        prefs.edit().putInt(KEY_TODAY_STEPS, todaySteps).apply()
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {
        // Not used
    }

    private fun todayDateKey(): String =
        SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
}
