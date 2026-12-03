.class public Lch/duartesantos/opengym/RestTimerService;
.super Landroid/app/Service;
.source "RestTimerService.java"


# instance fields
.field private accent:I

.field private cpu:Landroid/os/PowerManager$WakeLock;

.field private endsAt:J

.field private final handler:Landroid/os/Handler;

.field private ink:I

.field private minusLabel:Ljava/lang/String;

.field private pauseLabel:Ljava/lang/String;

.field private paused:Z

.field private pausedLeft:J

.field private plusLabel:Ljava/lang/String;

.field private power:Landroid/os/PowerManager;

.field private resumeLabel:Ljava/lang/String;

.field private running:Z

.field private screenOn:Landroid/content/BroadcastReceiver;

.field private skipLabel:Ljava/lang/String;

.field private final tick:Ljava/lang/Runnable;

.field private totalMs:J


# direct methods
.method static bridge synthetic -$$Nest$fgetendsAt(Lch/duartesantos/opengym/RestTimerService;)J
    .locals 2

    iget-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    return-wide v0
.end method

.method static bridge synthetic -$$Nest$fgethandler(Lch/duartesantos/opengym/RestTimerService;)Landroid/os/Handler;
    .locals 0

    iget-object p0, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetpaused(Lch/duartesantos/opengym/RestTimerService;)Z
    .locals 0

    iget-boolean p0, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    return p0
.end method

.method static bridge synthetic -$$Nest$fgetrunning(Lch/duartesantos/opengym/RestTimerService;)Z
    .locals 0

    iget-boolean p0, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    return p0
.end method

.method static bridge synthetic -$$Nest$fgettick(Lch/duartesantos/opengym/RestTimerService;)Ljava/lang/Runnable;
    .locals 0

    iget-object p0, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$minteractive(Lch/duartesantos/opengym/RestTimerService;)Z
    .locals 0

    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->interactive()Z

    move-result p0

    return p0
.end method

.method static bridge synthetic -$$Nest$mreachEnd(Lch/duartesantos/opengym/RestTimerService;)V
    .locals 0

    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->reachEnd()V

    return-void
.end method

.method static bridge synthetic -$$Nest$mshow(Lch/duartesantos/opengym/RestTimerService;)V
    .locals 0

    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->show()V

    return-void
.end method

.method public constructor <init>()V
    .locals 2

    .line 21
    invoke-direct {p0}, Landroid/app/Service;-><init>()V

    .line 22
    new-instance v0, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    .line 28
    const-string v0, "Pause"

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->pauseLabel:Ljava/lang/String;

    .line 29
    const-string v0, "Resume"

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->resumeLabel:Ljava/lang/String;

    .line 30
    const-string v0, "\u2212 15s"

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->minusLabel:Ljava/lang/String;

    .line 31
    const-string v0, "+ 15s"

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->plusLabel:Ljava/lang/String;

    .line 32
    const-string v0, "Skip"

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->skipLabel:Ljava/lang/String;

    const v0, -0xcf2ea8

    .line 33
    iput v0, p0, Lch/duartesantos/opengym/RestTimerService;->accent:I

    const/high16 v0, -0x1000000

    .line 34
    iput v0, p0, Lch/duartesantos/opengym/RestTimerService;->ink:I

    .line 38
    new-instance v0, Lch/duartesantos/opengym/RestTimerService$1;

    invoke-direct {v0, p0}, Lch/duartesantos/opengym/RestTimerService$1;-><init>(Lch/duartesantos/opengym/RestTimerService;)V

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    return-void
.end method

.method private emit(Ljava/lang/String;)V
    .locals 10

    .line 291
    iget-boolean v0, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    if-eqz v0, :cond_0

    iget-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->pausedLeft:J

    goto :goto_0

    :cond_0
    iget-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    sub-long/2addr v0, v2

    const-wide/16 v2, 0x0

    invoke-static {v2, v3, v0, v1}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v0

    :goto_0
    move-wide v7, v0

    .line 292
    iget-wide v3, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    iget-wide v5, p0, Lch/duartesantos/opengym/RestTimerService;->totalMs:J

    iget-boolean v9, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    move-object v2, p1

    invoke-static/range {v2 .. v9}, Lch/duartesantos/opengym/RestAlertPlugin;->emit(Ljava/lang/String;JJJZ)V

    return-void
