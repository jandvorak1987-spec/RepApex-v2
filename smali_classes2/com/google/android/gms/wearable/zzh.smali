.class public final Lcom/google/android/gms/wearable/zzh;
.super Lcom/google/android/gms/common/internal/safeparcel/AbstractSafeParcelable;
.source "com.google.android.gms:play-services-wearable@@19.0.0"


# static fields
.field public static final CREATOR:Landroid/os/Parcelable$Creator;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Landroid/os/Parcelable$Creator<",
            "Lcom/google/android/gms/wearable/zzh;",
            ">;"
        }
    .end annotation
.end field


# instance fields
.field private final zza:Ljava/util/List;

.field private final zzb:Ljava/util/List;

.field private final zzc:Ljava/util/List;


# direct methods
.method static constructor <clinit>()V
    .locals 1

    new-instance v0, Lcom/google/android/gms/wearable/zzi;

    invoke-direct {v0}, Lcom/google/android/gms/wearable/zzi;-><init>()V

    sput-object v0, Lcom/google/android/gms/wearable/zzh;->CREATOR:Landroid/os/Parcelable$Creator;

    return-void
.end method

.method public constructor <init>(Ljava/util/List;Ljava/util/List;Ljava/util/List;)V
    .locals 0

    .line 1
    invoke-direct {p0}, Lcom/google/android/gms/common/internal/safeparcel/AbstractSafeParcelable;-><init>()V

    iput-object p1, p0, Lcom/google/android/gms/wearable/zzh;->zza:Ljava/util/List;

    iput-object p2, p0, Lcom/google/android/gms/wearable/zzh;->zzb:Ljava/util/List;

    iput-object p3, p0, Lcom/google/android/gms/wearable/zzh;->zzc:Ljava/util/List;

    return-void
.end method


# virtual methods
.method public final toString()Ljava/lang/String;
    .locals 3

    .line 1
    invoke-static {p0}, Lcom/google/android/gms/internal/wearable/zzam;->zza(Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzak;

    move-result-object v0

    const-string v1, "allowedDataItemFilters"

    iget-object v2, p0, Lcom/google/android/gms/wearable/zzh;->zza:Ljava/util/List;

    .line 2
    invoke-virtual {v0, v1, v2}, Lcom/google/android/gms/internal/wearable/zzak;->zzb(Ljava/lang/String;Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzak;

    const-string v1, "allowedCapabilities"

    iget-object v2, p0, Lcom/google/android/gms/wearable/zzh;->zzb:Ljava/util/List;

    .line 3
    invoke-virtual {v0, v1, v2}, Lcom/google/android/gms/internal/wearable/zzak;->zzb(Ljava/lang/String;Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzak;

    const-string v1, "allowedPackages"

    iget-object v2, p0, Lcom/google/android/gms/wearable/zzh;->zzc:Ljava/util/List;

    .line 4
    invoke-virtual {v0, v1, v2}, Lcom/google/android/gms/internal/wearable/zzak;->zzb(Ljava/lang/String;Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzak;

    .line 5
    invoke-virtual {v0}, Lcom/google/android/gms/internal/wearable/zzak;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public final writeToParcel(Landroid/os/Parcel;I)V
    .locals 3

    .line 1
    iget-object p2, p0, Lcom/google/android/gms/wearable/zzh;->zza:Ljava/util/List;

    invoke-static {p1}, Lcom/google/android/gms/common/internal/safeparcel/SafeParcelWriter;->beginObjectHeader(Landroid/os/Parcel;)I

    move-result v0

    const/4 v1, 0x1

    const/4 v2, 0x0

    .line 2
    invoke-static {p1, v1, p2, v2}, Lcom/google/android/gms/common/internal/safeparcel/SafeParcelWriter;->writeTypedList(Landroid/os/Parcel;ILjava/util/List;Z)V

    const/4 p2, 0x2

    iget-object v1, p0, Lcom/google/android/gms/wearable/zzh;->zzb:Ljava/util/List;

    .line 3
    invoke-static {p1, p2, v1, v2}, Lcom/google/android/gms/common/internal/safeparcel/SafeParcelWriter;->writeStringList(Landroid/os/Parcel;ILjava/util/List;Z)V

    const/4 p2, 0x3

    iget-object v1, p0, Lcom/google/android/gms/wearable/zzh;->zzc:Ljava/util/List;

    .line 4
    invoke-static {p1, p2, v1, v2}, Lcom/google/android/gms/common/internal/safeparcel/SafeParcelWriter;->writeStringList(Landroid/os/Parcel;ILjava/util/List;Z)V

    .line 5
    invoke-static {p1, v0}, Lcom/google/android/gms/common/internal/safeparcel/SafeParcelWriter;->finishObjectHeader(Landroid/os/Parcel;I)V

    return-void
.end method
