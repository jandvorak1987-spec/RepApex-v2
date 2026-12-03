.class Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$5;
.super Ljava/lang/Object;
.source "BarcodeScannerPlugin.java"

# interfaces
.implements Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/InstallGoogleBarcodeScannerModuleResultCallback;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->installGoogleBarcodeScannerModule(Lcom/getcapacitor/PluginCall;)V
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

    .line 384
    iput-object p2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$5;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public error(Ljava/lang/Exception;)V
    .locals 2

    .line 392
    const-string v0, "BarcodeScanner"

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v1

    invoke-static {v0, v1, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 393
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$5;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public success()V
    .locals 1

    .line 387
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$5;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {v0}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method
