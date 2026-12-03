.class public final Landroidx/health/connect/client/records/CervicalMucusRecord$Sensation;
.super Ljava/lang/Object;
.source "CervicalMucusRecord.kt"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Landroidx/health/connect/client/records/CervicalMucusRecord;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x19
    name = "Sensation"
.end annotation

.annotation runtime Lkotlin/Metadata;
    d1 = {
        "\u0000\u0014\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\u0008\u0003\n\u0002\u0010\u000e\n\u0002\u0008\u0003\u0008\u00c0\u0002\u0018\u00002\u00020\u0001B\t\u0008\u0002\u00a2\u0006\u0004\u0008\u0002\u0010\u0003R\u000e\u0010\u0004\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0006\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0007\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000\u00a8\u0006\u0008"
    }
    d2 = {
        "Landroidx/health/connect/client/records/CervicalMucusRecord$Sensation;",
        "",
        "<init>",
        "()V",
        "LIGHT",
        "",
        "MEDIUM",
        "HEAVY",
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
.field public static final HEAVY:Ljava/lang/String; = "heavy"

.field public static final INSTANCE:Landroidx/health/connect/client/records/CervicalMucusRecord$Sensation;

.field public static final LIGHT:Ljava/lang/String; = "light"

.field public static final MEDIUM:Ljava/lang/String; = "medium"


# direct methods
.method static constructor <clinit>()V
    .locals 1

    new-instance v0, Landroidx/health/connect/client/records/CervicalMucusRecord$Sensation;

    invoke-direct {v0}, Landroidx/health/connect/client/records/CervicalMucusRecord$Sensation;-><init>()V

    sput-object v0, Landroidx/health/connect/client/records/CervicalMucusRecord$Sensation;->INSTANCE:Landroidx/health/connect/client/records/CervicalMucusRecord$Sensation;

    return-void
.end method

.method private constructor <init>()V
    .locals 0

    .line 91
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method
