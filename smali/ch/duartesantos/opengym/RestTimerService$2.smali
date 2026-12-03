.class Lch/duartesantos/opengym/RestTimerService$2;
.super Landroid/content/BroadcastReceiver;
.source "RestTimerService.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lch/duartesantos/opengym/RestTimerService;->onCreate()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lch/duartesantos/opengym/RestTimerService;


# direct methods
.method constructor <init>(Lch/duartesantos/opengym/RestTimerService;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010
        }
        names = {
            null
        }
    .end annotation

    .line 59
    iput-object p1, p0, Lch/duartesantos/opengym/RestTimerService$2;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-direct {p0}, Landroid/content/BroadcastReceiver;-><init>()V

    return-void
.end method


# virtual methods
.method public onReceive(Landroid/content/Context;Landroid/content/Intent;)V
    .locals 0

    .line 62
    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService$2;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {p1}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgetrunning(Lch/duartesantos/opengym/RestTimerService;)Z

    move-result p1

    if-eqz p1, :cond_1

    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService$2;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {p1}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgetpaused(Lch/duartesantos/opengym/RestTimerService;)Z

    move-result p1

    if-eqz p1, :cond_0

    goto :goto_0

    .line 63
    :cond_0
    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService$2;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {p1}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgethandler(Lch/duartesantos/opengym/RestTimerService;)Landroid/os/Handler;

    move-result-object p1

    iget-object p2, p0, Lch/duartesantos/opengym/RestTimerService$2;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {p2}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgettick(Lch/duartesantos/opengym/RestTimerService;)Ljava/lang/Runnable;

    move-result-object p2

    invoke-virtual {p1, p2}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 64
    iget-object p1, p0, Lch/duartesantos/opengym/RestTimerService$2;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {p1}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgettick(Lch/duartesantos/opengym/RestTimerService;)Ljava/lang/Runnable;

    move-result-object p1

    invoke-interface {p1}, Ljava/lang/Runnable;->run()V

    :cond_1
    :goto_0
    return-void
.end method