.end method

.method private finishSkip()V
    .locals 9

    const/4 v0, 0x0

    .line 276
    iput-boolean v0, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    .line 277
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    iget-object v1, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 278
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->releaseCpu()V

    .line 281
    invoke-static {}, Lch/duartesantos/opengym/RestAlert;->hasCues()Z

    move-result v0

    .line 282
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    const/16 v1, 0x2a

    .line 283
    invoke-static {p0, v1}, Lch/duartesantos/opengym/RestAlert;->cancelAlarmOnly(Landroid/content/Context;I)V

    const-wide/16 v6, 0x0

    const/4 v8, 0x0

    .line 284
    const-string v1, "skip"

    const-wide/16 v4, 0x0

    invoke-static/range {v1 .. v8}, Lch/duartesantos/opengym/RestAlertPlugin;->emit(Ljava/lang/String;JJJZ)V

    if-eqz v0, :cond_0

    .line 285
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestTimerService;->getApplicationContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0, v2, v3}, Lch/duartesantos/opengym/RestAlert;->fireFromCountdown(Landroid/content/Context;J)V

    .line 286
    :cond_0
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->stopForegroundCompat()V

    .line 287
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestTimerService;->stopSelf()V

    return-void
.end method

.method private hold(JJ)V
    .locals 3

    const-wide/16 v0, 0x0

    cmp-long v2, p1, v0

    if-gtz v2, :cond_0

    return-void

    :cond_0
    const/4 v2, 0x1

    .line 191
    iput-boolean v2, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    .line 192
    iput-wide p1, p0, Lch/duartesantos/opengym/RestTimerService;->pausedLeft:J

    cmp-long p1, p3, v0

    if-lez p1, :cond_1

    .line 193
    iput-wide p3, p0, Lch/duartesantos/opengym/RestTimerService;->totalMs:J

    .line 194
    :cond_1
    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    iget-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-virtual {p1, p2}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 195
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->releaseCpu()V

    .line 196
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->show()V

    return-void
.end method

.method private holdCpuBriefly()V
    .locals 3

    .line 260
    :try_start_0
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    if-nez v0, :cond_0

    .line 261
    const-string v0, "power"

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/RestTimerService;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/os/PowerManager;

    .line 262
    const-string v1, "opengym:rest-countdown"

    const/4 v2, 0x1

    invoke-virtual {v0, v2, v1}, Landroid/os/PowerManager;->newWakeLock(ILjava/lang/String;)Landroid/os/PowerManager$WakeLock;

    move-result-object v0

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    const/4 v1, 0x0

    .line 263
    invoke-virtual {v0, v1}, Landroid/os/PowerManager$WakeLock;->setReferenceCounted(Z)V

    .line 265
    :cond_0
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result v0

    if-nez v0, :cond_1

    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    const-wide/16 v1, 0x2710

    invoke-virtual {v0, v1, v2}, Landroid/os/PowerManager$WakeLock;->acquire(J)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_1
    return-void
.end method

