.class public final Lch/duartesantos/opengym/RestAlert;
.super Ljava/lang/Object;
.source "RestAlert.java"


# static fields
.field static final ACTION:Ljava/lang/String; = "ch.duartesantos.opengym.action.REST_OVER"

.field static final ACTION_ACCENT:Ljava/lang/String; = "ch.duartesantos.opengym.rest.ACCENT"

.field static final ACTION_HOLD:Ljava/lang/String; = "ch.duartesantos.opengym.rest.HOLD"

.field static final ACTION_MINUS:Ljava/lang/String; = "ch.duartesantos.opengym.rest.MINUS"

.field static final ACTION_PAUSE:Ljava/lang/String; = "ch.duartesantos.opengym.rest.PAUSE"

.field static final ACTION_PLUS:Ljava/lang/String; = "ch.duartesantos.opengym.rest.PLUS"

.field static final ACTION_SKIP:Ljava/lang/String; = "ch.duartesantos.opengym.rest.SKIP"

.field static final CHANNEL_ID:Ljava/lang/String; = "rest-over"

.field static final COUNTDOWN_CHANNEL_ID:Ljava/lang/String; = "rest-countdown"

.field static final COUNTDOWN_ID:I = 0x29

.field private static final FLAGS:I = 0xc000000

.field static final NOTIFICATION_ID:I = 0x2a

.field static final QUIET_CHANNEL_ID:Ljava/lang/String; = "rest-over-quiet"

.field private static final RATE:I = 0x5622

