.class public Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;
.super Ljava/lang/Object;
.source "ScanSettings.java"


# instance fields
.field public autoZoom:Z

.field public formats:[I

.field public lensFacing:Ljava/lang/Integer;

.field public resolution:Landroid/util/Size;


# direct methods
.method public constructor <init>()V
    .locals 2

    .line 11
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const/4 v0, 0x0

    .line 13
    new-array v1, v0, [I

    iput-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->formats:[I

    .line 16
    iput-boolean v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->autoZoom:Z

    return-void
.end method
