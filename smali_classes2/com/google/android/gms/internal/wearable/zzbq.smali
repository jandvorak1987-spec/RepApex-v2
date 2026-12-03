.class final Lcom/google/android/gms/internal/wearable/zzbq;
.super Lcom/google/android/gms/internal/wearable/zzbs;
.source "com.google.android.gms:play-services-wearable@@19.0.0"


# instance fields
.field private zzb:I

.field private zzc:I

.field private zzd:I


# direct methods
.method synthetic constructor <init>([BIIZLcom/google/android/gms/internal/wearable/zzbr;)V
    .locals 0

    const/4 p1, 0x0

    .line 1
    invoke-direct {p0, p1}, Lcom/google/android/gms/internal/wearable/zzbs;-><init>(Lcom/google/android/gms/internal/wearable/zzbr;)V

    const p1, 0x7fffffff

    iput p1, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzd:I

    const/4 p1, 0x0

    iput p1, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzb:I

    return-void
.end method


# virtual methods
.method public final zza(I)I
    .locals 3
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Lcom/google/android/gms/internal/wearable/zzcx;
        }
    .end annotation

    iget p1, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzd:I

    const/4 v0, 0x0

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzd:I

    iget v1, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzb:I

    iget v2, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzc:I

    add-int/2addr v1, v2

    iput v1, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzb:I

    if-lez v1, :cond_0

    iput v1, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzc:I

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzb:I

    return p1

    :cond_0
    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzbq;->zzc:I

    return p1
.end method