.method private holdCpuUntilEnd()V
    .locals 5

    .line 243
    invoke-static {p0}, Lch/duartesantos/opengym/RestAlert;->exactAllowed(Landroid/content/Context;)Z

    move-result v0

    iget-wide v1, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v3

    sub-long/2addr v1, v3

    .line 242
    invoke-static {v0, v1, v2}, Lch/duartesantos/opengym/RestCountdownPlan;->cpuHoldMs(ZJ)J

    move-result-wide v0

    const-wide/16 v2, 0x0

    cmp-long v2, v0, v2

    if-gtz v2, :cond_0

    .line 245
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->releaseCpu()V

    return-void

    .line 249
    :cond_0
    :try_start_0
    iget-object v2, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    if-nez v2, :cond_1

    .line 250
    const-string v2, "power"

    invoke-virtual {p0, v2}, Lch/duartesantos/opengym/RestTimerService;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroid/os/PowerManager;

    .line 251
    const-string v3, "opengym:rest-countdown"

    const/4 v4, 0x1

    invoke-virtual {v2, v4, v3}, Landroid/os/PowerManager;->newWakeLock(ILjava/lang/String;)Landroid/os/PowerManager$WakeLock;

    move-result-object v2

    iput-object v2, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    const/4 v3, 0x0

    .line 252
    invoke-virtual {v2, v3}, Landroid/os/PowerManager$WakeLock;->setReferenceCounted(Z)V

    .line 254
    :cond_1
    iget-object v2, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    invoke-virtual {v2, v0, v1}, Landroid/os/PowerManager$WakeLock;->acquire(J)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method private interactive()Z
    .locals 2

    const/4 v0, 0x1

    .line 78
    :try_start_0
    iget-object v1, p0, Lch/duartesantos/opengym/RestTimerService;->power:Landroid/os/PowerManager;

    if-eqz v1, :cond_1

    invoke-virtual {v1}, Landroid/os/PowerManager;->isInteractive()Z

    move-result v1
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    if-eqz v1, :cond_0

    goto :goto_0

    :cond_0
    const/4 v0, 0x0

    :catch_0
    :cond_1
    :goto_0
    return v0
.end method

.method private nudge(J)V
    .locals 7

    .line 200
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    .line 203
    iget-boolean v2, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    const-wide/16 v3, 0x0

    if-eqz v2, :cond_0

    iget-wide v5, p0, Lch/duartesantos/opengym/RestTimerService;->pausedLeft:J

    goto :goto_0

    :cond_0
    iget-wide v5, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    sub-long/2addr v5, v0

    invoke-static {v3, v4, v5, v6}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v5

    :goto_0
    add-long/2addr v5, p1

    .line 205
    iget-wide p1, p0, Lch/duartesantos/opengym/RestTimerService;->totalMs:J

    cmp-long p1, v5, p1

    if-lez p1, :cond_1

    iput-wide v5, p0, Lch/duartesantos/opengym/RestTimerService;->totalMs:J

    :cond_1
    cmp-long p1, v5, v3

    if-gtz p1, :cond_2

    .line 207
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->finishSkip()V

    return-void

    .line 210
    :cond_2
    iget-boolean p1, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    if-eqz p1, :cond_3

    iput-wide v5, p0, Lch/duartesantos/opengym/RestTimerService;->pausedLeft:J

    goto :goto_1

    :cond_3
    add-long/2addr v0, v5

    .line 212
    iput-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    .line 213
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->holdCpuUntilEnd()V

    .line 214
    iget-wide p1, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    invoke-static {p0, p1, p2}, Lch/duartesantos/opengym/RestAlert;->updateAlarm(Landroid/content/Context;J)V

    .line 215
    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    iget-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-virtual {p1, p2}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 216
    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    iget-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-virtual {p1, p2}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    .line 218
    :goto_1
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->show()V

    .line 219
    const-string p1, "adjust"

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/RestTimerService;->emit(Ljava/lang/String;)V

    return-void
.end method

.method private reachEnd()V
    .locals 3

    const/4 v0, 0x0

    .line 229
    iput-boolean v0, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    .line 230
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->holdCpuBriefly()V

    .line 231
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestTimerService;->getApplicationContext()Landroid/content/Context;

    move-result-object v0

    iget-wide v1, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    invoke-static {v0, v1, v2}, Lch/duartesantos/opengym/RestAlert;->fireFromCountdown(Landroid/content/Context;J)V

    return-void
.end method

.method private releaseCpu()V
    .locals 1

    .line 271
    :try_start_0
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    if-eqz v0, :cond_0

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result v0

    if-eqz v0, :cond_0

    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->cpu:Landroid/os/PowerManager$WakeLock;

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->release()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_0
    return-void
.end method

