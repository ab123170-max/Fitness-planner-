package com.fitplanner.ai

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import org.json.JSONArray
import java.util.Calendar

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        val prefs = context.getSharedPreferences("fitplanner_reminders", Context.MODE_PRIVATE)
        val raw = prefs.getString("reminders_json", null) ?: return
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return

        try {
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val item = arr.getJSONObject(i)
                if (!item.optBoolean("enabled", false)) continue
                val id = item.optString("id", "rem_$i")
                val label = item.optString("label", "FitPlanner Reminder")
                val time = item.optString("time", "08:00")
                val parts = time.split(":")
                val hour = parts.getOrNull(0)?.toIntOrNull() ?: 8
                val minute = parts.getOrNull(1)?.toIntOrNull() ?: 0

                val remIntent = Intent(context, ReminderReceiver::class.java).apply {
                    putExtra("reminder_id", id)
                    putExtra("reminder_label", label)
                }
                val pi = PendingIntent.getBroadcast(
                    context,
                    6000 + (id.hashCode() and 0x0FFF),
                    remIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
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
        } catch (_: Exception) {
            // Ignore malformed saved reminders
        }
    }
}
