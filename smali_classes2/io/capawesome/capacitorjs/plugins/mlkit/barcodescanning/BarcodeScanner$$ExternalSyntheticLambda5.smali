.class public final synthetic Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Lcom/google/android/gms/tasks/OnFailureListener;


# instance fields
.field public final synthetic f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;


# direct methods
.method public synthetic constructor <init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda5;->f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;

    return-void
.end method


# virtual methods
.method public final onFailure(Ljava/lang/Exception;)V
    .locals 1

    .line 0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda5;->f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;

    invoke-static {v0, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->lambda$readBarcodesFromImage$2(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;Ljava/lang/Exception;)V

    return-void
.end method
