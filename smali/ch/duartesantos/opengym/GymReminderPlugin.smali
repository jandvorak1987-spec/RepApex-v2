.class public Lch/duartesantos/opengym/GymReminderPlugin;
.super Lcom/getcapacitor/Plugin;
.source "GymReminderPlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "GymReminder"
    permissions = {
        .subannotation Lcom/getcapacitor/annotation/Permission;
            alias = "location"
            strings = {
                "android.permission.ACCESS_FINE_LOCATION",
                "android.permission.ACCESS_COARSE_LOCATION"
            }
        .end subannotation,
        .subannotation Lcom/getcapacitor/annotation/Permission;
            alias = "background"
            strings = {
                "android.permission.ACCESS_BACKGROUND_LOCATION"
            }
        .end subannotation
    }
.end annotation


# direct methods
.method static bridge synthetic -$$Nest$smanswer(Lcom/getcapacitor/PluginCall;Landroid/location/Location;)V
    .locals 0

    invoke-static {p0, p1}, Lch/duartesantos/opengym/GymReminderPlugin;->answer(Lcom/getcapacitor/PluginCall;Landroid/location/Location;)V

    return-void
.end method

.method public constructor <init>()V
    .locals 0

    .line 49
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    return-void
.end method

.method private afterForegroundForBackground(Lcom/getcapacitor/PluginCall;)V
    .locals 2
    .annotation runtime Lcom/getcapacitor/annotation/PermissionCallback;
    .end annotation

    .line 182
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->hasFine(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 183
    invoke-direct {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->permissions()Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void

    .line 186
    :cond_0
    const-string v0, "background"

    const-string v1, "afterPermission"

    invoke-virtual {p0, v0, p1, v1}, Lch/duartesantos/opengym/GymReminderPlugin;->requestPermissionForAlias(Ljava/lang/String;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    return-void
.end method

.method private afterPermission(Lcom/getcapacitor/PluginCall;)V
    .locals 1
    .annotation runtime Lcom/getcapacitor/annotation/PermissionCallback;
    .end annotation

    .line 192
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->register(Landroid/content/Context;)I

    .line 193
    invoke-direct {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->permissions()Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method private static answer(Lcom/getcapacitor/PluginCall;Landroid/location/Location;)V
    .locals 4

    .line 290
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 291
    const-string v1, "lat"

    invoke-virtual {p1}, Landroid/location/Location;->getLatitude()D

    move-result-wide v2

    invoke-virtual {v0, v1, v2, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;D)Lcom/getcapacitor/JSObject;

    .line 292
    const-string v1, "lng"

    invoke-virtual {p1}, Landroid/location/Location;->getLongitude()D

    move-result-wide v2

    invoke-virtual {v0, v1, v2, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;D)Lcom/getcapacitor/JSObject;

    .line 293
    invoke-virtual {p1}, Landroid/location/Location;->hasAccuracy()Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-virtual {p1}, Landroid/location/Location;->getAccuracy()F

    move-result p1

    invoke-static {p1}, Ljava/lang/Float;->valueOf(F)Ljava/lang/Float;

    move-result-object p1

    goto :goto_0

    :cond_0
    const/4 p1, 0x0

    :goto_0
    const-string v1, "accuracy"

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 294
    invoke-virtual {p0, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method static synthetic lambda$currentPosition$0(Ljava/util/concurrent/atomic/AtomicBoolean;Landroid/location/LocationManager;Lcom/getcapacitor/PluginCall;)V
    .locals 4

    const/4 v0, 0x1

    .line 232
    invoke-virtual {p0, v0}, Ljava/util/concurrent/atomic/AtomicBoolean;->getAndSet(Z)Z

    move-result p0

    if-eqz p0, :cond_0

    return-void

    .line 233
    :cond_0
    invoke-static {p1}, Lch/duartesantos/opengym/GymReminderPlugin;->lastKnown(Landroid/location/LocationManager;)Landroid/location/Location;

    move-result-object p0

    if-eqz p0, :cond_1

    .line 234
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    invoke-virtual {p0}, Landroid/location/Location;->getTime()J

    move-result-wide v2

    sub-long/2addr v0, v2

    const-wide/32 v2, 0x927c0

    cmp-long p1, v0, v2

    if-gez p1, :cond_1

    invoke-static {p2, p0}, Lch/duartesantos/opengym/GymReminderPlugin;->answer(Lcom/getcapacitor/PluginCall;Landroid/location/Location;)V

    return-void

    .line 235
    :cond_1
    const-string p0, "no fix"

    invoke-virtual {p2, p0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method static synthetic lambda$currentPosition$1(Ljava/lang/Runnable;Ljava/util/concurrent/atomic/AtomicBoolean;Lcom/getcapacitor/PluginCall;Landroid/location/Location;)V
    .locals 0

    if-nez p3, :cond_0

    .line 242
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    :cond_0
    const/4 p0, 0x1

    .line 245
    invoke-virtual {p1, p0}, Ljava/util/concurrent/atomic/AtomicBoolean;->getAndSet(Z)Z

    move-result p0

    if-eqz p0, :cond_1

    return-void

    .line 246
    :cond_1
    invoke-static {p2, p3}, Lch/duartesantos/opengym/GymReminderPlugin;->answer(Lcom/getcapacitor/PluginCall;Landroid/location/Location;)V

    return-void
.end method

.method static synthetic lambda$currentPosition$2(Landroid/os/CancellationSignal;Ljava/lang/Runnable;)V
    .locals 0

    .line 249
    invoke-virtual {p0}, Landroid/os/CancellationSignal;->cancel()V

    .line 250
    invoke-interface {p1}, Ljava/lang/Runnable;->run()V

    return-void
.end method

.method private static lastKnown(Landroid/location/LocationManager;)Landroid/location/Location;
    .locals 7

    const/4 v0, 0x1

    const/4 v1, 0x0

    .line 279
    :try_start_0
    invoke-virtual {p0, v0}, Landroid/location/LocationManager;->getProviders(Z)Ljava/util/List;

    move-result-object v0

    invoke-interface {v0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :cond_0
    :goto_0
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_2

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/lang/String;

    .line 280
    invoke-virtual {p0, v2}, Landroid/location/LocationManager;->getLastKnownLocation(Ljava/lang/String;)Landroid/location/Location;

    move-result-object v2

    if-eqz v2, :cond_0

    if-eqz v1, :cond_1

    .line 281
    invoke-virtual {v2}, Landroid/location/Location;->getTime()J

    move-result-wide v3

    invoke-virtual {v1}, Landroid/location/Location;->getTime()J

    move-result-wide v5
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_0

    cmp-long v3, v3, v5

    if-lez v3, :cond_0

    :cond_1
    move-object v1, v2

    goto :goto_0

    :catch_0
    :cond_2
    return-object v1
.end method

.method private permissions()Lcom/getcapacitor/JSObject;
    .locals 9

    .line 70
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 71
    new-instance v1, Lcom/getcapacitor/JSObject;

    invoke-direct {v1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 72
    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->hasFine(Landroid/content/Context;)Z

    move-result v2

    .line 73
    const-string v3, "location"

    invoke-virtual {p0, v3}, Lch/duartesantos/opengym/GymReminderPlugin;->getPermissionState(Ljava/lang/String;)Lcom/getcapacitor/PermissionState;

    move-result-object v4

    .line 74
    const-string v5, "prompt"

    const-string v6, "denied"

    const-string v7, "granted"

    if-eqz v2, :cond_0

    move-object v4, v7

    goto :goto_0

    :cond_0
    sget-object v8, Lcom/getcapacitor/PermissionState;->DENIED:Lcom/getcapacitor/PermissionState;

    if-ne v4, v8, :cond_1

    move-object v4, v6

    goto :goto_0

    :cond_1
    move-object v4, v5

    :goto_0
    invoke-virtual {v1, v3, v4}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 75
    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->hasBackground(Landroid/content/Context;)Z

    move-result v3

    const-string v4, "background"

    if-eqz v3, :cond_2

    invoke-virtual {v1, v4, v7}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    goto :goto_1

    .line 76
    :cond_2
    sget v3, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v8, 0x1d

    if-lt v3, v8, :cond_3

    invoke-virtual {p0, v4}, Lch/duartesantos/opengym/GymReminderPlugin;->getPermissionState(Ljava/lang/String;)Lcom/getcapacitor/PermissionState;

    move-result-object v3

    sget-object v8, Lcom/getcapacitor/PermissionState;->DENIED:Lcom/getcapacitor/PermissionState;

    if-ne v3, v8, :cond_3

    if-eqz v2, :cond_3

    invoke-virtual {v1, v4, v6}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    goto :goto_1

    .line 77
    :cond_3
    invoke-virtual {v1, v4, v5}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 78
    :goto_1
    const-string v2, "notification"

    invoke-virtual {v0, v2}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroid/app/NotificationManager;

    if-eqz v2, :cond_4

    .line 79
    invoke-virtual {v2}, Landroid/app/NotificationManager;->areNotificationsEnabled()Z

    move-result v2

    if-eqz v2, :cond_4

    move-object v6, v7

    :cond_4
    const-string v2, "notifications"

    invoke-virtual {v1, v2, v6}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 81
    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->quickCheckAllowed(Landroid/content/Context;)Z

    move-result v0

    if-eqz v0, :cond_5

    goto :goto_2

    :cond_5
    const-string v7, "off"

    :goto_2
    const-string v0, "quick"

    invoke-virtual {v1, v0, v7}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    return-object v1
.end method


# virtual methods
.method public configure(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 87
    const-string v0, "config"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->getObject(Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    move-result-object v0

    if-nez v0, :cond_0

    .line 89
    const-string v0, "config is required"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 92
    :cond_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-static {v1, v0}, Lch/duartesantos/opengym/GymReminder;->saveConfig(Landroid/content/Context;Lorg/json/JSONObject;)V

    .line 93
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->register(Landroid/content/Context;)I

    move-result v0

    .line 94
    new-instance v1, Lcom/getcapacitor/JSObject;

    invoke-direct {v1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 95
    const-string v2, "watching"

    invoke-virtual {v1, v2, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;I)Lcom/getcapacitor/JSObject;

    .line 96
    const-string v0, "permission"

    invoke-direct {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->permissions()Lcom/getcapacitor/JSObject;

    move-result-object v2

    invoke-virtual {v1, v0, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 97
    invoke-virtual {p1, v1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method public currentPosition(Lcom/getcapacitor/PluginCall;)V
    .locals 11
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 207
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 208
    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->hasFine(Landroid/content/Context;)Z

    move-result v1

    const-string v2, "location not allowed"

    if-nez v1, :cond_0

    .line 209
    invoke-virtual {p1, v2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 212
    :cond_0
    const-string v1, "location"

    invoke-virtual {v0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/location/LocationManager;

    if-nez v1, :cond_1

    .line 214
    const-string v0, "no location service"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    :cond_1
    const/4 v3, 0x3

    .line 218
    new-array v4, v3, [Ljava/lang/String;

    sget v5, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v6, 0x1f

    const/4 v7, 0x0

    if-lt v5, v6, :cond_2

    const-string v5, "fused"

    goto :goto_0

    :cond_2
    move-object v5, v7

    :goto_0
    const/4 v6, 0x0

    aput-object v5, v4, v6

    const-string v5, "gps"

    const/4 v8, 0x1

    aput-object v5, v4, v8

    const/4 v5, 0x2

    const-string v8, "network"

    aput-object v8, v4, v5

    move v5, v6

    :goto_1
    if-ge v5, v3, :cond_4

    aget-object v8, v4, v5

    if-eqz v8, :cond_3

    .line 219
    invoke-virtual {v1}, Landroid/location/LocationManager;->getAllProviders()Ljava/util/List;

    move-result-object v9

    invoke-interface {v9, v8}, Ljava/util/List;->contains(Ljava/lang/Object;)Z

    move-result v9

    if-eqz v9, :cond_3

    invoke-virtual {v1, v8}, Landroid/location/LocationManager;->isProviderEnabled(Ljava/lang/String;)Z

    move-result v9

    if-eqz v9, :cond_3

    move-object v7, v8

    goto :goto_2

    :cond_3
    add-int/lit8 v5, v5, 0x1

    goto :goto_1

    :cond_4
    :goto_2
    if-nez v7, :cond_5

    .line 225
    const-string v0, "location is switched off"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 228
    :cond_5
    new-instance v3, Ljava/util/concurrent/atomic/AtomicBoolean;

    invoke-direct {v3, v6}, Ljava/util/concurrent/atomic/AtomicBoolean;-><init>(Z)V

    .line 229
    new-instance v4, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v5

    invoke-direct {v4, v5}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    .line 231
    new-instance v5, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;

    invoke-direct {v5, v3, v1, p1}, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;-><init>(Ljava/util/concurrent/atomic/AtomicBoolean;Landroid/location/LocationManager;Lcom/getcapacitor/PluginCall;)V

    .line 238
    :try_start_0
    sget v6, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v8, 0x1e

    const-wide/16 v9, 0x61a8

    if-lt v6, v8, :cond_6

    .line 239
    new-instance v6, Landroid/os/CancellationSignal;

    invoke-direct {v6}, Landroid/os/CancellationSignal;-><init>()V

    .line 240
    invoke-virtual {v0}, Landroid/content/Context;->getMainExecutor()Ljava/util/concurrent/Executor;

    move-result-object v0

    new-instance v8, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;

    invoke-direct {v8, v5, v3, p1}, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;-><init>(Ljava/lang/Runnable;Ljava/util/concurrent/atomic/AtomicBoolean;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {v1, v7, v6, v0, v8}, Landroid/location/LocationManager;->getCurrentLocation(Ljava/lang/String;Landroid/os/CancellationSignal;Ljava/util/concurrent/Executor;Ljava/util/function/Consumer;)V

    .line 248
    new-instance v0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda2;

    invoke-direct {v0, v6, v5}, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda2;-><init>(Landroid/os/CancellationSignal;Ljava/lang/Runnable;)V

    invoke-virtual {v4, v0, v9, v10}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    return-void

    .line 253
    :cond_6
    new-instance v0, Lch/duartesantos/opengym/GymReminderPlugin$1;

    invoke-direct {v0, p0, v3, p1}, Lch/duartesantos/opengym/GymReminderPlugin$1;-><init>(Lch/duartesantos/opengym/GymReminderPlugin;Ljava/util/concurrent/atomic/AtomicBoolean;Lcom/getcapacitor/PluginCall;)V

    .line 268
    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v3

    .line 253
    invoke-virtual {v1, v7, v0, v3}, Landroid/location/LocationManager;->requestSingleUpdate(Ljava/lang/String;Landroid/location/LocationListener;Landroid/os/Looper;)V

    .line 269
    invoke-virtual {v4, v5, v9, v10}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    .line 272
    :catch_0
    invoke-virtual {p1, v2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public get(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 135
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 136
    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->config(Landroid/content/Context;)Lorg/json/JSONObject;

    move-result-object v1

    if-eqz v1, :cond_0

    .line 139
    const-string v2, "on"

    const/4 v3, 0x0

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v2

    if-eqz v2, :cond_0

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->watching(Landroid/content/Context;)I

    move-result v2

    if-nez v2, :cond_0

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->hasFine(Landroid/content/Context;)Z

    move-result v2

    if-eqz v2, :cond_0

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->register(Landroid/content/Context;)I

    .line 140
    :cond_0
    new-instance v2, Lcom/getcapacitor/JSObject;

    invoke-direct {v2}, Lcom/getcapacitor/JSObject;-><init>()V

    if-eqz v1, :cond_1

    .line 142
    :try_start_0
    const-string v3, "config"

    invoke-static {v1}, Lcom/getcapacitor/JSObject;->fromJSONObject(Lorg/json/JSONObject;)Lcom/getcapacitor/JSObject;

    move-result-object v1

    invoke-virtual {v2, v3, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 146
    :catch_0
    :cond_1
    const-string v1, "permission"

    invoke-direct {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->permissions()Lcom/getcapacitor/JSObject;

    move-result-object v3

    invoke-virtual {v2, v1, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 147
    const-string v1, "watching"

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->watching(Landroid/content/Context;)I

    move-result v0

    invoke-virtual {v2, v1, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;I)Lcom/getcapacitor/JSObject;

    .line 148
    invoke-virtual {p1, v2}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method protected handleOnNewIntent(Landroid/content/Intent;)V
    .locals 2

    .line 63
    invoke-super {p0, p1}, Lcom/getcapacitor/Plugin;->handleOnNewIntent(Landroid/content/Intent;)V

    if-eqz p1, :cond_0

    .line 64
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->actionOpen(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_0

    .line 65
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    const/4 v0, 0x1

    const-string v1, "open"

    invoke-virtual {p0, v1, p1, v0}, Lch/duartesantos/opengym/GymReminderPlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;Z)V

    :cond_0
    return-void
.end method

.method public load()V
    .locals 3

    .line 54
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    if-nez v0, :cond_0

    const/4 v0, 0x0

    goto :goto_0

    :cond_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    invoke-virtual {v0}, Landroidx/appcompat/app/AppCompatActivity;->getIntent()Landroid/content/Intent;

    move-result-object v0

    :goto_0
    if-eqz v0, :cond_1

    .line 55
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-static {v1}, Lch/duartesantos/opengym/GymReminder;->actionOpen(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_1

    .line 56
    const-string v1, "android.intent.action.MAIN"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    .line 57
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    const/4 v1, 0x1

    const-string v2, "open"

    invoke-virtual {p0, v2, v0, v1}, Lch/duartesantos/opengym/GymReminderPlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;Z)V

    :cond_1
    return-void
.end method

.method public openSettings(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 198
    new-instance v0, Landroid/content/Intent;

    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    const-string v3, "package"

    invoke-static {v3, v1, v2}, Landroid/net/Uri;->fromParts(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    const-string v2, "android.settings.APPLICATION_DETAILS_SETTINGS"

    invoke-direct {v0, v2, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    const/high16 v1, 0x10000000

    .line 199
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 200
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-virtual {v1, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V

    .line 201
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method public permission(Lcom/getcapacitor/PluginCall;)V
    .locals 1
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 153
    invoke-direct {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->permissions()Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method public requestBackground(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 167
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 168
    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->hasBackground(Landroid/content/Context;)Z

    move-result v1

    if-nez v1, :cond_2

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1d

    if-ge v1, v2, :cond_0

    goto :goto_0

    .line 172
    :cond_0
    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->hasFine(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_1

    .line 174
    const-string v0, "location"

    const-string v1, "afterForegroundForBackground"

    invoke-virtual {p0, v0, p1, v1}, Lch/duartesantos/opengym/GymReminderPlugin;->requestPermissionForAlias(Ljava/lang/String;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    return-void

    .line 177
    :cond_1
    const-string v0, "background"

    const-string v1, "afterPermission"

    invoke-virtual {p0, v0, p1, v1}, Lch/duartesantos/opengym/GymReminderPlugin;->requestPermissionForAlias(Ljava/lang/String;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    return-void

    .line 169
    :cond_2
    :goto_0
    invoke-direct {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->permissions()Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method public requestForeground(Lcom/getcapacitor/PluginCall;)V
    .locals 2
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 158
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/GymReminder;->hasFine(Landroid/content/Context;)Z

    move-result v0

    if-eqz v0, :cond_0

    .line 159
    invoke-direct {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->permissions()Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void

    .line 162
    :cond_0
    const-string v0, "location"

    const-string v1, "afterPermission"

    invoke-virtual {p0, v0, p1, v1}, Lch/duartesantos/opengym/GymReminderPlugin;->requestPermissionForAlias(Ljava/lang/String;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    return-void
.end method

.method public server(Lcom/getcapacitor/PluginCall;)V
    .locals 5
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 117
    const-string v0, "headers"

    const-string v1, ""

    const-string v2, "server"

    invoke-virtual {p1, v2, v1}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    const/4 v3, 0x0

    if-eqz v1, :cond_1

    .line 119
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-nez v4, :cond_1

    .line 120
    new-instance v4, Lorg/json/JSONObject;

    invoke-direct {v4}, Lorg/json/JSONObject;-><init>()V

    .line 122
    :try_start_0
    invoke-virtual {v4, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 123
    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->getObject(Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    move-result-object v1

    if-nez v1, :cond_0

    .line 124
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    :cond_0
    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    move-object v3, v4

    .line 129
    :catch_0
    :cond_1
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0, v3}, Lch/duartesantos/opengym/GymReminder;->saveServer(Landroid/content/Context;Lorg/json/JSONObject;)V

    .line 130
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method public status(Lcom/getcapacitor/PluginCall;)V
    .locals 5
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 102
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 103
    const-string v1, "trainedOn"

    const-string v2, ""

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v1, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 104
    const-string v1, "quietOn"

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v1, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 105
    const-string v1, "activeSince"

    invoke-virtual {p1, v1}, Lcom/getcapacitor/PluginCall;->getDouble(Ljava/lang/String;)Ljava/lang/Double;

    move-result-object v3

    if-nez v3, :cond_0

    const-wide/16 v3, 0x0

    goto :goto_0

    .line 106
    :cond_0
    invoke-virtual {v3}, Ljava/lang/Double;->longValue()J

    move-result-wide v3

    :goto_0
    invoke-virtual {v0, v1, v3, v4}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;J)Lcom/getcapacitor/JSObject;

    .line 107
    const-string v1, "title"

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v1, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 108
    const-string v1, "body"

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v1, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 109
    const-string v1, "channel"

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v1, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 110
    const-string v1, "scan"

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 111
    invoke-virtual {p0}, Lch/duartesantos/opengym/GymReminderPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-static {v1, v0}, Lch/duartesantos/opengym/GymReminder;->saveStatus(Landroid/content/Context;Lorg/json/JSONObject;)V

    .line 112
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method