.method private show()V
    .locals 15

    .line 297
    :try_start_0
    iget-boolean v0, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    if-eqz v0, :cond_0

    iget-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->pausedLeft:J

    :goto_0
    move-wide v3, v0

    goto :goto_1

    :cond_0
    iget-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    sub-long/2addr v0, v2

    const-wide/16 v2, 0x0

    invoke-static {v2, v3, v0, v1}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v0

    goto :goto_0

    .line 298
    :goto_1
    iget-wide v5, p0, Lch/duartesantos/opengym/RestTimerService;->totalMs:J

    iget-boolean v7, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    iget-object v8, p0, Lch/duartesantos/opengym/RestTimerService;->pauseLabel:Ljava/lang/String;

    iget-object v9, p0, Lch/duartesantos/opengym/RestTimerService;->resumeLabel:Ljava/lang/String;

    iget-object v10, p0, Lch/duartesantos/opengym/RestTimerService;->minusLabel:Ljava/lang/String;

    iget-object v11, p0, Lch/duartesantos/opengym/RestTimerService;->plusLabel:Ljava/lang/String;

    iget-object v12, p0, Lch/duartesantos/opengym/RestTimerService;->skipLabel:Ljava/lang/String;

    iget v13, p0, Lch/duartesantos/opengym/RestTimerService;->accent:I

    iget v14, p0, Lch/duartesantos/opengym/RestTimerService;->ink:I
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    move-object v2, p0

    :try_start_1
    invoke-static/range {v2 .. v14}, Lch/duartesantos/opengym/RestAlert;->countdownNotification(Landroid/content/Context;JJZLjava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;II)Landroid/app/Notification;

    move-result-object v0

    .line 300
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v3, 0x22

    const/16 v4, 0x29

    if-lt v1, v3, :cond_1

    const/high16 v1, 0x40000000    # 2.0f

    .line 301
    invoke-virtual {p0, v4, v0, v1}, Lch/duartesantos/opengym/RestTimerService;->startForeground(ILandroid/app/Notification;I)V

    return-void

    .line 303
    :cond_1
    invoke-virtual {p0, v4, v0}, Lch/duartesantos/opengym/RestTimerService;->startForeground(ILandroid/app/Notification;)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_1

    return-void

    :catch_0
    move-object v2, p0

    .line 306
    :catch_1
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestTimerService;->stopSelf()V

    return-void
.end method

.method private stopForegroundCompat()V
    .locals 1

    const/4 v0, 0x1

    .line 318
    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/RestTimerService;->stopForeground(I)V

    return-void
.end method

