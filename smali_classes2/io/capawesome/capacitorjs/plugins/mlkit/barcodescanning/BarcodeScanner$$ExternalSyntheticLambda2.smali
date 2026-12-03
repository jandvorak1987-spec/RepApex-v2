.class public final synthetic Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Lcom/google/android/gms/tasks/OnCompleteListener;


# instance fields
.field public final synthetic f$0:Landroidx/camera/core/ImageProxy;

.field public final synthetic f$1:Landroid/media/Image;


# direct methods
.method public synthetic constructor <init>(Landroidx/camera/core/ImageProxy;Landroid/media/Image;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda2;->f$0:Landroidx/camera/core/ImageProxy;

    iput-object p2, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda2;->f$1:Landroid/media/Image;

    return-void
.end method


# virtual methods
.method public final onComplete(Lcom/google/android/gms/tasks/Task;)V
    .locals 2

    .line 0
    iget-object v0, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda2;->f$0:Landroidx/camera/core/ImageProxy;

    iget-object v1, p0, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner$$ExternalSyntheticLambda2;->f$1:Landroid/media/Image;

    invoke-static {v0, v1, p1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScanner;->lambda$analyze$9(Landroidx/camera/core/ImageProxy;Landroid/media/Image;Lcom/google/android/gms/tasks/Task;)V

    return-void
.end method
