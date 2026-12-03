.class public Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMinZoomRatioResult;
.super Ljava/lang/Object;
.source "GetMinZoomRatioResult.java"

# interfaces
.implements Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/interfaces/Result;


# instance fields
.field private zoomRatio:F


# direct methods
.method public constructor <init>(F)V
    .locals 0

    .line 10
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 11
    iput p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMinZoomRatioResult;->zoomRatio:F

    return-void
.end method


# virtual methods
.method public toJSObject()Lcom/getcapacitor/JSObject;
    .locals 4

    .line 15
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 16
    iget v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/classes/results/GetMinZoomRatioResult;->zoomRatio:F

    float-to-double v1, v1

    const-string v3, "zoomRatio"

    invoke-virtual {v0, v3, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;D)Lcom/getcapacitor/JSObject;

    return-object v0
.end method
