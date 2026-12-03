.class public final synthetic Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Lkotlin/jvm/functions/Function2;


# instance fields
.field public final synthetic f$0:Lch/duartesantos/opengym/HealthConnectPlugin;

.field public final synthetic f$1:Landroidx/health/connect/client/request/ReadRecordsRequest;


# direct methods
.method public synthetic constructor <init>(Lch/duartesantos/opengym/HealthConnectPlugin;Landroidx/health/connect/client/request/ReadRecordsRequest;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda2;->f$0:Lch/duartesantos/opengym/HealthConnectPlugin;

    iput-object p2, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda2;->f$1:Landroidx/health/connect/client/request/ReadRecordsRequest;

    return-void
.end method


# virtual methods
.method public final invoke(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    .locals 2

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda2;->f$0:Lch/duartesantos/opengym/HealthConnectPlugin;

    iget-object v1, p0, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda2;->f$1:Landroidx/health/connect/client/request/ReadRecordsRequest;

    check-cast p1, Lkotlinx/coroutines/CoroutineScope;

    check-cast p2, Lkotlin/coroutines/Continuation;

    invoke-static {v0, v1, p1, p2}, Lch/duartesantos/opengym/HealthConnectPlugin;->$r8$lambda$i9aaHShEH44bmk84mubQwCUdB3E(Lch/duartesantos/opengym/HealthConnectPlugin;Landroidx/health/connect/client/request/ReadRecordsRequest;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p1

    return-object p1
.end method
