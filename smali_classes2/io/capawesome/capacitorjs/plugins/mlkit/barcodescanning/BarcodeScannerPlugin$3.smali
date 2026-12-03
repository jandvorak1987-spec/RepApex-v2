.class Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;
.super Ljava/lang/Object;
.source "BarcodeScannerPlugin.java"

# interfaces
.implements Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->scan(Lcom/getcapacitor/PluginCall;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

.field final synthetic val$call:Lcom/getcapacitor/PluginCall;

.field final synthetic val$scanSettings:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;


# direct methods
.method constructor <init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lcom/getcapacitor/PluginCall;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010,
            0x1010,
            0x1010
        }
        names = {
            null,
            null,
            null
        }
    .end annotation

    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 184
    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;->this$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    iput-object p2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;->val$scanSettings:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    iput-object p3, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public error(Ljava/lang/Exception;)V
    .locals 2

    .line 196
    const-string v0, "BarcodeScanner"

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v1

    invoke-static {v0, v1, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 197
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public success(Z)V
    .locals 2

    if-eqz p1, :cond_0

    .line 188
    iget-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;->this$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;

    invoke-static {p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->-$$Nest$fgetimplementation(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;)Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    move-result-object p1

    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;->val$scanSettings:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;

    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {p1, v0, v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->scan(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ScanSettings;Lcom/getcapacitor/PluginCall;)V

    return-void

    .line 190
    :cond_0
    iget-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$3;->val$call:Lcom/getcapacitor/PluginCall;

    const-string v0, "The Google Barcode Scanner Module is not available. You must install it first using the installGoogleBarcodeScannerModule method."

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method
