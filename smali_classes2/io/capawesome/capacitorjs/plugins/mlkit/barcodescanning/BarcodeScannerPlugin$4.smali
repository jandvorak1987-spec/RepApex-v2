.class Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$4;
.super Ljava/lang/Object;
.source "BarcodeScannerPlugin.java"

# interfaces
.implements Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/IsGoogleBarodeScannerModuleAvailableResultCallback;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->isGoogleBarcodeScannerModuleAvailable(Lcom/getcapacitor/PluginCall;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic val$call:Lcom/getcapacitor/PluginCall;


# direct methods
.method constructor <init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;Lcom/getcapacitor/PluginCall;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010,
            0x1010
        }
        names = {
            null,
            null
        }
    .end annotation

    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 359
    iput-object p2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$4;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public error(Ljava/lang/Exception;)V
    .locals 2

    .line 369
    const-string v0, "BarcodeScanner"

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v1

    invoke-static {v0, v1, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 370
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$4;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public success(Z)V
    .locals 2

    .line 362
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 363
    const-string v1, "available"

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 364
    iget-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$4;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method
