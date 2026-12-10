package com.fitplanner.ai

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat

class ReminderReceiver : BroadcastReceiver() {

    companion object {
        const val CHANNEL_ID = "fitplanner_daily_reminders"
    }

    override fun onReceive(context: Context, intent: Intent) {
        val label = intent.getStringExtra("reminder_label") ?: "Time for your FitPlanner check-in"
        val id = intent.getStringExtra("reminder_id") ?: "daily"
        val mgr = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "FitPlanner Daily Reminders",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Workout, hydration, walking, and recovery reminders"
            }
            mgr.createNotificationChannel(channel)
        }

        val openIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pi = PendingIntent.getActivity(
            context,
            id.hashCode(),
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("FitPlanner AI Reminder")
            .setContentText(label)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .build()

        mgr.notify(7000 + (id.hashCode() and 0x0FFF), notification)
    }
}
