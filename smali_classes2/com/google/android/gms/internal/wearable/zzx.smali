.class public final Lcom/google/android/gms/internal/wearable/zzx;
.super Lcom/google/android/gms/internal/wearable/zzck;
.source "com.google.android.gms:play-services-wearable@@19.0.0"

# interfaces
.implements Lcom/google/android/gms/internal/wearable/zzdt;


# direct methods
.method private constructor <init>()V
    .locals 1

    const/4 v0, 0x0

    throw v0
.end method

.method synthetic constructor <init>(Lcom/google/android/gms/internal/wearable/zzag;)V
    .locals 0

    .line 1
    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzah;->zzb()Lcom/google/android/gms/internal/wearable/zzah;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/google/android/gms/internal/wearable/zzck;-><init>(Lcom/google/android/gms/internal/wearable/zzco;)V

    return-void
.end method


# virtual methods
.method public final zza(Ljava/lang/Iterable;)Lcom/google/android/gms/internal/wearable/zzx;
    .locals 1

    .line 1
    invoke-virtual {p0}, Lcom/google/android/gms/internal/wearable/zzck;->zzv()V

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzx;->zza:Lcom/google/android/gms/internal/wearable/zzco;

    .line 2
    check-cast v0, Lcom/google/android/gms/internal/wearable/zzah;

    invoke-static {v0, p1}, Lcom/google/android/gms/internal/wearable/zzah;->zzf(Lcom/google/android/gms/internal/wearable/zzah;Ljava/lang/Iterable;)V

    return-object p0
.end method
