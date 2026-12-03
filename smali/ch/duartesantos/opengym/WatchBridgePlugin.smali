.class public Lch/duartesantos/opengym/WatchBridgePlugin;
.super Lcom/getcapacitor/Plugin;
.source "WatchBridgePlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "WatchBridge"
.end annotation


# static fields
.field static final CAPABILITY_WEAR:Ljava/lang/String; = "opengym_wear"

.field static final EVENT_PREFIX:Ljava/lang/String; = "/opengym/event/"

.field private static final LOCK:Ljava/lang/Object;

.field static final OPEN:Ljava/lang/String; = "/opengym/open"

.field private static final QUEUE_FILE:Ljava/lang/String; = "watch-events.json"

.field static final SNAPSHOT:Ljava/lang/String; = "/opengym/snapshot"

.field private static volatile live:Lch/duartesantos/opengym/WatchBridgePlugin;


# instance fields
.field private capListener:Lcom/google/android/gms/wearable/CapabilityClient$OnCapabilityChangedListener;

.field private final io:Ljava/util/concurrent/ExecutorService;


# direct methods
.method public static synthetic $r8$lambda$Ilz3ePdKY959_LVTsAeAX0HH1tU(Lch/duartesantos/opengym/WatchBridgePlugin;Ljava/lang/String;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/WatchBridgePlugin;->lambda$openOnWatch$7(Ljava/lang/String;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$QMTsSjGM-pDnns0HVeCmBGgx5A8(Lch/duartesantos/opengym/WatchBridgePlugin;)V
    .locals 0

    invoke-direct {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->lambda$load$1()V

    return-void
.end method

.method public static synthetic $r8$lambda$YcMsSIynjWNOEIQG4sC2yYc6MY0(Lch/duartesantos/opengym/WatchBridgePlugin;Lcom/google/android/gms/wearable/CapabilityInfo;)V
    .locals 0

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/WatchBridgePlugin;->lambda$load$0(Lcom/google/android/gms/wearable/CapabilityInfo;)V

    return-void
.end method

.method public static synthetic $r8$lambda$bFsWWsb9R2xEuHQz89Eft-s7BBI(Lch/duartesantos/opengym/WatchBridgePlugin;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/WatchBridgePlugin;->lambda$drain$5(Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$pzxJmNhym9HJPjB6IPlBlmiQmSU(Lch/duartesantos/opengym/WatchBridgePlugin;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/WatchBridgePlugin;->lambda$status$2(Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$uhxvl9s_VWii3Quu8p2tte9Al6k(Lch/duartesantos/opengym/WatchBridgePlugin;Ljava/util/List;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/WatchBridgePlugin;->lambda$ack$6(Ljava/util/List;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method static constructor <clinit>()V
    .locals 1

    .line 68
    new-instance v0, Ljava/lang/Object;

    invoke-direct {v0}, Ljava/lang/Object;-><init>()V

    sput-object v0, Lch/duartesantos/opengym/WatchBridgePlugin;->LOCK:Ljava/lang/Object;

    return-void
.end method

.method public constructor <init>()V
    .locals 1

    .line 62
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    .line 71
    invoke-static {}, Ljava/util/concurrent/Executors;->newSingleThreadExecutor()Ljava/util/concurrent/ExecutorService;

    move-result-object v0

    iput-object v0, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->io:Ljava/util/concurrent/ExecutorService;

    return-void
.end method

.method static collect(Landroid/content/Context;)Z
    .locals 6

    const/4 v0, 0x0

    .line 218
    :try_start_0
    new-instance v1, Landroid/net/Uri$Builder;

    invoke-direct {v1}, Landroid/net/Uri$Builder;-><init>()V

    const-string v2, "wear"

    invoke-virtual {v1, v2}, Landroid/net/Uri$Builder;->scheme(Ljava/lang/String;)Landroid/net/Uri$Builder;

    move-result-object v1

    const-string v2, "/opengym/event/"

    invoke-virtual {v1, v2}, Landroid/net/Uri$Builder;->path(Ljava/lang/String;)Landroid/net/Uri$Builder;

    move-result-object v1

    invoke-virtual {v1}, Landroid/net/Uri$Builder;->build()Landroid/net/Uri;

    move-result-object v1

    .line 219
    invoke-static {p0}, Lcom/google/android/gms/wearable/Wearable;->getDataClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/DataClient;

    move-result-object v2

    const/4 v3, 0x1

    invoke-virtual {v2, v1, v3}, Lcom/google/android/gms/wearable/DataClient;->getDataItems(Landroid/net/Uri;I)Lcom/google/android/gms/tasks/Task;

    move-result-object v1

    sget-object v2, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;

    const-wide/16 v4, 0x5

    invoke-static {v1, v4, v5, v2}, Lcom/google/android/gms/tasks/Tasks;->await(Lcom/google/android/gms/tasks/Task;JLjava/util/concurrent/TimeUnit;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/google/android/gms/wearable/DataItemBuffer;

    .line 220
    invoke-virtual {v1}, Lcom/google/android/gms/wearable/DataItemBuffer;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :cond_0
    :goto_0
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    if-eqz v4, :cond_1

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/google/android/gms/wearable/DataItem;

    invoke-static {p0, v4}, Lch/duartesantos/opengym/WatchBridgePlugin;->store(Landroid/content/Context;Lcom/google/android/gms/wearable/DataItem;)Z

    move-result v4

    if-eqz v4, :cond_0

    move v0, v3

    goto :goto_0

    .line 221
    :cond_1
    invoke-virtual {v1}, Lcom/google/android/gms/wearable/DataItemBuffer;->release()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return v0
.end method

.method private synthetic lambda$ack$6(Ljava/util/List;Lcom/getcapacitor/PluginCall;)V
    .locals 3

    .line 162
    sget-object v0, Lch/duartesantos/opengym/WatchBridgePlugin;->LOCK:Ljava/lang/Object;

    monitor-enter v0

    :try_start_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v2

    invoke-static {v2}, Lch/duartesantos/opengym/WatchBridgePlugin;->readQueue(Landroid/content/Context;)Lorg/json/JSONArray;

    move-result-object v2

    invoke-static {v2, p1}, Lch/duartesantos/opengym/WatchEventQueue;->ack(Lorg/json/JSONArray;Ljava/util/Collection;)Lorg/json/JSONArray;

    move-result-object p1

    invoke-static {v1, p1}, Lch/duartesantos/opengym/WatchBridgePlugin;->writeQueue(Landroid/content/Context;Lorg/json/JSONArray;)Z

    monitor-exit v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 163
    invoke-virtual {p2}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void

    :catchall_0
    move-exception p1

    .line 162
    :try_start_1
    monitor-exit v0
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    throw p1
.end method

.method private synthetic lambda$drain$5(Lcom/getcapacitor/PluginCall;)V
    .locals 4

    .line 142
    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/WatchBridgePlugin;->collect(Landroid/content/Context;)Z

    .line 144
    sget-object v0, Lch/duartesantos/opengym/WatchBridgePlugin;->LOCK:Ljava/lang/Object;

    monitor-enter v0

    :try_start_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-static {v1}, Lch/duartesantos/opengym/WatchBridgePlugin;->readQueue(Landroid/content/Context;)Lorg/json/JSONArray;

    move-result-object v1

    invoke-static {v1}, Lch/duartesantos/opengym/WatchEventQueue;->events(Lorg/json/JSONArray;)Lorg/json/JSONArray;

    move-result-object v1

    monitor-exit v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 146
    :try_start_1
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    const-string v2, "events"

    new-instance v3, Lcom/getcapacitor/JSArray;

    invoke-virtual {v1}, Lorg/json/JSONArray;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v3, v1}, Lcom/getcapacitor/JSArray;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, v2, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_1
    .catch Lorg/json/JSONException; {:try_start_1 .. :try_end_1} :catch_0

    return-void

    .line 148
    :catch_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    const-string v1, "events"

    new-instance v2, Lcom/getcapacitor/JSArray;

    invoke-direct {v2}, Lcom/getcapacitor/JSArray;-><init>()V

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void

    :catchall_0
    move-exception p1

    .line 144
    :try_start_2
    monitor-exit v0
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    throw p1
.end method

.method private synthetic lambda$load$0(Lcom/google/android/gms/wearable/CapabilityInfo;)V
    .locals 2

    .line 78
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    invoke-interface {p1}, Lcom/google/android/gms/wearable/CapabilityInfo;->getNodes()Ljava/util/Set;

    move-result-object p1

    invoke-interface {p1}, Ljava/util/Set;->isEmpty()Z

    move-result p1

    xor-int/lit8 p1, p1, 0x1

    const-string v1, "installed"

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    move-result-object p1

    const-string v0, "watchState"

    invoke-virtual {p0, v0, p1}, Lch/duartesantos/opengym/WatchBridgePlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method private synthetic lambda$load$1()V
    .locals 1

    .line 84
    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/WatchBridgePlugin;->collect(Landroid/content/Context;)Z

    move-result v0

    if-eqz v0, :cond_0

    invoke-static {}, Lch/duartesantos/opengym/WatchBridgePlugin;->notifyEvent()V

    :cond_0
    return-void
.end method

.method private synthetic lambda$openOnWatch$7(Ljava/lang/String;Lcom/getcapacitor/PluginCall;)V
    .locals 10

    const/4 v0, 0x0

    .line 174
    :try_start_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    .line 175
    invoke-static {v1}, Lcom/google/android/gms/wearable/Wearable;->getCapabilityClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/CapabilityClient;

    move-result-object v2

    const-string v3, "opengym_wear"

    const/4 v4, 0x1

    invoke-virtual {v2, v3, v4}, Lcom/google/android/gms/wearable/CapabilityClient;->getCapability(Ljava/lang/String;I)Lcom/google/android/gms/tasks/Task;

    move-result-object v2

    sget-object v3, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;

    const-wide/16 v5, 0x5

    invoke-static {v2, v5, v6, v3}, Lcom/google/android/gms/tasks/Tasks;->await(Lcom/google/android/gms/tasks/Task;JLjava/util/concurrent/TimeUnit;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/google/android/gms/wearable/CapabilityInfo;

    .line 176
    invoke-interface {v2}, Lcom/google/android/gms/wearable/CapabilityInfo;->getNodes()Ljava/util/Set;

    move-result-object v2

    invoke-interface {v2}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :goto_0
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_0

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/google/android/gms/wearable/Node;

    .line 177
    invoke-static {v1}, Lcom/google/android/gms/wearable/Wearable;->getMessageClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/MessageClient;

    move-result-object v7

    invoke-interface {v3}, Lcom/google/android/gms/wearable/Node;->getId()Ljava/lang/String;

    move-result-object v3

    const-string v8, "/opengym/open"

    sget-object v9, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p1, v9}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v9

    invoke-virtual {v7, v3, v8, v9}, Lcom/google/android/gms/wearable/MessageClient;->sendMessage(Ljava/lang/String;Ljava/lang/String;[B)Lcom/google/android/gms/tasks/Task;

    move-result-object v3

    sget-object v7, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;

    invoke-static {v3, v5, v6, v7}, Lcom/google/android/gms/tasks/Tasks;->await(Lcom/google/android/gms/tasks/Task;JLjava/util/concurrent/TimeUnit;)Ljava/lang/Object;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    move v0, v4

    goto :goto_0

    .line 181
    :catch_0
    :cond_0
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    const-string v1, "ok"

    invoke-virtual {p1, v1, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    move-result-object p1

    invoke-virtual {p2, p1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method static synthetic lambda$sendSnapshot$3(Lcom/getcapacitor/PluginCall;Lcom/google/android/gms/wearable/DataItem;)V
    .locals 2

    .line 132
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    const-string v0, "sent"

    const/4 v1, 0x1

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    move-result-object p1

    invoke-virtual {p0, p1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method static synthetic lambda$sendSnapshot$4(Lcom/getcapacitor/PluginCall;Ljava/lang/Exception;)V
    .locals 3

    .line 133
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    const-string v1, "sent"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p1

    const-string v1, "error"

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    move-result-object p1

    invoke-virtual {p0, p1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method private synthetic lambda$status$2(Lcom/getcapacitor/PluginCall;)V
    .locals 13

    .line 99
    const-string v0, "opengym_wear"

    const-string v1, "reachable"

    const-string v2, "installed"

    const-string v3, "paired"

    const-string v4, "supported"

    new-instance v5, Lcom/getcapacitor/JSObject;

    invoke-direct {v5}, Lcom/getcapacitor/JSObject;-><init>()V

    const/4 v6, 0x0

    .line 101
    :try_start_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v7

    .line 102
    invoke-static {v7}, Lcom/google/android/gms/wearable/Wearable;->getNodeClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/NodeClient;

    move-result-object v8

    invoke-virtual {v8}, Lcom/google/android/gms/wearable/NodeClient;->getConnectedNodes()Lcom/google/android/gms/tasks/Task;

    move-result-object v8

    sget-object v9, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;

    const-wide/16 v10, 0x5

    invoke-static {v8, v10, v11, v9}, Lcom/google/android/gms/tasks/Tasks;->await(Lcom/google/android/gms/tasks/Task;JLjava/util/concurrent/TimeUnit;)Ljava/lang/Object;

    move-result-object v8

    check-cast v8, Ljava/util/List;

    .line 103
    invoke-static {v7}, Lcom/google/android/gms/wearable/Wearable;->getCapabilityClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/CapabilityClient;

    move-result-object v9

    invoke-virtual {v9, v0, v6}, Lcom/google/android/gms/wearable/CapabilityClient;->getCapability(Ljava/lang/String;I)Lcom/google/android/gms/tasks/Task;

    move-result-object v9

    sget-object v12, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;

    invoke-static {v9, v10, v11, v12}, Lcom/google/android/gms/tasks/Tasks;->await(Lcom/google/android/gms/tasks/Task;JLjava/util/concurrent/TimeUnit;)Ljava/lang/Object;

    move-result-object v9

    check-cast v9, Lcom/google/android/gms/wearable/CapabilityInfo;

    .line 104
    invoke-static {v7}, Lcom/google/android/gms/wearable/Wearable;->getCapabilityClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/CapabilityClient;

    move-result-object v7

    const/4 v12, 0x1

    invoke-virtual {v7, v0, v12}, Lcom/google/android/gms/wearable/CapabilityClient;->getCapability(Ljava/lang/String;I)Lcom/google/android/gms/tasks/Task;

    move-result-object v0

    sget-object v7, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;

    invoke-static {v0, v10, v11, v7}, Lcom/google/android/gms/tasks/Tasks;->await(Lcom/google/android/gms/tasks/Task;JLjava/util/concurrent/TimeUnit;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/google/android/gms/wearable/CapabilityInfo;

    .line 105
    invoke-interface {v9}, Lcom/google/android/gms/wearable/CapabilityInfo;->getNodes()Ljava/util/Set;

    move-result-object v7

    invoke-interface {v7}, Ljava/util/Set;->isEmpty()Z

    move-result v7

    xor-int/lit8 v9, v7, 0x1

    .line 106
    invoke-virtual {v5, v4, v12}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 107
    const-string v10, "activated"

    invoke-virtual {v5, v10, v12}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    if-eqz v7, :cond_1

    .line 108
    invoke-interface {v8}, Ljava/util/List;->isEmpty()Z

    move-result v7

    if-nez v7, :cond_0

    goto :goto_0

    :cond_0
    move v7, v6

    goto :goto_1

    :cond_1
    :goto_0
    move v7, v12

    :goto_1
    invoke-virtual {v5, v3, v7}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 109
    invoke-virtual {v5, v2, v9}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 110
    invoke-interface {v0}, Lcom/google/android/gms/wearable/CapabilityInfo;->getNodes()Ljava/util/Set;

    move-result-object v0

    invoke-interface {v0}, Ljava/util/Set;->isEmpty()Z

    move-result v0

    xor-int/2addr v0, v12

    invoke-virtual {v5, v1, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_2

    .line 112
    :catch_0
    invoke-virtual {v5, v4, v6}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 113
    invoke-virtual {v5, v3, v6}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 114
    invoke-virtual {v5, v2, v6}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 115
    invoke-virtual {v5, v1, v6}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 117
    :goto_2
    invoke-virtual {p1, v5}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method static notifyEvent()V
    .locals 3

    .line 228
    sget-object v0, Lch/duartesantos/opengym/WatchBridgePlugin;->live:Lch/duartesantos/opengym/WatchBridgePlugin;

    if-eqz v0, :cond_0

    .line 229
    new-instance v1, Lcom/getcapacitor/JSObject;

    invoke-direct {v1}, Lcom/getcapacitor/JSObject;-><init>()V

    const-string v2, "watchEvent"

    invoke-virtual {v0, v2, v1}, Lch/duartesantos/opengym/WatchBridgePlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;)V

    :cond_0
    return-void
.end method

.method private static queueFile(Landroid/content/Context;)Ljava/io/File;
    .locals 2

    .line 232
    new-instance v0, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object p0

    const-string v1, "watch-events.json"

    invoke-direct {v0, p0, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    return-object v0
.end method

.method private static readQueue(Landroid/content/Context;)Lorg/json/JSONArray;
    .locals 2

    .line 235
    invoke-static {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->queueFile(Landroid/content/Context;)Ljava/io/File;

    move-result-object p0

    .line 236
    invoke-virtual {p0}, Ljava/io/File;->exists()Z

    move-result v0

    if-nez v0, :cond_0

    new-instance p0, Lorg/json/JSONArray;

    invoke-direct {p0}, Lorg/json/JSONArray;-><init>()V

    return-object p0

    .line 237
    :cond_0
    :try_start_0
    new-instance v0, Ljava/lang/String;

    invoke-virtual {p0}, Ljava/io/File;->toPath()Ljava/nio/file/Path;

    move-result-object p0

    invoke-static {p0}, Ljava/nio/file/Files;->readAllBytes(Ljava/nio/file/Path;)[B

    move-result-object p0

    sget-object v1, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v0, p0, v1}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    invoke-static {v0}, Lch/duartesantos/opengym/WatchEventQueue;->parse(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object p0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object p0

    :catch_0
    new-instance p0, Lorg/json/JSONArray;

    invoke-direct {p0}, Lorg/json/JSONArray;-><init>()V

    return-object p0
.end method

.method static store(Landroid/content/Context;Lcom/google/android/gms/wearable/DataItem;)Z
    .locals 6

    .line 196
    invoke-interface {p1}, Lcom/google/android/gms/wearable/DataItem;->getUri()Landroid/net/Uri;

    move-result-object v0

    .line 197
    invoke-virtual {v0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    if-eqz v1, :cond_5

    .line 198
    const-string v3, "/opengym/event/"

    invoke-virtual {v1, v3}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_0

    goto :goto_1

    .line 199
    :cond_0
    invoke-static {p1}, Lcom/google/android/gms/wearable/DataMapItem;->fromDataItem(Lcom/google/android/gms/wearable/DataItem;)Lcom/google/android/gms/wearable/DataMapItem;

    move-result-object p1

    invoke-virtual {p1}, Lcom/google/android/gms/wearable/DataMapItem;->getDataMap()Lcom/google/android/gms/wearable/DataMap;

    move-result-object p1

    .line 200
    const-string v1, "event"

    invoke-virtual {p1, v1}, Lcom/google/android/gms/wearable/DataMap;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 201
    const-string v3, "seq"

    const-wide/16 v4, 0x0

    invoke-virtual {p1, v3, v4, v5}, Lcom/google/android/gms/wearable/DataMap;->getLong(Ljava/lang/String;J)J

    move-result-wide v3

    .line 203
    sget-object p1, Lch/duartesantos/opengym/WatchBridgePlugin;->LOCK:Ljava/lang/Object;

    monitor-enter p1

    if-nez v1, :cond_1

    const/4 v3, 0x0

    goto :goto_0

    .line 204
    :cond_1
    :try_start_0
    invoke-static {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->readQueue(Landroid/content/Context;)Lorg/json/JSONArray;

    move-result-object v5

    invoke-static {v5, v1, v3, v4}, Lch/duartesantos/opengym/WatchEventQueue;->add(Lorg/json/JSONArray;Ljava/lang/String;J)Lorg/json/JSONArray;

    move-result-object v3

    :goto_0
    if-eqz v3, :cond_2

    .line 205
    invoke-static {p0, v3}, Lch/duartesantos/opengym/WatchBridgePlugin;->writeQueue(Landroid/content/Context;Lorg/json/JSONArray;)Z

    move-result v2

    .line 206
    :cond_2
    monitor-exit p1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-nez v2, :cond_3

    if-nez v1, :cond_4

    .line 209
    :cond_3
    :try_start_1
    invoke-static {p0}, Lcom/google/android/gms/wearable/Wearable;->getDataClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/DataClient;

    move-result-object p0

    invoke-virtual {p0, v0}, Lcom/google/android/gms/wearable/DataClient;->deleteDataItems(Landroid/net/Uri;)Lcom/google/android/gms/tasks/Task;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    :catch_0
    :cond_4
    return v2

    :catchall_0
    move-exception p0

    .line 206
    :try_start_2
    monitor-exit p1
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    throw p0

    :cond_5
    :goto_1
    return v2
.end method

.method private static writeQueue(Landroid/content/Context;Lorg/json/JSONArray;)Z
    .locals 3

    .line 242
    invoke-static {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->queueFile(Landroid/content/Context;)Ljava/io/File;

    move-result-object p0

    .line 243
    new-instance v0, Ljava/io/File;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {p0}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, ".tmp"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    .line 244
    :try_start_0
    new-instance v1, Ljava/io/FileOutputStream;

    invoke-direct {v1, v0}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 245
    :try_start_1
    invoke-virtual {p1}, Lorg/json/JSONArray;->toString()Ljava/lang/String;

    move-result-object p1

    sget-object v2, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p1, v2}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p1

    invoke-virtual {v1, p1}, Ljava/io/FileOutputStream;->write([B)V

    .line 246
    invoke-virtual {v1}, Ljava/io/FileOutputStream;->getFD()Ljava/io/FileDescriptor;

    move-result-object p1

    invoke-virtual {p1}, Ljava/io/FileDescriptor;->sync()V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 247
    :try_start_2
    invoke-virtual {v1}, Ljava/io/FileOutputStream;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    .line 248
    invoke-virtual {v0, p0}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    move-result p0

    return p0

    :catchall_0
    move-exception p0

    .line 244
    :try_start_3
    invoke-virtual {v1}, Ljava/io/FileOutputStream;->close()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    goto :goto_0

    :catchall_1
    move-exception p1

    :try_start_4
    invoke-virtual {p0, p1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_0
    throw p0
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_0

    :catch_0
    const/4 p0, 0x0

    return p0
.end method


# virtual methods
.method public ack(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 155
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    const-string v1, "ids"

    invoke-virtual {p1, v1, v0}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v0

    .line 156
    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    const/4 v2, 0x0

    .line 157
    :goto_0
    invoke-virtual {v0}, Lcom/getcapacitor/JSArray;->length()I

    move-result v3

    if-ge v2, v3, :cond_1

    const/4 v3, 0x0

    .line 158
    invoke-virtual {v0, v2, v3}, Lcom/getcapacitor/JSArray;->optString(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v3

    if-eqz v3, :cond_0

    .line 159
    invoke-interface {v1, v3}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    :cond_0
    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    .line 161
    :cond_1
    iget-object v0, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v2, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda4;

    invoke-direct {v2, p0, v1, p1}, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda4;-><init>(Lch/duartesantos/opengym/WatchBridgePlugin;Ljava/util/List;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v0, v2}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public drain(Lcom/getcapacitor/PluginCall;)V
    .locals 2
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 141
    iget-object v0, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda3;

    invoke-direct {v1, p0, p1}, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda3;-><init>(Lch/duartesantos/opengym/WatchBridgePlugin;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public dropClips(Lcom/getcapacitor/PluginCall;)V
    .locals 0
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 190
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method protected handleOnDestroy()V
    .locals 2

    .line 89
    sget-object v0, Lch/duartesantos/opengym/WatchBridgePlugin;->live:Lch/duartesantos/opengym/WatchBridgePlugin;

    if-ne v0, p0, :cond_0

    const/4 v0, 0x0

    sput-object v0, Lch/duartesantos/opengym/WatchBridgePlugin;->live:Lch/duartesantos/opengym/WatchBridgePlugin;

    .line 90
    :cond_0
    :try_start_0
    iget-object v0, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->capListener:Lcom/google/android/gms/wearable/CapabilityClient$OnCapabilityChangedListener;

    if-eqz v0, :cond_1

    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lcom/google/android/gms/wearable/Wearable;->getCapabilityClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/CapabilityClient;

    move-result-object v0

    iget-object v1, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->capListener:Lcom/google/android/gms/wearable/CapabilityClient$OnCapabilityChangedListener;

    invoke-virtual {v0, v1}, Lcom/google/android/gms/wearable/CapabilityClient;->removeListener(Lcom/google/android/gms/wearable/CapabilityClient$OnCapabilityChangedListener;)Lcom/google/android/gms/tasks/Task;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 91
    :catch_0
    :cond_1
    iget-object v0, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->io:Ljava/util/concurrent/ExecutorService;

    invoke-interface {v0}, Ljava/util/concurrent/ExecutorService;->shutdown()V

    return-void
.end method

.method public load()V
    .locals 3

    .line 76
    sput-object p0, Lch/duartesantos/opengym/WatchBridgePlugin;->live:Lch/duartesantos/opengym/WatchBridgePlugin;

    .line 78
    :try_start_0
    new-instance v0, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda1;

    invoke-direct {v0, p0}, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda1;-><init>(Lch/duartesantos/opengym/WatchBridgePlugin;)V

    iput-object v0, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->capListener:Lcom/google/android/gms/wearable/CapabilityClient$OnCapabilityChangedListener;

    .line 79
    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lcom/google/android/gms/wearable/Wearable;->getCapabilityClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/CapabilityClient;

    move-result-object v0

    iget-object v1, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->capListener:Lcom/google/android/gms/wearable/CapabilityClient$OnCapabilityChangedListener;

    const-string v2, "opengym_wear"

    invoke-virtual {v0, v1, v2}, Lcom/google/android/gms/wearable/CapabilityClient;->addListener(Lcom/google/android/gms/wearable/CapabilityClient$OnCapabilityChangedListener;Ljava/lang/String;)Lcom/google/android/gms/tasks/Task;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 84
    :catch_0
    iget-object v0, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda2;

    invoke-direct {v1, p0}, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda2;-><init>(Lch/duartesantos/opengym/WatchBridgePlugin;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public openOnWatch(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 170
    const-string v0, "type"

    const-string v1, ""

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 171
    iget-object v1, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v2, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda7;

    invoke-direct {v2, p0, v0, p1}, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda7;-><init>(Lch/duartesantos/opengym/WatchBridgePlugin;Ljava/lang/String;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v1, v2}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public sendClips(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 187
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    const-string v1, "sent"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;I)Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method public sendSnapshot(Lcom/getcapacitor/PluginCall;)V
    .locals 5
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 123
    const-string v0, "json"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_0

    .line 124
    const-string v0, "json is required"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 126
    :cond_0
    :try_start_0
    const-string v1, "/opengym/snapshot"

    invoke-static {v1}, Lcom/google/android/gms/wearable/PutDataMapRequest;->create(Ljava/lang/String;)Lcom/google/android/gms/wearable/PutDataMapRequest;

    move-result-object v1

    .line 127
    invoke-virtual {v1}, Lcom/google/android/gms/wearable/PutDataMapRequest;->getDataMap()Lcom/google/android/gms/wearable/DataMap;

    move-result-object v2

    const-string v3, "snapshot"

    invoke-virtual {v2, v3, v0}, Lcom/google/android/gms/wearable/DataMap;->putString(Ljava/lang/String;Ljava/lang/String;)V

    .line 129
    invoke-virtual {v1}, Lcom/google/android/gms/wearable/PutDataMapRequest;->getDataMap()Lcom/google/android/gms/wearable/DataMap;

    move-result-object v0

    const-string v2, "at"

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v3

    invoke-virtual {v0, v2, v3, v4}, Lcom/google/android/gms/wearable/DataMap;->putLong(Ljava/lang/String;J)V

    .line 130
    invoke-virtual {v1}, Lcom/google/android/gms/wearable/PutDataMapRequest;->asPutDataRequest()Lcom/google/android/gms/wearable/PutDataRequest;

    move-result-object v0

    invoke-virtual {v0}, Lcom/google/android/gms/wearable/PutDataRequest;->setUrgent()Lcom/google/android/gms/wearable/PutDataRequest;

    move-result-object v0

    .line 131
    invoke-virtual {p0}, Lch/duartesantos/opengym/WatchBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-static {v1}, Lcom/google/android/gms/wearable/Wearable;->getDataClient(Landroid/content/Context;)Lcom/google/android/gms/wearable/DataClient;

    move-result-object v1

    invoke-virtual {v1, v0}, Lcom/google/android/gms/wearable/DataClient;->putDataItem(Lcom/google/android/gms/wearable/PutDataRequest;)Lcom/google/android/gms/tasks/Task;

    move-result-object v0

    new-instance v1, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda5;

    invoke-direct {v1, p1}, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda5;-><init>(Lcom/getcapacitor/PluginCall;)V

    .line 132
    invoke-virtual {v0, v1}, Lcom/google/android/gms/tasks/Task;->addOnSuccessListener(Lcom/google/android/gms/tasks/OnSuccessListener;)Lcom/google/android/gms/tasks/Task;

    move-result-object v0

    new-instance v1, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda6;

    invoke-direct {v1, p1}, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda6;-><init>(Lcom/getcapacitor/PluginCall;)V

    .line 133
    invoke-virtual {v0, v1}, Lcom/google/android/gms/tasks/Task;->addOnFailureListener(Lcom/google/android/gms/tasks/OnFailureListener;)Lcom/google/android/gms/tasks/Task;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    .line 135
    :catch_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    const-string v1, "sent"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method public status(Lcom/getcapacitor/PluginCall;)V
    .locals 2
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 98
    iget-object v0, p0, Lch/duartesantos/opengym/WatchBridgePlugin;->io:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, p1}, Lch/duartesantos/opengym/WatchBridgePlugin$$ExternalSyntheticLambda0;-><init>(Lch/duartesantos/opengym/WatchBridgePlugin;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method
