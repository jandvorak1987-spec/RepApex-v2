.class public final synthetic Lcom/google/android/gms/wearable/internal/zzcw;
.super Ljava/lang/Object;
.source "com.google.android.gms:play-services-wearable@@19.0.0"

# interfaces
.implements Lcom/google/android/gms/common/internal/PendingResultUtil$ResultConverter;


# direct methods
.method public synthetic constructor <init>()V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final convert(Lcom/google/android/gms/common/api/Result;)Ljava/lang/Object;
    .locals 1

    check-cast p1, Lcom/google/android/gms/wearable/DataItemBuffer;

    move-object v0, p1

    check-cast v0, Lcom/google/android/gms/wearable/DataItemBuffer;

    return-object p1
.end method
