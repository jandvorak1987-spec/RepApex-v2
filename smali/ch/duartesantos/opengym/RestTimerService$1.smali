.class Lch/duartesantos/opengym/RestTimerService$1;
.super Ljava/lang/Object;
.source "RestTimerService.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lch/duartesantos/opengym/RestTimerService;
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

    .line 38
    iput-object p1, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 6

    .line 41
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {v0}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgetrunning(Lch/duartesantos/opengym/RestTimerService;)Z

    move-result v0

    if-eqz v0, :cond_3

    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {v0}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgetpaused(Lch/duartesantos/opengym/RestTimerService;)Z

    move-result v0

    if-nez v0, :cond_3

    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {v0}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgetendsAt(Lch/duartesantos/opengym/RestTimerService;)J

    move-result-wide v0

    const-wide/16 v2, 0x0

    cmp-long v0, v0, v2

    if-gtz v0, :cond_0

    goto :goto_0

    .line 42
    :cond_0
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {v0}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgetendsAt(Lch/duartesantos/opengym/RestTimerService;)J

    move-result-wide v0

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v4

    sub-long/2addr v0, v4

    cmp-long v2, v0, v2

    if-gtz v2, :cond_1

    .line 44
    iget-object v0, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {v0}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$mreachEnd(Lch/duartesantos/opengym/RestTimerService;)V

    return-void

    .line 49
    :cond_1
    iget-object v2, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {v2}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$minteractive(Lch/duartesantos/opengym/RestTimerService;)Z

    move-result v2

    if-eqz v2, :cond_2

    .line 50
    iget-object v3, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {v3}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$mshow(Lch/duartesantos/opengym/RestTimerService;)V

    .line 51
    :cond_2
    iget-object v3, p0, Lch/duartesantos/opengym/RestTimerService$1;->this$0:Lch/duartesantos/opengym/RestTimerService;

    invoke-static {v3}, Lch/duartesantos/opengym/RestTimerService;->-$$Nest$fgethandler(Lch/duartesantos/opengym/RestTimerService;)Landroid/os/Handler;

    move-result-object v3

    invoke-static {v0, v1, v2}, Lch/duartesantos/opengym/RestCountdownPlan;->nextTickMs(JZ)J

    move-result-wide v0

    invoke-virtual {v3, p0, v0, v1}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    :cond_3
    :goto_0
    return-void
.end method
