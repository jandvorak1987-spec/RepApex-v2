.class public Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;
.super Ljava/lang/Object;
.source "ModuleInstallProgressListener.java"

# interfaces
.implements Lcom/google/android/gms/common/moduleinstall/InstallStatusListener;


# instance fields
.field private final implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;


# direct methods
.method public constructor <init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;)V
    .locals 0

    .line 19
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 20
    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    return-void
.end method

.method public static isTerminateState(I)Z
    .locals 1

    const/4 v0, 0x3

    if-eq p0, v0, :cond_1

    const/4 v0, 0x4

    if-eq p0, v0, :cond_1

    const/4 v0, 0x5

    if-ne p0, v0, :cond_0

    goto :goto_0

    :cond_0
    const/4 p0, 0x0

    return p0

    :cond_1
    :goto_0
    const/4 p0, 0x1

    return p0
.end method


# virtual methods
.method public onInstallStatusUpdated(Lcom/google/android/gms/common/moduleinstall/ModuleInstallStatusUpdate;)V
    .locals 5

    .line 29
    invoke-virtual {p1}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallStatusUpdate;->getProgressInfo()Lcom/google/android/gms/common/moduleinstall/ModuleInstallStatusUpdate$ProgressInfo;

    move-result-object v0

    .line 31
    invoke-virtual {p1}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallStatusUpdate;->getInstallState()I

    move-result p1

    if-eqz v0, :cond_0

    .line 35
    invoke-virtual {v0}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallStatusUpdate$ProgressInfo;->getBytesDownloaded()J

    move-result-wide v1

    invoke-virtual {v0}, Lcom/google/android/gms/common/moduleinstall/ModuleInstallStatusUpdate$ProgressInfo;->getTotalBytesToDownload()J

    move-result-wide v3

    div-long/2addr v1, v3

    const-wide/16 v3, 0x64

    mul-long/2addr v1, v3

    long-to-int v0, v1

    invoke-static {v0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v0

    goto :goto_0

    :cond_0
    const/4 v0, 0x0

    .line 37
    :goto_0
    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ModuleInstallProgressListener;->implementation:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    invoke-virtual {v1, p1, v0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->handleGoogleBarcodeScannerModuleInstallProgress(ILjava/lang/Integer;)V

    return-void
.end method
