.class public Lch/duartesantos/opengym/GymReminderReceiver;
.super Landroid/content/BroadcastReceiver;
.source "GymReminderReceiver.java"


# direct methods
.method public constructor <init>()V
    .locals 0

    .line 8
    invoke-direct {p0}, Landroid/content/BroadcastReceiver;-><init>()V

    return-void
.end method

.method static synthetic lambda$onReceive$0(Landroid/content/Context;Landroid/content/Intent;Landroid/content/BroadcastReceiver$PendingResult;)V
    .locals 0

    .line 23
    :try_start_0
    invoke-static {p0, p1}, Lch/duartesantos/opengym/GymReminder;->onAlert(Landroid/content/Context;Landroid/content/Intent;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 25
    invoke-virtual {p2}, Landroid/content/BroadcastReceiver$PendingResult;->finish()V

    return-void

    :catchall_0
    move-exception p0

    invoke-virtual {p2}, Landroid/content/BroadcastReceiver$PendingResult;->finish()V

    .line 26
    throw p0
.end method


# virtual methods
.method public onReceive(Landroid/content/Context;Landroid/content/Intent;)V
    .locals 3

    if-nez p2, :cond_0

    goto :goto_0

    .line 12
    :cond_0
    invoke-static {p1}, Lch/duartesantos/opengym/GymReminder;->actionCheck(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_1

    .line 14
    invoke-virtual {p1}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p2

    invoke-static {p2}, Lch/duartesantos/opengym/GymReminder;->startScan(Landroid/content/Context;)Z

    move-result p2

    if-nez p2, :cond_2

    .line 15
    invoke-virtual {p1}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p1

    const-string p2, "check: refused at the alarm too"

    invoke-static {p1, p2}, Lch/duartesantos/opengym/GymReminder;->note(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    .line 18
    :cond_1
    invoke-static {p1}, Lch/duartesantos/opengym/GymReminder;->actionEnter(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_3

    :cond_2
    :goto_0
    return-void

    .line 19
    :cond_3
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderReceiver;->goAsync()Landroid/content/BroadcastReceiver$PendingResult;

    move-result-object v0

    .line 20
    invoke-virtual {p1}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p1

    .line 21
    new-instance v1, Ljava/lang/Thread;

    new-instance v2, Lch/duartesantos/opengym/GymReminderReceiver$$ExternalSyntheticLambda0;

    invoke-direct {v2, p1, p2, v0}, Lch/duartesantos/opengym/GymReminderReceiver$$ExternalSyntheticLambda0;-><init>(Landroid/content/Context;Landroid/content/Intent;Landroid/content/BroadcastReceiver$PendingResult;)V

    const-string p1, "opengym-gym"

    invoke-direct {v1, v2, p1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;Ljava/lang/String;)V

    .line 27
    invoke-virtual {v1}, Ljava/lang/Thread;->start()V

    return-void
.end method
