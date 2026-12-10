package com.fitplanner.ai

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.webkit.JavascriptInterface
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.Calendar

class FitPlannerJsBridge(private val activity: MainActivity) {

    @JavascriptInterface
    fun isNativeHybrid(): Boolean = true

    @JavascriptInterface
    fun getAppVersionInfo(): String {
        val obj = JSONObject().apply {
            put("packageId", BuildConfig.APPLICATION_ID)
            put("versionName", BuildConfig.VERSION_NAME)
            put("versionCode", BuildConfig.VERSION_CODE)
            put("webUrl", activity.getConfiguredWebUrl())
            put("sdkInt", Build.VERSION.SDK_INT)
            put("isHybridShell", true)
        }
        return obj.toString()
    }

    @JavascriptInterface
    fun requestPermissions(permissionsCsv: String) {
        val perms = permissionsCsv.split(",")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .filter {
                ContextCompat.checkSelfPermission(activity, it) != PackageManager.PERMISSION_GRANTED
            }
        if (perms.isNotEmpty()) {
            ActivityCompat.requestPermissions(activity, perms.toTypedArray(), 4015)
        }
    }

    @JavascriptInterface
    fun vibrate(durationMs: Long): Boolean {
        val safeMs = durationMs.coerceIn(15L, 1200L)
        return try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val mgr = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                val vib = mgr?.defaultVibrator ?: return false
                vib.vibrate(VibrationEffect.createOneShot(safeMs, VibrationEffect.DEFAULT_AMPLITUDE))
                true
            } else {
                @Suppress("DEPRECATION")
                val vib = activity.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator ?: return false
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vib.vibrate(VibrationEffect.createOneShot(safeMs, VibrationEffect.DEFAULT_AMPLITUDE))
                } else {
                    @Suppress("DEPRECATION")
                    vib.vibrate(safeMs)
                }
                true
            }
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun getHardwareStepsToday(): Int {
        return StepCounterManager.getTodaySteps(activity)
    }

    @JavascriptInterface
    fun startStepCounterService(): Boolean {
        return try {
            StepCounterManager.registerListenerIfPermitted(activity)
            val intent = Intent(activity, WorkoutForegroundService::class.java).apply {
                action = WorkoutForegroundService.ACTION_START_STEPS
            }
            ContextCompat.startForegroundService(activity, intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun stopStepCounterService(): Boolean {
        return try {
            val intent = Intent(activity, WorkoutForegroundService::class.java).apply {
                action = WorkoutForegroundService.ACTION_STOP_STEPS
            }
            activity.startService(intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun startWorkoutNotification(title: String, subtitle: String) {
        try {
            val intent = Intent(activity, WorkoutForegroundService::class.java).apply {
                action = WorkoutForegroundService.ACTION_UPDATE_WORKOUT
                putExtra(WorkoutForegroundService.EXTRA_TITLE, title)
                putExtra(WorkoutForegroundService.EXTRA_SUBTITLE, subtitle)
            }
            ContextCompat.startForegroundService(activity, intent)
        } catch (_: Exception) {
            // Notification permission or background restriction
        }
    }

    @JavascriptInterface
    fun stopWorkoutNotification() {
        try {
            val intent = Intent(activity, WorkoutForegroundService::class.java).apply {
                action = WorkoutForegroundService.ACTION_STOP_WORKOUT
            }
            activity.startService(intent)
        } catch (_: Exception) {
            // Ignore
        }
    }

    @JavascriptInterface
    fun scheduleReminders(remindersJson: String): Boolean {
        return try {
            val alarmManager = activity.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return false
            val arr = JSONArray(remindersJson)
            activity.getSharedPreferences("fitplanner_reminders", Context.MODE_PRIVATE)
                .edit()
                .putString("reminders_json", remindersJson)
                .apply()

            for (i in 0 until arr.length()) {
                val item = arr.getJSONObject(i)
                val id = item.optString("id", "rem_$i")
                val label = item.optString("label", "FitPlanner Reminder")
                val enabled = item.optBoolean("enabled", false)
                val time = item.optString("time", "08:00")
                val reqCode = 6000 + (id.hashCode() and 0x0FFF)

                val intent = Intent(activity, ReminderReceiver::class.java).apply {
                    putExtra("reminder_id", id)
                    putExtra("reminder_label", label)
                }
                val pi = PendingIntent.getBroadcast(
                    activity,
                    reqCode,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                alarmManager.cancel(pi)

                if (enabled) {
                    val parts = time.split(":")
                    val hour = parts.getOrNull(0)?.toIntOrNull() ?: 8
                    val minute = parts.getOrNull(1)?.toIntOrNull() ?: 0
                    val cal = Calendar.getInstance().apply {
                        set(Calendar.HOUR_OF_DAY, hour)
                        set(Calendar.MINUTE, minute)
                        set(Calendar.SECOND, 0)
                        if (timeInMillis <= System.currentTimeMillis()) {
                            add(Calendar.DAY_OF_YEAR, 1)
                        }
                    }
                    alarmManager.setInexactRepeating(
                        AlarmManager.RTC_WAKEUP,
                        cal.timeInMillis,
                        AlarmManager.INTERVAL_DAY,
                        pi
                    )
                }
            }
            true
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun exportJsonBackup(filename: String, jsonContent: String): Boolean {
        return try {
            val safeName = filename.replace(Regex("[^a-zA-Z0-9._-]"), "_")
            val exportDir = File(activity.cacheDir, "exports").apply { mkdirs() }
            val outFile = File(exportDir, safeName)
            outFile.writeText(jsonContent, Charsets.UTF_8)

            val uri = FileProvider.getUriForFile(
                activity,
                "${BuildConfig.APPLICATION_ID}.fileprovider",
                outFile
            )
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "application/json"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_SUBJECT, "FitPlanner AI Backup ($safeName)")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            activity.runOnUiThread {
                activity.startActivity(Intent.createChooser(shareIntent, "Save or Share FitPlanner Backup"))
            }
            true
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun clearOutdatedWebCache() {
        activity.clearOutdatedWebCacheOnly()
    }

    @JavascriptInterface
    fun openExternalUrl(url: String) {
        try {
            activity.openUriInExternalBrowser(Uri.parse(url))
        } catch (_: Exception) {
            // Ignore malformed URLs
        }
    }

    @JavascriptInterface
    fun setLiveWebUrl(url: String): Boolean {
        return activity.setConfiguredWebUrl(url)
    }

    @JavascriptInterface
    fun reloadLiveWebApp() {
        activity.checkRemoteVersionAndLoad(forceReload = true)
    }
}
