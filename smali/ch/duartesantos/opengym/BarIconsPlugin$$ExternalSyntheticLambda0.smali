.class public final synthetic Lch/duartesantos/opengym/BarIconsPlugin$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Landroid/app/Activity;

.field public final synthetic f$1:Z

.field public final synthetic f$2:Lcom/getcapacitor/PluginCall;


# direct methods
.method public synthetic constructor <init>(Landroid/app/Activity;ZLcom/getcapacitor/PluginCall;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/BarIconsPlugin$$ExternalSyntheticLambda0;->f$0:Landroid/app/Activity;

    iput-boolean p2, p0, Lch/duartesantos/opengym/BarIconsPlugin$$ExternalSyntheticLambda0;->f$1:Z

    iput-object p3, p0, Lch/duartesantos/opengym/BarIconsPlugin$$ExternalSyntheticLambda0;->f$2:Lcom/getcapacitor/PluginCall;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 3

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/BarIconsPlugin$$ExternalSyntheticLambda0;->f$0:Landroid/app/Activity;

    iget-boolean v1, p0, Lch/duartesantos/opengym/BarIconsPlugin$$ExternalSyntheticLambda0;->f$1:Z

    iget-object v2, p0, Lch/duartesantos/opengym/BarIconsPlugin$$ExternalSyntheticLambda0;->f$2:Lcom/getcapacitor/PluginCall;

    invoke-static {v0, v1, v2}, Lch/duartesantos/opengym/BarIconsPlugin;->lambda$setStyle$0(Landroid/app/Activity;ZLcom/getcapacitor/PluginCall;)V

    return-void
.end method
