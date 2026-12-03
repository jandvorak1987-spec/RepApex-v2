.class public final synthetic Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Lcom/google/android/gms/tasks/OnSuccessListener;


# instance fields
.field public final synthetic f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

.field public final synthetic f$1:Landroid/graphics/Point;


# direct methods
.method public synthetic constructor <init>(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Landroid/graphics/Point;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda0;->f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    iput-object p2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda0;->f$1:Landroid/graphics/Point;

    return-void
.end method


# virtual methods
.method public final onSuccess(Ljava/lang/Object;)V
    .locals 2

    .line 0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda0;->f$0:Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;

    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda0;->f$1:Landroid/graphics/Point;

    check-cast p1, Ljava/util/List;

    invoke-static {v0, v1, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->$r8$lambda$jNzFM8Hwtj1_CVjQl3knYjf1-L0(Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;Landroid/graphics/Point;Ljava/util/List;)V

    return-void
.end method
