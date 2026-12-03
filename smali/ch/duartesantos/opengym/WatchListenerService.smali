.class public Lch/duartesantos/opengym/WatchListenerService;
.super Lcom/google/android/gms/wearable/WearableListenerService;
.source "WatchListenerService.java"


# direct methods
.method public constructor <init>()V
    .locals 0

    .line 12
    invoke-direct {p0}, Lcom/google/android/gms/wearable/WearableListenerService;-><init>()V

    return-void
.end method


# virtual methods
.method public onDataChanged(Lcom/google/android/gms/wearable/DataEventBuffer;)V
    .locals 5

    .line 16
    invoke-virtual {p1}, Lcom/google/android/gms/wearable/DataEventBuffer;->iterator()Ljava/util/Iterator;

    move-result-object v0

    const/4 v1, 0x0

    :cond_0
    :goto_0
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_2

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/google/android/gms/wearable/DataEvent;

    .line 17
    invoke-interface {v2}, Lcom/google/android/gms/wearable/DataEvent;->getType()I

    move-result v3

    const/4 v4, 0x1

    if-eq v3, v4, :cond_1

    goto :goto_0

    .line 18
    :cond_1
    invoke-interface {v2}, Lcom/google/android/gms/wearable/DataEvent;->getDataItem()Lcom/google/android/gms/wearable/DataItem;

    move-result-object v2

    invoke-static {p0, v2}, Lch/duartesantos/opengym/WatchBridgePlugin;->store(Landroid/content/Context;Lcom/google/android/gms/wearable/DataItem;)Z

    move-result v2

    if-eqz v2, :cond_0

    move v1, v4

    goto :goto_0

    .line 20
    :cond_2
    invoke-virtual {p1}, Lcom/google/android/gms/wearable/DataEventBuffer;->release()V

    if-eqz v1, :cond_3

    .line 21
    invoke-static {}, Lch/duartesantos/opengym/WatchBridgePlugin;->notifyEvent()V

    :cond_3
    return-void
.end method