.method private static text(Landroid/content/Intent;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    if-nez p0, :cond_0

    goto :goto_0

    .line 312
    :cond_0
    invoke-virtual {p0, p1}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    if-eqz p0, :cond_2

    .line 313
    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_1

    goto :goto_0

    :cond_1
    return-object p0

    :cond_2
    :goto_0
    return-object p2
.end method

.method private togglePause()V
    .locals 4

    .line 166
    iget-boolean v0, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    if-nez v0, :cond_0

    .line 167
    iget-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    sub-long/2addr v0, v2

    const-wide/16 v2, 0x0

    invoke-static {v2, v3, v0, v1}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v0

    iput-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->pausedLeft:J

    const/4 v0, 0x1

    .line 168
    iput-boolean v0, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    .line 169
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    iget-object v1, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 170
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->releaseCpu()V

    const/16 v0, 0x2a

    .line 171
    invoke-static {p0, v0}, Lch/duartesantos/opengym/RestAlert;->cancelAlarmOnly(Landroid/content/Context;I)V

    goto :goto_0

    .line 173
    :cond_0
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iget-wide v2, p0, Lch/duartesantos/opengym/RestTimerService;->pausedLeft:J

    add-long/2addr v0, v2

    iput-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    const/4 v0, 0x0

    .line 174
    iput-boolean v0, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    .line 175
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->holdCpuUntilEnd()V

    .line 176
    iget-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    invoke-static {p0, v0, v1}, Lch/duartesantos/opengym/RestAlert;->updateAlarm(Landroid/content/Context;J)V

    .line 177
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    iget-object v1, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 178
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-interface {v0}, Ljava/lang/Runnable;->run()V

    .line 180
    :goto_0
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->show()V

    .line 181
    const-string v0, "pause"

    invoke-direct {p0, v0}, Lch/duartesantos/opengym/RestTimerService;->emit(Ljava/lang/String;)V

    return-void
.end method


# virtual methods
.method public onBind(Landroid/content/Intent;)Landroid/os/IBinder;
    .locals 0

    const/4 p1, 0x0

    return-object p1
.end method

.method public onCreate()V
    .locals 3

    .line 57
    invoke-super {p0}, Landroid/app/Service;->onCreate()V

    .line 58
    const-string v0, "power"

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/RestTimerService;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/os/PowerManager;

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->power:Landroid/os/PowerManager;

    .line 59
    new-instance v0, Lch/duartesantos/opengym/RestTimerService$2;

    invoke-direct {v0, p0}, Lch/duartesantos/opengym/RestTimerService$2;-><init>(Lch/duartesantos/opengym/RestTimerService;)V

    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->screenOn:Landroid/content/BroadcastReceiver;

    .line 68
    :try_start_0
    new-instance v0, Landroid/content/IntentFilter;

    const-string v1, "android.intent.action.SCREEN_ON"

    invoke-direct {v0, v1}, Landroid/content/IntentFilter;-><init>(Ljava/lang/String;)V

    .line 69
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x21

    if-lt v1, v2, :cond_0

    iget-object v1, p0, Lch/duartesantos/opengym/RestTimerService;->screenOn:Landroid/content/BroadcastReceiver;

    const/4 v2, 0x4

    invoke-virtual {p0, v1, v0, v2}, Lch/duartesantos/opengym/RestTimerService;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;I)Landroid/content/Intent;

    return-void

    .line 70
    :cond_0
    iget-object v1, p0, Lch/duartesantos/opengym/RestTimerService;->screenOn:Landroid/content/BroadcastReceiver;

    invoke-virtual {p0, v1, v0}, Lch/duartesantos/opengym/RestTimerService;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;)Landroid/content/Intent;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    const/4 v0, 0x0

    .line 72
    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->screenOn:Landroid/content/BroadcastReceiver;

    return-void
.end method

