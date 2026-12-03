.class public Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;
.super Ljava/lang/Object;
.source "BarcodeScanner.java"

# interfaces
.implements Landroidx/camera/core/ImageAnalysis$Analyzer;


# static fields
.field private static camera:Landroidx/camera/core/Camera;


# instance fields
.field private barcodeRawValueVotes:Ljava/util/HashMap;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Ljava/util/HashMap<",
            "Ljava/lang/String;",
            "Ljava/lang/Integer;",
            ">;"
        }
    .end annotation
.end field

.field private barcodeScannerInstance:Lcom/google/mlkit/vision/barcode/BarcodeScanner;

.field private isTorchEnabled:Z

.field private moduleInstallProgressListener:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;

.field private final plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

.field private previewView:Landroidx/camera/view/PreviewView;

.field private processCameraProvider:Landroidx/camera/lifecycle/ProcessCameraProvider;

.field private scanSettings:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;


# direct methods
.method public static synthetic $r8$lambda$GEE8Caj8GaiUuQyof_imsajn5Rs(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Ljava/lang/Exception;)V
    .locals 0

    invoke-direct {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->lambda$analyze$8(Ljava/lang/Exception;)V

    return-void
.end method

.method public static synthetic $r8$lambda$jNzFM8Hwtj1_CVjQl3knYjf1-L0(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Landroid/graphics/Point;Ljava/util/List;)V
    .locals 0

    invoke-direct {p0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->lambda$analyze$7(Landroid/graphics/Point;Ljava/util/List;)V

    return-void
.end method

.method public static synthetic $r8$lambda$zbIUX_mdGY-ehC6dJnja9lN0-xQ(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Lcom/google/common/util/concurrent/ListenableFuture;Landroidx/camera/core/ImageAnalysis;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;)V
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->lambda$startScan$0(Lcom/google/common/util/concurrent/ListenableFuture;Landroidx/camera/core/ImageAnalysis;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;)V

    return-void
.end method

.method public constructor <init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;)V
    .locals 1

    .line 82
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 78
    new-instance v0, Ljava/util/HashMap;

    invoke-direct {v0}, Ljava/util/HashMap;-><init>()V

    iput-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeRawValueVotes:Ljava/util/HashMap;

    const/4 v0, 0x0

    .line 80
    iput-boolean v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isTorchEnabled:Z

    .line 83
    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    return-void
.end method

.method private buildBarcodeScannerOptions(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;)Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions;
    .locals 2

    .line 416
    iget-object v0, p1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->formats:[I

    array-length v0, v0

    const/4 v1, 0x0

    if-nez v0, :cond_0

    const/4 p1, 0x1

    new-array p1, p1, [I

    aput v1, p1, v1

    goto :goto_0

    :cond_0
    iget-object p1, p1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->formats:[I

    .line 417
    :goto_0
    new-instance v0, Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions$Builder;

    invoke-direct {v0}, Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions$Builder;-><init>()V

    aget v1, p1, v1

    invoke-virtual {v0, v1, p1}, Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions$Builder;->setBarcodeFormats(I[I)Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions$Builder;

    move-result-object p1

    invoke-virtual {p1}, Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions$Builder;->build()Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions;

    move-result-object p1

    return-object p1
.end method

.method public static getCameraControl()Landroidx/camera/core/CameraControl;
    .locals 1

    .line 91
    sget-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    if-nez v0, :cond_0

    const/4 v0, 0x0

    return-object v0

    .line 94
    :cond_0
    invoke-interface {v0}, Landroidx/camera/core/Camera;->getCameraControl()Landroidx/camera/core/CameraControl;

    move-result-object v0

    return-object v0
.end method

.method private handleScanError(Ljava/lang/Exception;)V
    .locals 1

    .line 412
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->notifyScanErrorListener(Ljava/lang/String;)V

    return-void
.end method

.method private handleScannedBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;)V
    .locals 1

    .line 404
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->notifyBarcodeScannedListener(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;)V

    return-void
.end method

.method private handleScannedBarcodes([Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;)V
    .locals 1

    .line 408
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->notifyBarcodesScannedListener([Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;)V

    return-void
.end method

.method private hideWebViewBackground()V
    .locals 2

    .line 393
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getBridge()Lcom/getcapacitor/Bridge;

    move-result-object v0

    invoke-virtual {v0}, Lcom/getcapacitor/Bridge;->getWebView()Landroid/webkit/WebView;

    move-result-object v0

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    return-void
.end method

.method private synthetic lambda$analyze$7(Landroid/graphics/Point;Ljava/util/List;)V
    .locals 2

    .line 355
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->scanSettings:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    if-nez v0, :cond_0

    goto :goto_1

    .line 359
    :cond_0
    invoke-direct {p0, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->voteForBarcodes(Ljava/util/List;)Ljava/util/List;

    move-result-object p2

    .line 360
    invoke-interface {p2}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_0
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_1

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/google/mlkit/vision/barcode/common/Barcode;

    .line 361
    invoke-direct {p0, v1, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->handleScannedBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;)V

    goto :goto_0

    .line 363
    :cond_1
    invoke-interface {p2}, Ljava/util/List;->size()I

    move-result v0

    if-lez v0, :cond_2

    const/4 v0, 0x0

    .line 364
    new-array v0, v0, [Lcom/google/mlkit/vision/barcode/common/Barcode;

    invoke-interface {p2, v0}, Ljava/util/List;->toArray([Ljava/lang/Object;)[Ljava/lang/Object;

    move-result-object p2

    check-cast p2, [Lcom/google/mlkit/vision/barcode/common/Barcode;

    invoke-direct {p0, p2, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->handleScannedBarcodes([Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;)V

    :cond_2
    :goto_1
    return-void
.end method

.method private synthetic lambda$analyze$8(Ljava/lang/Exception;)V
    .locals 0

    .line 368
    invoke-direct {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->handleScanError(Ljava/lang/Exception;)V

    return-void
.end method

.method static synthetic lambda$analyze$9(Landroidx/camera/core/ImageProxy;Landroid/media/Image;Lcom/google/android/gms/tasks/Task;)V
    .locals 0

    .line 371
    invoke-interface {p0}, Landroidx/camera/core/ImageProxy;->close()V

    .line 372
    invoke-virtual {p1}, Landroid/media/Image;->close()V

    return-void
.end method

.method static synthetic lambda$installGoogleBarcodeScannerModule$5(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;Lcom/google/android/gms/common/moduleinstall/ModuleInstallResponse;)V
    .locals 1

    .line 229
    invoke-virtual {p1}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallResponse;->areModulesAlreadyInstalled()Z

    move-result p1

    if-eqz p1, :cond_0

    .line 230
    new-instance p1, Ljava/lang/Exception;

    const-string v0, "The Google Barcode Scanner Module is already installed."

    invoke-direct {p1, v0}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    invoke-interface {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;->error(Ljava/lang/Exception;)V

    return-void

    .line 232
    :cond_0
    invoke-interface {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;->success()V

    return-void
.end method

.method static synthetic lambda$installGoogleBarcodeScannerModule$6(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;Ljava/lang/Exception;)V
    .locals 0

    .line 236
    invoke-interface {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;->error(Ljava/lang/Exception;)V

    return-void
.end method

.method static synthetic lambda$isGoogleBarcodeScannerModuleAvailable$3(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;Lcom/google/android/gms/common/moduleinstall/ModuleAvailabilityResponse;)V
    .locals 0

    .line 213
    invoke-virtual {p1}, Lcom/google/android/gms/common/moduleinstall/ModuleAvailabilityResponse;->areModulesAvailable()Z

    move-result p1

    .line 214
    invoke-interface {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;->success(Z)V

    return-void
.end method

.method static synthetic lambda$isGoogleBarcodeScannerModuleAvailable$4(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;Ljava/lang/Exception;)V
    .locals 0

    .line 217
    invoke-interface {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;->error(Ljava/lang/Exception;)V

    return-void
.end method

.method static synthetic lambda$readBarcodesFromImage$1(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;Ljava/util/List;)V
    .locals 0

    .line 193
    invoke-interface {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;->success(Ljava/util/List;)V

    return-void
.end method

.method static synthetic lambda$readBarcodesFromImage$2(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;Ljava/lang/Exception;)V
    .locals 0

    .line 196
    invoke-interface {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;->error(Ljava/lang/Exception;)V

    return-void
.end method

.method private synthetic lambda$startScan$0(Lcom/google/common/util/concurrent/ListenableFuture;Landroidx/camera/core/ImageAnalysis;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;)V
    .locals 5

    .line 126
    :try_start_0
    invoke-interface {p1}, Lcom/google/common/util/concurrent/ListenableFuture;->get()Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Landroidx/camera/lifecycle/ProcessCameraProvider;

    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->processCameraProvider:Landroidx/camera/lifecycle/ProcessCameraProvider;

    .line 128
    new-instance p1, Landroidx/camera/core/CameraSelector$Builder;

    invoke-direct {p1}, Landroidx/camera/core/CameraSelector$Builder;-><init>()V

    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->scanSettings:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    iget-object v0, v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->lensFacing:Ljava/lang/Integer;

    invoke-virtual {v0}, Ljava/lang/Integer;->intValue()I

    move-result v0

    invoke-virtual {p1, v0}, Landroidx/camera/core/CameraSelector$Builder;->requireLensFacing(I)Landroidx/camera/core/CameraSelector$Builder;

    move-result-object p1

    invoke-virtual {p1}, Landroidx/camera/core/CameraSelector$Builder;->build()Landroidx/camera/core/CameraSelector;

    move-result-object p1

    .line 130
    new-instance v0, Landroidx/camera/view/PreviewView;

    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v1

    invoke-direct {v0, v1}, Landroidx/camera/view/PreviewView;-><init>(Landroid/content/Context;)V

    iput-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->previewView:Landroidx/camera/view/PreviewView;

    .line 131
    new-instance v1, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v2, -0x1

    invoke-direct {v1, v2, v2}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v1}, Landroidx/camera/view/PreviewView;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 134
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->previewView:Landroidx/camera/view/PreviewView;

    sget-object v1, Landroidx/camera/view/PreviewView$ScaleType;->FILL_CENTER:Landroidx/camera/view/PreviewView$ScaleType;

    invoke-virtual {v0, v1}, Landroidx/camera/view/PreviewView;->setScaleType(Landroidx/camera/view/PreviewView$ScaleType;)V

    .line 135
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->previewView:Landroidx/camera/view/PreviewView;

    const/high16 v1, -0x1000000

    invoke-virtual {v0, v1}, Landroidx/camera/view/PreviewView;->setBackgroundColor(I)V

    .line 138
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getBridge()Lcom/getcapacitor/Bridge;

    move-result-object v0

    invoke-virtual {v0}, Lcom/getcapacitor/Bridge;->getWebView()Landroid/webkit/WebView;

    move-result-object v0

    invoke-virtual {v0}, Landroid/webkit/WebView;->getParent()Landroid/view/ViewParent;

    move-result-object v0

    check-cast v0, Landroid/view/ViewGroup;

    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->previewView:Landroidx/camera/view/PreviewView;

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;I)V

    .line 140
    new-instance v0, Landroidx/camera/core/Preview$Builder;

    invoke-direct {v0}, Landroidx/camera/core/Preview$Builder;-><init>()V

    invoke-virtual {v0}, Landroidx/camera/core/Preview$Builder;->build()Landroidx/camera/core/Preview;

    move-result-object v0

    .line 141
    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->previewView:Landroidx/camera/view/PreviewView;

    invoke-virtual {v1}, Landroidx/camera/view/PreviewView;->getSurfaceProvider()Landroidx/camera/core/Preview$SurfaceProvider;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroidx/camera/core/Preview;->setSurfaceProvider(Landroidx/camera/core/Preview$SurfaceProvider;)V

    .line 144
    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->processCameraProvider:Landroidx/camera/lifecycle/ProcessCameraProvider;

    iget-object v3, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    .line 145
    invoke-virtual {v3}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v3

    check-cast v3, Landroidx/lifecycle/LifecycleOwner;

    const/4 v4, 0x2

    new-array v4, v4, [Landroidx/camera/core/UseCase;

    aput-object v0, v4, v2

    const/4 v0, 0x1

    aput-object p2, v4, v0

    .line 144
    invoke-virtual {v1, v3, p1, v4}, Landroidx/camera/lifecycle/ProcessCameraProvider;->bindToLifecycle(Landroidx/lifecycle/LifecycleOwner;Landroidx/camera/core/CameraSelector;[Landroidx/camera/core/UseCase;)Landroidx/camera/core/Camera;

    move-result-object p1

    sput-object p1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    .line 151
    invoke-interface {p3}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;->success()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 153
    invoke-interface {p3, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;->error(Ljava/lang/Exception;)V

    return-void
.end method

.method private showWebViewBackground()V
    .locals 2

    .line 400
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getBridge()Lcom/getcapacitor/Bridge;

    move-result-object v0

    invoke-virtual {v0}, Lcom/getcapacitor/Bridge;->getWebView()Landroid/webkit/WebView;

    move-result-object v0

    const/4 v1, -0x1

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    return-void
.end method

.method private voteForBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;)Ljava/lang/Integer;
    .locals 3

    .line 423
    invoke-virtual {p1}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getRawValue()Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_0

    const/4 p1, 0x0

    return-object p1

    .line 427
    :cond_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeRawValueVotes:Ljava/util/HashMap;

    invoke-virtual {v0, p1}, Ljava/util/HashMap;->containsKey(Ljava/lang/Object;)Z

    move-result v0

    const/4 v1, 0x1

    if-eqz v0, :cond_1

    .line 428
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeRawValueVotes:Ljava/util/HashMap;

    invoke-virtual {v0, p1}, Ljava/util/HashMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/lang/Integer;

    invoke-virtual {v2}, Ljava/lang/Integer;->intValue()I

    move-result v2

    add-int/2addr v2, v1

    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v1

    invoke-virtual {v0, p1, v1}, Ljava/util/HashMap;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    goto :goto_0

    .line 430
    :cond_1
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeRawValueVotes:Ljava/util/HashMap;

    invoke-static {v1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v1

    invoke-virtual {v0, p1, v1}, Ljava/util/HashMap;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 432
    :goto_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeRawValueVotes:Ljava/util/HashMap;

    invoke-virtual {v0, p1}, Ljava/util/HashMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Ljava/lang/Integer;

    return-object p1
.end method

.method private voteForBarcodes(Ljava/util/List;)Ljava/util/List;
    .locals 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode;",
            ">;)",
            "Ljava/util/List<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode;",
            ">;"
        }
    .end annotation

    .line 437
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    .line 438
    invoke-interface {p1}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :cond_0
    :goto_0
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_2

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/google/mlkit/vision/barcode/common/Barcode;

    .line 439
    invoke-direct {p0, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->voteForBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;)Ljava/lang/Integer;

    move-result-object v2

    if-eqz v2, :cond_1

    .line 440
    invoke-virtual {v2}, Ljava/lang/Integer;->intValue()I

    move-result v2

    const/16 v3, 0xa

    if-lt v2, v3, :cond_0

    .line 442
    :cond_1
    invoke-interface {v0, v1}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    goto :goto_0

    :cond_2
    return-object v0
.end method


# virtual methods
.method public analyze(Landroidx/camera/core/ImageProxy;)V
    .locals 5

    .line 344
    invoke-interface {p1}, Landroidx/camera/core/ImageProxy;->getImage()Landroid/media/Image;

    move-result-object v0

    if-eqz v0, :cond_1

    .line 346
    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeScannerInstance:Lcom/google/mlkit/vision/barcode/BarcodeScanner;

    if-nez v1, :cond_0

    goto :goto_0

    .line 350
    :cond_0
    invoke-interface {p1}, Landroidx/camera/core/ImageProxy;->getImageInfo()Landroidx/camera/core/ImageInfo;

    move-result-object v1

    invoke-interface {v1}, Landroidx/camera/core/ImageInfo;->getRotationDegrees()I

    move-result v1

    invoke-static {v0, v1}, Lcom/google/mlkit/vision/common/InputImage;->fromMediaImage(Landroid/media/Image;I)Lcom/google/mlkit/vision/common/InputImage;

    move-result-object v1

    .line 351
    new-instance v2, Landroid/graphics/Point;

    invoke-virtual {v1}, Lcom/google/mlkit/vision/common/InputImage;->getWidth()I

    move-result v3

    invoke-virtual {v1}, Lcom/google/mlkit/vision/common/InputImage;->getHeight()I

    move-result v4

    invoke-direct {v2, v3, v4}, Landroid/graphics/Point;-><init>(II)V

    .line 352
    iget-object v3, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeScannerInstance:Lcom/google/mlkit/vision/barcode/BarcodeScanner;

    .line 353
    invoke-interface {v3, v1}, Lcom/google/mlkit/vision/barcode/BarcodeScanner;->process(Lcom/google/mlkit/vision/common/InputImage;)Lcom/google/android/gms/tasks/Task;

    move-result-object v1

    new-instance v3, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda0;

    invoke-direct {v3, p0, v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda0;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Landroid/graphics/Point;)V

    .line 354
    invoke-virtual {v1, v3}, Lcom/google/android/gms/tasks/Task;->addOnSuccessListener(Lcom/google/android/gms/tasks/OnSuccessListener;)Lcom/google/android/gms/tasks/Task;

    move-result-object v1

    new-instance v2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda1;

    invoke-direct {v2, p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda1;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;)V

    .line 367
    invoke-virtual {v1, v2}, Lcom/google/android/gms/tasks/Task;->addOnFailureListener(Lcom/google/android/gms/tasks/OnFailureListener;)Lcom/google/android/gms/tasks/Task;

    move-result-object v1

    new-instance v2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda2;

    invoke-direct {v2, p1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda2;-><init>(Landroidx/camera/core/ImageProxy;Landroid/media/Image;)V

    .line 370
    invoke-virtual {v1, v2}, Lcom/google/android/gms/tasks/Task;->addOnCompleteListener(Lcom/google/android/gms/tasks/OnCompleteListener;)Lcom/google/android/gms/tasks/Task;

    :cond_1
    :goto_0
    return-void
.end method

.method public disableTorch()V
    .locals 2

    .line 253
    sget-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    if-nez v0, :cond_0

    return-void

    .line 256
    :cond_0
    invoke-interface {v0}, Landroidx/camera/core/Camera;->getCameraControl()Landroidx/camera/core/CameraControl;

    move-result-object v0

    const/4 v1, 0x0

    invoke-interface {v0, v1}, Landroidx/camera/core/CameraControl;->enableTorch(Z)Lcom/google/common/util/concurrent/ListenableFuture;

    .line 257
    iput-boolean v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isTorchEnabled:Z

    return-void
.end method

.method public enableTorch()V
    .locals 2

    .line 245
    sget-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    if-nez v0, :cond_0

    return-void

    .line 248
    :cond_0
    invoke-interface {v0}, Landroidx/camera/core/Camera;->getCameraControl()Landroidx/camera/core/CameraControl;

    move-result-object v0

    const/4 v1, 0x1

    invoke-interface {v0, v1}, Landroidx/camera/core/CameraControl;->enableTorch(Z)Lcom/google/common/util/concurrent/ListenableFuture;

    .line 249
    iput-boolean v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isTorchEnabled:Z

    return-void
.end method

.method public getCameraPermission()Lcom/getcapacitor/PermissionState;
    .locals 2

    .line 318
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    const-string v1, "camera"

    invoke-virtual {v0, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getPermissionState(Ljava/lang/String;)Lcom/getcapacitor/PermissionState;

    move-result-object v0

    return-object v0
.end method

.method public getMaxZoomRatio()Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMaxZoomRatioResult;
    .locals 2

    .line 304
    sget-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    if-nez v0, :cond_0

    const/4 v0, 0x0

    return-object v0

    .line 307
    :cond_0
    invoke-interface {v0}, Landroidx/camera/core/Camera;->getCameraInfo()Landroidx/camera/core/CameraInfo;

    move-result-object v0

    invoke-interface {v0}, Landroidx/camera/core/CameraInfo;->getZoomState()Landroidx/lifecycle/LiveData;

    move-result-object v0

    invoke-virtual {v0}, Landroidx/lifecycle/LiveData;->getValue()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroidx/camera/core/ZoomState;

    invoke-interface {v0}, Landroidx/camera/core/ZoomState;->getMaxZoomRatio()F

    move-result v0

    .line 308
    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMaxZoomRatioResult;

    invoke-direct {v1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMaxZoomRatioResult;-><init>(F)V

    return-object v1
.end method

.method public getMinZoomRatio()Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMinZoomRatioResult;
    .locals 2

    .line 295
    sget-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    if-nez v0, :cond_0

    const/4 v0, 0x0

    return-object v0

    .line 298
    :cond_0
    invoke-interface {v0}, Landroidx/camera/core/Camera;->getCameraInfo()Landroidx/camera/core/CameraInfo;

    move-result-object v0

    invoke-interface {v0}, Landroidx/camera/core/CameraInfo;->getZoomState()Landroidx/lifecycle/LiveData;

    move-result-object v0

    invoke-virtual {v0}, Landroidx/lifecycle/LiveData;->getValue()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroidx/camera/core/ZoomState;

    invoke-interface {v0}, Landroidx/camera/core/ZoomState;->getMinZoomRatio()F

    move-result v0

    .line 299
    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMinZoomRatioResult;

    invoke-direct {v1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMinZoomRatioResult;-><init>(F)V

    return-object v1
.end method

.method public getZoomRatio()Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetZoomRatioResult;
    .locals 2

    .line 286
    sget-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    if-nez v0, :cond_0

    const/4 v0, 0x0

    return-object v0

    .line 289
    :cond_0
    invoke-interface {v0}, Landroidx/camera/core/Camera;->getCameraInfo()Landroidx/camera/core/CameraInfo;

    move-result-object v0

    invoke-interface {v0}, Landroidx/camera/core/CameraInfo;->getZoomState()Landroidx/lifecycle/LiveData;

    move-result-object v0

    invoke-virtual {v0}, Landroidx/lifecycle/LiveData;->getValue()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroidx/camera/core/ZoomState;

    invoke-interface {v0}, Landroidx/camera/core/ZoomState;->getZoomRatio()F

    move-result v0

    .line 290
    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetZoomRatioResult;

    invoke-direct {v1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetZoomRatioResult;-><init>(F)V

    return-object v1
.end method

.method public handleGoogleBarcodeScannerModuleInstallProgress(ILjava/lang/Integer;)V
    .locals 1

    .line 380
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->notifyGoogleBarcodeScannerModuleInstallProgressListener(ILjava/lang/Integer;)V

    .line 381
    invoke-static {p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;->isTerminateState(I)Z

    move-result p1

    if-eqz p1, :cond_0

    .line 382
    iget-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->moduleInstallProgressListener:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;

    if-eqz p1, :cond_0

    .line 383
    iget-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object p1

    invoke-static {p1}, Lcom/google/android/gms/common/moduleinstall/ModuleInstall;->getClient(Landroid/content/Context;)Lcom/google/android/gms/common/moduleinstall/ModuleInstallClient;

    move-result-object p1

    .line 384
    iget-object p2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->moduleInstallProgressListener:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;

    invoke-interface {p1, p2}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallClient;->unregisterListener(Lcom/google/android/gms/common/moduleinstall/InstallStatusListener;)Lcom/google/android/gms/tasks/Task;

    const/4 p1, 0x0

    .line 385
    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->moduleInstallProgressListener:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;

    :cond_0
    return-void
.end method

.method public installGoogleBarcodeScannerModule(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;)V
    .locals 3

    .line 222
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScanning;->getClient(Landroid/content/Context;)Lcom/google/mlkit/vision/codescanner/GmsBarcodeScanner;

    move-result-object v0

    .line 223
    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;

    invoke-direct {v1, p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;)V

    .line 224
    invoke-static {}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest;->newBuilder()Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest$Builder;

    move-result-object v2

    invoke-virtual {v2, v0}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest$Builder;->addApi(Lcom/google/android/gms/common/api/OptionalModuleApi;)Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest$Builder;

    move-result-object v0

    invoke-virtual {v0, v1}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest$Builder;->setListener(Lcom/google/android/gms/common/moduleinstall/InstallStatusListener;)Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest$Builder;

    move-result-object v0

    invoke-virtual {v0}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest$Builder;->build()Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest;

    move-result-object v0

    .line 225
    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-static {v1}, Lcom/google/android/gms/common/moduleinstall/ModuleInstall;->getClient(Landroid/content/Context;)Lcom/google/android/gms/common/moduleinstall/ModuleInstallClient;

    move-result-object v1

    .line 227
    invoke-interface {v1, v0}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallClient;->installModules(Lcom/google/android/gms/common/moduleinstall/ModuleInstallRequest;)Lcom/google/android/gms/tasks/Task;

    move-result-object v0

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda6;

    invoke-direct {v1, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda6;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;)V

    .line 228
    invoke-virtual {v0, v1}, Lcom/google/android/gms/tasks/Task;->addOnSuccessListener(Lcom/google/android/gms/tasks/OnSuccessListener;)Lcom/google/android/gms/tasks/Task;

    move-result-object v0

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda7;

    invoke-direct {v1, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda7;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;)V

    .line 235
    invoke-virtual {v0, v1}, Lcom/google/android/gms/tasks/Task;->addOnFailureListener(Lcom/google/android/gms/tasks/OnFailureListener;)Lcom/google/android/gms/tasks/Task;

    return-void
.end method

.method public isCameraActive()Z
    .locals 1

    .line 338
    sget-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    if-eqz v0, :cond_0

    const/4 v0, 0x1

    return v0

    :cond_0
    const/4 v0, 0x0

    return v0
.end method

.method public isGoogleBarcodeScannerModuleAvailable(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;)V
    .locals 4

    .line 208
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lcom/google/mlkit/vision/codescanner/GmsBarcodeScanning;->getClient(Landroid/content/Context;)Lcom/google/mlkit/vision/codescanner/GmsBarcodeScanner;

    move-result-object v0

    .line 209
    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-static {v1}, Lcom/google/android/gms/common/moduleinstall/ModuleInstall;->getClient(Landroid/content/Context;)Lcom/google/android/gms/common/moduleinstall/ModuleInstallClient;

    move-result-object v1

    const/4 v2, 0x1

    .line 210
    new-array v2, v2, [Lcom/google/android/gms/common/api/OptionalModuleApi;

    const/4 v3, 0x0

    aput-object v0, v2, v3

    .line 211
    invoke-interface {v1, v2}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallClient;->areModulesAvailable([Lcom/google/android/gms/common/api/OptionalModuleApi;)Lcom/google/android/gms/tasks/Task;

    move-result-object v0

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda8;

    invoke-direct {v1, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda8;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;)V

    .line 212
    invoke-virtual {v0, v1}, Lcom/google/android/gms/tasks/Task;->addOnSuccessListener(Lcom/google/android/gms/tasks/OnSuccessListener;)Lcom/google/android/gms/tasks/Task;

    move-result-object v0

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda9;

    invoke-direct {v1, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda9;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;)V

    .line 216
    invoke-virtual {v0, v1}, Lcom/google/android/gms/tasks/Task;->addOnFailureListener(Lcom/google/android/gms/tasks/OnFailureListener;)Lcom/google/android/gms/tasks/Task;

    return-void
.end method

.method public isSupported()Z
    .locals 2

    .line 241
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    const-string v1, "android.hardware.camera.any"

    invoke-virtual {v0, v1}, Landroid/content/pm/PackageManager;->hasSystemFeature(Ljava/lang/String;)Z

    move-result v0

    return v0
.end method

.method public isTorchAvailable()Z
    .locals 2

    .line 273
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    const-string v1, "android.hardware.camera.flash"

    invoke-virtual {v0, v1}, Landroid/content/pm/PackageManager;->hasSystemFeature(Ljava/lang/String;)Z

    move-result v0

    return v0
.end method

.method public isTorchEnabled()Z
    .locals 1

    .line 269
    iget-boolean v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isTorchEnabled:Z

    return v0
.end method

.method public openSettings(Lcom/getcapacitor/PluginCall;)V
    .locals 3

    .line 312
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getAppId()Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    const-string v2, "package"

    invoke-static {v2, v0, v1}, Landroid/net/Uri;->fromParts(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v0

    .line 313
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.settings.APPLICATION_DETAILS_SETTINGS"

    invoke-direct {v1, v2, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    .line 314
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    const-string v2, "openSettingsResult"

    invoke-virtual {v0, p1, v1, v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->startActivityForResult(Lcom/getcapacitor/PluginCall;Landroid/content/Intent;Ljava/lang/String;)V

    return-void
.end method

.method public readBarcodesFromImage(Ljava/lang/String;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;)V
    .locals 1
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 183
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-static {v0, p1}, Lcom/google/mlkit/vision/common/InputImage;->fromFilePath(Landroid/content/Context;Landroid/net/Uri;)Lcom/google/mlkit/vision/common/InputImage;

    move-result-object p1
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 188
    invoke-direct {p0, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->buildBarcodeScannerOptions(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;)Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions;

    move-result-object p2

    .line 189
    invoke-static {p2}, Lcom/google/mlkit/vision/barcode/BarcodeScanning;->getClient(Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions;)Lcom/google/mlkit/vision/barcode/BarcodeScanner;

    move-result-object p2

    .line 191
    invoke-interface {p2, p1}, Lcom/google/mlkit/vision/barcode/BarcodeScanner;->process(Lcom/google/mlkit/vision/common/InputImage;)Lcom/google/android/gms/tasks/Task;

    move-result-object p1

    new-instance p2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda4;

    invoke-direct {p2, p3}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda4;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;)V

    .line 192
    invoke-virtual {p1, p2}, Lcom/google/android/gms/tasks/Task;->addOnSuccessListener(Lcom/google/android/gms/tasks/OnSuccessListener;)Lcom/google/android/gms/tasks/Task;

    move-result-object p1

    new-instance p2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda5;

    invoke-direct {p2, p3}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda5;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;)V

    .line 195
    invoke-virtual {p1, p2}, Lcom/google/android/gms/tasks/Task;->addOnFailureListener(Lcom/google/android/gms/tasks/OnFailureListener;)Lcom/google/android/gms/tasks/Task;

    return-void

    .line 185
    :catch_0
    new-instance p1, Ljava/lang/Exception;

    const-string p2, "The image could not be loaded."

    invoke-direct {p1, p2}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw p1
.end method

.method public requestCameraPermission(Lcom/getcapacitor/PluginCall;)V
    .locals 3

    .line 322
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    const-string v1, "camera"

    const-string v2, "cameraPermissionsCallback"

    invoke-virtual {v0, v1, p1, v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->requestPermissionForAlias(Ljava/lang/String;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    return-void
.end method

.method public requestCameraPermissionIfNotDetermined(Lcom/getcapacitor/PluginCall;)Z
    .locals 2
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 326
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->getCameraPermission()Lcom/getcapacitor/PermissionState;

    move-result-object v0

    .line 327
    sget-object v1, Lcom/getcapacitor/PermissionState;->GRANTED:Lcom/getcapacitor/PermissionState;

    if-ne v0, v1, :cond_0

    const/4 p1, 0x1

    return p1

    .line 329
    :cond_0
    sget-object v1, Lcom/getcapacitor/PermissionState;->DENIED:Lcom/getcapacitor/PermissionState;

    if-eq v0, v1, :cond_1

    .line 332
    invoke-virtual {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->requestCameraPermission(Lcom/getcapacitor/PluginCall;)V

    const/4 p1, 0x0

    return p1

    .line 330
    :cond_1
    new-instance p1, Ljava/lang/Exception;

    const-string v0, "User denied access to camera."

    invoke-direct {p1, v0}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw p1
.end method

.method public scan(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lcom/getcapacitor/PluginCall;)V
    .locals 3

    .line 201
    new-instance v0, Landroid/content/Intent;

    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    const-class v2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanActivity;

    invoke-direct {v0, v1, v2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 202
    const-string v1, "formats"

    iget-object v2, p1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->formats:[I

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[I)Landroid/content/Intent;

    .line 203
    const-string v1, "autoZoom"

    iget-boolean p1, p1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->autoZoom:Z

    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 204
    iget-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    const-string v1, "scanResult"

    invoke-virtual {p1, p2, v0, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->startActivityForResult(Lcom/getcapacitor/PluginCall;Landroid/content/Intent;Ljava/lang/String;)V

    return-void
.end method

.method public setZoomRatio(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/options/SetZoomRatioOptions;)V
    .locals 1

    .line 277
    invoke-virtual {p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/options/SetZoomRatioOptions;->getZoomRatio()F

    move-result p1

    .line 278
    sget-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    if-nez v0, :cond_0

    return-void

    .line 281
    :cond_0
    invoke-interface {v0}, Landroidx/camera/core/Camera;->getCameraControl()Landroidx/camera/core/CameraControl;

    move-result-object v0

    invoke-interface {v0, p1}, Landroidx/camera/core/CameraControl;->setZoomRatio(F)Lcom/google/common/util/concurrent/ListenableFuture;

    return-void
.end method

.method public startScan(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;)V
    .locals 3

    .line 102
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->stopScan()V

    .line 105
    invoke-direct {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->hideWebViewBackground()V

    .line 107
    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->scanSettings:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    .line 109
    invoke-direct {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->buildBarcodeScannerOptions(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;)Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions;

    move-result-object v0

    .line 110
    invoke-static {v0}, Lcom/google/mlkit/vision/barcode/BarcodeScanning;->getClient(Lcom/google/mlkit/vision/barcode/BarcodeScannerOptions;)Lcom/google/mlkit/vision/barcode/BarcodeScanner;

    move-result-object v0

    iput-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeScannerInstance:Lcom/google/mlkit/vision/barcode/BarcodeScanner;

    .line 112
    new-instance v0, Landroidx/camera/core/resolutionselector/ResolutionSelector$Builder;

    invoke-direct {v0}, Landroidx/camera/core/resolutionselector/ResolutionSelector$Builder;-><init>()V

    new-instance v1, Landroidx/camera/core/resolutionselector/ResolutionStrategy;

    iget-object p1, p1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->resolution:Landroid/util/Size;

    const/4 v2, 0x4

    invoke-direct {v1, p1, v2}, Landroidx/camera/core/resolutionselector/ResolutionStrategy;-><init>(Landroid/util/Size;I)V

    .line 113
    invoke-virtual {v0, v1}, Landroidx/camera/core/resolutionselector/ResolutionSelector$Builder;->setResolutionStrategy(Landroidx/camera/core/resolutionselector/ResolutionStrategy;)Landroidx/camera/core/resolutionselector/ResolutionSelector$Builder;

    move-result-object p1

    .line 114
    invoke-virtual {p1}, Landroidx/camera/core/resolutionselector/ResolutionSelector$Builder;->build()Landroidx/camera/core/resolutionselector/ResolutionSelector;

    move-result-object p1

    .line 116
    new-instance v0, Landroidx/camera/core/ImageAnalysis$Builder;

    invoke-direct {v0}, Landroidx/camera/core/ImageAnalysis$Builder;-><init>()V

    const/4 v1, 0x0

    .line 117
    invoke-virtual {v0, v1}, Landroidx/camera/core/ImageAnalysis$Builder;->setBackpressureStrategy(I)Landroidx/camera/core/ImageAnalysis$Builder;

    move-result-object v0

    .line 118
    invoke-virtual {v0, p1}, Landroidx/camera/core/ImageAnalysis$Builder;->setResolutionSelector(Landroidx/camera/core/resolutionselector/ResolutionSelector;)Landroidx/camera/core/ImageAnalysis$Builder;

    move-result-object p1

    .line 119
    invoke-virtual {p1}, Landroidx/camera/core/ImageAnalysis$Builder;->build()Landroidx/camera/core/ImageAnalysis;

    move-result-object p1

    .line 121
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Landroidx/core/content/ContextCompat;->getMainExecutor(Landroid/content/Context;)Ljava/util/concurrent/Executor;

    move-result-object v0

    invoke-virtual {p1, v0, p0}, Landroidx/camera/core/ImageAnalysis;->setAnalyzer(Ljava/util/concurrent/Executor;Landroidx/camera/core/ImageAnalysis$Analyzer;)V

    .line 123
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Landroidx/camera/lifecycle/ProcessCameraProvider;->getInstance(Landroid/content/Context;)Lcom/google/common/util/concurrent/ListenableFuture;

    move-result-object v0

    .line 124
    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;

    invoke-direct {v1, p0, v0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda3;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Lcom/google/common/util/concurrent/ListenableFuture;Landroidx/camera/core/ImageAnalysis;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;)V

    iget-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->plugin:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    .line 155
    invoke-virtual {p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getContext()Landroid/content/Context;

    move-result-object p1

    invoke-static {p1}, Landroidx/core/content/ContextCompat;->getMainExecutor(Landroid/content/Context;)Ljava/util/concurrent/Executor;

    move-result-object p1

    .line 124
    invoke-interface {v0, v1, p1}, Lcom/google/common/util/concurrent/ListenableFuture;->addListener(Ljava/lang/Runnable;Ljava/util/concurrent/Executor;)V

    return-void
.end method

.method public stopScan()V
    .locals 3

    .line 162
    invoke-direct {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->showWebViewBackground()V

    .line 163
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->disableTorch()V

    .line 165
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->processCameraProvider:Landroidx/camera/lifecycle/ProcessCameraProvider;

    if-eqz v0, :cond_0

    .line 166
    invoke-virtual {v0}, Landroidx/camera/lifecycle/ProcessCameraProvider;->unbindAll()V

    :cond_0
    const/4 v0, 0x0

    .line 168
    iput-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->processCameraProvider:Landroidx/camera/lifecycle/ProcessCameraProvider;

    .line 169
    sput-object v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->camera:Landroidx/camera/core/Camera;

    .line 170
    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->previewView:Landroidx/camera/view/PreviewView;

    if-eqz v1, :cond_1

    .line 171
    invoke-virtual {v1}, Landroidx/camera/view/PreviewView;->getParent()Landroid/view/ViewParent;

    move-result-object v1

    check-cast v1, Landroid/view/ViewGroup;

    iget-object v2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->previewView:Landroidx/camera/view/PreviewView;

    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->removeView(Landroid/view/View;)V

    .line 172
    iput-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->previewView:Landroidx/camera/view/PreviewView;

    .line 174
    :cond_1
    iput-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeScannerInstance:Lcom/google/mlkit/vision/barcode/BarcodeScanner;

    .line 175
    iput-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->scanSettings:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    .line 176
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->barcodeRawValueVotes:Ljava/util/HashMap;

    invoke-virtual {v0}, Ljava/util/HashMap;->clear()V

    return-void
.end method

.method public toggleTorch()V
    .locals 1

    .line 261
    iget-boolean v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isTorchEnabled:Z

    if-eqz v0, :cond_0

    .line 262
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->disableTorch()V

    return-void

    .line 264
    :cond_0
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->enableTorch()V

    return-void
.end method
