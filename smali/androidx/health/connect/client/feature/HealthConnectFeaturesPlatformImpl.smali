.class public final Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl;
.super Ljava/lang/Object;
.source "HealthConnectFeaturesPlatformImpl.kt"

# interfaces
.implements Landroidx/health/connect/client/HealthConnectFeatures;


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl$Companion;
    }
.end annotation

.annotation runtime Lkotlin/Metadata;
    d1 = {
        "\u0000\u0014\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\u0008\u0003\n\u0002\u0010\u0008\n\u0002\u0008\u0003\u0008\u0000\u0018\u0000 \u00072\u00020\u0001:\u0001\u0007B\u0007\u00a2\u0006\u0004\u0008\u0002\u0010\u0003J\u0010\u0010\u0004\u001a\u00020\u00052\u0006\u0010\u0006\u001a\u00020\u0005H\u0016\u00a8\u0006\u0008"
    }
    d2 = {
        "Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl;",
        "Landroidx/health/connect/client/HealthConnectFeatures;",
        "<init>",
        "()V",
        "getFeatureStatus",
        "",
        "feature",
        "Companion",
        "connect-client_release"
    }
    k = 0x1
    mv = {
        0x2,
        0x0,
        0x0
    }
    xi = 0x30
.end annotation


# static fields
.field public static final Companion:Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl$Companion;


# direct methods
.method static constructor <clinit>()V
    .locals 2

    new-instance v0, Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl$Companion;

    const/4 v1, 0x0

    invoke-direct {v0, v1}, Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl$Companion;-><init>(Lkotlin/jvm/internal/DefaultConstructorMarker;)V

    sput-object v0, Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl;->Companion:Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl$Companion;

    return-void
.end method

.method public constructor <init>()V
    .locals 0

    .line 35
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public getFeatureStatus(I)I
    .locals 1

    .line 38
    sget-object v0, Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl;->Companion:Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl$Companion;

    invoke-virtual {v0, p1}, Landroidx/health/connect/client/feature/HealthConnectFeaturesPlatformImpl$Companion;->getFeatureStatus(I)I

    move-result p1

    return p1
.end method
