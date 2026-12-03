.class public final synthetic Lcom/google/android/gms/wearable/internal/zzax;
.super Ljava/lang/Object;
.source "com.google.android.gms:play-services-wearable@@19.0.0"

# interfaces
.implements Lcom/google/android/gms/common/api/internal/RemoteCall;


# instance fields
.field public final synthetic zza:Lcom/google/android/gms/wearable/internal/zzbd;

.field public final synthetic zzb:Ljava/lang/String;


# direct methods
.method public synthetic constructor <init>(Lcom/google/android/gms/wearable/internal/zzbd;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/google/android/gms/wearable/internal/zzax;->zza:Lcom/google/android/gms/wearable/internal/zzbd;

    iput-object p2, p0, Lcom/google/android/gms/wearable/internal/zzax;->zzb:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final accept(Ljava/lang/Object;Ljava/lang/Object;)V
    .locals 2

    check-cast p1, Lcom/google/android/gms/wearable/internal/zzjg;

    check-cast p2, Lcom/google/android/gms/tasks/TaskCompletionSource;

    sget v0, Lcom/google/android/gms/wearable/internal/zzbe;->zza:I

    .line 1
    new-instance v0, Lcom/google/android/gms/wearable/internal/zzic;

    invoke-direct {v0, p2}, Lcom/google/android/gms/wearable/internal/zzic;-><init>(Lcom/google/android/gms/tasks/TaskCompletionSource;)V

    iget-object p2, p0, Lcom/google/android/gms/wearable/internal/zzax;->zza:Lcom/google/android/gms/wearable/internal/zzbd;

    iget-object v1, p0, Lcom/google/android/gms/wearable/internal/zzax;->zzb:Ljava/lang/String;

    invoke-virtual {p1, v0, p2, v1}, Lcom/google/android/gms/wearable/internal/zzjg;->zzy(Lcom/google/android/gms/common/api/internal/BaseImplementation$ResultHolder;Lcom/google/android/gms/wearable/ChannelApi$ChannelListener;Ljava/lang/String;)V

    return-void
.end method
