.class public final synthetic Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Lcom/google/android/gms/tasks/OnSuccessListener;


# instance fields
.field public final synthetic f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;


# direct methods
.method public synthetic constructor <init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda6;->f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;

    return-void
.end method


# virtual methods
.method public final onSuccess(Ljava/lang/Object;)V
    .locals 1

    .line 0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda6;->f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;

    check-cast p1, Lcom/google/android/gms/common/moduleinstall/ModuleInstallResponse;

    invoke-static {v0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->lambda$installGoogleBarcodeScannerModule$5(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;Lcom/google/android/gms/common/moduleinstall/ModuleInstallResponse;)V

    return-void
.end method
