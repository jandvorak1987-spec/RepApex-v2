.class final Landroidx/health/connect/client/units/Energy$Type$KILOCALORIES;
.super Landroidx/health/connect/client/units/Energy$Type;
.source "Energy.kt"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Landroidx/health/connect/client/units/Energy$Type;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = "KILOCALORIES"
.end annotation

.annotation runtime Lkotlin/Metadata;
    d1 = {
        "\u0000\u001b\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0006\n\u0002\u0008\u0003\n\u0002\u0010\u000e\n\u0002\u0008\u0003*\u0001\u0000\u0008\u00ca\u0001\u0018\u00002\u00020\u0001R\u0014\u0010\u0002\u001a\u00020\u0003X\u0096D\u00a2\u0006\u0008\n\u0000\u001a\u0004\u0008\u0004\u0010\u0005R\u0014\u0010\u0006\u001a\u00020\u0007X\u0096D\u00a2\u0006\u0008\n\u0000\u001a\u0004\u0008\u0008\u0010\t\u00a8\u0006\n"
    }
    d2 = {
        "androidx/health/connect/client/units/Energy.Type.KILOCALORIES",
        "Landroidx/health/connect/client/units/Energy$Type;",
        "caloriesPerUnit",
        "",
        "getCaloriesPerUnit",
        "()D",
        "title",
        "",
        "getTitle",
        "()Ljava/lang/String;",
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


# instance fields
.field private final caloriesPerUnit:D

.field private final title:Ljava/lang/String;


# direct methods
.method constructor <init>(Ljava/lang/String;I)V
    .locals 1
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    const/4 v0, 0x0

    .line 101
    invoke-direct {p0, p1, p2, v0}, Landroidx/health/connect/client/units/Energy$Type;-><init>(Ljava/lang/String;ILkotlin/jvm/internal/DefaultConstructorMarker;)V

    const-wide p1, 0x408f400000000000L    # 1000.0

    .line 102
    iput-wide p1, p0, Landroidx/health/connect/client/units/Energy$Type$KILOCALORIES;->caloriesPerUnit:D

    .line 103
    const-string p1, "kcal"

    iput-object p1, p0, Landroidx/health/connect/client/units/Energy$Type$KILOCALORIES;->title:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public getCaloriesPerUnit()D
    .locals 2

    .line 102
    iget-wide v0, p0, Landroidx/health/connect/client/units/Energy$Type$KILOCALORIES;->caloriesPerUnit:D

    return-wide v0
.end method

.method public getTitle()Ljava/lang/String;
    .locals 1

    .line 103
    iget-object v0, p0, Landroidx/health/connect/client/units/Energy$Type$KILOCALORIES;->title:Ljava/lang/String;

    return-object v0
.end method