.method public onDestroy()V
    .locals 2

    const/4 v0, 0x0

    .line 153
    iput-boolean v0, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    .line 154
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    iget-object v1, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 155
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->releaseCpu()V

    .line 156
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->screenOn:Landroid/content/BroadcastReceiver;

    if-eqz v0, :cond_0

    .line 157
    :try_start_0
    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/RestTimerService;->unregisterReceiver(Landroid/content/BroadcastReceiver;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    const/4 v0, 0x0

    .line 158
    iput-object v0, p0, Lch/duartesantos/opengym/RestTimerService;->screenOn:Landroid/content/BroadcastReceiver;

    :cond_0
    const-wide/16 v0, 0x0

    .line 160
    iput-wide v0, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    .line 161
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->stopForegroundCompat()V

    .line 162
    invoke-super {p0}, Landroid/app/Service;->onDestroy()V

    return-void
.end method

.method public onStartCommand(Landroid/content/Intent;II)I
    .locals 9

    if-nez p1, :cond_0

    const/4 p2, 0x0

    goto :goto_0

    .line 91
    :cond_0
    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object p2

    .line 92
    :goto_0
    const-string v0, "ch.duartesantos.opengym.rest.ACCENT"

    invoke-virtual {v0, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    const-string v1, "ink"

    const-string v2, "accent"

    const/4 v3, 0x2

    if-eqz v0, :cond_2

    .line 93
    iget-boolean p2, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    if-nez p2, :cond_1

    .line 95
    invoke-virtual {p0, p3}, Lch/duartesantos/opengym/RestTimerService;->stopSelf(I)V

    return v3

    .line 98
    :cond_1
    iget p2, p0, Lch/duartesantos/opengym/RestTimerService;->accent:I

    invoke-virtual {p1, v2, p2}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result p2

    iput p2, p0, Lch/duartesantos/opengym/RestTimerService;->accent:I

    .line 99
    iget p2, p0, Lch/duartesantos/opengym/RestTimerService;->ink:I

    invoke-virtual {p1, v1, p2}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result p1

    iput p1, p0, Lch/duartesantos/opengym/RestTimerService;->ink:I

    .line 100
    iget p2, p0, Lch/duartesantos/opengym/RestTimerService;->accent:I

    invoke-static {p2, p1}, Lch/duartesantos/opengym/RestAlert;->setAccentColor(II)V

    .line 101
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->show()V

    return v3

    .line 104
    :cond_2
    const-string v0, "ch.duartesantos.opengym.rest.HOLD"

    invoke-virtual {v0, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    const-string v4, "totalMs"

    const-wide/16 v5, 0x0

    if-eqz v0, :cond_4

    .line 105
    iget-boolean p2, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    if-eqz p2, :cond_3

    const-string p2, "leftMs"

    invoke-virtual {p1, p2, v5, v6}, Landroid/content/Intent;->getLongExtra(Ljava/lang/String;J)J

    move-result-wide p2

    invoke-virtual {p1, v4, v5, v6}, Landroid/content/Intent;->getLongExtra(Ljava/lang/String;J)J

    move-result-wide v0

    invoke-direct {p0, p2, p3, v0, v1}, Lch/duartesantos/opengym/RestTimerService;->hold(JJ)V

    goto :goto_1

    .line 106
    :cond_3
    invoke-virtual {p0, p3}, Lch/duartesantos/opengym/RestTimerService;->stopSelf(I)V

    :goto_1
    return v3

    .line 109
    :cond_4
    const-string p3, "ch.duartesantos.opengym.rest.SKIP"

    invoke-virtual {p3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p3

    if-eqz p3, :cond_5

    .line 110
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->finishSkip()V

    return v3

    .line 113
    :cond_5
    const-string p3, "ch.duartesantos.opengym.rest.PAUSE"

    invoke-virtual {p3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p3

    if-eqz p3, :cond_7

    .line 114
    iget-boolean p1, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    if-eqz p1, :cond_6

    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->togglePause()V

    :cond_6
    return v3

    .line 117
    :cond_7
    const-string p3, "ch.duartesantos.opengym.rest.MINUS"

    invoke-virtual {p3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p3

    if-eqz p3, :cond_9

    .line 118
    iget-boolean p1, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    if-eqz p1, :cond_8

    const-wide/16 p1, -0x3a98

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/RestTimerService;->nudge(J)V

    :cond_8
    return v3

    .line 121
    :cond_9
    const-string p3, "ch.duartesantos.opengym.rest.PLUS"

    invoke-virtual {p3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_b

    .line 122
    iget-boolean p1, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    if-eqz p1, :cond_a

    const-wide/16 p1, 0x3a98

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/RestTimerService;->nudge(J)V

    :cond_a
    return v3

    :cond_b
    if-nez p1, :cond_c

    move-wide p2, v5

    goto :goto_2

    .line 125
    :cond_c
    const-string p2, "endsAt"

    invoke-virtual {p1, p2, v5, v6}, Landroid/content/Intent;->getLongExtra(Ljava/lang/String;J)J

    move-result-wide p2

    .line 126
    :goto_2
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v7

    cmp-long v0, p2, v7

    if-gtz v0, :cond_d

    .line 127
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->stopForegroundCompat()V

    .line 128
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestTimerService;->stopSelf()V

    return v3

    .line 131
    :cond_d
    iput-wide p2, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    .line 132
    invoke-virtual {p1, v4, v5, v6}, Landroid/content/Intent;->getLongExtra(Ljava/lang/String;J)J

    move-result-wide p2

    cmp-long v0, p2, v5

    if-lez v0, :cond_e

    goto :goto_3

    .line 133
    :cond_e
    iget-wide p2, p0, Lch/duartesantos/opengym/RestTimerService;->endsAt:J

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v4

    sub-long/2addr p2, v4

    const-wide/16 v4, 0x3e8

    invoke-static {v4, v5, p2, p3}, Ljava/lang/Math;->max(JJ)J

    move-result-wide p2

    :goto_3
    iput-wide p2, p0, Lch/duartesantos/opengym/RestTimerService;->totalMs:J

    const/4 p2, 0x0

    .line 134
    iput-boolean p2, p0, Lch/duartesantos/opengym/RestTimerService;->paused:Z

    const/4 p2, 0x1

    .line 135
    iput-boolean p2, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    .line 136
    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->holdCpuUntilEnd()V

    .line 137
    const-string p2, "pause"

    iget-object p3, p0, Lch/duartesantos/opengym/RestTimerService;->pauseLabel:Ljava/lang/String;

    invoke-static {p1, p2, p3}, Lch/duartesantos/opengym/RestTimerService;->text(Landroid/content/Intent;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    iput-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->pauseLabel:Ljava/lang/String;

    .line 138
    const-string p2, "resume"

    iget-object p3, p0, Lch/duartesantos/opengym/RestTimerService;->resumeLabel:Ljava/lang/String;

    invoke-static {p1, p2, p3}, Lch/duartesantos/opengym/RestTimerService;->text(Landroid/content/Intent;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    iput-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->resumeLabel:Ljava/lang/String;

    .line 139
    const-string p2, "minus"

    iget-object p3, p0, Lch/duartesantos/opengym/RestTimerService;->minusLabel:Ljava/lang/String;

    invoke-static {p1, p2, p3}, Lch/duartesantos/opengym/RestTimerService;->text(Landroid/content/Intent;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    iput-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->minusLabel:Ljava/lang/String;

    .line 140
    const-string p2, "plus"

    iget-object p3, p0, Lch/duartesantos/opengym/RestTimerService;->plusLabel:Ljava/lang/String;

    invoke-static {p1, p2, p3}, Lch/duartesantos/opengym/RestTimerService;->text(Landroid/content/Intent;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    iput-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->plusLabel:Ljava/lang/String;

    .line 141
    const-string p2, "skip"

    iget-object p3, p0, Lch/duartesantos/opengym/RestTimerService;->skipLabel:Ljava/lang/String;

    invoke-static {p1, p2, p3}, Lch/duartesantos/opengym/RestTimerService;->text(Landroid/content/Intent;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    iput-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->skipLabel:Ljava/lang/String;

    if-eqz p1, :cond_f

    .line 142
    invoke-virtual {p1, v2}, Landroid/content/Intent;->hasExtra(Ljava/lang/String;)Z

    move-result p2

    if-eqz p2, :cond_f

    iget p2, p0, Lch/duartesantos/opengym/RestTimerService;->accent:I

    invoke-virtual {p1, v2, p2}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result p2

    iput p2, p0, Lch/duartesantos/opengym/RestTimerService;->accent:I

    :cond_f
    if-eqz p1, :cond_10

    .line 143
    invoke-virtual {p1, v1}, Landroid/content/Intent;->hasExtra(Ljava/lang/String;)Z

    move-result p2

    if-eqz p2, :cond_10

    iget p2, p0, Lch/duartesantos/opengym/RestTimerService;->ink:I

    invoke-virtual {p1, v1, p2}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result p1

    iput p1, p0, Lch/duartesantos/opengym/RestTimerService;->ink:I

    .line 144
    :cond_10
    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService;->handler:Landroid/os/Handler;

    iget-object p2, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-virtual {p1, p2}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 145
    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService;->tick:Ljava/lang/Runnable;

    invoke-interface {p1}, Ljava/lang/Runnable;->run()V

    .line 147
    iget-boolean p1, p0, Lch/duartesantos/opengym/RestTimerService;->running:Z

    if-eqz p1, :cond_11

    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->interactive()Z

    move-result p1

    if-nez p1, :cond_11

    invoke-direct {p0}, Lch/duartesantos/opengym/RestTimerService;->show()V

    :cond_11
    return v3
.end method
