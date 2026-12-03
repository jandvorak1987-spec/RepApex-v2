.class public Lch/duartesantos/opengym/GymScanService;
.super Landroid/app/Service;
.source "GymScanService.java"

# interfaces
.implements Landroid/location/LocationListener;


# static fields
.field static final CHANNEL_ID:Ljava/lang/String; = "gym-reminder-check"

.field static final NOTIFICATION_ID:I = 0xbb9


# instance fields
.field private fixes:I

.field private handler:Landroid/os/Handler;

.field private lm:Landroid/location/LocationManager;

.field private running:Z

.field private startedAt:J

.field private thread:Landroid/os/HandlerThread;


# direct methods
.method public static synthetic $r8$lambda$BtKtdvIU_qVoVD3osIvFWt9IK9o(Lch/duartesantos/opengym/GymScanService;Ljava/lang/Runnable;)V
    .locals 0

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/GymScanService;->lambda$onStartCommand$0(Ljava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$l1iX7ZLndIH6syJT8QQYq2dNhME(Lch/duartesantos/opengym/GymScanService;)V
    .locals 0

    invoke-direct {p0}, Lch/duartesantos/opengym/GymScanService;->lambda$onStartCommand$1()V

    return-void
.end method

.method public constructor <init>()V
    .locals 0

    .line 37
    invoke-direct {p0}, Landroid/app/Service;-><init>()V

    return-void
.end method

.method private declared-synchronized finish(Ljava/lang/String;)V
    .locals 6

    const-string v0, "check: ended, "

    monitor-enter p0

    .line 157
    :try_start_0
    iget-boolean v1, p0, Lch/duartesantos/opengym/GymScanService;->running:Z
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-nez v1, :cond_0

    monitor-exit p0

    return-void

    :cond_0
    const/4 v1, 0x0

    .line 158
    :try_start_1
    iput-boolean v1, p0, Lch/duartesantos/opengym/GymScanService;->running:Z
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 160
    :try_start_2
    iget-object v1, p0, Lch/duartesantos/opengym/GymScanService;->lm:Landroid/location/LocationManager;

    if-eqz v1, :cond_1

    invoke-virtual {v1, p0}, Landroid/location/LocationManager;->removeUpdates(Landroid/location/LocationListener;)V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    .line 163
    :catch_0
    :cond_1
    :try_start_3
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymScanService;->getApplicationContext()Landroid/content/Context;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v0, ", "

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    iget v0, p0, Lch/duartesantos/opengym/GymScanService;->fixes:I

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v0, " fixes in "

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    iget-wide v4, p0, Lch/duartesantos/opengym/GymScanService;->startedAt:J

    sub-long/2addr v2, v4

    const-wide/16 v4, 0x3e8

    div-long/2addr v2, v4

    invoke-virtual {p1, v2, v3}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v0, " s"

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {v1, p1}, Lch/duartesantos/opengym/GymReminder;->note(Landroid/content/Context;Ljava/lang/String;)V

    .line 164
    iget-object p1, p0, Lch/duartesantos/opengym/GymScanService;->handler:Landroid/os/Handler;

    if-eqz p1, :cond_2

    const/4 v0, 0x0

    invoke-virtual {p1, v0}, Landroid/os/Handler;->removeCallbacksAndMessages(Ljava/lang/Object;)V

    .line 165
    :cond_2
    iget-object p1, p0, Lch/duartesantos/opengym/GymScanService;->thread:Landroid/os/HandlerThread;

    if-eqz p1, :cond_3

    invoke-virtual {p1}, Landroid/os/HandlerThread;->quitSafely()Z

    :cond_3
    const/4 p1, 0x1

    .line 166
    invoke-virtual {p0, p1}, Lch/duartesantos/opengym/GymScanService;->stopForeground(I)V

    .line 168
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymScanService;->stopSelf()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    .line 169
    monitor-exit p0

    return-void

    :catchall_0
    move-exception p1

    :try_start_4
    monitor-exit p0
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    throw p1
.end method

.method private synthetic lambda$onStartCommand$0(Ljava/lang/Runnable;)V
    .locals 1

    .line 83
    iget-object v0, p0, Lch/duartesantos/opengym/GymScanService;->handler:Landroid/os/Handler;

    invoke-virtual {v0, p1}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    return-void
.end method

.method private synthetic lambda$onStartCommand$1()V
    .locals 1

    .line 91
    const-string v0, "time up"

    invoke-direct {p0, v0}, Lch/duartesantos/opengym/GymScanService;->finish(Ljava/lang/String;)V

    return-void
.end method

.method private static notification(Landroid/content/Context;)Landroid/app/Notification;
    .locals 7

    .line 178
    invoke-static {p0}, Lch/duartesantos/opengym/GymReminder;->status(Landroid/content/Context;)Lorg/json/JSONObject;

    move-result-object v0

    .line 179
    const-string v1, "scan"

    const-string v2, ""

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 180
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_0

    const-string v0, "Checking if you made it to the gym"

    .line 181
    :cond_0
    const-string v1, "notification"

    invoke-virtual {p0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/app/NotificationManager;

    .line 182
    sget v2, Landroid/os/Build$VERSION;->SDK_INT:I

    const/4 v3, 0x0

    const/4 v4, 0x1

    const-string v5, "gym-reminder-check"

    const/16 v6, 0x1a

    if-lt v2, v6, :cond_2

    if-eqz v1, :cond_2

    .line 183
    invoke-virtual {v1, v5}, Landroid/app/NotificationManager;->getNotificationChannel(Ljava/lang/String;)Landroid/app/NotificationChannel;

    move-result-object v2

    if-eqz v2, :cond_1

    .line 184
    invoke-virtual {v2}, Landroid/app/NotificationChannel;->getName()Ljava/lang/CharSequence;

    move-result-object v2

    invoke-virtual {v0, v2}, Ljava/lang/String;->contentEquals(Ljava/lang/CharSequence;)Z

    move-result v2

    if-nez v2, :cond_2

    .line 186
    :cond_1
    new-instance v2, Landroid/app/NotificationChannel;

    invoke-direct {v2, v5, v0, v4}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    .line 187
    invoke-virtual {v2, v3}, Landroid/app/NotificationChannel;->setShowBadge(Z)V

    .line 188
    invoke-virtual {v1, v2}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    .line 191
    :cond_2
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    if-lt v1, v6, :cond_3

    new-instance v1, Landroid/app/Notification$Builder;

    invoke-direct {v1, p0, v5}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_0

    :cond_3
    new-instance v1, Landroid/app/Notification$Builder;

    invoke-direct {v1, p0}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;)V

    .line 192
    :goto_0
    sget p0, Lch/duartesantos/opengym/R$drawable;->ic_stat_dumbbell:I

    invoke-virtual {v1, p0}, Landroid/app/Notification$Builder;->setSmallIcon(I)Landroid/app/Notification$Builder;

    move-result-object p0

    .line 193
    invoke-virtual {p0, v0}, Landroid/app/Notification$Builder;->setContentTitle(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    move-result-object p0

    .line 194
    invoke-virtual {p0, v4}, Landroid/app/Notification$Builder;->setOngoing(Z)Landroid/app/Notification$Builder;

    move-result-object p0

    .line 195
    invoke-virtual {p0, v4}, Landroid/app/Notification$Builder;->setOnlyAlertOnce(Z)Landroid/app/Notification$Builder;

    move-result-object p0

    .line 196
    invoke-virtual {p0, v3}, Landroid/app/Notification$Builder;->setShowWhen(Z)Landroid/app/Notification$Builder;

    move-result-object p0

    const-string v0, "service"

    .line 197
    invoke-virtual {p0, v0}, Landroid/app/Notification$Builder;->setCategory(Ljava/lang/String;)Landroid/app/Notification$Builder;

    .line 198
    sget p0, Landroid/os/Build$VERSION;->SDK_INT:I

    if-ge p0, v6, :cond_4

    const/4 p0, -0x2

    invoke-virtual {v1, p0}, Landroid/app/Notification$Builder;->setPriority(I)Landroid/app/Notification$Builder;

    .line 199
    :cond_4
    invoke-virtual {v1}, Landroid/app/Notification$Builder;->build()Landroid/app/Notification;

    move-result-object p0

    return-object p0
.end method

.method private static provider(Landroid/location/LocationManager;)Ljava/lang/String;
    .locals 6

    const/4 v0, 0x0

    if-nez p0, :cond_0

    return-object v0

    :cond_0
    const/4 v1, 0x3

    .line 99
    new-array v2, v1, [Ljava/lang/String;

    sget v3, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v4, 0x1f

    if-lt v3, v4, :cond_1

    const-string v3, "fused"

    goto :goto_0

    :cond_1
    move-object v3, v0

    :goto_0
    const/4 v4, 0x0

    aput-object v3, v2, v4

    const-string v3, "gps"

    const/4 v5, 0x1

    aput-object v3, v2, v5

    const/4 v3, 0x2

    const-string v5, "network"

    aput-object v5, v2, v3

    :goto_1
    if-ge v4, v1, :cond_3

    .line 100
    aget-object v3, v2, v4

    if-eqz v3, :cond_2

    .line 102
    :try_start_0
    invoke-virtual {p0}, Landroid/location/LocationManager;->getAllProviders()Ljava/util/List;

    move-result-object v5

    invoke-interface {v5, v3}, Ljava/util/List;->contains(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_2

    invoke-virtual {p0, v3}, Landroid/location/LocationManager;->isProviderEnabled(Ljava/lang/String;)Z

    move-result v5
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    if-eqz v5, :cond_2

    return-object v3

    :catch_0
    :cond_2
    add-int/lit8 v4, v4, 0x1

    goto :goto_1

    :cond_3
    return-object v0
.end method


# virtual methods
.method public onBind(Landroid/content/Intent;)Landroid/os/IBinder;
    .locals 0

    const/4 p1, 0x0

    return-object p1
.end method

.method public onDestroy()V
    .locals 1

    .line 173
    const-string v0, "stopped"

    invoke-direct {p0, v0}, Lch/duartesantos/opengym/GymScanService;->finish(Ljava/lang/String;)V

    .line 174
    invoke-super {p0}, Landroid/app/Service;->onDestroy()V

    return-void
.end method

.method public onLocationChanged(Landroid/location/Location;)V
    .locals 22

    move-object/from16 v0, p0

    .line 111
    iget-boolean v1, v0, Lch/duartesantos/opengym/GymScanService;->running:Z

    if-eqz v1, :cond_9

    if-nez p1, :cond_0

    goto/16 :goto_5

    .line 112
    :cond_0
    iget v1, v0, Lch/duartesantos/opengym/GymScanService;->fixes:I

    const/4 v2, 0x1

    add-int/2addr v1, v2

    iput v1, v0, Lch/duartesantos/opengym/GymScanService;->fixes:I

    .line 113
    invoke-virtual {v0}, Lch/duartesantos/opengym/GymScanService;->getApplicationContext()Landroid/content/Context;

    move-result-object v1

    .line 114
    invoke-static {}, Ljava/util/Calendar;->getInstance()Ljava/util/Calendar;

    move-result-object v3

    .line 115
    invoke-static {v1, v3}, Lch/duartesantos/opengym/GymReminder;->skipNow(Landroid/content/Context;Ljava/util/Calendar;)Ljava/lang/String;

    move-result-object v4

    if-eqz v4, :cond_1

    .line 117
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "settled ("

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, ")"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Lch/duartesantos/opengym/GymScanService;->finish(Ljava/lang/String;)V

    return-void

    .line 120
    :cond_1
    invoke-static {v1}, Lch/duartesantos/opengym/GymReminder;->config(Landroid/content/Context;)Lorg/json/JSONObject;

    move-result-object v4

    if-nez v4, :cond_2

    const/4 v4, 0x0

    goto :goto_0

    .line 121
    :cond_2
    const-string v5, "gyms"

    invoke-virtual {v4, v5}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v4

    :goto_0
    if-nez v4, :cond_3

    const/4 v6, 0x0

    goto :goto_1

    .line 122
    :cond_3
    invoke-virtual {v4}, Lorg/json/JSONArray;->length()I

    move-result v6

    const/16 v7, 0x14

    invoke-static {v6, v7}, Ljava/lang/Math;->min(II)I

    move-result v6

    .line 123
    :goto_1
    new-array v7, v6, [D

    new-array v8, v6, [D

    .line 124
    new-array v9, v6, [Ljava/lang/String;

    .line 125
    new-array v2, v2, [F

    const/4 v10, 0x0

    :goto_2
    if-ge v10, v6, :cond_5

    .line 127
    invoke-virtual {v4, v10}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v11

    if-nez v11, :cond_4

    const-wide v11, 0x7fefffffffffffffL    # Double.MAX_VALUE

    .line 129
    aput-wide v11, v7, v10

    move-object/from16 v18, v2

    move v5, v10

    const/16 v19, 0x0

    goto :goto_3

    .line 132
    :cond_4
    invoke-virtual/range {p1 .. p1}, Landroid/location/Location;->getLatitude()D

    move-result-wide v12

    move-wide v14, v12

    invoke-virtual/range {p1 .. p1}, Landroid/location/Location;->getLongitude()D

    move-result-wide v12

    const/16 v19, 0x0

    const-string v5, "lat"

    invoke-virtual {v11, v5}, Lorg/json/JSONObject;->optDouble(Ljava/lang/String;)D

    move-result-wide v16

    const-string v5, "lng"

    invoke-virtual {v11, v5}, Lorg/json/JSONObject;->optDouble(Ljava/lang/String;)D

    move-result-wide v20

    move-object/from16 v18, v2

    move v5, v10

    move-object v2, v11

    move-wide v10, v14

    move-wide/from16 v14, v16

    move-wide/from16 v16, v20

    invoke-static/range {v10 .. v18}, Landroid/location/Location;->distanceBetween(DDDD[F)V

    .line 133
    aget v10, v18, v19

    float-to-double v10, v10

    aput-wide v10, v7, v5

    .line 134
    const-string v10, "radius"

    const-wide/high16 v11, 0x4059000000000000L    # 100.0

    invoke-virtual {v2, v10, v11, v12}, Lorg/json/JSONObject;->optDouble(Ljava/lang/String;D)D

    move-result-wide v10

    const-wide v12, 0x407f400000000000L    # 500.0

    invoke-static {v12, v13, v10, v11}, Ljava/lang/Math;->min(DD)D

    move-result-wide v10

    const-wide/high16 v12, 0x4049000000000000L    # 50.0

    invoke-static {v12, v13, v10, v11}, Ljava/lang/Math;->max(DD)D

    move-result-wide v10

    aput-wide v10, v8, v5

    .line 135
    const-string v10, "id"

    const-string v11, ""

    invoke-virtual {v2, v10, v11}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    aput-object v2, v9, v5

    :goto_3
    add-int/lit8 v10, v5, 0x1

    move-object/from16 v2, v18

    goto :goto_2

    .line 137
    :cond_5
    invoke-virtual/range {p1 .. p1}, Landroid/location/Location;->hasAccuracy()Z

    move-result v2

    if-eqz v2, :cond_6

    invoke-virtual/range {p1 .. p1}, Landroid/location/Location;->getAccuracy()F

    move-result v2

    float-to-double v4, v2

    goto :goto_4

    :cond_6
    const-wide v4, 0x408f400000000000L    # 1000.0

    :goto_4
    invoke-static {v7, v8, v4, v5}, Lch/duartesantos/opengym/GymReminderRules;->insideOf([D[DD)I

    move-result v2

    if-ltz v2, :cond_7

    .line 139
    aget-object v2, v9, v2

    invoke-static {v1, v2, v3}, Lch/duartesantos/opengym/GymReminder;->arrive(Landroid/content/Context;Ljava/lang/String;Ljava/util/Calendar;)Z

    .line 140
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "inside after "

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    iget-wide v4, v0, Lch/duartesantos/opengym/GymScanService;->startedAt:J

    sub-long/2addr v2, v4

    const-wide/16 v4, 0x3e8

    div-long/2addr v2, v4

    invoke-virtual {v1, v2, v3}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, " s"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Lch/duartesantos/opengym/GymScanService;->finish(Ljava/lang/String;)V

    return-void

    :cond_7
    if-eqz v6, :cond_8

    .line 141
    invoke-static {v7, v8}, Lch/duartesantos/opengym/GymReminderRules;->awayFromAll([D[D)Z

    move-result v1

    if-eqz v1, :cond_9

    .line 142
    :cond_8
    const-string v1, "left the area"

    invoke-direct {v0, v1}, Lch/duartesantos/opengym/GymScanService;->finish(Ljava/lang/String;)V

    :cond_9
    :goto_5
    return-void
.end method

.method public onProviderDisabled(Ljava/lang/String;)V
    .locals 0

    return-void
.end method

.method public onProviderEnabled(Ljava/lang/String;)V
    .locals 0

    return-void
.end method

.method public onStartCommand(Landroid/content/Intent;II)I
    .locals 10

    .line 55
    const-string p1, ")"

    invoke-virtual {p0}, Lch/duartesantos/opengym/GymScanService;->getApplicationContext()Landroid/content/Context;

    move-result-object p2

    const/4 p3, 0x2

    .line 57
    :try_start_0
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1d

    const/16 v2, 0xbb9

    if-lt v0, v1, :cond_0

    invoke-static {p2}, Lch/duartesantos/opengym/GymScanService;->notification(Landroid/content/Context;)Landroid/app/Notification;

    move-result-object v0

    const/16 v1, 0x8

    invoke-virtual {p0, v2, v0, v1}, Lch/duartesantos/opengym/GymScanService;->startForeground(ILandroid/app/Notification;I)V

    goto :goto_0

    .line 58
    :cond_0
    invoke-static {p2}, Lch/duartesantos/opengym/GymScanService;->notification(Landroid/content/Context;)Landroid/app/Notification;

    move-result-object v0

    invoke-virtual {p0, v2, v0}, Lch/duartesantos/opengym/GymScanService;->startForeground(ILandroid/app/Notification;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_3

    .line 64
    :goto_0
    iget-boolean v0, p0, Lch/duartesantos/opengym/GymScanService;->running:Z

    if-eqz v0, :cond_1

    return p3

    :cond_1
    const/4 v0, 0x1

    .line 65
    iput-boolean v0, p0, Lch/duartesantos/opengym/GymScanService;->running:Z

    .line 66
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lch/duartesantos/opengym/GymScanService;->startedAt:J

    .line 67
    new-instance v0, Landroid/os/HandlerThread;

    const-string v1, "opengym-gym-scan"

    invoke-direct {v0, v1}, Landroid/os/HandlerThread;-><init>(Ljava/lang/String;)V

    iput-object v0, p0, Lch/duartesantos/opengym/GymScanService;->thread:Landroid/os/HandlerThread;

    .line 68
    invoke-virtual {v0}, Landroid/os/HandlerThread;->start()V

    .line 69
    new-instance v0, Landroid/os/Handler;

    iget-object v1, p0, Lch/duartesantos/opengym/GymScanService;->thread:Landroid/os/HandlerThread;

    invoke-virtual {v1}, Landroid/os/HandlerThread;->getLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object v0, p0, Lch/duartesantos/opengym/GymScanService;->handler:Landroid/os/Handler;

    .line 70
    const-string v0, "location"

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/GymScanService;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/location/LocationManager;

    iput-object v0, p0, Lch/duartesantos/opengym/GymScanService;->lm:Landroid/location/LocationManager;

    .line 71
    invoke-static {v0}, Lch/duartesantos/opengym/GymScanService;->provider(Landroid/location/LocationManager;)Ljava/lang/String;

    move-result-object v2

    if-eqz v2, :cond_4

    .line 72
    invoke-static {p2}, Lch/duartesantos/opengym/GymReminder;->hasFine(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_2

    goto/16 :goto_4

    .line 77
    :cond_2
    :try_start_1
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_2

    const/16 v1, 0x1f

    const-wide/32 v8, 0xdbba0

    if-lt v0, v1, :cond_3

    .line 78
    :try_start_2
    new-instance v0, Landroid/location/LocationRequest$Builder;

    const-wide/16 v3, 0x3a98

    invoke-direct {v0, v3, v4}, Landroid/location/LocationRequest$Builder;-><init>(J)V

    const/16 v1, 0x64

    .line 79
    invoke-virtual {v0, v1}, Landroid/location/LocationRequest$Builder;->setQuality(I)Landroid/location/LocationRequest$Builder;

    move-result-object v0

    const-wide/16 v3, 0x1388

    .line 80
    invoke-virtual {v0, v3, v4}, Landroid/location/LocationRequest$Builder;->setMinUpdateIntervalMillis(J)Landroid/location/LocationRequest$Builder;

    move-result-object v0

    .line 81
    invoke-virtual {v0, v8, v9}, Landroid/location/LocationRequest$Builder;->setDurationMillis(J)Landroid/location/LocationRequest$Builder;

    move-result-object v0

    .line 82
    invoke-virtual {v0}, Landroid/location/LocationRequest$Builder;->build()Landroid/location/LocationRequest;

    move-result-object v0

    .line 83
    iget-object v1, p0, Lch/duartesantos/opengym/GymScanService;->lm:Landroid/location/LocationManager;

    new-instance v3, Lch/duartesantos/opengym/GymScanService$$ExternalSyntheticLambda0;

    invoke-direct {v3, p0}, Lch/duartesantos/opengym/GymScanService$$ExternalSyntheticLambda0;-><init>(Lch/duartesantos/opengym/GymScanService;)V

    invoke-virtual {v1, v2, v0, v3, p0}, Landroid/location/LocationManager;->requestLocationUpdates(Ljava/lang/String;Landroid/location/LocationRequest;Ljava/util/concurrent/Executor;Landroid/location/LocationListener;)V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    move-object v6, p0

    goto :goto_1

    :catch_0
    move-exception v0

    move-object p2, v0

    move-object v6, p0

    goto :goto_3

    .line 85
    :cond_3
    :try_start_3
    iget-object v1, p0, Lch/duartesantos/opengym/GymScanService;->lm:Landroid/location/LocationManager;

    iget-object v0, p0, Lch/duartesantos/opengym/GymScanService;->thread:Landroid/os/HandlerThread;

    invoke-virtual {v0}, Landroid/os/HandlerThread;->getLooper()Landroid/os/Looper;

    move-result-object v7
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2

    const-wide/16 v3, 0x3a98

    const/4 v5, 0x0

    move-object v6, p0

    :try_start_4
    invoke-virtual/range {v1 .. v7}, Landroid/location/LocationManager;->requestLocationUpdates(Ljava/lang/String;JFLandroid/location/LocationListener;Landroid/os/Looper;)V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_1

    .line 91
    :goto_1
    iget-object p1, v6, Lch/duartesantos/opengym/GymScanService;->handler:Landroid/os/Handler;

    new-instance v0, Lch/duartesantos/opengym/GymScanService$$ExternalSyntheticLambda1;

    invoke-direct {v0, p0}, Lch/duartesantos/opengym/GymScanService$$ExternalSyntheticLambda1;-><init>(Lch/duartesantos/opengym/GymScanService;)V

    invoke-virtual {p1, v0, v8, v9}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    .line 92
    new-instance p1, Ljava/lang/StringBuilder;

    const-string v0, "check: watching with "

    invoke-direct {p1, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p2, p1}, Lch/duartesantos/opengym/GymReminder;->note(Landroid/content/Context;Ljava/lang/String;)V

    return p3

    :catch_1
    move-exception v0

    goto :goto_2

    :catch_2
    move-exception v0

    move-object v6, p0

    :goto_2
    move-object p2, v0

    .line 88
    :goto_3
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "no location ("

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/Class;->getSimpleName()Ljava/lang/String;

    move-result-object p2

    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p2

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/GymScanService;->finish(Ljava/lang/String;)V

    return p3

    :cond_4
    :goto_4
    move-object v6, p0

    .line 73
    const-string p1, "no location"

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/GymScanService;->finish(Ljava/lang/String;)V

    return p3

    :catch_3
    move-exception v0

    move-object v6, p0

    .line 60
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "check: could not start ("

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Class;->getSimpleName()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p2, p1}, Lch/duartesantos/opengym/GymReminder;->note(Landroid/content/Context;Ljava/lang/String;)V

    .line 61
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymScanService;->stopSelf()V

    return p3
.end method

.method public onStatusChanged(Ljava/lang/String;ILandroid/os/Bundle;)V
    .locals 0

    return-void
.end method
