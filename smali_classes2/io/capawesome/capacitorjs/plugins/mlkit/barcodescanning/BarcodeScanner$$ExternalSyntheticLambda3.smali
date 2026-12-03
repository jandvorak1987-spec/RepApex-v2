.class public final synthetic Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

.field public final synthetic f$1:Lcom/google/common/util/concurrent/ListenableFuture;

.field public final synthetic f$2:Landroidx/camera/core/ImageAnalysis;

.field public final synthetic f$3:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;


# direct methods
.method public synthetic constructor <init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Lcom/google/common/util/concurrent/ListenableFuture;Landroidx/camera/core/ImageAnalysis;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;->f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    iput-object p2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;->f$1:Lcom/google/common/util/concurrent/ListenableFuture;

    iput-object p3, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;->f$2:Landroidx/camera/core/ImageAnalysis;

    iput-object p4, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;->f$3:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 4

    .line 0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;->f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;->f$1:Lcom/google/common/util/concurrent/ListenableFuture;

    iget-object v2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;->f$2:Landroidx/camera/core/ImageAnalysis;

    iget-object v3, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;->f$3:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;

    invoke-static {v0, v1, v2, v3}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->$r8$lambda$zbIUX_mdGY-ehC6dJnja9lN0-xQ(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Lcom/google/common/util/concurrent/ListenableFuture;Landroidx/camera/core/ImageAnalysis;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;)V

    return-void
.end method
