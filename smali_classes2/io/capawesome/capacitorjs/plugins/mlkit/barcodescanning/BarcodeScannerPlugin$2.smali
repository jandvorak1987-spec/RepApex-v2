.class Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$2;
.super Ljava/lang/Object;
.source "BarcodeScannerPlugin.java"

# interfaces
.implements Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/ReadBarcodesFromImageResultCallback;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin;->readBarcodesFromImage(Lcom/getcapacitor/PluginCall;)V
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

    .line 145
    iput-object p2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$2;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public error(Ljava/lang/Exception;)V
    .locals 2

    .line 160
    const-string v0, "BarcodeScanner"

    const-string v1, "readBarcodeFromImage failed."

    invoke-static {v0, v1, p1}, Lcom/getcapacitor/Logger;->error(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)V

    .line 161
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$2;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public success(Ljava/util/List;)V
    .locals 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode;",
            ">;)V"
        }
    .end annotation

    .line 148
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 149
    invoke-interface {p1}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :goto_0
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/google/mlkit/vision/barcode/common/Barcode;

    const/4 v2, 0x0

    .line 150
    invoke-static {v1, v2, v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->createBarcodeResultForBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;Landroid/graphics/Point;)Lcom/getcapacitor/JSObject;

    move-result-object v1

    invoke-virtual {v0, v1}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_0

    .line 153
    :cond_0
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 154
    const-string v1, "barcodes"

    invoke-virtual {p1, v1, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 155
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerPlugin$2;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {v0, p1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method
