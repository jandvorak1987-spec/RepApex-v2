.class public Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;
.super Lcom/getcapacitor/Plugin;
.source "BarcodeScannerPlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "BarcodeScanner"
    permissions = {
        .subannotation Lcom/getcapacitor/annotation/Permission;
            alias = "camera"
            strings = {
                "android.permission.CAMERA"
            }
        .end subannotation
    }
.end annotation


# static fields
.field public static final BARCODES_SCANNED_EVENT:Ljava/lang/String; = "barcodesScanned"

.field public static final BARCODE_SCANNED_EVENT:Ljava/lang/String; = "barcodeScanned"

.field public static final CAMERA:Ljava/lang/String; = "camera"

.field public static final ERROR_GOOGLE_BARCODE_SCANNER_MODULE_ALREADY_INSTALLED:Ljava/lang/String; = "The Google Barcode Scanner Module is already installed."

.field public static final ERROR_GOOGLE_BARCODE_SCANNER_MODULE_NOT_AVAILABLE:Ljava/lang/String; = "The Google Barcode Scanner Module is not available. You must install it first using the installGoogleBarcodeScannerModule method."

.field public static final ERROR_LOAD_IMAGE_FAILED:Ljava/lang/String; = "The image could not be loaded."

.field public static final ERROR_NO_ACTIVE_SCAN_SESSION:Ljava/lang/String; = "There is no active scan session."

.field public static final ERROR_PATH_MISSING:Ljava/lang/String; = "path must be provided."

.field public static final ERROR_PERMISSION_DENIED:Ljava/lang/String; = "User denied access to camera."

.field public static final ERROR_SCAN_CANCELED:Ljava/lang/String; = "scan canceled."

.field public static final ERROR_SCAN_FAILED:Ljava/lang/String; = "The scan failed."

.field public static final ERROR_SCAN_RESULT_LOST:Ljava/lang/String; = "The scan result was lost because the app process was terminated."

.field public static final ERROR_ZOOM_RATIO_MISSING:Ljava/lang/String; = "zoomRatio must be provided."

.field public static final GOOGLE_BARCODE_SCANNER_MODULE_INSTALL_PROGRESS_EVENT:Ljava/lang/String; = "googleBarcodeScannerModuleInstallProgress"

.field public static final SCAN_ERROR_EVENT:Ljava/lang/String; = "scanError"

.field public static final TAG:Ljava/lang/String; = "BarcodeScanner"


# instance fields
.field private implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;


