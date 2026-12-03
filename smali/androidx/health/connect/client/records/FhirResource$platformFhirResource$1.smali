.class final Landroidx/health/connect/client/records/FhirResource$platformFhirResource$1;
.super Lkotlin/jvm/internal/Lambda;
.source "FhirResource.kt"

# interfaces
.implements Lkotlin/jvm/functions/Function0;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Landroidx/health/connect/client/records/FhirResource;-><init>(ILjava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = null
.end annotation

.annotation system Ldalvik/annotation/Signature;
    value = {
        "Lkotlin/jvm/internal/Lambda;",
        "Lkotlin/jvm/functions/Function0<",
        "Landroid/health/connect/datatypes/FhirResource;",
        ">;"
    }
.end annotation

.annotation runtime Lkotlin/Metadata;
    d1 = {
        "\u0000\u000c\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\u0010\u0000\u001a\u00070\u0001\u00a2\u0006\u0002\u0008\u0002H\n\u00a2\u0006\u0002\u0008\u0003"
    }
    d2 = {
        "<anonymous>",
        "Landroid/health/connect/datatypes/FhirResource;",
        "Lkotlin/jvm/internal/EnhancedNullability;",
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
.field final synthetic this$0:Landroidx/health/connect/client/records/FhirResource;


# direct methods
.method constructor <init>(Landroidx/health/connect/client/records/FhirResource;)V
    .locals 0

    iput-object p1, p0, Landroidx/health/connect/client/records/FhirResource$platformFhirResource$1;->this$0:Landroidx/health/connect/client/records/FhirResource;

    const/4 p1, 0x0

    invoke-direct {p0, p1}, Lkotlin/jvm/internal/Lambda;-><init>(I)V

    return-void
.end method


# virtual methods
.method public final invoke()Landroid/health/connect/datatypes/FhirResource;
    .locals 4

    .line 55
    new-instance v0, Landroid/health/connect/datatypes/FhirResource$Builder;

    iget-object v1, p0, Landroidx/health/connect/client/records/FhirResource$platformFhirResource$1;->this$0:Landroidx/health/connect/client/records/FhirResource;

    invoke-virtual {v1}, Landroidx/health/connect/client/records/FhirResource;->getType()I

    move-result v1

    invoke-static {v1}, Landroidx/health/connect/client/impl/platform/records/IntDefMappingsKt;->toPlatformFhirResourceType(I)I

    move-result v1

    iget-object v2, p0, Landroidx/health/connect/client/records/FhirResource$platformFhirResource$1;->this$0:Landroidx/health/connect/client/records/FhirResource;

    invoke-virtual {v2}, Landroidx/health/connect/client/records/FhirResource;->getId()Ljava/lang/String;

    move-result-object v2

    iget-object v3, p0, Landroidx/health/connect/client/records/FhirResource$platformFhirResource$1;->this$0:Landroidx/health/connect/client/records/FhirResource;

    invoke-virtual {v3}, Landroidx/health/connect/client/records/FhirResource;->getData()Ljava/lang/String;

    move-result-object v3

    invoke-direct {v0, v1, v2, v3}, Landroid/health/connect/datatypes/FhirResource$Builder;-><init>(ILjava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0}, Landroid/health/connect/datatypes/FhirResource$Builder;->build()Landroid/health/connect/datatypes/FhirResource;

    move-result-object v0

    return-object v0
.end method

.method public bridge synthetic invoke()Ljava/lang/Object;
    .locals 1

    .line 54
    invoke-virtual {p0}, Landroidx/health/connect/client/records/FhirResource$platformFhirResource$1;->invoke()Landroid/health/connect/datatypes/FhirResource;

    move-result-object v0

    return-object v0
.end method