.field private static final VIBRATE:[J

.field private static volatile countdownChannelReady:Z = false

.field private static current:Landroid/media/AudioTrack; = null

.field private static firedFor:J = 0x0L

.field private static labMinus:Ljava/lang/String; = "\u2212 15s"

.field private static labPause:Ljava/lang/String; = "Pause"

.field private static labPlus:Ljava/lang/String; = "+ 15s"

.field private static labResume:Ljava/lang/String; = "Resume"

.field private static labSkip:Ljava/lang/String; = "Skip"

.field private static lastAccent:I = -0xcf2ea8

.field private static lastAlarmBuzz:Z = false

.field private static lastAlertTitle:Ljava/lang/String; = "Rest over"

.field private static lastChannel:Ljava/lang/String; = "rest-over"

.field private static lastCues:Ljava/lang/String; = ""

.field private static lastInk:I = -0x1000000

.field private static lastSound:Z = true

.field private static lastTone:Ljava/lang/String; = "chime"

.field private static lastVibrate:Z = true


# direct methods
.method static constructor <clinit>()V
    .locals 1

    const/4 v0, 0x6

    .line 71
    new-array v0, v0, [J

    fill-array-data v0, :array_0

    sput-object v0, Lch/duartesantos/opengym/RestAlert;->VIBRATE:[J

    const/4 v0, 0x0

    .line 615
    sput-boolean v0, Lch/duartesantos/opengym/RestAlert;->countdownChannelReady:Z

    return-void

    :array_0
    .array-data 8
        0x0
        0xc8
        0x64
        0xc8
        0x64
        0x190
    .end array-data
.end method

.method private constructor <init>()V
    .locals 0

    .line 76
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method private static alarmIntent(Landroid/content/Context;)Landroid/content/Intent;
    .locals 2

    .line 296
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lch/duartesantos/opengym/RestAlertReceiver;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 297
    const-string p0, "ch.duartesantos.opengym.action.REST_OVER"

    invoke-virtual {v0, p0}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    return-object v0
.end method

.method private static applyAccent(Landroid/widget/RemoteViews;II)V
    .locals 1

    .line 594
    sget v0, Lch/duartesantos/opengym/R$id;->rest_pause:I

    invoke-virtual {p0, v0, p1}, Landroid/widget/RemoteViews;->setTextColor(II)V

    .line 595
    sget v0, Lch/duartesantos/opengym/R$id;->rest_minus:I

    invoke-virtual {p0, v0, p1}, Landroid/widget/RemoteViews;->setTextColor(II)V

    .line 596
    sget v0, Lch/duartesantos/opengym/R$id;->rest_plus:I

    invoke-virtual {p0, v0, p1}, Landroid/widget/RemoteViews;->setTextColor(II)V

    .line 597
    sget v0, Lch/duartesantos/opengym/R$id;->rest_skip:I

    invoke-virtual {p0, v0, p2}, Landroid/widget/RemoteViews;->setTextColor(II)V

    .line 598
    sget p2, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v0, 0x1f

    if-lt p2, v0, :cond_0

    .line 599
    sget p2, Lch/duartesantos/opengym/R$id;->rest_skip:I

    const-string v0, "setBackgroundTintList"

    invoke-static {p1}, Landroid/content/res/ColorStateList;->valueOf(I)Landroid/content/res/ColorStateList;

    move-result-object p1

    invoke-virtual {p0, p2, v0, p1}, Landroid/widget/RemoteViews;->setColorStateList(ILjava/lang/String;Landroid/content/res/ColorStateList;)V

    :cond_0
    return-void
.end method

.method private static buildTrack(Landroid/media/AudioAttributes;II)Landroid/media/AudioTrack;
    .locals 2

    .line 737
    new-instance v0, Landroid/media/AudioTrack$Builder;

    invoke-direct {v0}, Landroid/media/AudioTrack$Builder;-><init>()V

    .line 738
    invoke-virtual {v0, p0}, Landroid/media/AudioTrack$Builder;->setAudioAttributes(Landroid/media/AudioAttributes;)Landroid/media/AudioTrack$Builder;

    move-result-object p0

    new-instance v0, Landroid/media/AudioFormat$Builder;

    invoke-direct {v0}, Landroid/media/AudioFormat$Builder;-><init>()V

    const/4 v1, 0x2

    .line 740
    invoke-virtual {v0, v1}, Landroid/media/AudioFormat$Builder;->setEncoding(I)Landroid/media/AudioFormat$Builder;

    move-result-object v0

    const/16 v1, 0x5622

    .line 741
    invoke-virtual {v0, v1}, Landroid/media/AudioFormat$Builder;->setSampleRate(I)Landroid/media/AudioFormat$Builder;

    move-result-object v0

    const/4 v1, 0x4

    .line 742
    invoke-virtual {v0, v1}, Landroid/media/AudioFormat$Builder;->setChannelMask(I)Landroid/media/AudioFormat$Builder;

    move-result-object v0

    .line 743
    invoke-virtual {v0}, Landroid/media/AudioFormat$Builder;->build()Landroid/media/AudioFormat;

    move-result-object v0

    .line 739
    invoke-virtual {p0, v0}, Landroid/media/AudioTrack$Builder;->setAudioFormat(Landroid/media/AudioFormat;)Landroid/media/AudioTrack$Builder;

    move-result-object p0

    .line 744
    invoke-virtual {p0, p1}, Landroid/media/AudioTrack$Builder;->setBufferSizeInBytes(I)Landroid/media/AudioTrack$Builder;

    move-result-object p0

    .line 745
    invoke-virtual {p0, p2}, Landroid/media/AudioTrack$Builder;->setTransferMode(I)Landroid/media/AudioTrack$Builder;

    move-result-object p0

    .line 746
    invoke-virtual {p0}, Landroid/media/AudioTrack$Builder;->build()Landroid/media/AudioTrack;

    move-result-object p0

    return-object p0
.end method

.method static buzz(Landroid/content/Context;[J)V
    .locals 4

    .line 432
    :try_start_0
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1f

    if-lt v0, v1, :cond_1

    .line 433
    const-string v0, "vibrator_manager"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/os/VibratorManager;

    if-nez p0, :cond_0

    const/4 p0, 0x0

    goto :goto_0

    .line 434
    :cond_0
    invoke-virtual {p0}, Landroid/os/VibratorManager;->getDefaultVibrator()Landroid/os/Vibrator;

    move-result-object p0

    goto :goto_0

    .line 436
    :cond_1
    const-string v0, "vibrator"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/os/Vibrator;

    :goto_0
    if-eqz p0, :cond_5

    .line 438
    invoke-virtual {p0}, Landroid/os/Vibrator;->hasVibrator()Z

    move-result v0

    if-nez v0, :cond_2

    goto :goto_1

    .line 439
    :cond_2
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x21

    const/4 v2, -0x1

    if-lt v0, v1, :cond_3

    .line 440
    invoke-static {p1, v2}, Landroid/os/VibrationEffect;->createWaveform([JI)Landroid/os/VibrationEffect;

    move-result-object p1

    const/16 v0, 0x11

    .line 441
    invoke-static {v0}, Landroid/os/VibrationAttributes;->createForUsage(I)Landroid/os/VibrationAttributes;

    move-result-object v0

    .line 440
    invoke-virtual {p0, p1, v0}, Landroid/os/Vibrator;->vibrate(Landroid/os/VibrationEffect;Landroid/os/VibrationAttributes;)V

    return-void

    .line 444
    :cond_3
    new-instance v0, Landroid/media/AudioAttributes$Builder;

    invoke-direct {v0}, Landroid/media/AudioAttributes$Builder;-><init>()V

    const/4 v1, 0x4

    .line 445
    invoke-virtual {v0, v1}, Landroid/media/AudioAttributes$Builder;->setUsage(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v0

    .line 446
    invoke-virtual {v0, v1}, Landroid/media/AudioAttributes$Builder;->setContentType(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v0

    .line 447
    invoke-virtual {v0}, Landroid/media/AudioAttributes$Builder;->build()Landroid/media/AudioAttributes;

    move-result-object v0

    .line 448
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v3, 0x1a

    if-lt v1, v3, :cond_4

    invoke-static {p1, v2}, Landroid/os/VibrationEffect;->createWaveform([JI)Landroid/os/VibrationEffect;

    move-result-object p1

    invoke-virtual {p0, p1, v0}, Landroid/os/Vibrator;->vibrate(Landroid/os/VibrationEffect;Landroid/media/AudioAttributes;)V

    return-void

    .line 449
    :cond_4
    invoke-virtual {p0, p1, v2, v0}, Landroid/os/Vibrator;->vibrate([JILandroid/media/AudioAttributes;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_5
    :goto_1
    return-void
.end method

.method private static canExact(Landroid/app/AlarmManager;)Z
    .locals 2

    .line 311
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1f

    if-ge v0, v1, :cond_0

    const/4 p0, 0x1

    return p0

    .line 312
    :cond_0
    invoke-virtual {p0}, Landroid/app/AlarmManager;->canScheduleExactAlarms()Z

    move-result p0

    return p0
.end method

.method public static cancel(Landroid/content/Context;I)V
    .locals 3

    .line 213
    const-string v0, ""

    sput-object v0, Lch/duartesantos/opengym/RestAlert;->lastCues:Ljava/lang/String;

    .line 214
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->stopCountdown(Landroid/content/Context;)V

    .line 215
    const-string v0, "alarm"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/AlarmManager;

    .line 216
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->alarmIntent(Landroid/content/Context;)Landroid/content/Intent;

    move-result-object v1

    const/high16 v2, 0xc000000

    invoke-static {p0, p1, v1, v2}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v1

    .line 217
    invoke-virtual {v0, v1}, Landroid/app/AlarmManager;->cancel(Landroid/app/PendingIntent;)V

    .line 218
    invoke-virtual {v1}, Landroid/app/PendingIntent;->cancel()V

    .line 219
    const-string v0, "notification"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/NotificationManager;

    .line 220
    invoke-virtual {p0, p1}, Landroid/app/NotificationManager;->cancel(I)V

    return-void
.end method

.method static cancelAlarmOnly(Landroid/content/Context;I)V
    .locals 3

    .line 484
    const-string v0, "alarm"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/AlarmManager;

    .line 485
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->alarmIntent(Landroid/content/Context;)Landroid/content/Intent;

    move-result-object v1

    const/high16 v2, 0xc000000

    invoke-static {p0, p1, v1, v2}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object p0

    .line 486
    invoke-virtual {v0, p0}, Landroid/app/AlarmManager;->cancel(Landroid/app/PendingIntent;)V

    return-void
.end method

.method static chainNext(Landroid/content/Context;Landroid/content/Intent;)V
    .locals 27

    move-object/from16 v1, p1

    .line 153
    const-string v2, "alarmBuzz"

    const-string v3, "vibrate"

    const-string v4, "sound"

    const-string v5, "at"

    const-string v6, "channelId"

    const-string v7, "tone"

    const-string v8, "dt"

    const-string v9, "cues"

    invoke-virtual {v1, v9}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    if-eqz v10, :cond_6

    .line 154
    invoke-virtual {v10}, Ljava/lang/String;->length()I

    move-result v11

    const/4 v12, 0x2

    if-gt v11, v12, :cond_0

    goto/16 :goto_3

    .line 156
    :cond_0
    :try_start_0
    new-instance v11, Lorg/json/JSONArray;

    invoke-direct {v11, v10}, Lorg/json/JSONArray;-><init>(Ljava/lang/String;)V

    .line 157
    invoke-virtual {v11}, Lorg/json/JSONArray;->length()I

    move-result v10

    if-nez v10, :cond_1

    goto/16 :goto_3

    .line 158
    :cond_1
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v12

    invoke-virtual {v1, v5, v12, v13}, Landroid/content/Intent;->getLongExtra(Ljava/lang/String;J)J

    move-result-wide v12

    const/4 v10, 0x0

    .line 159
    invoke-virtual {v11, v10}, Lorg/json/JSONArray;->getJSONObject(I)Lorg/json/JSONObject;

    move-result-object v14

    move-object v15, v11

    const-wide/16 v10, 0x0

    move-wide/from16 v16, v12

    .line 160
    invoke-virtual {v14, v8, v10, v11}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v12

    invoke-static {v10, v11, v12, v13}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v12

    add-long v10, v16, v12

    .line 161
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v16

    const-wide/16 v20, 0xfa

    move-wide/from16 v22, v12

    add-long v12, v16, v20

    invoke-static {v10, v11, v12, v13}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v10

    .line 162
    new-instance v12, Lorg/json/JSONArray;

    invoke-direct {v12}, Lorg/json/JSONArray;-><init>()V

    const/4 v13, 0x1

    :goto_0
    move-object/from16 v16, v15

    .line 163
    invoke-virtual/range {v16 .. v16}, Lorg/json/JSONArray;->length()I

    move-result v15
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_2

    const-string v0, ""

    move-object/from16 v17, v9

    const-string v9, "title"

    if-ge v13, v15, :cond_2

    move-object/from16 v15, v16

    move-object/from16 v16, v5

    .line 164
    :try_start_1
    invoke-virtual {v15, v13}, Lorg/json/JSONArray;->getJSONObject(I)Lorg/json/JSONObject;

    move-result-object v5

    move/from16 v20, v13

    .line 165
    new-instance v13, Lorg/json/JSONObject;

    invoke-direct {v13}, Lorg/json/JSONObject;-><init>()V

    move-wide/from16 v24, v10

    const-wide/16 v10, 0x0

    .line 166
    invoke-virtual {v5, v8, v10, v11}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v18

    move-object/from16 v21, v2

    move-object/from16 v26, v3

    sub-long v2, v18, v22

    invoke-static {v10, v11, v2, v3}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v2

    invoke-virtual {v13, v8, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 167
    invoke-virtual {v5, v9, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v13, v9, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 168
    invoke-virtual {v12, v13}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    add-int/lit8 v13, v20, 0x1

    move-object/from16 v5, v16

    move-object/from16 v9, v17

    move-object/from16 v2, v21

    move-wide/from16 v10, v24

    move-object/from16 v3, v26

    goto :goto_0

    :cond_2
    move-object/from16 v21, v2

    move-object/from16 v26, v3

    move-object/from16 v16, v5

    move-wide/from16 v24, v10

    .line 170
    invoke-virtual {v14, v9, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 171
    invoke-static/range {p0 .. p0}, Lch/duartesantos/opengym/RestAlert;->alarmIntent(Landroid/content/Context;)Landroid/content/Intent;

    move-result-object v2

    .line 172
    const-string v3, "id"

    const/16 v5, 0x2a

    invoke-virtual {v2, v3, v5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 173
    invoke-virtual {v2, v9, v0}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 174
    sget-boolean v3, Lch/duartesantos/opengym/RestAlert;->lastSound:Z

    invoke-virtual {v1, v4, v3}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v3

    invoke-virtual {v2, v4, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 175
    invoke-virtual {v1, v7}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    if-nez v3, :cond_3

    sget-object v3, Lch/duartesantos/opengym/RestAlert;->lastTone:Ljava/lang/String;

    goto :goto_1

    :cond_3
    invoke-virtual {v1, v7}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    :goto_1
    invoke-virtual {v2, v7, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 176
    sget-boolean v3, Lch/duartesantos/opengym/RestAlert;->lastVibrate:Z

    move-object/from16 v4, v26

    invoke-virtual {v1, v4, v3}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v3

    invoke-virtual {v2, v4, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 177
    sget-boolean v3, Lch/duartesantos/opengym/RestAlert;->lastAlarmBuzz:Z

    move-object/from16 v4, v21

    invoke-virtual {v1, v4, v3}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v3

    invoke-virtual {v2, v4, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 178
    invoke-virtual {v1, v6}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    if-nez v3, :cond_4

    sget-object v1, Lch/duartesantos/opengym/RestAlert;->lastChannel:Ljava/lang/String;

    goto :goto_2

    :cond_4
    invoke-virtual {v1, v6}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    :goto_2
    invoke-virtual {v2, v6, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 179
    const-string v1, "visibility"

    const-string v3, "public"

    invoke-virtual {v2, v1, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 180
    const-string v1, "importance"

    const-string v3, "high"

    invoke-virtual {v2, v1, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 181
    const-string v1, "localOnly"

    const/4 v3, 0x0

    invoke-virtual {v2, v1, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    move-object/from16 v1, v16

    move-wide/from16 v3, v24

    .line 182
    invoke-virtual {v2, v1, v3, v4}, Landroid/content/Intent;->putExtra(Ljava/lang/String;J)Landroid/content/Intent;

    .line 183
    invoke-virtual {v12}, Lorg/json/JSONArray;->toString()Ljava/lang/String;

    move-result-object v1

    move-object/from16 v6, v17

    invoke-virtual {v2, v6, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 184
    sput-object v0, Lch/duartesantos/opengym/RestAlert;->lastAlertTitle:Ljava/lang/String;

    .line 185
    invoke-virtual {v12}, Lorg/json/JSONArray;->toString()Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lch/duartesantos/opengym/RestAlert;->lastCues:Ljava/lang/String;

    const/high16 v0, 0xc000000

    move-object/from16 v1, p0

    .line 186
    invoke-static {v1, v5, v2, v0}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v0

    .line 187
    const-string v2, "alarm"

    invoke-virtual {v1, v2}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/app/AlarmManager;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_2

    .line 189
    :try_start_2
    invoke-static {v1}, Lch/duartesantos/opengym/RestAlert;->canExact(Landroid/app/AlarmManager;)Z

    move-result v2
    :try_end_2
    .catch Ljava/lang/SecurityException; {:try_start_2 .. :try_end_2} :catch_0
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_2

    if-eqz v2, :cond_5

    const/4 v2, 0x0

    :try_start_3
    invoke-virtual {v1, v2, v3, v4, v0}, Landroid/app/AlarmManager;->setExactAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V

    goto :goto_3

    :cond_5
    const/4 v2, 0x0

    .line 190
    invoke-virtual {v1, v2, v3, v4, v0}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V
    :try_end_3
    .catch Ljava/lang/SecurityException; {:try_start_3 .. :try_end_3} :catch_1
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2

    goto :goto_3

    :catch_0
    const/4 v2, 0x0

    .line 192
    :catch_1
    :try_start_4
    invoke-virtual {v1, v2, v3, v4, v0}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_2

    goto :goto_3

    :catch_2
    move-exception v0

    .line 195
    const-string v1, "openGym"

    const-string v2, "hold chain: next alert not booked"

    invoke-static {v1, v2, v0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    :cond_6
    :goto_3
    return-void
.end method

.method static channelFor(Ljava/lang/String;Z)Ljava/lang/String;
    .locals 1

    .line 368
    const-string v0, "rest-over-quiet"

    if-nez p1, :cond_0

    return-object v0

    :cond_0
    if-eqz p0, :cond_2

    .line 369
    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result p1

    if-nez p1, :cond_2

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_1

    goto :goto_0

    :cond_1
    return-object p0

    :cond_2
    :goto_0
    const-string p0, "rest-over"

    return-object p0
.end method

.method private static declared-synchronized claim(J)Z
    .locals 3

    const-class v0, Lch/duartesantos/opengym/RestAlert;

    monitor-enter v0

    const-wide/16 v1, 0x0

    cmp-long v1, p0, v1

    if-lez v1, :cond_0

    .line 246
    :try_start_0
    sget-wide v1, Lch/duartesantos/opengym/RestAlert;->firedFor:J
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    cmp-long v1, p0, v1

    if-nez v1, :cond_0

    monitor-exit v0

    const/4 p0, 0x0

    return p0

    .line 247
    :cond_0
    :try_start_1
    sput-wide p0, Lch/duartesantos/opengym/RestAlert;->firedFor:J
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 248
    monitor-exit v0

    const/4 p0, 0x1

    return p0

    :catchall_0
    move-exception p0

    :try_start_2
    monitor-exit v0
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    throw p0
.end method

.method static clock(I)Ljava/lang/String;
    .locals 2

    .line 610
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    div-int/lit8 v1, p0, 0x3c

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ":"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    rem-int/lit8 p0, p0, 0x3c

    const/16 v1, 0xa

    if-ge p0, v1, :cond_0

    const-string v1, "0"

    goto :goto_0

    :cond_0
    const-string v1, ""

    :goto_0
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static control(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;
    .locals 2

    .line 604
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lch/duartesantos/opengym/RestTimerService;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 605
    invoke-virtual {v0, p1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const/high16 p1, 0xc000000

    .line 606
    invoke-static {p0, p2, v0, p1}, Landroid/app/PendingIntent;->getService(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object p0

    return-object p0
.end method

.method static countdownNotification(Landroid/content/Context;JJZLjava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;II)Landroid/app/Notification;
    .locals 9

    long-to-double v0, p3

    const-wide v2, 0x408f400000000000L    # 1000.0

    div-double/2addr v0, v2

    .line 524
    invoke-static {v0, v1}, Ljava/lang/Math;->round(D)J

    move-result-wide v0

    const-wide/16 v2, 0x1

    invoke-static {v2, v3, v0, v1}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v0

    long-to-int v2, v0

    int-to-long v0, v2

    const-wide/16 v3, 0x0

    .line 525
    invoke-static {v3, v4, p1, p2}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v5

    const-wide/16 v7, 0x3e7

    add-long/2addr v5, v7

    const-wide/16 v7, 0x3e8

    div-long/2addr v5, v7

    invoke-static {v0, v1, v5, v6}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v0

    long-to-int v0, v0

    .line 526
    invoke-static {v0}, Lch/duartesantos/opengym/RestAlert;->clock(I)Ljava/lang/String;

    move-result-object v1

    .line 527
    const-string v5, "notification"

    invoke-virtual {p0, v5}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Landroid/app/NotificationManager;

    .line 528
    invoke-static {p0, v5}, Lch/duartesantos/opengym/RestAlert;->ensureCountdownChannel(Landroid/content/Context;Landroid/app/NotificationManager;)V

    if-eqz p5, :cond_0

    goto :goto_0

    .line 532
    :cond_0
    invoke-static {}, Landroid/os/SystemClock;->elapsedRealtime()J

    move-result-wide v3

    invoke-static {v3, v4, p1, p2}, Lch/duartesantos/opengym/RestCountdownPlan;->chronometerBase(JJ)J

    move-result-wide v3

    :goto_0
    move-wide v6, v3

    move v3, v0

    .line 533
    new-instance v0, Landroid/widget/RemoteViews;

    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object p1

    sget p2, Lch/duartesantos/opengym/R$layout;->rest_countdown:I

    invoke-direct {v0, p1, p2}, Landroid/widget/RemoteViews;-><init>(Ljava/lang/String;I)V

    move v5, p5

    move/from16 v4, p11

    .line 534
    invoke-static/range {v0 .. v7}, Lch/duartesantos/opengym/RestAlert;->fillClock(Landroid/widget/RemoteViews;Ljava/lang/String;IIIZJ)V

    move-object p1, v0

    .line 535
    new-instance v0, Landroid/widget/RemoteViews;

    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object p2

    sget v4, Lch/duartesantos/opengym/R$layout;->rest_countdown_big:I

    invoke-direct {v0, p2, v4}, Landroid/widget/RemoteViews;-><init>(Ljava/lang/String;I)V

    move/from16 v4, p11

    .line 536
    invoke-static/range {v0 .. v7}, Lch/duartesantos/opengym/RestAlert;->fillClock(Landroid/widget/RemoteViews;Ljava/lang/String;IIIZJ)V

    move/from16 p2, p12

    .line 537
    invoke-static {v0, v4, p2}, Lch/duartesantos/opengym/RestAlert;->applyAccent(Landroid/widget/RemoteViews;II)V

    .line 538
    sget p2, Lch/duartesantos/opengym/R$id;->rest_pause:I

    if-eqz p5, :cond_1

    move-object/from16 v1, p7

    goto :goto_1

    :cond_1
    move-object v1, p6

    :goto_1
    invoke-virtual {v0, p2, v1}, Landroid/widget/RemoteViews;->setTextViewText(ILjava/lang/CharSequence;)V

    .line 539
    sget p2, Lch/duartesantos/opengym/R$id;->rest_minus:I

    move-object/from16 v1, p8

    invoke-virtual {v0, p2, v1}, Landroid/widget/RemoteViews;->setTextViewText(ILjava/lang/CharSequence;)V

    .line 540
    sget p2, Lch/duartesantos/opengym/R$id;->rest_plus:I

    move-object/from16 v1, p9

    invoke-virtual {v0, p2, v1}, Landroid/widget/RemoteViews;->setTextViewText(ILjava/lang/CharSequence;)V

    .line 541
    sget p2, Lch/duartesantos/opengym/R$id;->rest_skip:I

    move-object/from16 v1, p10

    invoke-virtual {v0, p2, v1}, Landroid/widget/RemoteViews;->setTextViewText(ILjava/lang/CharSequence;)V

    .line 542
    sget p2, Lch/duartesantos/opengym/R$id;->rest_pause:I

    const-string v1, "ch.duartesantos.opengym.rest.PAUSE"

    const/16 v2, 0x33

    invoke-static {p0, v1, v2}, Lch/duartesantos/opengym/RestAlert;->control(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object v1

    invoke-virtual {v0, p2, v1}, Landroid/widget/RemoteViews;->setOnClickPendingIntent(ILandroid/app/PendingIntent;)V

    .line 543
    sget p2, Lch/duartesantos/opengym/R$id;->rest_minus:I

    const-string v1, "ch.duartesantos.opengym.rest.MINUS"

    const/16 v2, 0x34

    invoke-static {p0, v1, v2}, Lch/duartesantos/opengym/RestAlert;->control(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object v1

    invoke-virtual {v0, p2, v1}, Landroid/widget/RemoteViews;->setOnClickPendingIntent(ILandroid/app/PendingIntent;)V

    .line 544
    sget p2, Lch/duartesantos/opengym/R$id;->rest_plus:I

    const-string v1, "ch.duartesantos.opengym.rest.PLUS"

    const/16 v2, 0x35

    invoke-static {p0, v1, v2}, Lch/duartesantos/opengym/RestAlert;->control(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object v1

    invoke-virtual {v0, p2, v1}, Landroid/widget/RemoteViews;->setOnClickPendingIntent(ILandroid/app/PendingIntent;)V

    .line 545
    sget p2, Lch/duartesantos/opengym/R$id;->rest_skip:I

    const-string v1, "ch.duartesantos.opengym.rest.SKIP"

    const/16 v2, 0x36

    invoke-static {p0, v1, v2}, Lch/duartesantos/opengym/RestAlert;->control(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object v1

    invoke-virtual {v0, p2, v1}, Landroid/widget/RemoteViews;->setOnClickPendingIntent(ILandroid/app/PendingIntent;)V

    .line 546
    sget p2, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-lt p2, v1, :cond_2

    .line 547
    new-instance p2, Landroid/app/Notification$Builder;

    const-string v2, "rest-countdown"

    invoke-direct {p2, p0, v2}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_2

    .line 548
    :cond_2
    new-instance p2, Landroid/app/Notification$Builder;

    invoke-direct {p2, p0}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;)V

    .line 549
    :goto_2
    sget v2, Lch/duartesantos/opengym/R$drawable;->ic_stat_dumbbell:I

    invoke-virtual {p2, v2}, Landroid/app/Notification$Builder;->setSmallIcon(I)Landroid/app/Notification$Builder;

    move-result-object v2

    const/4 v3, 0x0

    .line 550
    invoke-virtual {v2, v3}, Landroid/app/Notification$Builder;->setShowWhen(Z)Landroid/app/Notification$Builder;

    move-result-object v2

    const/4 v5, 0x1

    .line 551
    invoke-virtual {v2, v5}, Landroid/app/Notification$Builder;->setOngoing(Z)Landroid/app/Notification$Builder;

    move-result-object v2

    const-string v6, "progress"

    .line 552
    invoke-virtual {v2, v6}, Landroid/app/Notification$Builder;->setCategory(Ljava/lang/String;)Landroid/app/Notification$Builder;

    move-result-object v2

    .line 553
    invoke-virtual {v2, v5}, Landroid/app/Notification$Builder;->setVisibility(I)Landroid/app/Notification$Builder;

    move-result-object v2

    .line 554
    invoke-virtual {v2, v4}, Landroid/app/Notification$Builder;->setColor(I)Landroid/app/Notification$Builder;

    move-result-object v2

    .line 555
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->openApp(Landroid/content/Context;)Landroid/app/PendingIntent;

    move-result-object p0

    invoke-virtual {v2, p0}, Landroid/app/Notification$Builder;->setContentIntent(Landroid/app/PendingIntent;)Landroid/app/Notification$Builder;

    move-result-object p0

    .line 556
    invoke-virtual {p0, v5}, Landroid/app/Notification$Builder;->setLocalOnly(Z)Landroid/app/Notification$Builder;

    .line 558
    invoke-virtual {p2, p1}, Landroid/app/Notification$Builder;->setCustomContentView(Landroid/widget/RemoteViews;)Landroid/app/Notification$Builder;

    .line 559
    invoke-virtual {p2, v0}, Landroid/app/Notification$Builder;->setCustomBigContentView(Landroid/widget/RemoteViews;)Landroid/app/Notification$Builder;

    .line 560
    new-instance p0, Landroid/app/Notification$DecoratedCustomViewStyle;

    invoke-direct {p0}, Landroid/app/Notification$DecoratedCustomViewStyle;-><init>()V

    invoke-virtual {p2, p0}, Landroid/app/Notification$Builder;->setStyle(Landroid/app/Notification$Style;)Landroid/app/Notification$Builder;

    .line 565
    sget p0, Landroid/os/Build$VERSION;->SDK_INT:I

    if-lt p0, v1, :cond_3

    invoke-virtual {p2, v5}, Landroid/app/Notification$Builder;->setOnlyAlertOnce(Z)Landroid/app/Notification$Builder;

    goto :goto_3

    .line 566
    :cond_3
    invoke-virtual {p2, v3}, Landroid/app/Notification$Builder;->setPriority(I)Landroid/app/Notification$Builder;

    .line 570
    :goto_3
    sget p0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 p1, 0x1f

    if-lt p0, p1, :cond_4

    .line 571
    invoke-virtual {p2, v5}, Landroid/app/Notification$Builder;->setForegroundServiceBehavior(I)Landroid/app/Notification$Builder;

    .line 573
    :cond_4
    invoke-virtual {p2}, Landroid/app/Notification$Builder;->build()Landroid/app/Notification;

    move-result-object p0

    return-object p0
.end method

.method static duck(Landroid/media/AudioManager;Landroid/media/AudioAttributes;)Ljava/lang/Object;
    .locals 4

    const/4 v0, 0x0

    if-nez p0, :cond_0

    return-object v0

    .line 754
    :cond_0
    :try_start_0
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1a

    const/4 v3, 0x3

    if-lt v1, v2, :cond_1

    .line 755
    new-instance v1, Landroid/media/AudioFocusRequest$Builder;

    invoke-direct {v1, v3}, Landroid/media/AudioFocusRequest$Builder;-><init>(I)V

    .line 756
    invoke-virtual {v1, p1}, Landroid/media/AudioFocusRequest$Builder;->setAudioAttributes(Landroid/media/AudioAttributes;)Landroid/media/AudioFocusRequest$Builder;

    move-result-object p1

    new-instance v1, Lch/duartesantos/opengym/RestAlert$$ExternalSyntheticLambda0;

    invoke-direct {v1}, Lch/duartesantos/opengym/RestAlert$$ExternalSyntheticLambda0;-><init>()V

    .line 757
    invoke-virtual {p1, v1}, Landroid/media/AudioFocusRequest$Builder;->setOnAudioFocusChangeListener(Landroid/media/AudioManager$OnAudioFocusChangeListener;)Landroid/media/AudioFocusRequest$Builder;

    move-result-object p1

    .line 758
    invoke-virtual {p1}, Landroid/media/AudioFocusRequest$Builder;->build()Landroid/media/AudioFocusRequest;

    move-result-object p1

    .line 759
    invoke-virtual {p0, p1}, Landroid/media/AudioManager;->requestAudioFocus(Landroid/media/AudioFocusRequest;)I

    return-object p1

    .line 762
    :cond_1
    new-instance p1, Lch/duartesantos/opengym/RestAlert$$ExternalSyntheticLambda1;

    invoke-direct {p1}, Lch/duartesantos/opengym/RestAlert$$ExternalSyntheticLambda1;-><init>()V

    .line 763
    invoke-virtual {p0, p1, v3, v3}, Landroid/media/AudioManager;->requestAudioFocus(Landroid/media/AudioManager$OnAudioFocusChangeListener;II)I
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object p1

    :catch_0
    return-object v0
.end method

.method private static ensureChannel(Landroid/content/Context;Landroid/app/NotificationManager;Ljava/lang/String;IIZ)V
    .locals 2

    .line 374
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-ge v0, v1, :cond_0

    goto :goto_0

    .line 375
    :cond_0
    invoke-virtual {p1, p2}, Landroid/app/NotificationManager;->getNotificationChannel(Ljava/lang/String;)Landroid/app/NotificationChannel;

    move-result-object v0

    if-eqz v0, :cond_1

    :goto_0
    return-void

    .line 376
    :cond_1
    new-instance v0, Landroid/app/NotificationChannel;

    if-eqz p5, :cond_2

    .line 377
    sget v1, Lch/duartesantos/opengym/R$string;->rest_channel_name:I

    goto :goto_1

    :cond_2
    sget v1, Lch/duartesantos/opengym/R$string;->rest_quiet_channel_name:I

    :goto_1
    invoke-virtual {p0, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, p2, v1, p3}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    .line 378
    sget p2, Lch/duartesantos/opengym/R$string;->rest_channel_desc:I

    invoke-virtual {p0, p2}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, p0}, Landroid/app/NotificationChannel;->setDescription(Ljava/lang/String;)V

    .line 379
    invoke-virtual {v0, p4}, Landroid/app/NotificationChannel;->setLockscreenVisibility(I)V

    const/4 p0, 0x0

    if-eqz p5, :cond_3

    const/4 p2, 0x1

    .line 381
    invoke-virtual {v0, p2}, Landroid/app/NotificationChannel;->enableVibration(Z)V

    .line 382
    sget-object p2, Lch/duartesantos/opengym/RestAlert;->VIBRATE:[J

    invoke-virtual {v0, p2}, Landroid/app/NotificationChannel;->setVibrationPattern([J)V

    goto :goto_2

    :cond_3
    const/4 p2, 0x0

    .line 384
    invoke-virtual {v0, p2}, Landroid/app/NotificationChannel;->enableVibration(Z)V

    .line 385
    invoke-virtual {v0, p0}, Landroid/app/NotificationChannel;->setVibrationPattern([J)V

    .line 389
    :goto_2
    invoke-virtual {v0, p0, p0}, Landroid/app/NotificationChannel;->setSound(Landroid/net/Uri;Landroid/media/AudioAttributes;)V

    .line 390
    invoke-virtual {p1, v0}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    return-void
.end method

.method private static ensureCountdownChannel(Landroid/content/Context;Landroid/app/NotificationManager;)V
    .locals 5

    .line 618
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-lt v0, v1, :cond_2

    sget-boolean v0, Lch/duartesantos/opengym/RestAlert;->countdownChannelReady:Z

    if-eqz v0, :cond_0

    goto :goto_0

    .line 619
    :cond_0
    const-string v0, "rest-countdown"

    invoke-virtual {p1, v0}, Landroid/app/NotificationManager;->getNotificationChannel(Ljava/lang/String;)Landroid/app/NotificationChannel;

    move-result-object v1

    const/4 v2, 0x1

    if-eqz v1, :cond_1

    sput-boolean v2, Lch/duartesantos/opengym/RestAlert;->countdownChannelReady:Z

    return-void

    .line 620
    :cond_1
    new-instance v1, Landroid/app/NotificationChannel;

    sget v3, Lch/duartesantos/opengym/R$string;->rest_countdown_channel_name:I

    .line 622
    invoke-virtual {p0, v3}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v3

    const/4 v4, 0x3

    invoke-direct {v1, v0, v3, v4}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    .line 624
    sget v0, Lch/duartesantos/opengym/R$string;->rest_channel_desc:I

    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v1, p0}, Landroid/app/NotificationChannel;->setDescription(Ljava/lang/String;)V

    .line 625
    invoke-virtual {v1, v2}, Landroid/app/NotificationChannel;->setLockscreenVisibility(I)V

    const/4 p0, 0x0

    .line 626
    invoke-virtual {v1, p0, p0}, Landroid/app/NotificationChannel;->setSound(Landroid/net/Uri;Landroid/media/AudioAttributes;)V

    const/4 p0, 0x0

    .line 627
    invoke-virtual {v1, p0}, Landroid/app/NotificationChannel;->enableVibration(Z)V

    .line 628
    invoke-virtual {p1, v1}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    .line 629
    sput-boolean v2, Lch/duartesantos/opengym/RestAlert;->countdownChannelReady:Z

    :cond_2
    :goto_0
    return-void
.end method

.method static exactAllowed(Landroid/content/Context;)Z
    .locals 1

    .line 304
    :try_start_0
    const-string v0, "alarm"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/AlarmManager;

    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->canExact(Landroid/app/AlarmManager;)Z

    move-result p0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return p0

    :catch_0
    const/4 p0, 0x0

    return p0
.end method

.method private static fillClock(Landroid/widget/RemoteViews;Ljava/lang/String;IIIZJ)V
    .locals 7

    .line 578
    sget v1, Lch/duartesantos/opengym/R$id;->rest_clock:I

    invoke-virtual {p0, v1, p1}, Landroid/widget/RemoteViews;->setTextViewText(ILjava/lang/CharSequence;)V

    .line 579
    sget v1, Lch/duartesantos/opengym/R$id;->rest_clock:I

    const/16 v2, 0x8

    const/4 v6, 0x0

    if-eqz p5, :cond_0

    move v3, v6

    goto :goto_0

    :cond_0
    move v3, v2

    :goto_0
    invoke-virtual {p0, v1, v3}, Landroid/widget/RemoteViews;->setViewVisibility(II)V

    .line 580
    sget v1, Lch/duartesantos/opengym/R$id;->rest_chrono:I

    if-eqz p5, :cond_1

    goto :goto_1

    :cond_1
    move v2, v6

    :goto_1
    invoke-virtual {p0, v1, v2}, Landroid/widget/RemoteViews;->setViewVisibility(II)V

    if-nez p5, :cond_2

    .line 582
    sget v1, Lch/duartesantos/opengym/R$id;->rest_chrono:I

    const/4 v4, 0x0

    const/4 v5, 0x1

    move-object v0, p0

    move-wide v2, p6

    invoke-virtual/range {v0 .. v5}, Landroid/widget/RemoteViews;->setChronometer(IJLjava/lang/String;Z)V

    .line 583
    sget v1, Lch/duartesantos/opengym/R$id;->rest_chrono:I

    const/4 v2, 0x1

    invoke-virtual {p0, v1, v2}, Landroid/widget/RemoteViews;->setChronometerCountDown(IZ)V

    goto :goto_2

    .line 585
    :cond_2
    sget v1, Lch/duartesantos/opengym/R$id;->rest_chrono:I

    const/4 v4, 0x0

    const/4 v5, 0x0

    const-wide/16 v2, 0x0

    move-object v0, p0

    invoke-virtual/range {v0 .. v5}, Landroid/widget/RemoteViews;->setChronometer(IJLjava/lang/String;Z)V

    .line 587
    :goto_2
    sget v1, Lch/duartesantos/opengym/R$id;->rest_bar:I

    invoke-virtual {p0, v1, p2, p3, v6}, Landroid/widget/RemoteViews;->setProgressBar(IIIZ)V

    .line 588
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1f

    if-lt v1, v2, :cond_3

    .line 589
    sget v1, Lch/duartesantos/opengym/R$id;->rest_bar:I

    const-string v2, "setProgressTintList"

    invoke-static {p4}, Landroid/content/res/ColorStateList;->valueOf(I)Landroid/content/res/ColorStateList;

    move-result-object v3

    invoke-virtual {p0, v1, v2, v3}, Landroid/widget/RemoteViews;->setColorStateList(ILjava/lang/String;Landroid/content/res/ColorStateList;)V

    :cond_3
    return-void
.end method

.method public static fire(Landroid/content/Context;Landroid/content/Intent;)V
    .locals 5

    .line 253
    const-string v0, "at"

    const-wide/16 v1, 0x0

    invoke-virtual {p1, v0, v1, v2}, Landroid/content/Intent;->getLongExtra(Ljava/lang/String;J)J

    move-result-wide v0

    invoke-static {v0, v1}, Lch/duartesantos/opengym/RestAlert;->claim(J)Z

    move-result v0

    if-nez v0, :cond_0

    goto/16 :goto_2

    :cond_0
    const/4 v0, 0x1

    const/4 v1, 0x0

    .line 256
    :try_start_0
    const-string v2, "power"

    invoke-virtual {p0, v2}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroid/os/PowerManager;

    .line 257
    const-string v3, "opengym:rest"

    invoke-virtual {v2, v0, v3}, Landroid/os/PowerManager;->newWakeLock(ILjava/lang/String;)Landroid/os/PowerManager$WakeLock;

    move-result-object v1

    const-wide/16 v2, 0x2710

    .line 258
    invoke-virtual {v1, v2, v3}, Landroid/os/PowerManager$WakeLock;->acquire(J)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 265
    :catch_0
    :try_start_1
    invoke-static {}, Lch/duartesantos/opengym/RestAlertPlugin;->appInFront()Z

    move-result v2

    if-eqz v2, :cond_1

    .line 266
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->stopCountdown(Landroid/content/Context;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    if-eqz v1, :cond_6

    .line 291
    invoke-virtual {v1}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result p0

    if-eqz p0, :cond_6

    :goto_0
    invoke-virtual {v1}, Landroid/os/PowerManager$WakeLock;->release()V

    goto :goto_2

    .line 269
    :cond_1
    :try_start_2
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->pokeScreen(Landroid/content/Context;)V

    .line 270
    const-string v2, "vibrate"

    invoke-virtual {p1, v2, v0}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v2

    const/4 v3, 0x0

    if-eqz v2, :cond_2

    .line 271
    const-string v4, "alarmBuzz"

    invoke-virtual {p1, v4, v3}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v4

    if-eqz v4, :cond_2

    move v3, v0

    .line 272
    :cond_2
    invoke-static {p0, p1, v3}, Lch/duartesantos/opengym/RestAlert;->showNotification(Landroid/content/Context;Landroid/content/Intent;Z)Z

    move-result v4

    if-eqz v3, :cond_3

    .line 275
    sget-object v2, Lch/duartesantos/opengym/RestAlert;->VIBRATE:[J

    invoke-static {p0, v2}, Lch/duartesantos/opengym/RestAlert;->buzz(Landroid/content/Context;[J)V

    goto :goto_1

    :cond_3
    if-nez v4, :cond_4

    if-eqz v2, :cond_4

    .line 277
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->vibrateFallback(Landroid/content/Context;)V

    .line 280
    :cond_4
    :goto_1
    const-string v2, "sound"

    invoke-virtual {p1, v2, v0}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v0

    if-eqz v0, :cond_5

    .line 281
    invoke-static {p1}, Lch/duartesantos/opengym/RestAlert;->toneOf(Landroid/content/Intent;)Ljava/lang/String;

    move-result-object v0

    invoke-static {p0, v0}, Lch/duartesantos/opengym/RestAlert;->playSound(Landroid/content/Context;Ljava/lang/String;)V

    .line 283
    :cond_5
    invoke-static {p0, p1}, Lch/duartesantos/opengym/RestAlert;->chainNext(Landroid/content/Context;Landroid/content/Intent;)V

    .line 289
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->stopCountdown(Landroid/content/Context;)V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    if-eqz v1, :cond_6

    .line 291
    invoke-virtual {v1}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result p0

    if-eqz p0, :cond_6

    goto :goto_0

    :cond_6
    :goto_2
    return-void

    :catchall_0
    move-exception p0

    if-eqz v1, :cond_7

    invoke-virtual {v1}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result p1

    if-eqz p1, :cond_7

    invoke-virtual {v1}, Landroid/os/PowerManager$WakeLock;->release()V

    .line 292
    :cond_7
    throw p0
.end method

.method static fireFromCountdown(Landroid/content/Context;J)V
    .locals 3

    const/16 v0, 0x2a

    .line 230
    invoke-static {p0, v0}, Lch/duartesantos/opengym/RestAlert;->cancelAlarmOnly(Landroid/content/Context;I)V

    .line 231
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->alarmIntent(Landroid/content/Context;)Landroid/content/Intent;

    move-result-object v1

    .line 232
    const-string v2, "id"

    invoke-virtual {v1, v2, v0}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 233
    const-string v0, "title"

    sget-object v2, Lch/duartesantos/opengym/RestAlert;->lastAlertTitle:Ljava/lang/String;

    invoke-virtual {v1, v0, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 234
    const-string v0, "sound"

    sget-boolean v2, Lch/duartesantos/opengym/RestAlert;->lastSound:Z

    invoke-virtual {v1, v0, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 235
    const-string v0, "tone"

    sget-object v2, Lch/duartesantos/opengym/RestAlert;->lastTone:Ljava/lang/String;

    invoke-virtual {v1, v0, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 236
    const-string v0, "vibrate"

    sget-boolean v2, Lch/duartesantos/opengym/RestAlert;->lastVibrate:Z

    invoke-virtual {v1, v0, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 237
    const-string v0, "alarmBuzz"

    sget-boolean v2, Lch/duartesantos/opengym/RestAlert;->lastAlarmBuzz:Z

    invoke-virtual {v1, v0, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 238
    const-string v0, "channelId"

    sget-object v2, Lch/duartesantos/opengym/RestAlert;->lastChannel:Ljava/lang/String;

    invoke-virtual {v1, v0, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 239
    const-string v0, "at"

    invoke-virtual {v1, v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;J)Landroid/content/Intent;

    .line 240
    const-string p1, "cues"

    sget-object p2, Lch/duartesantos/opengym/RestAlert;->lastCues:Ljava/lang/String;

    invoke-virtual {v1, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 241
    new-instance p1, Ljava/lang/Thread;

    new-instance p2, Lch/duartesantos/opengym/RestAlert$$ExternalSyntheticLambda3;

    invoke-direct {p2, p0, v1}, Lch/duartesantos/opengym/RestAlert$$ExternalSyntheticLambda3;-><init>(Landroid/content/Context;Landroid/content/Intent;)V

    const-string p0, "opengym-rest"

    invoke-direct {p1, p2, p0}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;Ljava/lang/String;)V

    invoke-virtual {p1}, Ljava/lang/Thread;->start()V

    return-void
.end method

.method static hasCues()Z
    .locals 2

    .line 144
    sget-object v0, Lch/duartesantos/opengym/RestAlert;->lastCues:Ljava/lang/String;

    if-eqz v0, :cond_0

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    const/4 v1, 0x2

    if-le v0, v1, :cond_0

    const/4 v0, 0x1

    return v0

    :cond_0
    const/4 v0, 0x0

    return v0
.end method

.method private static importanceOf(Ljava/lang/String;)I
    .locals 1

    .line 400
    const-string v0, "max"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    const/4 p0, 0x5

    return p0

    .line 401
    :cond_0
    const-string v0, "low"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_1

    const/4 p0, 0x2

    return p0

    .line 402
    :cond_1
    const-string v0, "min"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_2

    const/4 p0, 0x1

    return p0

    .line 403
    :cond_2
    const-string v0, "default"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_3

    const/4 p0, 0x3

    return p0

    :cond_3
    const/4 p0, 0x4

    return p0
.end method

.method static synthetic lambda$duck$2(I)V
    .locals 0

    return-void
.end method

.method static synthetic lambda$duck$3(I)V
    .locals 0

    return-void
.end method

.method static synthetic lambda$fireFromCountdown$0(Landroid/content/Context;Landroid/content/Intent;)V
    .locals 0

    .line 241
    invoke-static {p0, p1}, Lch/duartesantos/opengym/RestAlert;->fire(Landroid/content/Context;Landroid/content/Intent;)V

    return-void
.end method

.method static synthetic lambda$playNow$1(Landroid/content/Context;Ljava/lang/String;)V
    .locals 0

    .line 639
    invoke-static {p0, p1}, Lch/duartesantos/opengym/RestAlert;->playSound(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method private static openApp(Landroid/content/Context;)Landroid/app/PendingIntent;
    .locals 3

    .line 394
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lch/duartesantos/opengym/MainActivity;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const/high16 v1, 0x34000000

    .line 395
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setFlags(I)Landroid/content/Intent;

    const/16 v1, 0x2b

    const/high16 v2, 0xc000000

    .line 396
    invoke-static {p0, v1, v0, v2}, Landroid/app/PendingIntent;->getActivity(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object p0

    return-object p0
.end method

.method private static playClip(Landroid/content/Context;[S)V
    .locals 13

    .line 669
    const-string v0, "openGym"

    .line 0
    const-string v1, "rest tone: stream write returned "

    const-string v2, "rest tone: write returned "

    const/4 v3, 0x0

    .line 673
    :try_start_0
    array-length v4, p1

    const/4 v5, 0x2

    mul-int/2addr v4, v5

    const/16 v6, 0x5622

    const/4 v7, 0x4

    .line 674
    invoke-static {v6, v7, v5}, Landroid/media/AudioTrack;->getMinBufferSize(III)I

    move-result v6

    const/4 v8, 0x0

    const/4 v9, 0x1

    if-le v6, v4, :cond_0

    .line 676
    div-int/lit8 v4, v6, 0x2

    add-int/2addr v4, v9

    new-array v10, v4, [S

    .line 677
    array-length v11, p1

    invoke-static {p1, v8, v10, v8, v11}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    mul-int/2addr v4, v5

    move-object p1, v10

    .line 681
    :cond_0
    new-instance v10, Landroid/media/AudioAttributes$Builder;

    invoke-direct {v10}, Landroid/media/AudioAttributes$Builder;-><init>()V

    .line 682
    invoke-virtual {v10, v9}, Landroid/media/AudioAttributes$Builder;->setUsage(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v10

    .line 683
    invoke-virtual {v10, v7}, Landroid/media/AudioAttributes$Builder;->setContentType(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v7

    .line 684
    invoke-virtual {v7}, Landroid/media/AudioAttributes$Builder;->build()Landroid/media/AudioAttributes;

    move-result-object v7

    .line 685
    invoke-static {v7, v4, v8}, Lch/duartesantos/opengym/RestAlert;->buildTrack(Landroid/media/AudioAttributes;II)Landroid/media/AudioTrack;

    move-result-object v4
    :try_end_0
    .catch Ljava/lang/InterruptedException; {:try_start_0 .. :try_end_0} :catch_10
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_d
    .catchall {:try_start_0 .. :try_end_0} :catchall_2

    .line 690
    :try_start_1
    invoke-virtual {v4}, Landroid/media/AudioTrack;->getState()I

    move-result v10

    if-eq v10, v9, :cond_1

    .line 691
    const-string v10, "rest tone: static track refused, streaming it"

    invoke-static {v0, v10}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I

    .line 692
    invoke-virtual {v4}, Landroid/media/AudioTrack;->release()V

    mul-int/2addr v6, v5

    const/16 v5, 0x2000

    .line 693
    invoke-static {v6, v5}, Ljava/lang/Math;->max(II)I

    move-result v5

    invoke-static {v7, v5, v9}, Lch/duartesantos/opengym/RestAlert;->buildTrack(Landroid/media/AudioAttributes;II)Landroid/media/AudioTrack;

    move-result-object v4

    move v5, v9

    goto :goto_0

    :cond_1
    move v5, v8

    .line 697
    :goto_0
    invoke-virtual {v4}, Landroid/media/AudioTrack;->getState()I

    move-result v6

    if-eq v6, v9, :cond_3

    const-string p0, "rest tone: track not initialized"

    invoke-static {v0, p0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I
    :try_end_1
    .catch Ljava/lang/InterruptedException; {:try_start_1 .. :try_end_1} :catch_c
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_b
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    if-eqz v4, :cond_2

    .line 728
    :try_start_2
    invoke-virtual {v4}, Landroid/media/AudioTrack;->stop()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    .line 729
    :catch_0
    :try_start_3
    invoke-virtual {v4}, Landroid/media/AudioTrack;->release()V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_1

    .line 730
    :catch_1
    sget-object p0, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    if-ne p0, v4, :cond_2

    sput-object v3, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    .line 732
    :cond_2
    invoke-static {v3, v3}, Lch/duartesantos/opengym/RestAlert;->unduck(Landroid/media/AudioManager;Ljava/lang/Object;)V

    return-void

    .line 698
    :cond_3
    :try_start_4
    array-length v6, p1

    if-nez v5, :cond_5

    .line 700
    array-length v6, p1

    invoke-virtual {v4, p1, v8, v6}, Landroid/media/AudioTrack;->write([SII)I

    move-result v6

    if-gtz v6, :cond_5

    .line 701
    new-instance p0, Ljava/lang/StringBuilder;

    invoke-direct {p0, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p0, v6}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-static {v0, p0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I
    :try_end_4
    .catch Ljava/lang/InterruptedException; {:try_start_4 .. :try_end_4} :catch_c
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_b
    .catchall {:try_start_4 .. :try_end_4} :catchall_1

    if-eqz v4, :cond_4

    .line 728
    :try_start_5
    invoke-virtual {v4}, Landroid/media/AudioTrack;->stop()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_2

    .line 729
    :catch_2
    :try_start_6
    invoke-virtual {v4}, Landroid/media/AudioTrack;->release()V
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_6} :catch_3

    .line 730
    :catch_3
    sget-object p0, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    if-ne p0, v4, :cond_4

    sput-object v3, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    .line 732
    :cond_4
    invoke-static {v3, v3}, Lch/duartesantos/opengym/RestAlert;->unduck(Landroid/media/AudioManager;Ljava/lang/Object;)V

    return-void

    :cond_5
    const/high16 v2, 0x3f800000    # 1.0f

    .line 703
    :try_start_7
    invoke-virtual {v4, v2}, Landroid/media/AudioTrack;->setVolume(F)I

    .line 704
    const-string v2, "audio"

    invoke-virtual {p0, v2}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/media/AudioManager;
    :try_end_7
    .catch Ljava/lang/InterruptedException; {:try_start_7 .. :try_end_7} :catch_c
    .catch Ljava/lang/Exception; {:try_start_7 .. :try_end_7} :catch_b
    .catchall {:try_start_7 .. :try_end_7} :catchall_1

    .line 705
    :try_start_8
    invoke-static {p0, v7}, Lch/duartesantos/opengym/RestAlert;->duck(Landroid/media/AudioManager;Landroid/media/AudioAttributes;)Ljava/lang/Object;

    move-result-object v2
    :try_end_8
    .catch Ljava/lang/InterruptedException; {:try_start_8 .. :try_end_8} :catch_a
    .catch Ljava/lang/Exception; {:try_start_8 .. :try_end_8} :catch_9
    .catchall {:try_start_8 .. :try_end_8} :catchall_0

    .line 706
    :try_start_9
    invoke-static {}, Lch/duartesantos/opengym/RestAlert;->stopCurrent()V

    .line 707
    sput-object v4, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    .line 708
    invoke-virtual {v4}, Landroid/media/AudioTrack;->play()V

    if-eqz v5, :cond_7

    .line 711
    array-length v5, p1

    invoke-virtual {v4, p1, v8, v5}, Landroid/media/AudioTrack;->write([SII)I

    move-result p1

    if-gtz p1, :cond_7

    .line 712
    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {v0, p1}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I
    :try_end_9
    .catch Ljava/lang/InterruptedException; {:try_start_9 .. :try_end_9} :catch_11
    .catch Ljava/lang/Exception; {:try_start_9 .. :try_end_9} :catch_8
    .catchall {:try_start_9 .. :try_end_9} :catchall_4

    if-eqz v4, :cond_6

    .line 728
    :try_start_a
    invoke-virtual {v4}, Landroid/media/AudioTrack;->stop()V
    :try_end_a
    .catch Ljava/lang/Exception; {:try_start_a .. :try_end_a} :catch_4

    .line 729
    :catch_4
    :try_start_b
    invoke-virtual {v4}, Landroid/media/AudioTrack;->release()V
    :try_end_b
    .catch Ljava/lang/Exception; {:try_start_b .. :try_end_b} :catch_5

    .line 730
    :catch_5
    sget-object p1, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    if-ne p1, v4, :cond_6

    sput-object v3, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    .line 732
    :cond_6
    invoke-static {p0, v2}, Lch/duartesantos/opengym/RestAlert;->unduck(Landroid/media/AudioManager;Ljava/lang/Object;)V

    return-void

    :cond_7
    int-to-long v7, v6

    const-wide/16 v9, 0x3e8

    mul-long/2addr v7, v9

    const-wide/16 v9, 0x5622

    .line 714
    :try_start_c
    div-long/2addr v7, v9

    .line 715
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v9

    add-long/2addr v9, v7

    const-wide/16 v7, 0xbb8

    add-long/2addr v9, v7

    .line 716
    :goto_1
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v7

    cmp-long p1, v7, v9

    if-gez p1, :cond_8

    .line 717
    invoke-virtual {v4}, Landroid/media/AudioTrack;->getPlayState()I

    move-result p1

    const/4 v1, 0x3

    if-ne p1, v1, :cond_8

    .line 718
    invoke-virtual {v4}, Landroid/media/AudioTrack;->getPlaybackHeadPosition()I

    move-result p1

    if-ge p1, v6, :cond_8

    const-wide/16 v7, 0x19

    .line 719
    invoke-static {v7, v8}, Ljava/lang/Thread;->sleep(J)V
    :try_end_c
    .catch Ljava/lang/InterruptedException; {:try_start_c .. :try_end_c} :catch_11
    .catch Ljava/lang/Exception; {:try_start_c .. :try_end_c} :catch_8
    .catchall {:try_start_c .. :try_end_c} :catchall_4

    goto :goto_1

    :cond_8
    if-eqz v4, :cond_a

    .line 728
    :try_start_d
    invoke-virtual {v4}, Landroid/media/AudioTrack;->stop()V
    :try_end_d
    .catch Ljava/lang/Exception; {:try_start_d .. :try_end_d} :catch_6

    .line 729
    :catch_6
    :try_start_e
    invoke-virtual {v4}, Landroid/media/AudioTrack;->release()V
    :try_end_e
    .catch Ljava/lang/Exception; {:try_start_e .. :try_end_e} :catch_7

    .line 730
    :catch_7
    sget-object p1, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    if-ne p1, v4, :cond_a

    goto/16 :goto_4

    :catch_8
    move-exception p1

    move-object v12, p1

    move-object p1, p0

    move-object p0, v12

    goto :goto_2

    :catchall_0
    move-exception p1

    move-object v2, p1

    move-object p1, p0

    move-object p0, v2

    move-object v2, v3

    goto/16 :goto_6

    :catch_9
    move-exception p1

    move-object v2, p1

    move-object p1, p0

    move-object p0, v2

    move-object v2, v3

    goto :goto_2

    :catch_a
    move-object v2, v3

    goto :goto_3

    :catchall_1
    move-exception p0

    move-object p1, v3

    move-object v2, p1

    goto :goto_6

    :catch_b
    move-exception p0

    move-object p1, v3

    move-object v2, p1

    goto :goto_2

    :catch_c
    move-object p0, v3

    move-object v2, p0

    goto :goto_3

    :catchall_2
    move-exception p0

    move-object p1, v3

    move-object v2, p1

    move-object v4, v2

    goto :goto_6

    :catch_d
    move-exception p0

    move-object p1, v3

    move-object v2, p1

    move-object v4, v2

    .line 724
    :goto_2
    :try_start_f
    const-string v1, "rest tone failed"

    invoke-static {v0, v1, p0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I
    :try_end_f
    .catchall {:try_start_f .. :try_end_f} :catchall_3

    if-eqz v4, :cond_9

    .line 728
    :try_start_10
    invoke-virtual {v4}, Landroid/media/AudioTrack;->stop()V
    :try_end_10
    .catch Ljava/lang/Exception; {:try_start_10 .. :try_end_10} :catch_e

    .line 729
    :catch_e
    :try_start_11
    invoke-virtual {v4}, Landroid/media/AudioTrack;->release()V
    :try_end_11
    .catch Ljava/lang/Exception; {:try_start_11 .. :try_end_11} :catch_f

    .line 730
    :catch_f
    sget-object p0, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    if-ne p0, v4, :cond_9

    sput-object v3, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    .line 732
    :cond_9
    invoke-static {p1, v2}, Lch/duartesantos/opengym/RestAlert;->unduck(Landroid/media/AudioManager;Ljava/lang/Object;)V

    goto :goto_5

    :catchall_3
    move-exception p0

    goto :goto_6

    :catch_10
    move-object p0, v3

    move-object v2, p0

    move-object v4, v2

    .line 722
    :catch_11
    :goto_3
    :try_start_12
    invoke-static {}, Ljava/lang/Thread;->currentThread()Ljava/lang/Thread;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Thread;->interrupt()V
    :try_end_12
    .catchall {:try_start_12 .. :try_end_12} :catchall_4

    if-eqz v4, :cond_a

    .line 728
    :try_start_13
    invoke-virtual {v4}, Landroid/media/AudioTrack;->stop()V
    :try_end_13
    .catch Ljava/lang/Exception; {:try_start_13 .. :try_end_13} :catch_12

    .line 729
    :catch_12
    :try_start_14
    invoke-virtual {v4}, Landroid/media/AudioTrack;->release()V
    :try_end_14
    .catch Ljava/lang/Exception; {:try_start_14 .. :try_end_14} :catch_13

    .line 730
    :catch_13
    sget-object p1, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    if-ne p1, v4, :cond_a

    :goto_4
    sput-object v3, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    .line 732
    :cond_a
    invoke-static {p0, v2}, Lch/duartesantos/opengym/RestAlert;->unduck(Landroid/media/AudioManager;Ljava/lang/Object;)V

    :goto_5
    return-void

    :catchall_4
    move-exception p1

    move-object v12, p1

    move-object p1, p0

    move-object p0, v12

    :goto_6
    if-eqz v4, :cond_b

    .line 728
    :try_start_15
    invoke-virtual {v4}, Landroid/media/AudioTrack;->stop()V
    :try_end_15
    .catch Ljava/lang/Exception; {:try_start_15 .. :try_end_15} :catch_14

    .line 729
    :catch_14
    :try_start_16
    invoke-virtual {v4}, Landroid/media/AudioTrack;->release()V
    :try_end_16
    .catch Ljava/lang/Exception; {:try_start_16 .. :try_end_16} :catch_15

    .line 730
    :catch_15
    sget-object v0, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    if-ne v0, v4, :cond_b

    sput-object v3, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    .line 732
    :cond_b
    invoke-static {p1, v2}, Lch/duartesantos/opengym/RestAlert;->unduck(Landroid/media/AudioManager;Ljava/lang/Object;)V

    .line 733
    throw p0
.end method

.method static playNow(Landroid/content/Context;Ljava/lang/String;)V
    .locals 2

    .line 639
    new-instance v0, Ljava/lang/Thread;

    new-instance v1, Lch/duartesantos/opengym/RestAlert$$ExternalSyntheticLambda2;

    invoke-direct {v1, p0, p1}, Lch/duartesantos/opengym/RestAlert$$ExternalSyntheticLambda2;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    const-string p0, "opengym-tone"

    invoke-direct {v0, v1, p0}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/lang/Thread;->start()V

    return-void
.end method

.method private static playSound(Landroid/content/Context;Ljava/lang/String;)V
    .locals 0

    .line 643
    invoke-static {p1}, Lch/duartesantos/opengym/RestTone;->render(Ljava/lang/String;)[S

    move-result-object p1

    invoke-static {p0, p1}, Lch/duartesantos/opengym/RestAlert;->playClip(Landroid/content/Context;[S)V

    return-void
.end method

.method private static pokeScreen(Landroid/content/Context;)V
    .locals 2

    .line 320
    :try_start_0
    const-string v0, "power"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/os/PowerManager;

    .line 321
    const-string v0, "opengym:rest-screen"

    const v1, 0x10000006

    invoke-virtual {p0, v1, v0}, Landroid/os/PowerManager;->newWakeLock(ILjava/lang/String;)Landroid/os/PowerManager$WakeLock;

    move-result-object p0

    const-wide/16 v0, 0xbb8

    .line 324
    invoke-virtual {p0, v0, v1}, Landroid/os/PowerManager$WakeLock;->acquire(J)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method public static schedule(Landroid/content/Context;JILjava/lang/String;ZLjava/lang/String;ZZLjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/String;J)V
    .locals 18

    .line 86
    const-string v16, ""

    const/16 v17, 0x1

    move-object/from16 v0, p0

    move-wide/from16 v1, p1

    move/from16 v3, p3

    move-object/from16 v4, p4

    move/from16 v5, p5

    move-object/from16 v6, p6

    move/from16 v7, p7

    move/from16 v8, p8

    move-object/from16 v9, p9

    move-object/from16 v10, p10

    move-object/from16 v11, p11

    move/from16 v12, p12

    move-object/from16 v13, p13

    move-wide/from16 v14, p14

    invoke-static/range {v0 .. v17}, Lch/duartesantos/opengym/RestAlert;->schedule(Landroid/content/Context;JILjava/lang/String;ZLjava/lang/String;ZZLjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/String;JLjava/lang/String;Z)V

    return-void
.end method

.method public static schedule(Landroid/content/Context;JILjava/lang/String;ZLjava/lang/String;ZZLjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/String;JLjava/lang/String;Z)V
    .locals 15

    move-wide/from16 v6, p1

    move/from16 v1, p3

    move/from16 v8, p5

    move/from16 v9, p7

    const/4 v2, 0x1

    const/4 v3, 0x0

    if-eqz v9, :cond_0

    if-eqz p8, :cond_0

    move v10, v2

    goto :goto_0

    :cond_0
    move v10, v3

    :goto_0
    move-object/from16 v4, p9

    .line 101
    invoke-static {v4, v9}, Lch/duartesantos/opengym/RestAlert;->channelFor(Ljava/lang/String;Z)Ljava/lang/String;

    move-result-object v11

    .line 102
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->alarmIntent(Landroid/content/Context;)Landroid/content/Intent;

    move-result-object v4

    .line 103
    const-string v5, "id"

    invoke-virtual {v4, v5, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 104
    const-string v12, ""

    if-nez p4, :cond_1

    move-object v5, v12

    goto :goto_1

    :cond_1
    move-object/from16 v5, p4

    :goto_1
    const-string v13, "title"

    invoke-virtual {v4, v13, v5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 105
    const-string v5, "sound"

    invoke-virtual {v4, v5, v8}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 106
    const-string v13, "chime"

    if-nez p6, :cond_2

    move-object v5, v13

    goto :goto_2

    :cond_2
    move-object/from16 v5, p6

    :goto_2
    const-string v14, "tone"

    invoke-virtual {v4, v14, v5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 107
    const-string v5, "vibrate"

    invoke-virtual {v4, v5, v9}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 108
    const-string v5, "alarmBuzz"

    invoke-virtual {v4, v5, v10}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 109
    const-string v5, "channelId"

    invoke-virtual {v4, v5, v11}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    if-nez p10, :cond_3

    .line 110
    const-string v5, "public"

    goto :goto_3

    :cond_3
    move-object/from16 v5, p10

    :goto_3
    const-string v14, "visibility"

    invoke-virtual {v4, v14, v5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    if-nez p11, :cond_4

    .line 111
    const-string v5, "high"

    goto :goto_4

    :cond_4
    move-object/from16 v5, p11

    :goto_4
    const-string v14, "importance"

    invoke-virtual {v4, v14, v5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 112
    const-string v5, "localOnly"

    move/from16 v14, p12

    invoke-virtual {v4, v5, v14}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 113
    const-string v5, "at"

    invoke-virtual {v4, v5, v6, v7}, Landroid/content/Intent;->putExtra(Ljava/lang/String;J)Landroid/content/Intent;

    if-nez p16, :cond_5

    move-object v5, v12

    goto :goto_5

    :cond_5
    move-object/from16 v5, p16

    .line 114
    :goto_5
    const-string v14, "cues"

    invoke-virtual {v4, v14, v5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const/high16 v5, 0xc000000

    .line 115
    invoke-static {p0, v1, v4, v5}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v1

    .line 116
    const-string v4, "alarm"

    invoke-virtual {p0, v4}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Landroid/app/AlarmManager;

    .line 117
    invoke-static {v4}, Lch/duartesantos/opengym/RestAlert;->canExact(Landroid/app/AlarmManager;)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 119
    :try_start_0
    invoke-virtual {v4, v3, v6, v7, v1}, Landroid/app/AlarmManager;->setExactAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V

    goto :goto_6

    .line 120
    :cond_6
    invoke-virtual {v4, v3, v6, v7, v1}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_6

    .line 122
    :catch_0
    invoke-virtual {v4, v3, v6, v7, v1}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V

    move v5, v3

    :goto_6
    if-nez v5, :cond_7

    .line 125
    const-string v1, "openGym"

    const-string v4, "exact alarms not allowed; the rest countdown sounds the end itself"

    invoke-static {v1, v4}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I

    .line 126
    :cond_7
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v4, 0x1a

    if-lt v1, v4, :cond_a

    .line 127
    const-string v1, "notification"

    invoke-virtual {p0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/app/NotificationManager;

    if-eqz v10, :cond_8

    .line 128
    const-string v4, "rest-over-quiet"

    goto :goto_7

    :cond_8
    move-object v4, v11

    .line 129
    :goto_7
    invoke-static/range {p11 .. p11}, Lch/duartesantos/opengym/RestAlert;->importanceOf(Ljava/lang/String;)I

    move-result v5

    invoke-static/range {p10 .. p10}, Lch/duartesantos/opengym/RestAlert;->visibilityOf(Ljava/lang/String;)I

    move-result v14

    if-nez v10, :cond_9

    if-eqz v9, :cond_9

    move v3, v5

    move v5, v2

    goto :goto_8

    :cond_9
    move v0, v5

    move v5, v3

    move v3, v0

    :goto_8
    move-object v0, p0

    move-object v2, v4

    move v4, v14

    invoke-static/range {v0 .. v5}, Lch/duartesantos/opengym/RestAlert;->ensureChannel(Landroid/content/Context;Landroid/app/NotificationManager;Ljava/lang/String;IIZ)V

    :cond_a
    if-nez p4, :cond_b

    .line 131
    const-string v0, "Rest over"

    goto :goto_9

    :cond_b
    move-object/from16 v0, p4

    :goto_9
    sput-object v0, Lch/duartesantos/opengym/RestAlert;->lastAlertTitle:Ljava/lang/String;

    .line 132
    sput-boolean v8, Lch/duartesantos/opengym/RestAlert;->lastSound:Z

    if-nez p6, :cond_c

    goto :goto_a

    :cond_c
    move-object/from16 v13, p6

    .line 133
    :goto_a
    sput-object v13, Lch/duartesantos/opengym/RestAlert;->lastTone:Ljava/lang/String;

    .line 134
    sput-boolean v9, Lch/duartesantos/opengym/RestAlert;->lastVibrate:Z

    .line 135
    sput-boolean v10, Lch/duartesantos/opengym/RestAlert;->lastAlarmBuzz:Z

    .line 136
    sput-object v11, Lch/duartesantos/opengym/RestAlert;->lastChannel:Ljava/lang/String;

    if-nez p16, :cond_d

    goto :goto_b

    :cond_d
    move-object/from16 v12, p16

    .line 137
    :goto_b
    sput-object v12, Lch/duartesantos/opengym/RestAlert;->lastCues:Ljava/lang/String;

    if-eqz p17, :cond_e

    move-object/from16 p3, p0

    move-object/from16 p8, p13

    move-wide/from16 p6, p14

    move-wide/from16 p4, v6

    .line 138
    invoke-static/range {p3 .. p8}, Lch/duartesantos/opengym/RestAlert;->startCountdown(Landroid/content/Context;JJLjava/lang/String;)V

    goto :goto_c

    .line 139
    :cond_e
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->stopCountdown(Landroid/content/Context;)V

    :goto_c
    return-void
.end method

.method public static setAccentColor(II)V
    .locals 0

    .line 200
    sput p0, Lch/duartesantos/opengym/RestAlert;->lastAccent:I

    .line 201
    sput p1, Lch/duartesantos/opengym/RestAlert;->lastInk:I

    return-void
.end method

.method public static setLabels(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 1

    if-eqz p0, :cond_0

    .line 205
    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_0

    sput-object p0, Lch/duartesantos/opengym/RestAlert;->labPause:Ljava/lang/String;

    :cond_0
    if-eqz p1, :cond_1

    .line 206
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    if-nez p0, :cond_1

    sput-object p1, Lch/duartesantos/opengym/RestAlert;->labResume:Ljava/lang/String;

    :cond_1
    if-eqz p2, :cond_2

    .line 207
    invoke-virtual {p2}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    if-nez p0, :cond_2

    sput-object p2, Lch/duartesantos/opengym/RestAlert;->labMinus:Ljava/lang/String;

    :cond_2
    if-eqz p3, :cond_3

    .line 208
    invoke-virtual {p3}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    if-nez p0, :cond_3

    sput-object p3, Lch/duartesantos/opengym/RestAlert;->labPlus:Ljava/lang/String;

    :cond_3
    if-eqz p4, :cond_4

    .line 209
    invoke-virtual {p4}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    if-nez p0, :cond_4

    sput-object p4, Lch/duartesantos/opengym/RestAlert;->labSkip:Ljava/lang/String;

    :cond_4
    return-void
.end method

.method private static showNotification(Landroid/content/Context;Landroid/content/Intent;Z)Z
    .locals 10

    .line 330
    const-string v0, "title"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_0

    .line 331
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_1

    :cond_0
    const-string v0, "Rest\u2019s over. Next set!"

    .line 333
    :cond_1
    const-string v1, "vibrate"

    const/4 v2, 0x1

    invoke-virtual {p1, v1, v2}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v1

    const/4 v3, 0x0

    if-eqz v1, :cond_2

    if-nez p2, :cond_2

    move v9, v2

    goto :goto_0

    :cond_2
    move v9, v3

    .line 334
    :goto_0
    const-string p2, "channelId"

    invoke-virtual {p1, p2}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-static {p2, v9}, Lch/duartesantos/opengym/RestAlert;->channelFor(Ljava/lang/String;Z)Ljava/lang/String;

    move-result-object v6

    .line 335
    const-string p2, "id"

    const/16 v1, 0x2a

    invoke-virtual {p1, p2, v1}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result p2

    .line 336
    const-string v1, "localOnly"

    invoke-virtual {p1, v1, v3}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v1

    .line 337
    const-string v4, "visibility"

    invoke-virtual {p1, v4}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Lch/duartesantos/opengym/RestAlert;->visibilityOf(Ljava/lang/String;)I

    move-result v8

    .line 338
    const-string v4, "notification"

    invoke-virtual {p0, v4}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v4

    move-object v5, v4

    check-cast v5, Landroid/app/NotificationManager;

    .line 339
    invoke-virtual {v5}, Landroid/app/NotificationManager;->areNotificationsEnabled()Z

    move-result v4

    if-nez v4, :cond_3

    return v3

    .line 340
    :cond_3
    const-string v4, "importance"

    invoke-virtual {p1, v4}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lch/duartesantos/opengym/RestAlert;->importanceOf(Ljava/lang/String;)I

    move-result v7

    move-object v4, p0

    invoke-static/range {v4 .. v9}, Lch/duartesantos/opengym/RestAlert;->ensureChannel(Landroid/content/Context;Landroid/app/NotificationManager;Ljava/lang/String;IIZ)V

    .line 341
    sget p0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 p1, 0x1a

    if-lt p0, p1, :cond_4

    .line 342
    new-instance p0, Landroid/app/Notification$Builder;

    invoke-direct {p0, v4, v6}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_1

    .line 343
    :cond_4
    new-instance p0, Landroid/app/Notification$Builder;

    invoke-direct {p0, v4}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;)V

    .line 344
    :goto_1
    sget v6, Lch/duartesantos/opengym/R$drawable;->ic_stat_dumbbell:I

    invoke-virtual {p0, v6}, Landroid/app/Notification$Builder;->setSmallIcon(I)Landroid/app/Notification$Builder;

    move-result-object v6

    .line 345
    invoke-virtual {v6, v0}, Landroid/app/Notification$Builder;->setContentTitle(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    move-result-object v0

    .line 346
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v6

    invoke-virtual {v0, v6, v7}, Landroid/app/Notification$Builder;->setWhen(J)Landroid/app/Notification$Builder;

    move-result-object v0

    .line 347
    invoke-virtual {v0, v2}, Landroid/app/Notification$Builder;->setShowWhen(Z)Landroid/app/Notification$Builder;

    move-result-object v0

    .line 348
    invoke-virtual {v0, v2}, Landroid/app/Notification$Builder;->setAutoCancel(Z)Landroid/app/Notification$Builder;

    move-result-object v0

    const-string v6, "alarm"

    .line 349
    invoke-virtual {v0, v6}, Landroid/app/Notification$Builder;->setCategory(Ljava/lang/String;)Landroid/app/Notification$Builder;

    move-result-object v0

    .line 350
    invoke-virtual {v0, v8}, Landroid/app/Notification$Builder;->setVisibility(I)Landroid/app/Notification$Builder;

    move-result-object v0

    sget v6, Lch/duartesantos/opengym/RestAlert;->lastAccent:I

    .line 351
    invoke-virtual {v0, v6}, Landroid/app/Notification$Builder;->setColor(I)Landroid/app/Notification$Builder;

    move-result-object v0

    .line 352
    invoke-static {v4}, Lch/duartesantos/opengym/RestAlert;->openApp(Landroid/content/Context;)Landroid/app/PendingIntent;

    move-result-object v4

    invoke-virtual {v0, v4}, Landroid/app/Notification$Builder;->setContentIntent(Landroid/app/PendingIntent;)Landroid/app/Notification$Builder;

    if-eqz v9, :cond_5

    .line 354
    sget-object v0, Lch/duartesantos/opengym/RestAlert;->VIBRATE:[J

    invoke-virtual {p0, v0}, Landroid/app/Notification$Builder;->setVibrate([J)Landroid/app/Notification$Builder;

    .line 355
    :cond_5
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    if-lt v0, p1, :cond_6

    invoke-virtual {p0, v3}, Landroid/app/Notification$Builder;->setOnlyAlertOnce(Z)Landroid/app/Notification$Builder;

    goto :goto_2

    .line 356
    :cond_6
    invoke-virtual {p0, v2}, Landroid/app/Notification$Builder;->setPriority(I)Landroid/app/Notification$Builder;

    :goto_2
    if-eqz v1, :cond_7

    .line 357
    invoke-virtual {p0, v2}, Landroid/app/Notification$Builder;->setLocalOnly(Z)Landroid/app/Notification$Builder;

    .line 359
    :cond_7
    :try_start_0
    invoke-virtual {p0}, Landroid/app/Notification$Builder;->build()Landroid/app/Notification;

    move-result-object p0

    invoke-virtual {v5, p2, p0}, Landroid/app/NotificationManager;->notify(ILandroid/app/Notification;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return v2

    :catch_0
    return v3
.end method

.method static startCountdown(Landroid/content/Context;JJLjava/lang/String;)V
    .locals 2

    .line 490
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lch/duartesantos/opengym/RestTimerService;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 491
    const-string v1, "endsAt"

    invoke-virtual {v0, v1, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;J)Landroid/content/Intent;

    .line 492
    const-string p1, "totalMs"

    invoke-virtual {v0, p1, p3, p4}, Landroid/content/Intent;->putExtra(Ljava/lang/String;J)Landroid/content/Intent;

    if-eqz p5, :cond_0

    .line 493
    invoke-virtual {p5}, Ljava/lang/String;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_1

    :cond_0
    const-string p5, "Rest"

    :cond_1
    const-string p1, "title"

    invoke-virtual {v0, p1, p5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 494
    const-string p1, "pause"

    sget-object p2, Lch/duartesantos/opengym/RestAlert;->labPause:Ljava/lang/String;

    invoke-virtual {v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 495
    const-string p1, "resume"

    sget-object p2, Lch/duartesantos/opengym/RestAlert;->labResume:Ljava/lang/String;

    invoke-virtual {v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 496
    const-string p1, "minus"

    sget-object p2, Lch/duartesantos/opengym/RestAlert;->labMinus:Ljava/lang/String;

    invoke-virtual {v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 497
    const-string p1, "plus"

    sget-object p2, Lch/duartesantos/opengym/RestAlert;->labPlus:Ljava/lang/String;

    invoke-virtual {v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 498
    const-string p1, "skip"

    sget-object p2, Lch/duartesantos/opengym/RestAlert;->labSkip:Ljava/lang/String;

    invoke-virtual {v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 499
    const-string p1, "accent"

    sget p2, Lch/duartesantos/opengym/RestAlert;->lastAccent:I

    invoke-virtual {v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 500
    const-string p1, "ink"

    sget p2, Lch/duartesantos/opengym/RestAlert;->lastInk:I

    invoke-virtual {v0, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 502
    :try_start_0
    sget p1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 p2, 0x1a

    if-lt p1, p2, :cond_2

    invoke-virtual {p0, v0}, Landroid/content/Context;->startService(Landroid/content/Intent;)Landroid/content/ComponentName;

    return-void

    .line 503
    :cond_2
    invoke-virtual {p0, v0}, Landroid/content/Context;->startService(Landroid/content/Intent;)Landroid/content/ComponentName;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p0

    .line 505
    const-string p1, "openGym"

    const-string p2, "rest countdown not started"

    invoke-static {p1, p2, p0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    return-void
.end method

.method static stopCountdown(Landroid/content/Context;)V
    .locals 2

    .line 511
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lch/duartesantos/opengym/RestTimerService;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    invoke-virtual {p0, v0}, Landroid/content/Context;->stopService(Landroid/content/Intent;)Z
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method private static declared-synchronized stopCurrent()V
    .locals 2

    const-class v0, Lch/duartesantos/opengym/RestAlert;

    monitor-enter v0

    .line 780
    :try_start_0
    sget-object v1, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-nez v1, :cond_0

    monitor-exit v0

    return-void

    .line 781
    :cond_0
    :try_start_1
    invoke-virtual {v1}, Landroid/media/AudioTrack;->pause()V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 782
    :catch_0
    :try_start_2
    sget-object v1, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;

    invoke-virtual {v1}, Landroid/media/AudioTrack;->release()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_1
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    :catch_1
    const/4 v1, 0x0

    .line 783
    :try_start_3
    sput-object v1, Lch/duartesantos/opengym/RestAlert;->current:Landroid/media/AudioTrack;
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    .line 784
    monitor-exit v0

    return-void

    :catchall_0
    move-exception v1

    :try_start_4
    monitor-exit v0
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    throw v1
.end method

.method private static toneOf(Landroid/content/Intent;)Ljava/lang/String;
    .locals 2

    .line 651
    const-string v0, "tone"

    invoke-virtual {p0, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_0

    return-object v0

    :cond_0
    const/4 v0, 0x0

    .line 653
    const-string v1, "classic"

    invoke-virtual {p0, v1, v0}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result p0

    if-eqz p0, :cond_1

    return-object v1

    :cond_1
    const-string p0, "chime"

    return-object p0
.end method

.method static unduck(Landroid/media/AudioManager;Ljava/lang/Object;)V
    .locals 2

    if-eqz p0, :cond_2

    if-nez p1, :cond_0

    goto :goto_0

    .line 774
    :cond_0
    :try_start_0
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-lt v0, v1, :cond_1

    instance-of v0, p1, Landroid/media/AudioFocusRequest;

    if-eqz v0, :cond_1

    check-cast p1, Landroid/media/AudioFocusRequest;

    invoke-virtual {p0, p1}, Landroid/media/AudioManager;->abandonAudioFocusRequest(Landroid/media/AudioFocusRequest;)I

    return-void

    .line 775
    :cond_1
    instance-of v0, p1, Landroid/media/AudioManager$OnAudioFocusChangeListener;

    if-eqz v0, :cond_2

    check-cast p1, Landroid/media/AudioManager$OnAudioFocusChangeListener;

    invoke-virtual {p0, p1}, Landroid/media/AudioManager;->abandonAudioFocus(Landroid/media/AudioManager$OnAudioFocusChangeListener;)I
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_2
    :goto_0
    return-void
.end method

.method static updateAlarm(Landroid/content/Context;J)V
    .locals 5

    .line 454
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    cmp-long v0, p1, v0

    const/16 v1, 0x2a

    if-gtz v0, :cond_0

    .line 455
    invoke-static {p0, v1}, Lch/duartesantos/opengym/RestAlert;->cancelAlarmOnly(Landroid/content/Context;I)V

    return-void

    .line 458
    :cond_0
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->alarmIntent(Landroid/content/Context;)Landroid/content/Intent;

    move-result-object v0

    .line 459
    const-string v2, "id"

    invoke-virtual {v0, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 460
    const-string v2, "title"

    sget-object v3, Lch/duartesantos/opengym/RestAlert;->lastAlertTitle:Ljava/lang/String;

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 461
    const-string v2, "sound"

    sget-boolean v3, Lch/duartesantos/opengym/RestAlert;->lastSound:Z

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 462
    const-string v2, "tone"

    sget-object v3, Lch/duartesantos/opengym/RestAlert;->lastTone:Ljava/lang/String;

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 463
    const-string v2, "vibrate"

    sget-boolean v3, Lch/duartesantos/opengym/RestAlert;->lastVibrate:Z

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 464
    const-string v2, "alarmBuzz"

    sget-boolean v3, Lch/duartesantos/opengym/RestAlert;->lastAlarmBuzz:Z

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 465
    const-string v2, "channelId"

    sget-object v3, Lch/duartesantos/opengym/RestAlert;->lastChannel:Ljava/lang/String;

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 466
    const-string v2, "visibility"

    const-string v3, "public"

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 467
    const-string v2, "importance"

    const-string v3, "high"

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 468
    const-string v2, "localOnly"

    const/4 v3, 0x0

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 469
    const-string v2, "at"

    invoke-virtual {v0, v2, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;J)Landroid/content/Intent;

    .line 472
    const-string v2, "cues"

    sget-object v4, Lch/duartesantos/opengym/RestAlert;->lastCues:Ljava/lang/String;

    invoke-virtual {v0, v2, v4}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const/high16 v2, 0xc000000

    .line 473
    invoke-static {p0, v1, v0, v2}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v0

    .line 474
    const-string v1, "alarm"

    invoke-virtual {p0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/AlarmManager;

    .line 476
    :try_start_0
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->canExact(Landroid/app/AlarmManager;)Z

    move-result v1

    if-eqz v1, :cond_1

    invoke-virtual {p0, v3, p1, p2, v0}, Landroid/app/AlarmManager;->setExactAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V

    return-void

    .line 477
    :cond_1
    invoke-virtual {p0, v3, p1, p2, v0}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    .line 479
    :catch_0
    invoke-virtual {p0, v3, p1, p2, v0}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V

    return-void
.end method

.method private static vibrateFallback(Landroid/content/Context;)V
    .locals 3

    .line 416
    :try_start_0
    const-string v0, "vibrator"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/os/Vibrator;

    if-nez p0, :cond_0

    goto :goto_0

    .line 418
    :cond_0
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    const/4 v2, -0x1

    if-lt v0, v1, :cond_1

    sget-object v0, Lch/duartesantos/opengym/RestAlert;->VIBRATE:[J

    invoke-static {v0, v2}, Landroid/os/VibrationEffect;->createWaveform([JI)Landroid/os/VibrationEffect;

    move-result-object v0

    invoke-virtual {p0, v0}, Landroid/os/Vibrator;->vibrate(Landroid/os/VibrationEffect;)V

    return-void

    .line 419
    :cond_1
    sget-object v0, Lch/duartesantos/opengym/RestAlert;->VIBRATE:[J

    invoke-virtual {p0, v0, v2}, Landroid/os/Vibrator;->vibrate([JI)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :goto_0
    return-void
.end method

.method private static visibilityOf(Ljava/lang/String;)I
    .locals 1

    .line 408
    const-string v0, "secret"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    const/4 p0, -0x1

    return p0

    .line 409
    :cond_0
    const-string v0, "private"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_1

    const/4 p0, 0x0

    return p0

    :cond_1
    const/4 p0, 0x1

    return p0
.end method
