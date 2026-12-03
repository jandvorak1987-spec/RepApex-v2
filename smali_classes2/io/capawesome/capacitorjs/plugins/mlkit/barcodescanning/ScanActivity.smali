.class public Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;
.super Landroid/app/Activity;
.source "ScanActivity.java"


# static fields
.field public static final EXTRA_AUTO_ZOOM:Ljava/lang/String; = "autoZoom"

.field public static final EXTRA_BARCODE:Ljava/lang/String; = "barcode"

.field public static final EXTRA_ERROR:Ljava/lang/String; = "error"

.field public static final EXTRA_FORMATS:Ljava/lang/String; = "formats"

.field private static pendingScan:Lcom/google/android/gms/tasks/Task;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Lcom/google/android/gms/tasks/Task<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode;",
            ">;"
        }
    .end annotation
.end field


# direct methods
.method public static synthetic $r8$lambda$lNWe6dTtjaMU648wX9z8lBMO7kg(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;Lcom/google/android/gms/tasks/Task;)V
    .locals 0

    invoke-direct {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->handleScanCompleted(Lcom/google/android/gms/tasks/Task;)V

    return-void
.end method

.method public constructor <init>()V
    .locals 0

    .line 22
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    return-void
.end method

.method private buildGmsBarcodeScannerOptions()Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions;
    .locals 4

    .line 47
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->getIntent()Landroid/content/Intent;

    move-result-object v0

    const-string v1, "formats"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->getIntArrayExtra(Ljava/lang/String;)[I

    move-result-object v0

    const/4 v1, 0x0

    if-eqz v0, :cond_0

    .line 48
    array-length v2, v0

    if-nez v2, :cond_1

    :cond_0
    const/4 v0, 0x1

    .line 49
    new-array v0, v0, [I

    aput v1, v0, v1

    .line 51
    :cond_1
    new-instance v2, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions$Builder;

    invoke-direct {v2}, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions$Builder;-><init>()V

    aget v3, v0, v1

    invoke-virtual {v2, v3, v0}, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions$Builder;->setBarcodeFormats(I[I)Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions$Builder;

    move-result-object v0

    .line 52
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->getIntent()Landroid/content/Intent;

    move-result-object v2

    const-string v3, "autoZoom"

    invoke-virtual {v2, v3, v1}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v1

    if-eqz v1, :cond_2

    .line 53
    invoke-virtual {v0}, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions$Builder;->enableAutoZoom()Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions$Builder;

    .line 55
    :cond_2
    invoke-virtual {v0}, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions$Builder;->build()Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions;

    move-result-object v0

    return-object v0
.end method

.method private finishWithBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;)V
    .locals 2

    const/4 v0, 0x0

    .line 59
    invoke-static {p1, v0, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->createBarcodeResultForBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;Landroid/graphics/Point;)Lcom/getcapacitor/JSObject;

    move-result-object p1

    .line 60
    new-instance v0, Landroid/content/Intent;

    invoke-direct {v0}, Landroid/content/Intent;-><init>()V

    const-string v1, "barcode"

    invoke-virtual {p1}, Lcom/getcapacitor/JSObject;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p1

    const/4 v0, -0x1

    .line 61
    invoke-direct {p0, v0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->finishWithResult(ILandroid/content/Intent;)V

    return-void
.end method

.method private finishWithError(Ljava/lang/String;)V
    .locals 2

    .line 65
    new-instance v0, Landroid/content/Intent;

    invoke-direct {v0}, Landroid/content/Intent;-><init>()V

    const-string v1, "error"

    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p1

    const/4 v0, 0x0

    .line 66
    invoke-direct {p0, v0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->finishWithResult(ILandroid/content/Intent;)V

    return-void
.end method

.method private finishWithResult(ILandroid/content/Intent;)V
    .locals 0

    .line 70
    invoke-virtual {p0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->setResult(ILandroid/content/Intent;)V

    .line 71
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->finish()V

    return-void
.end method

.method private handleScanCompleted(Lcom/google/android/gms/tasks/Task;)V
    .locals 2
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Lcom/google/android/gms/tasks/Task<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode;",
            ">;)V"
        }
    .end annotation

    .line 75
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->isDestroyed()Z

    move-result v0

    if-eqz v0, :cond_0

    return-void

    :cond_0
    const/4 v0, 0x0

    .line 78
    sput-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->pendingScan:Lcom/google/android/gms/tasks/Task;

    .line 79
    invoke-virtual {p1}, Lcom/google/android/gms/tasks/Task;->isSuccessful()Z

    move-result v1

    if-eqz v1, :cond_1

    .line 80
    invoke-virtual {p1}, Lcom/google/android/gms/tasks/Task;->getResult()Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Lcom/google/mlkit/vision/barcode/common/Barcode;

    invoke-direct {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->finishWithBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;)V

    return-void

    .line 81
    :cond_1
    invoke-virtual {p1}, Lcom/google/android/gms/tasks/Task;->isCanceled()Z

    move-result v1

    if-eqz v1, :cond_2

    const/4 p1, 0x0

    .line 82
    invoke-direct {p0, p1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->finishWithResult(ILandroid/content/Intent;)V

    return-void

    .line 84
    :cond_2
    invoke-virtual {p1}, Lcom/google/android/gms/tasks/Task;->getException()Ljava/lang/Exception;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_3

    .line 85
    const-string p1, "The scan failed."

    :cond_3
    invoke-direct {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->finishWithError(Ljava/lang/String;)V

    return-void
.end method

.method private startScan()Lcom/google/android/gms/tasks/Task;
    .locals 1
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()",
            "Lcom/google/android/gms/tasks/Task<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode;",
            ">;"
        }
    .end annotation

    .line 90
    invoke-direct {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->buildGmsBarcodeScannerOptions()Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions;

    move-result-object v0

    .line 91
    invoke-static {p0, v0}, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScanning;->getClient(Landroid/content/Context;Lcom/google/mlkit/vision/codescanner/GmsBarcodeScannerOptions;)Lcom/google/mlkit/vision/codescanner/GmsBarcodeScanner;

    move-result-object v0

    invoke-interface {v0}, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScanner;->startScan()Lcom/google/android/gms/tasks/Task;

    move-result-object v0

    return-object v0
.end method


# virtual methods
.method protected onCreate(Landroid/os/Bundle;)V
    .locals 1

    .line 35
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    if-nez p1, :cond_0

    .line 37
    invoke-direct {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->startScan()Lcom/google/android/gms/tasks/Task;

    move-result-object p1

    sput-object p1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->pendingScan:Lcom/google/android/gms/tasks/Task;

    .line 39
    :cond_0
    sget-object p1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->pendingScan:Lcom/google/android/gms/tasks/Task;

    if-nez p1, :cond_1

    .line 40
    const-string p1, "The scan result was lost because the app process was terminated."

    invoke-direct {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;->finishWithError(Ljava/lang/String;)V

    return-void

    .line 43
    :cond_1
    new-instance v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity$$ExternalSyntheticLambda0;

    invoke-direct {v0, p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity$$ExternalSyntheticLambda0;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;)V

    invoke-virtual {p1, v0}, Lcom/google/android/gms/tasks/Task;->addOnCompleteListener(Lcom/google/android/gms/tasks/OnCompleteListener;)Lcom/google/android/gms/tasks/Task;

    return-void
.end method
