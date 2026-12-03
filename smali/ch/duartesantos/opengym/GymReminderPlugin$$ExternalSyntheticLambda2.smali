.class public final synthetic Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Landroid/os/CancellationSignal;

.field public final synthetic f$1:Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>(Landroid/os/CancellationSignal;Ljava/lang/Runnable;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda2;->f$0:Landroid/os/CancellationSignal;

    iput-object p2, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Runnable;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 2

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda2;->f$0:Landroid/os/CancellationSignal;

    iget-object v1, p0, Lch/duartesantos/opengym/GymReminderPlugin$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Runnable;

    invoke-static {v0, v1}, Lch/duartesantos/opengym/GymReminderPlugin;->lambda$currentPosition$2(Landroid/os/CancellationSignal;Ljava/lang/Runnable;)V

    return-void
.end method