# direct methods
.method public static synthetic $r8$lambda$TyZQEk23Z0JAor6OhSv0e0RVRQc(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->lambda$startScan$0(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$nW_y3lVyvpicPKPKzdGVrYse-70(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->lambda$stopScan$1(Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method static bridge synthetic -$$Nest$fgetimplementation(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;)Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;
    .locals 0

    iget-object p0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    return-object p0
.end method

.method public constructor <init>()V
    .locals 0

    .line 37
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    return-void
.end method

.method private cameraPermissionsCallback(Lcom/getcapacitor/PluginCall;)V
    .locals 2
    .annotation runtime Lcom/getcapacitor/annotation/PermissionCallback;
    .end annotation

    .line 461
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->getMethodName()Ljava/lang/String;

    move-result-object v0

    const-string v1, "startScan"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    .line 462
    invoke-virtual {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->startScan(Lcom/getcapacitor/PluginCall;)V

    :cond_0
    return-void
.end method

.method private getScreenSize()Landroid/graphics/Point;
    .locals 3

    .line 525
    new-instance v0, Landroid/util/DisplayMetrics;

    invoke-direct {v0}, Landroid/util/DisplayMetrics;-><init>()V

    .line 526
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v1

    invoke-virtual {v1}, Landroidx/appcompat/app/AppCompatActivity;->getWindowManager()Landroid/view/WindowManager;

    move-result-object v1

    invoke-interface {v1}, Landroid/view/WindowManager;->getDefaultDisplay()Landroid/view/Display;

    move-result-object v1

    invoke-virtual {v1, v0}, Landroid/view/Display;->getMetrics(Landroid/util/DisplayMetrics;)V

    .line 527
    new-instance v1, Landroid/graphics/Point;

    iget v2, v0, Landroid/util/DisplayMetrics;->widthPixels:I

    iget v0, v0, Landroid/util/DisplayMetrics;->heightPixels:I

    invoke-direct {v1, v2, v0}, Landroid/graphics/Point;-><init>(II)V

    return-object v1
.end method

.method private synthetic lambda$startScan$0(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lcom/getcapacitor/PluginCall;)V
    .locals 2

    .line 92
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$1;

    invoke-direct {v1, p0, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$1;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {v0, p1, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->startScan(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/StartScanResultCallback;)V

    return-void
.end method

.method private synthetic lambda$stopScan$1(Lcom/getcapacitor/PluginCall;)V
    .locals 1

    .line 118
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->stopScan()V

    .line 119
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method


# virtual methods
.method public disableTorch(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 233
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->disableTorch()V

    .line 234
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 236
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 237
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public enableTorch(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 222
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->enableTorch()V

    .line 223
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 225
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 226
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public getMaxZoomRatio(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 331
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isCameraActive()Z

    move-result v0

    if-nez v0, :cond_0

    .line 333
    const-string v0, "There is no active scan session."

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 337
    :cond_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->getMaxZoomRatio()Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMaxZoomRatioResult;

    move-result-object v0

    .line 338
    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMaxZoomRatioResult;->toJSObject()Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 340
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 341
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public getMinZoomRatio(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 314
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isCameraActive()Z

    move-result v0

    if-nez v0, :cond_0

    .line 316
    const-string v0, "There is no active scan session."

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 320
    :cond_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->getMinZoomRatio()Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMinZoomRatioResult;

    move-result-object v0

    .line 321
    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMinZoomRatioResult;->toJSObject()Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 323
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 324
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public getZoomRatio(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 297
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isCameraActive()Z

    move-result v0

    if-nez v0, :cond_0

    .line 299
    const-string v0, "There is no active scan session."

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 303
    :cond_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->getZoomRatio()Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetZoomRatioResult;

    move-result-object v0

    .line 304
    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetZoomRatioResult;->toJSObject()Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 306
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 307
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public installGoogleBarcodeScannerModule(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 383
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$5;

    invoke-direct {v1, p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$5;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {v0, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->installGoogleBarcodeScannerModule(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 398
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 399
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public isGoogleBarcodeScannerModuleAvailable(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 358
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$4;

    invoke-direct {v1, p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$4;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {v0, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isGoogleBarcodeScannerModuleAvailable(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 375
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 376
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public isSupported(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 210
    :try_start_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 211
    const-string v1, "supported"

    iget-object v2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isSupported()Z

    move-result v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 212
    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 214
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 215
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public isTorchAvailable(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 267
    :try_start_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 268
    const-string v1, "available"

    iget-object v2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isTorchAvailable()Z

    move-result v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 269
    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 271
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 272
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public isTorchEnabled(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 255
    :try_start_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 256
    const-string v1, "enabled"

    iget-object v2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isTorchEnabled()Z

    move-result v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 257
    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 259
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 260
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public load()V
    .locals 3

    .line 66
    :try_start_0
    new-instance v0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-direct {v0, p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;)V

    iput-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 68
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    return-void
.end method

.method public notifyBarcodeScannedListener(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;)V
    .locals 1

    .line 468
    :try_start_0
    invoke-direct {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getScreenSize()Landroid/graphics/Point;

    move-result-object v0

    .line 469
    invoke-static {p1, p2, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->createBarcodeResultForBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;Landroid/graphics/Point;)Lcom/getcapacitor/JSObject;

    move-result-object p1

    .line 471
    new-instance p2, Lcom/getcapacitor/JSObject;

    invoke-direct {p2}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 472
    const-string v0, "barcode"

    invoke-virtual {p2, v0, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 473
    const-string p1, "barcodeScanned"

    invoke-virtual {p0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 475
    const-string p2, "BarcodeScanner"

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-static {p2, v0, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    return-void
.end method

.method public notifyBarcodesScannedListener([Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;)V
    .locals 5

    .line 481
    :try_start_0
    invoke-direct {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getScreenSize()Landroid/graphics/Point;

    move-result-object v0

    .line 482
    new-instance v1, Lcom/getcapacitor/JSArray;

    invoke-direct {v1}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 483
    array-length v2, p1

    const/4 v3, 0x0

    :goto_0
    if-ge v3, v2, :cond_0

    aget-object v4, p1, v3

    .line 484
    invoke-static {v4, p2, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->createBarcodeResultForBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;Landroid/graphics/Point;)Lcom/getcapacitor/JSObject;

    move-result-object v4

    .line 485
    invoke-virtual {v1, v4}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    .line 488
    :cond_0
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 489
    const-string p2, "barcodes"

    invoke-virtual {p1, p2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 490
    const-string p2, "barcodesScanned"

    invoke-virtual {p0, p2, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 492
    const-string p2, "BarcodeScanner"

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-static {p2, v0, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    return-void
.end method

.method public notifyGoogleBarcodeScannerModuleInstallProgressListener(ILjava/lang/Integer;)V
    .locals 2

    .line 509
    :try_start_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 510
    const-string v1, "state"

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;I)Lcom/getcapacitor/JSObject;

    if-eqz p2, :cond_0

    .line 512
    const-string p1, "progress"

    invoke-virtual {v0, p1, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 515
    :cond_0
    const-string p1, "googleBarcodeScannerModuleInstallProgress"

    invoke-virtual {p0, p1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 517
    const-string p2, "BarcodeScanner"

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-static {p2, v0, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    return-void
.end method

.method public notifyScanErrorListener(Ljava/lang/String;)V
    .locals 2

    .line 498
    :try_start_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 499
    const-string v1, "message"

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 501
    const-string p1, "scanError"

    invoke-virtual {p0, p1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 503
    const-string v0, "BarcodeScanner"

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v1

    invoke-static {v0, v1, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    return-void
.end method

.method public openSettings(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 348
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->openSettings(Lcom/getcapacitor/PluginCall;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 350
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 351
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public openSettingsResult(Lcom/getcapacitor/PluginCall;Landroidx/activity/result/ActivityResult;)V
    .locals 1
    .annotation runtime Lcom/getcapacitor/annotation/ActivityCallback;
    .end annotation

    if-nez p1, :cond_0

    .line 423
    :try_start_0
    const-string p1, "openSettingsResult was called with empty call parameter."

    invoke-static {p1}, Lcom/getcapacitor/Logger;->debug(Ljava/lang/String;)V

    return-void

    .line 426
    :cond_0
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 428
    const-string p2, "BarcodeScanner"

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-static {p2, v0, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    return-void
.end method

.method public readBarcodesFromImage(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 130
    :try_start_0
    const-string v0, "path"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_0

    .line 132
    const-string v0, "path must be provided."

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 136
    :cond_0
    const-string v1, "formats"

    new-instance v2, Lcom/getcapacitor/JSArray;

    invoke-direct {v2}, Lcom/getcapacitor/JSArray;-><init>()V

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v1

    invoke-virtual {v1}, Lcom/getcapacitor/JSArray;->toList()Ljava/util/List;

    move-result-object v1

    const/4 v2, 0x0

    .line 137
    new-array v2, v2, [Ljava/lang/String;

    invoke-interface {v1, v2}, Ljava/util/List;->toArray([Ljava/lang/Object;)[Ljava/lang/Object;

    move-result-object v1

    check-cast v1, [Ljava/lang/String;

    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertStringsToBarcodeScannerFormats([Ljava/lang/String;)[I

    move-result-object v1

    .line 139
    new-instance v2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    invoke-direct {v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;-><init>()V

    .line 140
    iput-object v1, v2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->formats:[I

    .line 142
    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    new-instance v3, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$2;

    invoke-direct {v3, p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$2;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {v1, v0, v2, v3}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->readBarcodesFromImage(Ljava/lang/String;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 166
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 167
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public requestPermissionForAlias(Ljava/lang/String;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V
    .locals 0

    .line 416
    invoke-super {p0, p1, p2, p3}, Lcom/getcapacitor/Plugin;->requestPermissionForAlias(Ljava/lang/String;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    return-void
.end method

.method public requestPermissions(Lcom/getcapacitor/PluginCall;)V
    .locals 1
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 407
    const-string v0, "camera"

    invoke-virtual {p0, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->isPermissionDeclared(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_0

    .line 409
    invoke-super {p0, p1}, Lcom/getcapacitor/Plugin;->requestPermissions(Lcom/getcapacitor/PluginCall;)V

    return-void

    .line 411
    :cond_0
    invoke-virtual {p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->checkPermissions(Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public scan(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 174
    :try_start_0
    const-string v0, "formats"

    new-instance v1, Lcom/getcapacitor/JSArray;

    invoke-direct {v1}, Lcom/getcapacitor/JSArray;-><init>()V

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v0

    invoke-virtual {v0}, Lcom/getcapacitor/JSArray;->toList()Ljava/util/List;

    move-result-object v0

    .line 175
    const-string v1, "autoZoom"

    const/4 v2, 0x0

    invoke-static {v2}, Ljava/lang/Boolean;->valueOf(Z)Ljava/lang/Boolean;

    move-result-object v3

    invoke-virtual {p1, v1, v3}, Lcom/getcapacitor/PluginCall;->getBoolean(Ljava/lang/String;Ljava/lang/Boolean;)Ljava/lang/Boolean;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/Boolean;->booleanValue()Z

    move-result v1

    .line 177
    new-array v2, v2, [Ljava/lang/String;

    invoke-interface {v0, v2}, Ljava/util/List;->toArray([Ljava/lang/Object;)[Ljava/lang/Object;

    move-result-object v0

    check-cast v0, [Ljava/lang/String;

    invoke-static {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertStringsToBarcodeScannerFormats([Ljava/lang/String;)[I

    move-result-object v0

    .line 179
    new-instance v2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    invoke-direct {v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;-><init>()V

    .line 180
    iput-object v0, v2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->formats:[I

    .line 181
    iput-boolean v1, v2, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->autoZoom:Z

    .line 183
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;

    invoke-direct {v1, p0, v2, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {v0, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->isGoogleBarcodeScannerModuleAvailable(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 202
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 203
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public scanResult(Lcom/getcapacitor/PluginCall;Landroidx/activity/result/ActivityResult;)V
    .locals 2
    .annotation runtime Lcom/getcapacitor/annotation/ActivityCallback;
    .end annotation

    if-nez p1, :cond_0

    .line 436
    :try_start_0
    const-string p2, "scanResult was called with empty call parameter."

    invoke-static {p2}, Lcom/getcapacitor/Logger;->debug(Ljava/lang/String;)V

    return-void

    .line 439
    :cond_0
    invoke-virtual {p2}, Landroidx/activity/result/ActivityResult;->getData()Landroid/content/Intent;

    move-result-object v0

    .line 440
    invoke-virtual {p2}, Landroidx/activity/result/ActivityResult;->getResultCode()I

    move-result p2

    const/4 v1, -0x1

    if-ne p2, v1, :cond_1

    if-eqz v0, :cond_1

    .line 441
    new-instance p2, Lcom/getcapacitor/JSObject;

    const-string v1, "barcode"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-direct {p2, v0}, Lcom/getcapacitor/JSObject;-><init>(Ljava/lang/String;)V

    .line 443
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 444
    invoke-virtual {v0, p2}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    .line 446
    new-instance p2, Lcom/getcapacitor/JSObject;

    invoke-direct {p2}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 447
    const-string v1, "barcodes"

    invoke-virtual {p2, v1, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 448
    invoke-virtual {p1, p2}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void

    :cond_1
    if-nez v0, :cond_2

    const/4 p2, 0x0

    goto :goto_0

    .line 451
    :cond_2
    const-string p2, "error"

    invoke-virtual {v0, p2}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    :goto_0
    if-nez p2, :cond_3

    .line 452
    const-string p2, "scan canceled."

    :cond_3
    invoke-virtual {p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p2

    .line 454
    const-string v0, "BarcodeScanner"

    invoke-virtual {p2}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v1

    invoke-static {v0, v1, p2}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 455
    invoke-virtual {p2}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public setZoomRatio(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 279
    :try_start_0
    const-string v0, "zoomRatio"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->getFloat(Ljava/lang/String;)Ljava/lang/Float;

    move-result-object v0

    if-nez v0, :cond_0

    .line 281
    const-string v0, "zoomRatio must be provided."

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 285
    :cond_0
    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/options/SetZoomRatioOptions;

    invoke-virtual {v0}, Ljava/lang/Float;->floatValue()F

    move-result v0

    invoke-direct {v1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/options/SetZoomRatioOptions;-><init>(F)V

    .line 286
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->setZoomRatio(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/options/SetZoomRatioOptions;)V

    .line 287
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 289
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 290
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public startScan(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 75
    :try_start_0
    const-string v0, "formats"

    new-instance v1, Lcom/getcapacitor/JSArray;

    invoke-direct {v1}, Lcom/getcapacitor/JSArray;-><init>()V

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v0

    invoke-virtual {v0}, Lcom/getcapacitor/JSArray;->toList()Ljava/util/List;

    move-result-object v0

    const/4 v1, 0x0

    .line 76
    new-array v1, v1, [Ljava/lang/String;

    invoke-interface {v0, v1}, Ljava/util/List;->toArray([Ljava/lang/Object;)[Ljava/lang/Object;

    move-result-object v0

    check-cast v0, [Ljava/lang/String;

    invoke-static {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertStringsToBarcodeScannerFormats([Ljava/lang/String;)[I

    move-result-object v0

    .line 78
    const-string v1, "lensFacing"

    const-string v2, "BACK"

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 79
    const-string v2, "FRONT"

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    const/4 v2, 0x1

    xor-int/2addr v1, v2

    .line 81
    new-instance v3, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    invoke-direct {v3}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;-><init>()V

    .line 82
    iput-object v0, v3, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->formats:[I

    .line 83
    invoke-static {v1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v0

    iput-object v0, v3, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->lensFacing:Ljava/lang/Integer;

    .line 84
    const-string v0, "resolution"

    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v1

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->getInt(Ljava/lang/String;Ljava/lang/Integer;)Ljava/lang/Integer;

    move-result-object v0

    invoke-static {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertIntegerToResolution(Ljava/lang/Integer;)Landroid/util/Size;

    move-result-object v0

    iput-object v0, v3, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;->resolution:Landroid/util/Size;

    .line 86
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->requestCameraPermissionIfNotDetermined(Lcom/getcapacitor/PluginCall;)Z

    move-result v0

    if-nez v0, :cond_0

    return-void

    .line 91
    :cond_0
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$$ExternalSyntheticLambda1;

    invoke-direct {v1, p0, v3, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$$ExternalSyntheticLambda1;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {v0, v1}, Landroidx/appcompat/app/AppCompatActivity;->runOnUiThread(Ljava/lang/Runnable;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 109
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 110
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public stopScan(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 117
    :try_start_0
    invoke-virtual {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    new-instance v1, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$$ExternalSyntheticLambda0;-><init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {v0, v1}, Landroidx/appcompat/app/AppCompatActivity;->runOnUiThread(Ljava/lang/Runnable;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 122
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 123
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public toggleTorch(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 244
    :try_start_0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->toggleTorch()V

    .line 245
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 247
    const-string v1, "BarcodeScanner"

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-static {v1, v2, v0}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 248
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method
