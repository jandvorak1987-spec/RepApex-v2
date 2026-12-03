.class public final synthetic Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Ljava/util/concurrent/atomic/AtomicBoolean;

.field public final synthetic f$1:Landroid/location/LocationManager;

.field public final synthetic f$2:Lcom/getcapacitor/PluginCall;


# direct methods
.method public synthetic constructor <init>(Ljava/util/concurrent/atomic/AtomicBoolean;Landroid/location/LocationManager;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;->f$0:Ljava/util/concurrent/atomic/AtomicBoolean;

    iput-object p2, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;->f$1:Landroid/location/LocationManager;

    iput-object p3, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;->f$2:Lcom/getcapacitor/PluginCall;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 3

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;->f$0:Ljava/util/concurrent/atomic/AtomicBoolean;

    iget-object v1, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;->f$1:Landroid/location/LocationManager;

    iget-object v2, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda0;->f$2:Lcom/getcapacitor/PluginCall;

    invoke-static {v0, v1, v2}, Lch/duartesantos/opengym/GymReminderPlugin;->lambda$currentPosition$0(Ljava/util/concurrent/atomic/AtomicBoolean;Landroid/location/LocationManager;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method
