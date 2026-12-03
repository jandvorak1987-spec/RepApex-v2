.class public final synthetic Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Lkotlin/jvm/functions/Function2;


# instance fields
.field public final synthetic f$0:Lch/duartesantos/opengym/HealthConnectPlugin;

.field public final synthetic f$1:Ljava/lang/Class;

.field public final synthetic f$2:Ljava/util/List;


# direct methods
.method public synthetic constructor <init>(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/Class;Ljava/util/List;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;->f$0:Lch/duartesantos/opengym/HealthConnectPlugin;

    iput-object p2, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;->f$1:Ljava/lang/Class;

    iput-object p3, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;->f$2:Ljava/util/List;

    return-void
.end method


# virtual methods
.method public final invoke(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    .locals 3

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;->f$0:Lch/duartesantos/opengym/HealthConnectPlugin;

    iget-object v1, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;->f$1:Ljava/lang/Class;

    iget-object v2, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;->f$2:Ljava/util/List;

    check-cast p1, Lkotlinx/coroutines/CoroutineScope;

    check-cast p2, Lkotlin/coroutines/Continuation;

    invoke-static {v0, v1, v2, p1, p2}, Lch/duartesantos/opengym/HealthConnectPlugin;->$r8$lambda$WarCno4Rj-w8H4kG0MLJRg-Yp7g(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/Class;Ljava/util/List;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p1

    return-object p1
.end method
