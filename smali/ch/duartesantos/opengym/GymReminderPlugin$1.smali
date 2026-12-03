.class Lch/duartesantos/opengym/GymReminderPlugin$1;
.super Ljava/lang/Object;
.source "GymReminderPlugin.java"

# interfaces
.implements Landroid/location/LocationListener;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lch/duartesantos/opengym/GymReminderPlugin;->currentPosition(Lcom/getcapacitor/PluginCall;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic val$call:Lcom/getcapacitor/PluginCall;

.field final synthetic val$done:Ljava/util/concurrent/atomic/AtomicBoolean;


# direct methods
.method constructor <init>(Lch/duartesantos/opengym/GymReminderPlugin;Ljava/util/concurrent/atomic/AtomicBoolean;Lcom/getcapacitor/PluginCall;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010,
            0x1010,
            0x1010
        }
        names = {
            null,
            null,
            null
        }
    .end annotation

    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 253
    iput-object p2, p0, Lch/duartesantos/opengym/GymReminderPlugin$1;->val$done:Ljava/util/concurrent/atomic/AtomicBoolean;

    iput-object p3, p0, Lch/duartesantos/opengym/GymReminderPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onLocationChanged(Landroid/location/Location;)V
    .locals 2

    .line 256
    iget-object v0, p0, Lch/duartesantos/opengym/GymReminderPlugin$1;->val$done:Ljava/util/concurrent/atomic/AtomicBoolean;

    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Ljava/util/concurrent/atomic/AtomicBoolean;->getAndSet(Z)Z

    move-result v0

    if-eqz v0, :cond_0

    return-void

    .line 257
    :cond_0
    iget-object v0, p0, Lch/duartesantos/opengym/GymReminderPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-static {v0, p1}, Lch/duartesantos/opengym/GymReminderPlugin;->-$$Nest$smanswer(Lcom/getcapacitor/PluginCall;Landroid/location/Location;)V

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

.method public onStatusChanged(Ljava/lang/String;ILandroid/os/Bundle;)V
    .locals 0

    return-void
.end method
