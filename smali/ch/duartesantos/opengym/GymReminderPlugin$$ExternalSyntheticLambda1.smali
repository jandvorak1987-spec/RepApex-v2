.class public final synthetic Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/util/function/Consumer;


# instance fields
.field public final synthetic f$0:Ljava/lang/Runnable;

.field public final synthetic f$1:Ljava/util/concurrent/atomic/AtomicBoolean;

.field public final synthetic f$2:Lcom/getcapacitor/PluginCall;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Runnable;Ljava/util/concurrent/atomic/AtomicBoolean;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;->f$0:Ljava/lang/Runnable;

    iput-object p2, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;->f$1:Ljava/util/concurrent/atomic/AtomicBoolean;

    iput-object p3, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;->f$2:Lcom/getcapacitor/PluginCall;

    return-void
.end method


# virtual methods
.method public final accept(Ljava/lang/Object;)V
    .locals 3

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;->f$0:Ljava/lang/Runnable;

    iget-object v1, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;->f$1:Ljava/util/concurrent/atomic/AtomicBoolean;

    iget-object v2, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda1;->f$2:Lcom/getcapacitor/PluginCall;

    check-cast p1, Landroid/location/Location;

    invoke-static {v0, v1, v2, p1}, Lch/duartesantos/opengym/GymReminderPlugin;->lambda$currentPosition$1(Ljava/lang/Runnable;Ljava/util/concurrent/atomic/AtomicBoolean;Lcom/getcapacitor/PluginCall;Landroid/location/Location;)V

    return-void
.end method
