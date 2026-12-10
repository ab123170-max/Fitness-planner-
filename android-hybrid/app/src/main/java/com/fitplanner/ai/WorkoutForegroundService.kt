package com.fitplanner.ai

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat

class WorkoutForegroundService : Service() {

    companion object {
        const val CHANNEL_ID = "fitplanner_live_tracking"
        const val NOTIF_ID = 10042

        const val ACTION_START_STEPS = "com.fitplanner.ai.ACTION_START_STEPS"
        const val ACTION_STOP_STEPS = "com.fitplanner.ai.ACTION_STOP_STEPS"
        const val ACTION_UPDATE_WORKOUT = "com.fitplanner.ai.ACTION_UPDATE_WORKOUT"
        const val ACTION_STOP_WORKOUT = "com.fitplanner.ai.ACTION_STOP_WORKOUT"

        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_SUBTITLE = "extra_subtitle"
    }

    private var stepsActive = false
    private var workoutActive = false
    private var workoutTitle = "Active Workout"
    private var workoutSubtitle = "Tracking sets & calories"

    override fun onCreate() {
        super.onCreate()
        ensureChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START_STEPS -> {
                stepsActive = true
                StepCounterManager.registerListenerIfPermitted(this)
            }
            ACTION_STOP_STEPS -> {
                stepsActive = false
            }
            ACTION_UPDATE_WORKOUT -> {
                workoutActive = true
                workoutTitle = intent.getStringExtra(EXTRA_TITLE) ?: "Active Workout"
                workoutSubtitle = intent.getStringExtra(EXTRA_SUBTITLE) ?: "Session running"
            }
            ACTION_STOP_WORKOUT -> {
                workoutActive = false
            }
        }

        if (!stepsActive && !workoutActive) {
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
            return START_NOT_STICKY
        }

        val notif = buildNotification()
        try {
            startForeground(NOTIF_ID, notif)
        } catch (_: SecurityException) {
            val mgr = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            mgr?.notify(NOTIF_ID, notif)
            stopSelf()
            return START_NOT_STICKY
        }
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val mgr = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val ch = NotificationChannel(
                CHANNEL_ID,
                "FitPlanner Live Workout & Steps",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Shows active workout timer and live step tracking status."
            }
            mgr.createNotificationChannel(ch)
        }
    }

    private fun buildNotification(): Notification {
        val launchIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pi = PendingIntent.getActivity(
            this,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val title = if (workoutActive) workoutTitle else "FitPlanner Pedometer Active"
        val body = if (workoutActive) {
            workoutSubtitle
        } else {
            "Today's hardware steps: ${StepCounterManager.getTodaySteps(this)}"
        }

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle(title)
            .setContentText(body)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(pi)
            .build()
    }
}
