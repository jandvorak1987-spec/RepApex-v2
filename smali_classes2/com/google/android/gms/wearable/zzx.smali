.class final Lcom/google/android/gms/wearable/zzx;
.super Ljava/lang/Object;
.source "com.google.android.gms:play-services-wearable@@19.0.0"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field final synthetic zza:Lcom/google/android/gms/wearable/internal/zzgn;

.field final synthetic zzb:Lcom/google/android/gms/wearable/zzaf;


# direct methods
.method constructor <init>(Lcom/google/android/gms/wearable/zzaf;Lcom/google/android/gms/wearable/internal/zzgn;)V
    .locals 0

    iput-object p2, p0, Lcom/google/android/gms/wearable/zzx;->zza:Lcom/google/android/gms/wearable/internal/zzgn;

    iput-object p1, p0, Lcom/google/android/gms/wearable/zzx;->zzb:Lcom/google/android/gms/wearable/zzaf;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 2

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/wearable/zzx;->zzb:Lcom/google/android/gms/wearable/zzaf;

    iget-object v0, v0, Lcom/google/android/gms/wearable/zzaf;->zza:Lcom/google/android/gms/wearable/WearableListenerService;

    iget-object v1, p0, Lcom/google/android/gms/wearable/zzx;->zza:Lcom/google/android/gms/wearable/internal/zzgn;

    invoke-virtual {v0, v1}, Lcom/google/android/gms/wearable/WearableListenerService;->onMessageReceived(Lcom/google/android/gms/wearable/MessageEvent;)V

    return-void
.end method
