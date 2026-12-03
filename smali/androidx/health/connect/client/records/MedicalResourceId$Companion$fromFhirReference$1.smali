.class final Landroidx/health/connect/client/records/MedicalResourceId$Companion$fromFhirReference$1;
.super Lkotlin/jvm/internal/Lambda;
.source "MedicalResourceId.kt"

# interfaces
.implements Lkotlin/jvm/functions/Function0;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Landroidx/health/connect/client/records/MedicalResourceId$Companion;->fromFhirReference(Ljava/lang/String;Ljava/lang/String;)Landroidx/health/connect/client/records/MedicalResourceId;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = null
.end annotation

.annotation system Ldalvik/annotation/Signature;
    value = {
        "Lkotlin/jvm/internal/Lambda;",
        "Lkotlin/jvm/functions/Function0<",
        "Landroidx/health/connect/client/records/MedicalResourceId;",
        ">;"
    }
.end annotation

.annotation runtime Lkotlin/Metadata;
    d1 = {
        "\u0000\u0008\n\u0000\n\u0002\u0018\u0002\n\u0000\u0010\u0000\u001a\u00020\u0001H\n\u00a2\u0006\u0002\u0008\u0002"
    }
    d2 = {
        "<anonymous>",
        "Landroidx/health/connect/client/records/MedicalResourceId;",
        "invoke"
    }
    k = 0x3
    mv = {
        0x2,
        0x0,
        0x0
    }
    xi = 0x30
.end annotation


# instance fields
.field final synthetic $dataSourceId:Ljava/lang/String;

.field final synthetic $fhirReference:Ljava/lang/String;


# direct methods
.method constructor <init>(Ljava/lang/String;Ljava/lang/String;)V
    .locals 0

    iput-object p1, p0, Landroidx/health/connect/client/records/MedicalResourceId$Companion$fromFhirReference$1;->$dataSourceId:Ljava/lang/String;

    iput-object p2, p0, Landroidx/health/connect/client/records/MedicalResourceId$Companion$fromFhirReference$1;->$fhirReference:Ljava/lang/String;

    const/4 p1, 0x0

    invoke-direct {p0, p1}, Lkotlin/jvm/internal/Lambda;-><init>(I)V

    return-void
.end method


# virtual methods
.method public final invoke()Landroidx/health/connect/client/records/MedicalResourceId;
    .locals 2

    .line 116
    iget-object v0, p0, Landroidx/health/connect/client/records/MedicalResourceId$Companion$fromFhirReference$1;->$dataSourceId:Ljava/lang/String;

    iget-object v1, p0, Landroidx/health/connect/client/records/MedicalResourceId$Companion$fromFhirReference$1;->$fhirReference:Ljava/lang/String;

    invoke-static {v0, v1}, Landroid/health/connect/MedicalResourceId;->fromFhirReference(Ljava/lang/String;Ljava/lang/String;)Landroid/health/connect/MedicalResourceId;

    move-result-object v0

    const-string v1, "fromFhirReference(...)"

    invoke-static {v0, v1}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullExpressionValue(Ljava/lang/Object;Ljava/lang/String;)V

    .line 117
    invoke-static {v0}, Landroidx/health/connect/client/impl/platform/records/RecordConvertersKt;->toSdkMedicalResourceId(Landroid/health/connect/MedicalResourceId;)Landroidx/health/connect/client/records/MedicalResourceId;

    move-result-object v0

    return-object v0
.end method

.method public bridge synthetic invoke()Ljava/lang/Object;
    .locals 1

    .line 115
    invoke-virtual {p0}, Landroidx/health/connect/client/records/MedicalResourceId$Companion$fromFhirReference$1;->invoke()Landroidx/health/connect/client/records/MedicalResourceId;

    move-result-object v0

    return-object v0
.end method
