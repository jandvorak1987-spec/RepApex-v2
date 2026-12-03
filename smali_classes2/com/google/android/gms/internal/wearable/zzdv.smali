.class final Lcom/google/android/gms/internal/wearable/zzdv;
.super Ljava/lang/Object;
.source "com.google.android.gms:play-services-wearable@@19.0.0"

# interfaces
.implements Lcom/google/android/gms/internal/wearable/zzed;


# annotations
.annotation system Ldalvik/annotation/Signature;
    value = {
        "<T:",
        "Ljava/lang/Object;",
        ">",
        "Ljava/lang/Object;",
        "Lcom/google/android/gms/internal/wearable/zzed<",
        "TT;>;"
    }
.end annotation


# static fields
.field private static final zza:[I

.field private static final zzb:Lsun/misc/Unsafe;


# instance fields
.field private final zzc:[I

.field private final zzd:[Ljava/lang/Object;

.field private final zze:I

.field private final zzf:I

.field private final zzg:Lcom/google/android/gms/internal/wearable/zzds;

.field private final zzh:Z

.field private final zzi:[I

.field private final zzj:I

.field private final zzk:I

.field private final zzl:Lcom/google/android/gms/internal/wearable/zzep;

.field private final zzm:Lcom/google/android/gms/internal/wearable/zzcc;


# direct methods
.method static constructor <clinit>()V
    .locals 1

    const/4 v0, 0x0

    .line 1
    new-array v0, v0, [I

    sput-object v0, Lcom/google/android/gms/internal/wearable/zzdv;->zza:[I

    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzew;->zzg()Lsun/misc/Unsafe;

    move-result-object v0

    sput-object v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    return-void
.end method

.method private constructor <init>([I[Ljava/lang/Object;IILcom/google/android/gms/internal/wearable/zzds;Z[IIILcom/google/android/gms/internal/wearable/zzdx;Lcom/google/android/gms/internal/wearable/zzdf;Lcom/google/android/gms/internal/wearable/zzep;Lcom/google/android/gms/internal/wearable/zzcc;Lcom/google/android/gms/internal/wearable/zzdn;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    iput-object p2, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzd:[Ljava/lang/Object;

    iput p3, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zze:I

    iput p4, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzf:I

    const/4 p1, 0x0

    if-eqz p13, :cond_0

    instance-of p2, p5, Lcom/google/android/gms/internal/wearable/zzcl;

    if-eqz p2, :cond_0

    const/4 p1, 0x1

    :cond_0
    iput-boolean p1, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    iput-object p7, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzi:[I

    iput p8, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzj:I

    iput p9, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzk:I

    iput-object p12, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzl:Lcom/google/android/gms/internal/wearable/zzep;

    iput-object p13, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzm:Lcom/google/android/gms/internal/wearable/zzcc;

    iput-object p5, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzg:Lcom/google/android/gms/internal/wearable/zzds;

    return-void
.end method

.method private static zzA(Ljava/lang/Object;)V
    .locals 2

    .line 1
    invoke-static {p0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzL(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    return-void

    :cond_0
    new-instance v0, Ljava/lang/IllegalArgumentException;

    .line 2
    invoke-static {p0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "Mutating immutable message: "

    invoke-virtual {v1, p0}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    invoke-direct {v0, p0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0
.end method

.method private final zzB(Ljava/lang/Object;Ljava/lang/Object;I)V
    .locals 5

    .line 1
    invoke-direct {p0, p2, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v0

    if-nez v0, :cond_0

    return-void

    .line 2
    :cond_0
    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v0

    const v1, 0xfffff

    and-int/2addr v0, v1

    sget-object v1, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    int-to-long v2, v0

    .line 3
    invoke-virtual {v1, p2, v2, v3}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v0

    if-eqz v0, :cond_4

    .line 6
    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object p2

    .line 7
    invoke-direct {p0, p1, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v4

    if-nez v4, :cond_2

    .line 8
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzL(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_1

    .line 9
    invoke-virtual {v1, p1, v2, v3, v0}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    goto :goto_0

    .line 10
    :cond_1
    invoke-interface {p2}, Lcom/google/android/gms/internal/wearable/zzed;->zze()Ljava/lang/Object;

    move-result-object v4

    .line 11
    invoke-interface {p2, v4, v0}, Lcom/google/android/gms/internal/wearable/zzed;->zzg(Ljava/lang/Object;Ljava/lang/Object;)V

    .line 12
    invoke-virtual {v1, p1, v2, v3, v4}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 13
    :goto_0
    invoke-direct {p0, p1, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    return-void

    .line 14
    :cond_2
    invoke-virtual {v1, p1, v2, v3}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p3

    .line 15
    invoke-static {p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzL(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_3

    .line 16
    invoke-interface {p2}, Lcom/google/android/gms/internal/wearable/zzed;->zze()Ljava/lang/Object;

    move-result-object v4

    .line 17
    invoke-interface {p2, v4, p3}, Lcom/google/android/gms/internal/wearable/zzed;->zzg(Ljava/lang/Object;Ljava/lang/Object;)V

    .line 18
    invoke-virtual {v1, p1, v2, v3, v4}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    move-object p3, v4

    .line 19
    :cond_3
    invoke-interface {p2, p3, v0}, Lcom/google/android/gms/internal/wearable/zzed;->zzg(Ljava/lang/Object;Ljava/lang/Object;)V

    return-void

    .line 3
    :cond_4
    iget-object p1, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    new-instance v0, Ljava/lang/IllegalStateException;

    .line 4
    aget p1, p1, p3

    .line 5
    invoke-virtual {p2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p2

    new-instance p3, Ljava/lang/StringBuilder;

    const-string v1, "Source subfield "

    invoke-direct {p3, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, " is present but null: "

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {v0, p1}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw v0
.end method

.method private final zzC(Ljava/lang/Object;Ljava/lang/Object;I)V
    .locals 6

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    aget v0, v0, p3

    .line 2
    invoke-direct {p0, p2, v0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v1

    if-nez v1, :cond_0

    return-void

    .line 3
    :cond_0
    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v1

    const v2, 0xfffff

    and-int/2addr v1, v2

    sget-object v2, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    int-to-long v3, v1

    .line 4
    invoke-virtual {v2, p2, v3, v4}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v1

    if-eqz v1, :cond_4

    .line 7
    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object p2

    .line 8
    invoke-direct {p0, p1, v0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-nez v5, :cond_2

    .line 9
    invoke-static {v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzL(Ljava/lang/Object;)Z

    move-result v5

    if-nez v5, :cond_1

    .line 10
    invoke-virtual {v2, p1, v3, v4, v1}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    goto :goto_0

    .line 11
    :cond_1
    invoke-interface {p2}, Lcom/google/android/gms/internal/wearable/zzed;->zze()Ljava/lang/Object;

    move-result-object v5

    .line 12
    invoke-interface {p2, v5, v1}, Lcom/google/android/gms/internal/wearable/zzed;->zzg(Ljava/lang/Object;Ljava/lang/Object;)V

    .line 13
    invoke-virtual {v2, p1, v3, v4, v5}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 14
    :goto_0
    invoke-direct {p0, p1, v0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzE(Ljava/lang/Object;II)V

    return-void

    .line 15
    :cond_2
    invoke-virtual {v2, p1, v3, v4}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p3

    .line 16
    invoke-static {p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzL(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_3

    .line 17
    invoke-interface {p2}, Lcom/google/android/gms/internal/wearable/zzed;->zze()Ljava/lang/Object;

    move-result-object v0

    .line 18
    invoke-interface {p2, v0, p3}, Lcom/google/android/gms/internal/wearable/zzed;->zzg(Ljava/lang/Object;Ljava/lang/Object;)V

    .line 19
    invoke-virtual {v2, p1, v3, v4, v0}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    move-object p3, v0

    .line 20
    :cond_3
    invoke-interface {p2, p3, v1}, Lcom/google/android/gms/internal/wearable/zzed;->zzg(Ljava/lang/Object;Ljava/lang/Object;)V

    return-void

    .line 4
    :cond_4
    iget-object p1, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    new-instance v0, Ljava/lang/IllegalStateException;

    .line 5
    aget p1, p1, p3

    .line 6
    invoke-virtual {p2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p2

    new-instance p3, Ljava/lang/StringBuilder;

    const-string v1, "Source subfield "

    invoke-direct {p3, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, " is present but null: "

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {v0, p1}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw v0
.end method

.method private final zzD(Ljava/lang/Object;I)V
    .locals 4

    .line 1
    invoke-direct {p0, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzp(I)I

    move-result p2

    const v0, 0xfffff

    and-int/2addr v0, p2

    int-to-long v0, v0

    const-wide/32 v2, 0xfffff

    cmp-long v2, v0, v2

    if-nez v2, :cond_0

    return-void

    :cond_0
    ushr-int/lit8 p2, p2, 0x14

    .line 2
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    const/4 v3, 0x1

    shl-int p2, v3, p2

    or-int/2addr p2, v2

    .line 3
    invoke-static {p1, v0, v1, p2}, Lcom/google/android/gms/internal/wearable/zzew;->zzq(Ljava/lang/Object;JI)V

    return-void
.end method

.method private final zzE(Ljava/lang/Object;II)V
    .locals 2

    .line 1
    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzp(I)I

    move-result p3

    const v0, 0xfffff

    and-int/2addr p3, v0

    int-to-long v0, p3

    .line 2
    invoke-static {p1, v0, v1, p2}, Lcom/google/android/gms/internal/wearable/zzew;->zzq(Ljava/lang/Object;JI)V

    return-void
.end method

.method private final zzF(Ljava/lang/Object;ILjava/lang/Object;)V
    .locals 3

    .line 1
    sget-object v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    invoke-direct {p0, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v1

    const v2, 0xfffff

    and-int/2addr v1, v2

    int-to-long v1, v1

    invoke-virtual {v0, p1, v1, v2, p3}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 2
    invoke-direct {p0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    return-void
.end method

.method private final zzG(Ljava/lang/Object;IILjava/lang/Object;)V
    .locals 3

    .line 1
    sget-object v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v1

    const v2, 0xfffff

    and-int/2addr v1, v2

    int-to-long v1, v1

    invoke-virtual {v0, p1, v1, v2, p4}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 2
    invoke-direct {p0, p1, p2, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzE(Ljava/lang/Object;II)V

    return-void
.end method

.method private final zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z
    .locals 0

    .line 1
    invoke-direct {p0, p1, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result p1

    invoke-direct {p0, p2, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result p2

    if-ne p1, p2, :cond_0

    const/4 p1, 0x1

    return p1

    :cond_0
    const/4 p1, 0x0

    return p1
.end method

.method private final zzI(Ljava/lang/Object;I)Z
    .locals 7

    .line 1
    invoke-direct {p0, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzp(I)I

    move-result v0

    const v1, 0xfffff

    and-int v2, v0, v1

    int-to-long v2, v2

    const-wide/32 v4, 0xfffff

    cmp-long v4, v2, v4

    const/4 v5, 0x0

    const/4 v6, 0x1

    if-nez v4, :cond_14

    .line 2
    invoke-direct {p0, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result p2

    and-int v0, p2, v1

    invoke-static {p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result p2

    int-to-long v0, v0

    const-wide/16 v2, 0x0

    packed-switch p2, :pswitch_data_0

    .line 16
    new-instance p1, Ljava/lang/IllegalArgumentException;

    .line 25
    invoke-direct {p1}, Ljava/lang/IllegalArgumentException;-><init>()V

    throw p1

    .line 3
    :pswitch_0
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p1

    if-eqz p1, :cond_0

    return v6

    :cond_0
    return v5

    .line 4
    :pswitch_1
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide p1

    cmp-long p1, p1, v2

    if-eqz p1, :cond_1

    return v6

    :cond_1
    return v5

    .line 5
    :pswitch_2
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result p1

    if-eqz p1, :cond_2

    return v6

    :cond_2
    return v5

    .line 6
    :pswitch_3
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide p1

    cmp-long p1, p1, v2

    if-eqz p1, :cond_3

    return v6

    :cond_3
    return v5

    .line 7
    :pswitch_4
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result p1

    if-eqz p1, :cond_4

    return v6

    :cond_4
    return v5

    .line 8
    :pswitch_5
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result p1

    if-eqz p1, :cond_5

    return v6

    :cond_5
    return v5

    .line 9
    :pswitch_6
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result p1

    if-eqz p1, :cond_6

    return v6

    :cond_6
    return v5

    .line 10
    :pswitch_7
    sget-object p2, Lcom/google/android/gms/internal/wearable/zzbp;->zzb:Lcom/google/android/gms/internal/wearable/zzbp;

    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p1

    invoke-virtual {p2, p1}, Lcom/google/android/gms/internal/wearable/zzbp;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_7

    return v6

    :cond_7
    return v5

    .line 11
    :pswitch_8
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p1

    if-eqz p1, :cond_8

    return v6

    :cond_8
    return v5

    .line 12
    :pswitch_9
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p1

    .line 13
    instance-of p2, p1, Ljava/lang/String;

    if-eqz p2, :cond_a

    .line 14
    check-cast p1, Ljava/lang/String;

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result p1

    if-nez p1, :cond_9

    return v6

    :cond_9
    return v5

    :cond_a
    instance-of p2, p1, Lcom/google/android/gms/internal/wearable/zzbp;

    if-eqz p2, :cond_c

    .line 15
    sget-object p2, Lcom/google/android/gms/internal/wearable/zzbp;->zzb:Lcom/google/android/gms/internal/wearable/zzbp;

    invoke-virtual {p2, p1}, Lcom/google/android/gms/internal/wearable/zzbp;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_b

    return v6

    :cond_b
    return v5

    .line 26
    :cond_c
    new-instance p1, Ljava/lang/IllegalArgumentException;

    .line 16
    invoke-direct {p1}, Ljava/lang/IllegalArgumentException;-><init>()V

    throw p1

    .line 17
    :pswitch_a
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzw(Ljava/lang/Object;J)Z

    move-result p1

    return p1

    .line 18
    :pswitch_b
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result p1

    if-eqz p1, :cond_d

    return v6

    :cond_d
    return v5

    .line 19
    :pswitch_c
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide p1

    cmp-long p1, p1, v2

    if-eqz p1, :cond_e

    return v6

    :cond_e
    return v5

    .line 20
    :pswitch_d
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result p1

    if-eqz p1, :cond_f

    return v6

    :cond_f
    return v5

    .line 21
    :pswitch_e
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide p1

    cmp-long p1, p1, v2

    if-eqz p1, :cond_10

    return v6

    :cond_10
    return v5

    .line 22
    :pswitch_f
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide p1

    cmp-long p1, p1, v2

    if-eqz p1, :cond_11

    return v6

    :cond_11
    return v5

    .line 23
    :pswitch_10
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzb(Ljava/lang/Object;J)F

    move-result p1

    invoke-static {p1}, Ljava/lang/Float;->floatToRawIntBits(F)I

    move-result p1

    if-eqz p1, :cond_12

    return v6

    :cond_12
    return v5

    .line 24
    :pswitch_11
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zza(Ljava/lang/Object;J)D

    move-result-wide p1

    invoke-static {p1, p2}, Ljava/lang/Double;->doubleToRawLongBits(D)J

    move-result-wide p1

    cmp-long p1, p1, v2

    if-eqz p1, :cond_13

    return v6

    :cond_13
    return v5

    :cond_14
    ushr-int/lit8 p2, v0, 0x14

    shl-int p2, v6, p2

    .line 26
    invoke-static {p1, v2, v3}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result p1

    and-int/2addr p1, p2

    if-eqz p1, :cond_15

    return v6

    :cond_15
    return v5

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_11
        :pswitch_10
        :pswitch_f
        :pswitch_e
        :pswitch_d
        :pswitch_c
        :pswitch_b
        :pswitch_a
        :pswitch_9
        :pswitch_8
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method private final zzJ(Ljava/lang/Object;IIII)Z
    .locals 1

    const v0, 0xfffff

    if-ne p3, v0, :cond_0

    .line 1
    invoke-direct {p0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result p1

    return p1

    :cond_0
    and-int p1, p4, p5

    if-eqz p1, :cond_1

    const/4 p1, 0x1

    return p1

    :cond_1
    const/4 p1, 0x0

    return p1
.end method

.method private static zzK(Ljava/lang/Object;ILcom/google/android/gms/internal/wearable/zzed;)Z
    .locals 2

    const v0, 0xfffff

    and-int/2addr p1, v0

    int-to-long v0, p1

    .line 1
    invoke-static {p0, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p0

    .line 2
    invoke-interface {p2, p0}, Lcom/google/android/gms/internal/wearable/zzed;->zzk(Ljava/lang/Object;)Z

    move-result p0

    return p0
.end method

.method private static zzL(Ljava/lang/Object;)Z
    .locals 1

    if-nez p0, :cond_0

    const/4 p0, 0x0

    return p0

    .line 1
    :cond_0
    instance-of v0, p0, Lcom/google/android/gms/internal/wearable/zzco;

    if-eqz v0, :cond_1

    check-cast p0, Lcom/google/android/gms/internal/wearable/zzco;

    invoke-virtual {p0}, Lcom/google/android/gms/internal/wearable/zzco;->zzad()Z

    move-result p0

    return p0

    :cond_1
    const/4 p0, 0x1

    return p0
.end method

.method private final zzM(Ljava/lang/Object;II)Z
    .locals 2

    .line 1
    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzp(I)I

    move-result p3

    const v0, 0xfffff

    and-int/2addr p3, v0

    int-to-long v0, p3

    .line 2
    invoke-static {p1, v0, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result p1

    if-ne p1, p2, :cond_0

    const/4 p1, 0x1

    return p1

    :cond_0
    const/4 p1, 0x0

    return p1
.end method

.method private static zzN(Ljava/lang/Object;J)Z
    .locals 0

    .line 1
    invoke-static {p0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Ljava/lang/Boolean;

    invoke-virtual {p0}, Ljava/lang/Boolean;->booleanValue()Z

    move-result p0

    return p0
.end method

.method private static final zzO(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzfc;)V
    .locals 1
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 1
    instance-of v0, p1, Ljava/lang/String;

    if-eqz v0, :cond_0

    .line 2
    check-cast p1, Ljava/lang/String;

    invoke-interface {p2, p0, p1}, Lcom/google/android/gms/internal/wearable/zzfc;->zzG(ILjava/lang/String;)V

    return-void

    .line 3
    :cond_0
    check-cast p1, Lcom/google/android/gms/internal/wearable/zzbp;

    invoke-interface {p2, p0, p1}, Lcom/google/android/gms/internal/wearable/zzfc;->zzd(ILcom/google/android/gms/internal/wearable/zzbp;)V

    return-void
.end method

.method static zzd(Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzeq;
    .locals 2

    .line 1
    check-cast p0, Lcom/google/android/gms/internal/wearable/zzco;

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzco;->zzc:Lcom/google/android/gms/internal/wearable/zzeq;

    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzeq;->zzc()Lcom/google/android/gms/internal/wearable/zzeq;

    move-result-object v1

    if-ne v0, v1, :cond_0

    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzeq;->zzf()Lcom/google/android/gms/internal/wearable/zzeq;

    move-result-object v0

    .line 2
    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzco;->zzc:Lcom/google/android/gms/internal/wearable/zzeq;

    :cond_0
    return-object v0
.end method

.method static zzl(Ljava/lang/Class;Lcom/google/android/gms/internal/wearable/zzdp;Lcom/google/android/gms/internal/wearable/zzdx;Lcom/google/android/gms/internal/wearable/zzdf;Lcom/google/android/gms/internal/wearable/zzep;Lcom/google/android/gms/internal/wearable/zzcc;Lcom/google/android/gms/internal/wearable/zzdn;)Lcom/google/android/gms/internal/wearable/zzdv;
    .locals 32

    move-object/from16 v0, p1

    .line 1
    instance-of v1, v0, Lcom/google/android/gms/internal/wearable/zzec;

    if-eqz v1, :cond_37

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzec;

    .line 2
    invoke-virtual {v0}, Lcom/google/android/gms/internal/wearable/zzec;->zzd()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v2

    const/4 v3, 0x0

    .line 3
    invoke-virtual {v1, v3}, Ljava/lang/String;->charAt(I)C

    move-result v4

    const v5, 0xd800

    if-lt v4, v5, :cond_0

    const/4 v4, 0x1

    :goto_0
    add-int/lit8 v7, v4, 0x1

    .line 4
    invoke-virtual {v1, v4}, Ljava/lang/String;->charAt(I)C

    move-result v4

    if-lt v4, v5, :cond_1

    move v4, v7

    goto :goto_0

    :cond_0
    const/4 v7, 0x1

    :cond_1
    add-int/lit8 v4, v7, 0x1

    .line 5
    invoke-virtual {v1, v7}, Ljava/lang/String;->charAt(I)C

    move-result v7

    if-lt v7, v5, :cond_3

    and-int/lit16 v7, v7, 0x1fff

    const/16 v9, 0xd

    :goto_1
    add-int/lit8 v10, v4, 0x1

    .line 6
    invoke-virtual {v1, v4}, Ljava/lang/String;->charAt(I)C

    move-result v4

    if-lt v4, v5, :cond_2

    and-int/lit16 v4, v4, 0x1fff

    shl-int/2addr v4, v9

    or-int/2addr v7, v4

    add-int/lit8 v9, v9, 0xd

    move v4, v10

    goto :goto_1

    :cond_2
    shl-int/2addr v4, v9

    or-int/2addr v7, v4

    move v4, v10

    :cond_3
    if-nez v7, :cond_4

    sget-object v7, Lcom/google/android/gms/internal/wearable/zzdv;->zza:[I

    move v9, v3

    move v10, v9

    move v11, v10

    move v12, v11

    move v13, v12

    move/from16 v17, v13

    move-object/from16 v16, v7

    move/from16 v7, v17

    goto/16 :goto_a

    :cond_4
    add-int/lit8 v7, v4, 0x1

    .line 7
    invoke-virtual {v1, v4}, Ljava/lang/String;->charAt(I)C

    move-result v4

    if-lt v4, v5, :cond_6

    and-int/lit16 v4, v4, 0x1fff

    const/16 v9, 0xd

    :goto_2
    add-int/lit8 v10, v7, 0x1

    .line 8
    invoke-virtual {v1, v7}, Ljava/lang/String;->charAt(I)C

    move-result v7

    if-lt v7, v5, :cond_5

    and-int/lit16 v7, v7, 0x1fff

    shl-int/2addr v7, v9

    or-int/2addr v4, v7

    add-int/lit8 v9, v9, 0xd

    move v7, v10

    goto :goto_2

    :cond_5
    shl-int/2addr v7, v9

    or-int/2addr v4, v7

    move v7, v10

    :cond_6
    add-int/lit8 v9, v7, 0x1

    .line 9
    invoke-virtual {v1, v7}, Ljava/lang/String;->charAt(I)C

    move-result v7

    if-lt v7, v5, :cond_8

    and-int/lit16 v7, v7, 0x1fff

    const/16 v10, 0xd

    :goto_3
    add-int/lit8 v11, v9, 0x1

    .line 10
    invoke-virtual {v1, v9}, Ljava/lang/String;->charAt(I)C

    move-result v9

    if-lt v9, v5, :cond_7

    and-int/lit16 v9, v9, 0x1fff

    shl-int/2addr v9, v10

    or-int/2addr v7, v9

    add-int/lit8 v10, v10, 0xd

    move v9, v11

    goto :goto_3

    :cond_7
    shl-int/2addr v9, v10

    or-int/2addr v7, v9

    move v9, v11

    :cond_8
    add-int/lit8 v10, v9, 0x1

    .line 11
    invoke-virtual {v1, v9}, Ljava/lang/String;->charAt(I)C

    move-result v9

    if-lt v9, v5, :cond_a

    and-int/lit16 v9, v9, 0x1fff

    const/16 v11, 0xd

    :goto_4
    add-int/lit8 v12, v10, 0x1

    .line 12
    invoke-virtual {v1, v10}, Ljava/lang/String;->charAt(I)C

    move-result v10

    if-lt v10, v5, :cond_9

    and-int/lit16 v10, v10, 0x1fff

    shl-int/2addr v10, v11

    or-int/2addr v9, v10

    add-int/lit8 v11, v11, 0xd

    move v10, v12

    goto :goto_4

    :cond_9
    shl-int/2addr v10, v11

    or-int/2addr v9, v10

    move v10, v12

    :cond_a
    add-int/lit8 v11, v10, 0x1

    .line 13
    invoke-virtual {v1, v10}, Ljava/lang/String;->charAt(I)C

    move-result v10

    if-lt v10, v5, :cond_c

    and-int/lit16 v10, v10, 0x1fff

    const/16 v12, 0xd

    :goto_5
    add-int/lit8 v13, v11, 0x1

    .line 14
    invoke-virtual {v1, v11}, Ljava/lang/String;->charAt(I)C

    move-result v11

    if-lt v11, v5, :cond_b

    and-int/lit16 v11, v11, 0x1fff

    shl-int/2addr v11, v12

    or-int/2addr v10, v11

    add-int/lit8 v12, v12, 0xd

    move v11, v13

    goto :goto_5

    :cond_b
    shl-int/2addr v11, v12

    or-int/2addr v10, v11

    move v11, v13

    :cond_c
    add-int/lit8 v12, v11, 0x1

    .line 15
    invoke-virtual {v1, v11}, Ljava/lang/String;->charAt(I)C

    move-result v11

    if-lt v11, v5, :cond_e

    and-int/lit16 v11, v11, 0x1fff

    const/16 v13, 0xd

    :goto_6
    add-int/lit8 v14, v12, 0x1

    .line 16
    invoke-virtual {v1, v12}, Ljava/lang/String;->charAt(I)C

    move-result v12

    if-lt v12, v5, :cond_d

    and-int/lit16 v12, v12, 0x1fff

    shl-int/2addr v12, v13

    or-int/2addr v11, v12

    add-int/lit8 v13, v13, 0xd

    move v12, v14

    goto :goto_6

    :cond_d
    shl-int/2addr v12, v13

    or-int/2addr v11, v12

    move v12, v14

    :cond_e
    add-int/lit8 v13, v12, 0x1

    .line 17
    invoke-virtual {v1, v12}, Ljava/lang/String;->charAt(I)C

    move-result v12

    if-lt v12, v5, :cond_10

    and-int/lit16 v12, v12, 0x1fff

    const/16 v14, 0xd

    :goto_7
    add-int/lit8 v15, v13, 0x1

    .line 18
    invoke-virtual {v1, v13}, Ljava/lang/String;->charAt(I)C

    move-result v13

    if-lt v13, v5, :cond_f

    and-int/lit16 v13, v13, 0x1fff

    shl-int/2addr v13, v14

    or-int/2addr v12, v13

    add-int/lit8 v14, v14, 0xd

    move v13, v15

    goto :goto_7

    :cond_f
    shl-int/2addr v13, v14

    or-int/2addr v12, v13

    move v13, v15

    :cond_10
    add-int/lit8 v14, v13, 0x1

    .line 19
    invoke-virtual {v1, v13}, Ljava/lang/String;->charAt(I)C

    move-result v13

    if-lt v13, v5, :cond_12

    and-int/lit16 v13, v13, 0x1fff

    const/16 v15, 0xd

    :goto_8
    add-int/lit8 v16, v14, 0x1

    .line 20
    invoke-virtual {v1, v14}, Ljava/lang/String;->charAt(I)C

    move-result v14

    if-lt v14, v5, :cond_11

    and-int/lit16 v14, v14, 0x1fff

    shl-int/2addr v14, v15

    or-int/2addr v13, v14

    add-int/lit8 v15, v15, 0xd

    move/from16 v14, v16

    goto :goto_8

    :cond_11
    shl-int/2addr v14, v15

    or-int/2addr v13, v14

    move/from16 v14, v16

    :cond_12
    add-int/lit8 v15, v14, 0x1

    .line 21
    invoke-virtual {v1, v14}, Ljava/lang/String;->charAt(I)C

    move-result v14

    if-lt v14, v5, :cond_14

    and-int/lit16 v14, v14, 0x1fff

    const/16 v16, 0xd

    :goto_9
    add-int/lit8 v17, v15, 0x1

    .line 22
    invoke-virtual {v1, v15}, Ljava/lang/String;->charAt(I)C

    move-result v15

    if-lt v15, v5, :cond_13

    and-int/lit16 v15, v15, 0x1fff

    shl-int v15, v15, v16

    or-int/2addr v14, v15

    add-int/lit8 v16, v16, 0xd

    move/from16 v15, v17

    goto :goto_9

    :cond_13
    shl-int v15, v15, v16

    or-int/2addr v14, v15

    move/from16 v15, v17

    :cond_14
    add-int v16, v14, v12

    add-int v13, v16, v13

    add-int v16, v4, v4

    add-int v16, v16, v7

    .line 23
    new-array v7, v13, [I

    move v13, v12

    move v12, v9

    move v9, v13

    move v13, v10

    move/from16 v17, v14

    move/from16 v10, v16

    move-object/from16 v16, v7

    move v7, v4

    move v4, v15

    .line 6
    :goto_a
    sget-object v14, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    .line 24
    invoke-virtual {v0}, Lcom/google/android/gms/internal/wearable/zzec;->zze()[Ljava/lang/Object;

    move-result-object v15

    .line 25
    invoke-virtual {v0}, Lcom/google/android/gms/internal/wearable/zzec;->zza()Lcom/google/android/gms/internal/wearable/zzds;

    move-result-object v18

    invoke-virtual/range {v18 .. v18}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object v3

    add-int v18, v17, v9

    add-int v9, v11, v11

    mul-int/lit8 v11, v11, 0x3

    .line 26
    new-array v11, v11, [I

    .line 27
    new-array v9, v9, [Ljava/lang/Object;

    move/from16 v21, v17

    move/from16 v22, v18

    const/16 v19, 0x0

    const/16 v20, 0x0

    :goto_b
    if-ge v4, v2, :cond_36

    add-int/lit8 v23, v4, 0x1

    .line 28
    invoke-virtual {v1, v4}, Ljava/lang/String;->charAt(I)C

    move-result v4

    if-lt v4, v5, :cond_16

    and-int/lit16 v4, v4, 0x1fff

    move/from16 v8, v23

    const/16 v23, 0xd

    :goto_c
    add-int/lit8 v24, v8, 0x1

    .line 29
    invoke-virtual {v1, v8}, Ljava/lang/String;->charAt(I)C

    move-result v8

    if-lt v8, v5, :cond_15

    and-int/lit16 v8, v8, 0x1fff

    shl-int v8, v8, v23

    or-int/2addr v4, v8

    add-int/lit8 v23, v23, 0xd

    move/from16 v8, v24

    goto :goto_c

    :cond_15
    shl-int v8, v8, v23

    or-int/2addr v4, v8

    move/from16 v8, v24

    goto :goto_d

    :cond_16
    move/from16 v8, v23

    :goto_d
    add-int/lit8 v23, v8, 0x1

    .line 30
    invoke-virtual {v1, v8}, Ljava/lang/String;->charAt(I)C

    move-result v8

    if-lt v8, v5, :cond_18

    and-int/lit16 v8, v8, 0x1fff

    move/from16 v6, v23

    const/16 v23, 0xd

    :goto_e
    add-int/lit8 v25, v6, 0x1

    .line 31
    invoke-virtual {v1, v6}, Ljava/lang/String;->charAt(I)C

    move-result v6

    if-lt v6, v5, :cond_17

    and-int/lit16 v6, v6, 0x1fff

    shl-int v6, v6, v23

    or-int/2addr v8, v6

    add-int/lit8 v23, v23, 0xd

    move/from16 v6, v25

    goto :goto_e

    :cond_17
    shl-int v6, v6, v23

    or-int/2addr v8, v6

    move/from16 v6, v25

    goto :goto_f

    :cond_18
    move/from16 v6, v23

    :goto_f
    and-int/lit16 v5, v8, 0x400

    if-eqz v5, :cond_19

    add-int/lit8 v5, v19, 0x1

    .line 32
    aput v20, v16, v19

    move/from16 v19, v5

    :cond_19
    and-int/lit16 v5, v8, 0xff

    move-object/from16 v25, v0

    and-int/lit16 v0, v8, 0x800

    move/from16 v26, v0

    const/16 v0, 0x33

    if-lt v5, v0, :cond_23

    add-int/lit8 v0, v6, 0x1

    .line 33
    invoke-virtual {v1, v6}, Ljava/lang/String;->charAt(I)C

    move-result v6

    move/from16 v27, v0

    const v0, 0xd800

    if-lt v6, v0, :cond_1b

    and-int/lit16 v6, v6, 0x1fff

    move/from16 v30, v27

    move/from16 v27, v6

    move/from16 v6, v30

    const/16 v30, 0xd

    :goto_10
    add-int/lit8 v31, v6, 0x1

    .line 34
    invoke-virtual {v1, v6}, Ljava/lang/String;->charAt(I)C

    move-result v6

    if-lt v6, v0, :cond_1a

    and-int/lit16 v0, v6, 0x1fff

    shl-int v0, v0, v30

    or-int v27, v27, v0

    add-int/lit8 v30, v30, 0xd

    move/from16 v6, v31

    const v0, 0xd800

    goto :goto_10

    :cond_1a
    shl-int v0, v6, v30

    or-int v6, v27, v0

    move/from16 v0, v31

    goto :goto_11

    :cond_1b
    move/from16 v0, v27

    :goto_11
    move/from16 v27, v0

    add-int/lit8 v0, v5, -0x33

    move/from16 v30, v2

    const/16 v2, 0x9

    if-eq v0, v2, :cond_1f

    const/16 v2, 0x11

    if-ne v0, v2, :cond_1c

    goto :goto_13

    :cond_1c
    const/16 v2, 0xc

    if-ne v0, v2, :cond_20

    .line 36
    invoke-virtual/range {v25 .. v25}, Lcom/google/android/gms/internal/wearable/zzec;->zzc()I

    move-result v0

    const/4 v2, 0x1

    if-eq v0, v2, :cond_1e

    if-eqz v26, :cond_1d

    goto :goto_12

    :cond_1d
    const/4 v0, 0x0

    goto :goto_15

    :cond_1e
    :goto_12
    add-int/lit8 v0, v10, 0x1

    div-int/lit8 v24, v20, 0x3

    add-int v24, v24, v24

    add-int/lit8 v24, v24, 0x1

    .line 37
    aget-object v10, v15, v10

    aput-object v10, v9, v24

    goto :goto_14

    :cond_1f
    :goto_13
    const/4 v2, 0x1

    add-int/lit8 v0, v10, 0x1

    .line 34
    div-int/lit8 v24, v20, 0x3

    add-int v24, v24, v24

    add-int/lit8 v28, v24, 0x1

    .line 35
    aget-object v2, v15, v10

    aput-object v2, v9, v28

    :goto_14
    move v10, v0

    :cond_20
    move/from16 v0, v26

    :goto_15
    add-int/2addr v6, v6

    .line 38
    aget-object v2, v15, v6

    move/from16 v26, v0

    .line 39
    instance-of v0, v2, Ljava/lang/reflect/Field;

    if-eqz v0, :cond_21

    .line 40
    check-cast v2, Ljava/lang/reflect/Field;

    goto :goto_16

    .line 41
    :cond_21
    check-cast v2, Ljava/lang/String;

    invoke-static {v3, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzz(Ljava/lang/Class;Ljava/lang/String;)Ljava/lang/reflect/Field;

    move-result-object v2

    .line 42
    aput-object v2, v15, v6

    :goto_16
    move/from16 v28, v6

    move v0, v7

    .line 43
    invoke-virtual {v14, v2}, Lsun/misc/Unsafe;->objectFieldOffset(Ljava/lang/reflect/Field;)J

    move-result-wide v6

    long-to-int v2, v6

    add-int/lit8 v6, v28, 0x1

    .line 44
    aget-object v7, v15, v6

    move/from16 v31, v0

    .line 45
    instance-of v0, v7, Ljava/lang/reflect/Field;

    if-eqz v0, :cond_22

    .line 46
    check-cast v7, Ljava/lang/reflect/Field;

    goto :goto_17

    .line 47
    :cond_22
    check-cast v7, Ljava/lang/String;

    invoke-static {v3, v7}, Lcom/google/android/gms/internal/wearable/zzdv;->zzz(Ljava/lang/Class;Ljava/lang/String;)Ljava/lang/reflect/Field;

    move-result-object v7

    .line 48
    aput-object v7, v15, v6

    .line 49
    :goto_17
    invoke-virtual {v14, v7}, Lsun/misc/Unsafe;->objectFieldOffset(Ljava/lang/reflect/Field;)J

    move-result-wide v6

    long-to-int v0, v6

    move/from16 v28, v0

    move-object v7, v1

    move/from16 v0, v26

    move/from16 v6, v27

    const/4 v1, 0x0

    const v23, 0xd800

    goto/16 :goto_23

    :cond_23
    move/from16 v30, v2

    move/from16 v31, v7

    add-int/lit8 v0, v10, 0x1

    .line 50
    aget-object v2, v15, v10

    check-cast v2, Ljava/lang/String;

    invoke-static {v3, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzz(Ljava/lang/Class;Ljava/lang/String;)Ljava/lang/reflect/Field;

    move-result-object v2

    const/16 v7, 0x9

    if-eq v5, v7, :cond_2d

    const/16 v7, 0x11

    if-ne v5, v7, :cond_24

    goto/16 :goto_1c

    :cond_24
    const/16 v7, 0x1b

    if-eq v5, v7, :cond_2c

    const/16 v7, 0x31

    if-ne v5, v7, :cond_25

    add-int/lit8 v10, v10, 0x2

    move/from16 v28, v0

    const/4 v0, 0x1

    goto/16 :goto_1a

    :cond_25
    const/16 v7, 0xc

    if-eq v5, v7, :cond_29

    const/16 v7, 0x1e

    if-eq v5, v7, :cond_29

    const/16 v7, 0x2c

    if-ne v5, v7, :cond_26

    goto :goto_18

    :cond_26
    const/16 v7, 0x32

    if-ne v5, v7, :cond_28

    add-int/lit8 v7, v10, 0x2

    add-int/lit8 v28, v21, 0x1

    .line 55
    aput v20, v16, v21

    div-int/lit8 v21, v20, 0x3

    .line 56
    aget-object v0, v15, v0

    add-int v21, v21, v21

    aput-object v0, v9, v21

    if-eqz v26, :cond_27

    add-int/lit8 v21, v21, 0x1

    add-int/lit8 v0, v10, 0x3

    .line 57
    aget-object v7, v15, v7

    aput-object v7, v9, v21

    move v10, v0

    move-object v7, v1

    move/from16 v21, v28

    goto :goto_1e

    :cond_27
    move v10, v7

    move/from16 v21, v28

    const/16 v26, 0x0

    goto :goto_1b

    :cond_28
    move/from16 v28, v0

    const/4 v0, 0x1

    goto :goto_1d

    .line 53
    :cond_29
    :goto_18
    invoke-virtual/range {v25 .. v25}, Lcom/google/android/gms/internal/wearable/zzec;->zzc()I

    move-result v7

    move/from16 v28, v0

    const/4 v0, 0x1

    if-eq v7, v0, :cond_2b

    if-eqz v26, :cond_2a

    goto :goto_19

    :cond_2a
    move-object v7, v1

    move/from16 v10, v28

    const/16 v26, 0x0

    goto :goto_1e

    :cond_2b
    :goto_19
    add-int/lit8 v10, v10, 0x2

    div-int/lit8 v7, v20, 0x3

    add-int/2addr v7, v7

    add-int/2addr v7, v0

    .line 54
    aget-object v24, v15, v28

    aput-object v24, v9, v7

    goto :goto_1b

    :cond_2c
    move/from16 v28, v0

    const/4 v0, 0x1

    add-int/lit8 v10, v10, 0x2

    .line 65
    :goto_1a
    div-int/lit8 v7, v20, 0x3

    add-int/2addr v7, v7

    add-int/2addr v7, v0

    .line 52
    aget-object v24, v15, v28

    aput-object v24, v9, v7

    :goto_1b
    move-object v7, v1

    goto :goto_1e

    :cond_2d
    :goto_1c
    move/from16 v28, v0

    const/4 v0, 0x1

    .line 50
    div-int/lit8 v7, v20, 0x3

    add-int/2addr v7, v7

    add-int/2addr v7, v0

    .line 51
    invoke-virtual {v2}, Ljava/lang/reflect/Field;->getType()Ljava/lang/Class;

    move-result-object v10

    aput-object v10, v9, v7

    :goto_1d
    move-object v7, v1

    move/from16 v10, v28

    .line 58
    :goto_1e
    invoke-virtual {v14, v2}, Lsun/misc/Unsafe;->objectFieldOffset(Ljava/lang/reflect/Field;)J

    move-result-wide v0

    long-to-int v2, v0

    and-int/lit16 v0, v8, 0x1000

    const v1, 0xfffff

    if-eqz v0, :cond_31

    const/16 v0, 0x11

    if-gt v5, v0, :cond_31

    add-int/lit8 v0, v6, 0x1

    .line 59
    invoke-virtual {v7, v6}, Ljava/lang/String;->charAt(I)C

    move-result v1

    const v6, 0xd800

    if-lt v1, v6, :cond_2f

    and-int/lit16 v1, v1, 0x1fff

    const/16 v23, 0xd

    :goto_1f
    add-int/lit8 v28, v0, 0x1

    .line 60
    invoke-virtual {v7, v0}, Ljava/lang/String;->charAt(I)C

    move-result v0

    if-lt v0, v6, :cond_2e

    and-int/lit16 v0, v0, 0x1fff

    shl-int v0, v0, v23

    or-int/2addr v1, v0

    add-int/lit8 v23, v23, 0xd

    move/from16 v0, v28

    goto :goto_1f

    :cond_2e
    shl-int v0, v0, v23

    or-int/2addr v1, v0

    goto :goto_20

    :cond_2f
    move/from16 v28, v0

    :goto_20
    add-int v0, v31, v31

    div-int/lit8 v23, v1, 0x20

    add-int v0, v0, v23

    .line 61
    aget-object v6, v15, v0

    move/from16 v29, v0

    .line 62
    instance-of v0, v6, Ljava/lang/reflect/Field;

    if-eqz v0, :cond_30

    .line 63
    check-cast v6, Ljava/lang/reflect/Field;

    goto :goto_21

    .line 64
    :cond_30
    check-cast v6, Ljava/lang/String;

    invoke-static {v3, v6}, Lcom/google/android/gms/internal/wearable/zzdv;->zzz(Ljava/lang/Class;Ljava/lang/String;)Ljava/lang/reflect/Field;

    move-result-object v6

    .line 65
    aput-object v6, v15, v29

    :goto_21
    move/from16 v29, v1

    .line 66
    invoke-virtual {v14, v6}, Lsun/misc/Unsafe;->objectFieldOffset(Ljava/lang/reflect/Field;)J

    move-result-wide v0

    long-to-int v0, v0

    rem-int/lit8 v1, v29, 0x20

    move/from16 v6, v28

    const v23, 0xd800

    move/from16 v28, v0

    goto :goto_22

    :cond_31
    const v23, 0xd800

    move/from16 v28, v1

    const/4 v1, 0x0

    :goto_22
    const/16 v0, 0x12

    if-lt v5, v0, :cond_32

    const/16 v0, 0x31

    if-gt v5, v0, :cond_32

    add-int/lit8 v0, v22, 0x1

    .line 67
    aput v2, v16, v22

    move/from16 v22, v0

    :cond_32
    move/from16 v0, v26

    :goto_23
    add-int/lit8 v26, v20, 0x1

    .line 68
    aput v4, v11, v20

    add-int/lit8 v4, v20, 0x2

    move/from16 v27, v0

    and-int/lit16 v0, v8, 0x200

    if-eqz v0, :cond_33

    const/high16 v0, 0x20000000

    goto :goto_24

    :cond_33
    const/4 v0, 0x0

    :goto_24
    and-int/lit16 v8, v8, 0x100

    if-eqz v8, :cond_34

    const/high16 v8, 0x10000000

    goto :goto_25

    :cond_34
    const/4 v8, 0x0

    :goto_25
    if-eqz v27, :cond_35

    const/high16 v27, -0x80000000

    goto :goto_26

    :cond_35
    const/16 v27, 0x0

    :goto_26
    shl-int/lit8 v5, v5, 0x14

    or-int/2addr v0, v8

    or-int v0, v0, v27

    or-int/2addr v0, v5

    or-int/2addr v0, v2

    .line 69
    aput v0, v11, v26

    add-int/lit8 v20, v20, 0x3

    shl-int/lit8 v0, v1, 0x14

    or-int v0, v0, v28

    .line 70
    aput v0, v11, v4

    move v4, v6

    move-object v1, v7

    move/from16 v5, v23

    move-object/from16 v0, v25

    move/from16 v2, v30

    move/from16 v7, v31

    goto/16 :goto_b

    :cond_36
    move-object/from16 v25, v0

    .line 57
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzdv;

    .line 71
    invoke-virtual/range {v25 .. v25}, Lcom/google/android/gms/internal/wearable/zzec;->zza()Lcom/google/android/gms/internal/wearable/zzds;

    move-result-object v14

    const/4 v15, 0x0

    move-object/from16 v19, p2

    move-object/from16 v20, p3

    move-object/from16 v21, p4

    move-object/from16 v22, p5

    move-object/from16 v23, p6

    move-object v10, v11

    move-object v11, v9

    move-object v9, v0

    invoke-direct/range {v9 .. v23}, Lcom/google/android/gms/internal/wearable/zzdv;-><init>([I[Ljava/lang/Object;IILcom/google/android/gms/internal/wearable/zzds;Z[IIILcom/google/android/gms/internal/wearable/zzdx;Lcom/google/android/gms/internal/wearable/zzdf;Lcom/google/android/gms/internal/wearable/zzep;Lcom/google/android/gms/internal/wearable/zzcc;Lcom/google/android/gms/internal/wearable/zzdn;)V

    return-object v9

    .line 72
    :cond_37
    check-cast v0, Lcom/google/android/gms/internal/wearable/zzem;

    const/4 v0, 0x0

    .line 73
    throw v0
.end method

.method private static zzm(Ljava/lang/Object;J)D
    .locals 0

    .line 1
    invoke-static {p0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Ljava/lang/Double;

    invoke-virtual {p0}, Ljava/lang/Double;->doubleValue()D

    move-result-wide p0

    return-wide p0
.end method

.method private static zzn(Ljava/lang/Object;J)F
    .locals 0

    .line 1
    invoke-static {p0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Ljava/lang/Float;

    invoke-virtual {p0}, Ljava/lang/Float;->floatValue()F

    move-result p0

    return p0
.end method

.method private static zzo(Ljava/lang/Object;J)I
    .locals 0

    .line 1
    invoke-static {p0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Ljava/lang/Integer;

    invoke-virtual {p0}, Ljava/lang/Integer;->intValue()I

    move-result p0

    return p0
.end method

.method private final zzp(I)I
    .locals 1

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    add-int/lit8 p1, p1, 0x2

    aget p1, v0, p1

    return p1
.end method

.method private final zzq(II)I
    .locals 5

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    array-length v0, v0

    div-int/lit8 v0, v0, 0x3

    const/4 v1, -0x1

    add-int/2addr v0, v1

    :goto_0
    if-gt p2, v0, :cond_2

    add-int v2, v0, p2

    ushr-int/lit8 v2, v2, 0x1

    mul-int/lit8 v3, v2, 0x3

    iget-object v4, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    aget v4, v4, v3

    if-ne p1, v4, :cond_0

    return v3

    :cond_0
    if-ge p1, v4, :cond_1

    add-int/lit8 v0, v2, -0x1

    goto :goto_0

    :cond_1
    add-int/lit8 p2, v2, 0x1

    goto :goto_0

    :cond_2
    return v1
.end method

.method private static zzr(I)I
    .locals 0

    ushr-int/lit8 p0, p0, 0x14

    and-int/lit16 p0, p0, 0xff

    return p0
.end method

.method private final zzs(I)I
    .locals 1

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    add-int/lit8 p1, p1, 0x1

    aget p1, v0, p1

    return p1
.end method

.method private static zzt(Ljava/lang/Object;J)J
    .locals 0

    .line 1
    invoke-static {p0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Ljava/lang/Long;

    invoke-virtual {p0}, Ljava/lang/Long;->longValue()J

    move-result-wide p0

    return-wide p0
.end method

.method private final zzu(I)Lcom/google/android/gms/internal/wearable/zzcr;
    .locals 1

    .line 1
    div-int/lit8 p1, p1, 0x3

    add-int/2addr p1, p1

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzd:[Ljava/lang/Object;

    add-int/lit8 p1, p1, 0x1

    aget-object p1, v0, p1

    check-cast p1, Lcom/google/android/gms/internal/wearable/zzcr;

    return-object p1
.end method

.method private final zzv(I)Lcom/google/android/gms/internal/wearable/zzed;
    .locals 3

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzd:[Ljava/lang/Object;

    div-int/lit8 p1, p1, 0x3

    add-int/2addr p1, p1

    aget-object v1, v0, p1

    check-cast v1, Lcom/google/android/gms/internal/wearable/zzed;

    if-eqz v1, :cond_0

    return-object v1

    :cond_0
    add-int/lit8 v1, p1, 0x1

    .line 2
    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzea;->zza()Lcom/google/android/gms/internal/wearable/zzea;

    move-result-object v2

    aget-object v0, v0, v1

    check-cast v0, Ljava/lang/Class;

    invoke-virtual {v2, v0}, Lcom/google/android/gms/internal/wearable/zzea;->zzb(Ljava/lang/Class;)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v0

    iget-object v1, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzd:[Ljava/lang/Object;

    .line 3
    aput-object v0, v1, p1

    return-object v0
.end method

.method private final zzw(I)Ljava/lang/Object;
    .locals 1

    .line 1
    div-int/lit8 p1, p1, 0x3

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzd:[Ljava/lang/Object;

    add-int/2addr p1, p1

    aget-object p1, v0, p1

    return-object p1
.end method

.method private final zzx(Ljava/lang/Object;I)Ljava/lang/Object;
    .locals 3

    .line 1
    invoke-direct {p0, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v0

    .line 2
    invoke-direct {p0, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v1

    const v2, 0xfffff

    and-int/2addr v1, v2

    .line 3
    invoke-direct {p0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result p2

    if-nez p2, :cond_0

    .line 4
    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzed;->zze()Ljava/lang/Object;

    move-result-object p1

    return-object p1

    :cond_0
    int-to-long v1, v1

    sget-object p2, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    .line 5
    invoke-virtual {p2, p1, v1, v2}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p1

    .line 6
    invoke-static {p1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzL(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_1

    return-object p1

    .line 7
    :cond_1
    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzed;->zze()Ljava/lang/Object;

    move-result-object p2

    if-eqz p1, :cond_2

    .line 8
    invoke-interface {v0, p2, p1}, Lcom/google/android/gms/internal/wearable/zzed;->zzg(Ljava/lang/Object;Ljava/lang/Object;)V

    :cond_2
    return-object p2
.end method

.method private final zzy(Ljava/lang/Object;II)Ljava/lang/Object;
    .locals 3

    .line 1
    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v0

    .line 2
    invoke-direct {p0, p1, p2, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result p2

    if-nez p2, :cond_0

    .line 3
    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzed;->zze()Ljava/lang/Object;

    move-result-object p1

    return-object p1

    :cond_0
    sget-object p2, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    .line 4
    invoke-direct {p0, p3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result p3

    const v1, 0xfffff

    and-int/2addr p3, v1

    int-to-long v1, p3

    invoke-virtual {p2, p1, v1, v2}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p1

    .line 5
    invoke-static {p1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzL(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_1

    return-object p1

    .line 6
    :cond_1
    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzed;->zze()Ljava/lang/Object;

    move-result-object p2

    if-eqz p1, :cond_2

    .line 7
    invoke-interface {v0, p2, p1}, Lcom/google/android/gms/internal/wearable/zzed;->zzg(Ljava/lang/Object;Ljava/lang/Object;)V

    :cond_2
    return-object p2
.end method

.method private static zzz(Ljava/lang/Class;Ljava/lang/String;)Ljava/lang/reflect/Field;
    .locals 5

    .line 1
    :try_start_0
    invoke-virtual {p0, p1}, Ljava/lang/Class;->getDeclaredField(Ljava/lang/String;)Ljava/lang/reflect/Field;

    move-result-object p0
    :try_end_0
    .catch Ljava/lang/NoSuchFieldException; {:try_start_0 .. :try_end_0} :catch_0

    return-object p0

    .line 2
    :catch_0
    invoke-virtual {p0}, Ljava/lang/Class;->getDeclaredFields()[Ljava/lang/reflect/Field;

    move-result-object v0

    .line 3
    array-length v1, v0

    const/4 v2, 0x0

    :goto_0
    if-ge v2, v1, :cond_1

    aget-object v3, v0, v2

    .line 4
    invoke-virtual {v3}, Ljava/lang/reflect/Field;->getName()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {p1, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_0

    return-object v3

    :cond_0
    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :cond_1
    new-instance v1, Ljava/lang/RuntimeException;

    .line 5
    invoke-virtual {p0}, Ljava/lang/Class;->getName()Ljava/lang/String;

    move-result-object p0

    .line 6
    invoke-static {v0}, Ljava/util/Arrays;->toString([Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "Field "

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, " for "

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, " not found. Known fields are "

    invoke-virtual {v2, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-direct {v1, p0}, Ljava/lang/RuntimeException;-><init>(Ljava/lang/String;)V

    throw v1
.end method


# virtual methods
.method public final zza(Ljava/lang/Object;)I
    .locals 17

    move-object/from16 v0, p0

    move-object/from16 v1, p1

    .line 1
    sget-object v6, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    const/4 v7, 0x0

    const v8, 0xfffff

    move v2, v7

    move v4, v2

    move v9, v4

    move v3, v8

    :goto_0
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    array-length v5, v5

    if-ge v2, v5, :cond_1d

    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v5

    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result v10

    iget-object v11, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    add-int/lit8 v12, v2, 0x2

    .line 2
    aget v13, v11, v2

    .line 3
    aget v11, v11, v12

    and-int v12, v11, v8

    const/16 v14, 0x11

    const/4 v15, 0x1

    if-gt v10, v14, :cond_2

    if-eq v12, v3, :cond_1

    if-ne v12, v8, :cond_0

    move v3, v7

    goto :goto_1

    :cond_0
    int-to-long v3, v12

    .line 4
    invoke-virtual {v6, v1, v3, v4}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v3

    :goto_1
    move v4, v3

    move v3, v12

    :cond_1
    ushr-int/lit8 v11, v11, 0x14

    shl-int v11, v15, v11

    goto :goto_2

    :cond_2
    move v11, v7

    :goto_2
    and-int/2addr v5, v8

    .line 5
    sget-object v12, Lcom/google/android/gms/internal/wearable/zzch;->zzJ:Lcom/google/android/gms/internal/wearable/zzch;

    .line 6
    invoke-virtual {v12}, Lcom/google/android/gms/internal/wearable/zzch;->zza()I

    move-result v12

    if-lt v10, v12, :cond_3

    sget-object v12, Lcom/google/android/gms/internal/wearable/zzch;->zzW:Lcom/google/android/gms/internal/wearable/zzch;

    .line 5
    invoke-virtual {v12}, Lcom/google/android/gms/internal/wearable/zzch;->zza()I

    :cond_3
    move v14, v9

    int-to-long v8, v5

    const/16 v16, 0x3f

    packed-switch v10, :pswitch_data_0

    goto/16 :goto_1d

    .line 7
    :pswitch_0
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    .line 8
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzds;

    .line 9
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v8

    .line 10
    invoke-static {v13, v5, v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzw(ILcom/google/android/gms/internal/wearable/zzds;Lcom/google/android/gms/internal/wearable/zzed;)I

    move-result v5

    goto/16 :goto_17

    .line 11
    :pswitch_1
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 12
    invoke-static {v1, v8, v9}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v8

    add-long v10, v8, v8

    shr-long v8, v8, v16

    .line 13
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    xor-long/2addr v8, v10

    .line 14
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v8

    goto/16 :goto_4

    .line 15
    :pswitch_2
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 16
    invoke-static {v1, v8, v9}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v8

    add-int v9, v8, v8

    shr-int/lit8 v8, v8, 0x1f

    .line 17
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    xor-int/2addr v8, v9

    .line 18
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    goto/16 :goto_4

    .line 19
    :pswitch_3
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 20
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    goto/16 :goto_6

    .line 21
    :pswitch_4
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 22
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    goto/16 :goto_5

    .line 23
    :pswitch_5
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 24
    invoke-static {v1, v8, v9}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v8

    int-to-long v8, v8

    .line 25
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    .line 26
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v8

    goto/16 :goto_4

    .line 27
    :pswitch_6
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 28
    invoke-static {v1, v8, v9}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v8

    .line 29
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    .line 30
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    goto/16 :goto_4

    .line 31
    :pswitch_7
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 32
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v8

    check-cast v8, Lcom/google/android/gms/internal/wearable/zzbp;

    .line 33
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    .line 34
    invoke-virtual {v8}, Lcom/google/android/gms/internal/wearable/zzbp;->zzd()I

    move-result v8

    .line 35
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    :goto_3
    add-int/2addr v9, v8

    add-int/2addr v5, v9

    goto/16 :goto_17

    .line 36
    :pswitch_8
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    .line 37
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    .line 38
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v8

    invoke-static {v13, v5, v8}, Lcom/google/android/gms/internal/wearable/zzef;->zzh(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;)I

    move-result v5

    goto/16 :goto_17

    .line 39
    :pswitch_9
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 40
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v8

    instance-of v9, v8, Lcom/google/android/gms/internal/wearable/zzbp;

    if-eqz v9, :cond_4

    .line 41
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzbp;

    .line 42
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    .line 43
    invoke-virtual {v8}, Lcom/google/android/gms/internal/wearable/zzbp;->zzd()I

    move-result v8

    .line 44
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto :goto_3

    .line 45
    :cond_4
    check-cast v8, Ljava/lang/String;

    .line 46
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    .line 47
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzy(Ljava/lang/String;)I

    move-result v8

    goto :goto_4

    .line 48
    :pswitch_a
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 49
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    add-int/2addr v5, v15

    goto/16 :goto_17

    .line 50
    :pswitch_b
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 51
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    goto :goto_5

    .line 52
    :pswitch_c
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 53
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    goto :goto_6

    .line 54
    :pswitch_d
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 55
    invoke-static {v1, v8, v9}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v8

    int-to-long v8, v8

    .line 56
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    .line 57
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v8

    goto :goto_4

    .line 58
    :pswitch_e
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 59
    invoke-static {v1, v8, v9}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v8

    .line 60
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    .line 61
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v8

    goto :goto_4

    .line 62
    :pswitch_f
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 63
    invoke-static {v1, v8, v9}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v8

    .line 64
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    .line 65
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v8

    :goto_4
    add-int/2addr v5, v8

    goto/16 :goto_17

    .line 66
    :pswitch_10
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 67
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    :goto_5
    add-int/lit8 v5, v5, 0x4

    goto/16 :goto_17

    .line 68
    :pswitch_11
    invoke-direct {v0, v1, v13, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v5, v13, 0x3

    .line 69
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    :goto_6
    add-int/lit8 v5, v5, 0x8

    goto/16 :goto_17

    .line 70
    :pswitch_12
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzw(I)Ljava/lang/Object;

    move-result-object v8

    .line 71
    check-cast v5, Lcom/google/android/gms/internal/wearable/zzdm;

    .line 72
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzdl;

    .line 73
    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzdm;->isEmpty()Z

    move-result v8

    if-nez v8, :cond_1c

    .line 74
    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzdm;->entrySet()Ljava/util/Set;

    move-result-object v5

    invoke-interface {v5}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object v5

    invoke-interface {v5}, Ljava/util/Iterator;->hasNext()Z

    move-result v8

    if-nez v8, :cond_5

    goto/16 :goto_1d

    :cond_5
    invoke-interface {v5}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Ljava/util/Map$Entry;

    .line 291
    invoke-interface {v1}, Ljava/util/Map$Entry;->getKey()Ljava/lang/Object;

    invoke-interface {v1}, Ljava/util/Map$Entry;->getValue()Ljava/lang/Object;

    const/4 v1, 0x0

    .line 292
    throw v1

    .line 75
    :pswitch_13
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 76
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v8

    .line 77
    sget v9, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 78
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v9

    if-nez v9, :cond_6

    move v11, v7

    goto :goto_8

    :cond_6
    move v10, v7

    move v11, v10

    :goto_7
    if-ge v10, v9, :cond_7

    .line 79
    invoke-interface {v5, v10}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v15

    check-cast v15, Lcom/google/android/gms/internal/wearable/zzds;

    invoke-static {v13, v15, v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzw(ILcom/google/android/gms/internal/wearable/zzds;Lcom/google/android/gms/internal/wearable/zzed;)I

    move-result v15

    add-int/2addr v11, v15

    add-int/lit8 v10, v10, 0x1

    goto :goto_7

    :cond_7
    :goto_8
    add-int v9, v14, v11

    goto/16 :goto_1e

    .line 80
    :pswitch_14
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 81
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzj(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 82
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 83
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 84
    :pswitch_15
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 85
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzi(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 86
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 87
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 88
    :pswitch_16
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 89
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zze(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 90
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 91
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 92
    :pswitch_17
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 93
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzc(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 94
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 95
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 96
    :pswitch_18
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 97
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zza(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 98
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 99
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 100
    :pswitch_19
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 101
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzk(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 102
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 103
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 104
    :pswitch_1a
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 105
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 106
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 107
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 108
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 109
    :pswitch_1b
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 110
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzc(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 111
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 112
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 113
    :pswitch_1c
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 114
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zze(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 115
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 116
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_9

    .line 117
    :pswitch_1d
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 118
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzf(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 119
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 120
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto :goto_9

    .line 121
    :pswitch_1e
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 122
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzl(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 123
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 124
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto :goto_9

    .line 125
    :pswitch_1f
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 126
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzg(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 127
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 128
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto :goto_9

    .line 129
    :pswitch_20
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 130
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzc(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 131
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 132
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto :goto_9

    .line 133
    :pswitch_21
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 134
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zze(Ljava/util/List;)I

    move-result v5

    if-lez v5, :cond_1c

    shl-int/lit8 v8, v13, 0x3

    .line 135
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    .line 136
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    :goto_9
    add-int/2addr v8, v9

    add-int/2addr v8, v5

    :cond_8
    :goto_a
    add-int v9, v14, v8

    goto/16 :goto_1e

    .line 137
    :pswitch_22
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 138
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 139
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_9

    :goto_b
    move v5, v7

    goto/16 :goto_17

    :cond_9
    shl-int/lit8 v9, v13, 0x3

    .line 140
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzj(Ljava/util/List;)I

    move-result v5

    .line 141
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    :goto_c
    mul-int/2addr v8, v9

    goto/16 :goto_4

    .line 142
    :pswitch_23
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 143
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 144
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_a

    goto :goto_b

    :cond_a
    shl-int/lit8 v9, v13, 0x3

    .line 145
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzi(Ljava/util/List;)I

    move-result v5

    .line 146
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto :goto_c

    .line 147
    :pswitch_24
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 148
    invoke-static {v13, v5, v7}, Lcom/google/android/gms/internal/wearable/zzef;->zzd(ILjava/util/List;Z)I

    move-result v5

    goto/16 :goto_17

    .line 149
    :pswitch_25
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 150
    invoke-static {v13, v5, v7}, Lcom/google/android/gms/internal/wearable/zzef;->zzb(ILjava/util/List;Z)I

    move-result v5

    goto/16 :goto_17

    .line 151
    :pswitch_26
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 152
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 153
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_b

    goto :goto_b

    :cond_b
    shl-int/lit8 v9, v13, 0x3

    .line 154
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zza(Ljava/util/List;)I

    move-result v5

    .line 155
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto :goto_c

    .line 156
    :pswitch_27
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 157
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 158
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_c

    goto :goto_b

    :cond_c
    shl-int/lit8 v9, v13, 0x3

    .line 159
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzk(Ljava/util/List;)I

    move-result v5

    .line 160
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto :goto_c

    .line 161
    :pswitch_28
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 162
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 163
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_d

    move v8, v7

    goto/16 :goto_a

    :cond_d
    shl-int/lit8 v9, v13, 0x3

    .line 164
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    mul-int/2addr v8, v9

    move v9, v7

    .line 165
    :goto_d
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v10

    if-ge v9, v10, :cond_8

    .line 166
    invoke-interface {v5, v9}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v10

    check-cast v10, Lcom/google/android/gms/internal/wearable/zzbp;

    .line 167
    invoke-virtual {v10}, Lcom/google/android/gms/internal/wearable/zzbp;->zzd()I

    move-result v10

    .line 168
    invoke-static {v10}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v11

    add-int/2addr v11, v10

    add-int/2addr v8, v11

    add-int/lit8 v9, v9, 0x1

    goto :goto_d

    .line 169
    :pswitch_29
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v8

    .line 170
    sget v9, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 171
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v9

    if-nez v9, :cond_e

    move v10, v7

    goto :goto_10

    :cond_e
    shl-int/lit8 v10, v13, 0x3

    .line 172
    invoke-static {v10}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v10

    mul-int/2addr v10, v9

    move v11, v7

    :goto_e
    if-ge v11, v9, :cond_10

    .line 173
    invoke-interface {v5, v11}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v13

    instance-of v15, v13, Lcom/google/android/gms/internal/wearable/zzdd;

    if-eqz v15, :cond_f

    .line 174
    check-cast v13, Lcom/google/android/gms/internal/wearable/zzdd;

    .line 175
    invoke-virtual {v13}, Lcom/google/android/gms/internal/wearable/zzdd;->zza()I

    move-result v13

    .line 176
    invoke-static {v13}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v15

    add-int/2addr v15, v13

    add-int/2addr v10, v15

    goto :goto_f

    .line 177
    :cond_f
    check-cast v13, Lcom/google/android/gms/internal/wearable/zzds;

    invoke-static {v13, v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzx(Lcom/google/android/gms/internal/wearable/zzds;Lcom/google/android/gms/internal/wearable/zzed;)I

    move-result v13

    add-int/2addr v10, v13

    :goto_f
    add-int/lit8 v11, v11, 0x1

    goto :goto_e

    :cond_10
    :goto_10
    add-int v9, v14, v10

    goto/16 :goto_1e

    .line 178
    :pswitch_2a
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 179
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_11

    goto/16 :goto_15

    :cond_11
    shl-int/lit8 v9, v13, 0x3

    .line 180
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    mul-int/2addr v9, v8

    instance-of v10, v5, Lcom/google/android/gms/internal/wearable/zzde;

    if-eqz v10, :cond_13

    .line 186
    check-cast v5, Lcom/google/android/gms/internal/wearable/zzde;

    move v10, v7

    :goto_11
    if-ge v10, v8, :cond_19

    .line 187
    invoke-interface {v5}, Lcom/google/android/gms/internal/wearable/zzde;->zzc()Ljava/lang/Object;

    move-result-object v11

    instance-of v13, v11, Lcom/google/android/gms/internal/wearable/zzbp;

    if-eqz v13, :cond_12

    .line 188
    check-cast v11, Lcom/google/android/gms/internal/wearable/zzbp;

    .line 189
    invoke-virtual {v11}, Lcom/google/android/gms/internal/wearable/zzbp;->zzd()I

    move-result v11

    .line 190
    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v13

    add-int/2addr v13, v11

    add-int/2addr v9, v13

    goto :goto_12

    .line 191
    :cond_12
    check-cast v11, Ljava/lang/String;

    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzbw;->zzy(Ljava/lang/String;)I

    move-result v11

    add-int/2addr v9, v11

    :goto_12
    add-int/lit8 v10, v10, 0x1

    goto :goto_11

    :cond_13
    move v10, v7

    :goto_13
    if-ge v10, v8, :cond_19

    .line 181
    invoke-interface {v5, v10}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v11

    instance-of v13, v11, Lcom/google/android/gms/internal/wearable/zzbp;

    if-eqz v13, :cond_14

    .line 182
    check-cast v11, Lcom/google/android/gms/internal/wearable/zzbp;

    .line 183
    invoke-virtual {v11}, Lcom/google/android/gms/internal/wearable/zzbp;->zzd()I

    move-result v11

    .line 184
    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v13

    add-int/2addr v13, v11

    add-int/2addr v9, v13

    goto :goto_14

    .line 185
    :cond_14
    check-cast v11, Ljava/lang/String;

    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzbw;->zzy(Ljava/lang/String;)I

    move-result v11

    add-int/2addr v9, v11

    :goto_14
    add-int/lit8 v10, v10, 0x1

    goto :goto_13

    .line 192
    :pswitch_2b
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 193
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 194
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v5

    if-nez v5, :cond_15

    goto/16 :goto_b

    :cond_15
    shl-int/lit8 v8, v13, 0x3

    .line 195
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    add-int/2addr v8, v15

    mul-int/2addr v5, v8

    goto/16 :goto_17

    .line 196
    :pswitch_2c
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 197
    invoke-static {v13, v5, v7}, Lcom/google/android/gms/internal/wearable/zzef;->zzb(ILjava/util/List;Z)I

    move-result v5

    goto/16 :goto_17

    .line 198
    :pswitch_2d
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 199
    invoke-static {v13, v5, v7}, Lcom/google/android/gms/internal/wearable/zzef;->zzd(ILjava/util/List;Z)I

    move-result v5

    goto/16 :goto_17

    .line 200
    :pswitch_2e
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 201
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 202
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_16

    goto/16 :goto_b

    :cond_16
    shl-int/lit8 v9, v13, 0x3

    .line 203
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzf(Ljava/util/List;)I

    move-result v5

    .line 204
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_c

    .line 205
    :pswitch_2f
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 206
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 207
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_17

    goto/16 :goto_b

    :cond_17
    shl-int/lit8 v9, v13, 0x3

    .line 208
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzl(Ljava/util/List;)I

    move-result v5

    .line 209
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v9

    goto/16 :goto_c

    .line 210
    :pswitch_30
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 211
    sget v8, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 212
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v8

    if-nez v8, :cond_18

    :goto_15
    move v9, v7

    goto :goto_16

    :cond_18
    shl-int/lit8 v8, v13, 0x3

    .line 213
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzef;->zzg(Ljava/util/List;)I

    move-result v9

    .line 214
    invoke-interface {v5}, Ljava/util/List;->size()I

    move-result v5

    .line 215
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    mul-int/2addr v5, v8

    add-int/2addr v9, v5

    :cond_19
    :goto_16
    add-int/2addr v9, v14

    goto/16 :goto_1e

    .line 216
    :pswitch_31
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 217
    invoke-static {v13, v5, v7}, Lcom/google/android/gms/internal/wearable/zzef;->zzb(ILjava/util/List;Z)I

    move-result v5

    goto :goto_17

    .line 218
    :pswitch_32
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/util/List;

    .line 219
    invoke-static {v13, v5, v7}, Lcom/google/android/gms/internal/wearable/zzef;->zzd(ILjava/util/List;Z)I

    move-result v5

    :goto_17
    add-int v9, v14, v5

    goto/16 :goto_1e

    :pswitch_33
    move v5, v11

    .line 220
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1c

    .line 221
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzds;

    .line 222
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v8

    .line 223
    invoke-static {v13, v5, v8}, Lcom/google/android/gms/internal/wearable/zzbw;->zzw(ILcom/google/android/gms/internal/wearable/zzds;Lcom/google/android/gms/internal/wearable/zzed;)I

    move-result v5

    goto :goto_17

    :pswitch_34
    move v5, v11

    .line 224
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 225
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getLong(Ljava/lang/Object;J)J

    move-result-wide v8

    add-long v10, v8, v8

    shr-long v8, v8, v16

    .line 226
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    xor-long/2addr v8, v10

    .line 227
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v5

    goto/16 :goto_1a

    :pswitch_35
    move v5, v11

    .line 228
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 229
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v5

    add-int v8, v5, v5

    shr-int/lit8 v5, v5, 0x1f

    .line 230
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    xor-int/2addr v5, v8

    .line 231
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    goto/16 :goto_1a

    :pswitch_36
    move v5, v11

    .line 232
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 233
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    goto/16 :goto_19

    :pswitch_37
    move v5, v11

    .line 234
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 235
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    goto/16 :goto_1b

    :pswitch_38
    move v5, v11

    .line 236
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 237
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v5

    int-to-long v8, v5

    .line 238
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    .line 239
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v5

    goto/16 :goto_1a

    :pswitch_39
    move v5, v11

    .line 240
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 241
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v5

    .line 242
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    .line 243
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v5

    goto/16 :goto_1a

    :pswitch_3a
    move v5, v11

    .line 244
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 245
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzbp;

    .line 246
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    .line 247
    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzbp;->zzd()I

    move-result v5

    .line 248
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    :goto_18
    add-int/2addr v8, v5

    add-int/2addr v0, v8

    goto/16 :goto_1c

    :pswitch_3b
    move v5, v11

    .line 249
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1c

    .line 250
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    .line 251
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v8

    invoke-static {v13, v5, v8}, Lcom/google/android/gms/internal/wearable/zzef;->zzh(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;)I

    move-result v5

    goto/16 :goto_17

    :pswitch_3c
    move v5, v11

    .line 252
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 253
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    instance-of v8, v5, Lcom/google/android/gms/internal/wearable/zzbp;

    if-eqz v8, :cond_1a

    .line 254
    check-cast v5, Lcom/google/android/gms/internal/wearable/zzbp;

    .line 255
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    .line 256
    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzbp;->zzd()I

    move-result v5

    .line 257
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v8

    goto :goto_18

    .line 258
    :cond_1a
    check-cast v5, Ljava/lang/String;

    .line 259
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    .line 260
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbw;->zzy(Ljava/lang/String;)I

    move-result v5

    goto/16 :goto_1a

    :pswitch_3d
    move v5, v11

    .line 261
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 262
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    add-int/2addr v0, v15

    goto/16 :goto_1c

    :pswitch_3e
    move v5, v11

    .line 263
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 264
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    goto :goto_1b

    :pswitch_3f
    move v5, v11

    .line 265
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 266
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    :goto_19
    add-int/lit8 v0, v0, 0x8

    goto :goto_1c

    :pswitch_40
    move v5, v11

    .line 267
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 268
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v5

    int-to-long v8, v5

    .line 269
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    .line 270
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v5

    goto :goto_1a

    :pswitch_41
    move v5, v11

    .line 271
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 272
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getLong(Ljava/lang/Object;J)J

    move-result-wide v8

    .line 273
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    .line 274
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v5

    goto :goto_1a

    :pswitch_42
    move v5, v11

    .line 275
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 276
    invoke-virtual {v6, v1, v8, v9}, Lsun/misc/Unsafe;->getLong(Ljava/lang/Object;J)J

    move-result-wide v8

    .line 277
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    .line 278
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbw;->zzA(J)I

    move-result v5

    :goto_1a
    add-int/2addr v0, v5

    goto :goto_1c

    :pswitch_43
    move v5, v11

    .line 279
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1b

    shl-int/lit8 v0, v13, 0x3

    .line 280
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v0

    :goto_1b
    add-int/lit8 v0, v0, 0x4

    :goto_1c
    add-int v9, v14, v0

    move-object/from16 v0, p0

    goto :goto_1e

    :cond_1b
    move-object/from16 v0, p0

    goto :goto_1d

    :pswitch_44
    move v5, v11

    .line 281
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_1c

    shl-int/lit8 v1, v13, 0x3

    .line 282
    invoke-static {v1}, Lcom/google/android/gms/internal/wearable/zzbw;->zzz(I)I

    move-result v1

    add-int/lit8 v1, v1, 0x8

    add-int v9, v14, v1

    goto :goto_1e

    :cond_1c
    :goto_1d
    move v9, v14

    :goto_1e
    add-int/lit8 v2, v2, 0x3

    move-object/from16 v1, p1

    const v8, 0xfffff

    goto/16 :goto_0

    :cond_1d
    move v14, v9

    .line 283
    move-object/from16 v1, p1

    check-cast v1, Lcom/google/android/gms/internal/wearable/zzco;

    iget-object v1, v1, Lcom/google/android/gms/internal/wearable/zzco;->zzc:Lcom/google/android/gms/internal/wearable/zzeq;

    .line 284
    move-object v2, v1

    check-cast v2, Lcom/google/android/gms/internal/wearable/zzeq;

    .line 285
    invoke-virtual {v1}, Lcom/google/android/gms/internal/wearable/zzeq;->zza()I

    move-result v1

    add-int v9, v14, v1

    iget-boolean v1, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    if-eqz v1, :cond_20

    .line 286
    move-object/from16 v1, p1

    check-cast v1, Lcom/google/android/gms/internal/wearable/zzcl;

    iget-object v1, v1, Lcom/google/android/gms/internal/wearable/zzcl;->zzb:Lcom/google/android/gms/internal/wearable/zzcg;

    iget-object v2, v1, Lcom/google/android/gms/internal/wearable/zzcg;->zza:Lcom/google/android/gms/internal/wearable/zzel;

    invoke-virtual {v2}, Lcom/google/android/gms/internal/wearable/zzel;->zzc()I

    move-result v2

    move v3, v7

    :goto_1f
    if-ge v7, v2, :cond_1e

    iget-object v4, v1, Lcom/google/android/gms/internal/wearable/zzcg;->zza:Lcom/google/android/gms/internal/wearable/zzel;

    .line 287
    invoke-virtual {v4, v7}, Lcom/google/android/gms/internal/wearable/zzel;->zzg(I)Ljava/util/Map$Entry;

    move-result-object v4

    move-object v5, v4

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzeh;

    .line 288
    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzeh;->zza()Ljava/lang/Comparable;

    move-result-object v5

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzcf;

    invoke-interface {v4}, Ljava/util/Map$Entry;->getValue()Ljava/lang/Object;

    move-result-object v4

    invoke-static {v5, v4}, Lcom/google/android/gms/internal/wearable/zzcg;->zzb(Lcom/google/android/gms/internal/wearable/zzcf;Ljava/lang/Object;)I

    move-result v4

    add-int/2addr v3, v4

    add-int/lit8 v7, v7, 0x1

    goto :goto_1f

    :cond_1e
    iget-object v1, v1, Lcom/google/android/gms/internal/wearable/zzcg;->zza:Lcom/google/android/gms/internal/wearable/zzel;

    .line 289
    invoke-virtual {v1}, Lcom/google/android/gms/internal/wearable/zzel;->zzd()Ljava/lang/Iterable;

    move-result-object v1

    invoke-interface {v1}, Ljava/lang/Iterable;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_20
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_1f

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/util/Map$Entry;

    .line 290
    invoke-interface {v2}, Ljava/util/Map$Entry;->getKey()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/google/android/gms/internal/wearable/zzcf;

    invoke-interface {v2}, Ljava/util/Map$Entry;->getValue()Ljava/lang/Object;

    move-result-object v2

    invoke-static {v4, v2}, Lcom/google/android/gms/internal/wearable/zzcg;->zzb(Lcom/google/android/gms/internal/wearable/zzcf;Ljava/lang/Object;)I

    move-result v2

    add-int/2addr v3, v2

    goto :goto_20

    :cond_1f
    add-int/2addr v9, v3

    :cond_20
    return v9

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_44
        :pswitch_43
        :pswitch_42
        :pswitch_41
        :pswitch_40
        :pswitch_3f
        :pswitch_3e
        :pswitch_3d
        :pswitch_3c
        :pswitch_3b
        :pswitch_3a
        :pswitch_39
        :pswitch_38
        :pswitch_37
        :pswitch_36
        :pswitch_35
        :pswitch_34
        :pswitch_33
        :pswitch_32
        :pswitch_31
        :pswitch_30
        :pswitch_2f
        :pswitch_2e
        :pswitch_2d
        :pswitch_2c
        :pswitch_2b
        :pswitch_2a
        :pswitch_29
        :pswitch_28
        :pswitch_27
        :pswitch_26
        :pswitch_25
        :pswitch_24
        :pswitch_23
        :pswitch_22
        :pswitch_21
        :pswitch_20
        :pswitch_1f
        :pswitch_1e
        :pswitch_1d
        :pswitch_1c
        :pswitch_1b
        :pswitch_1a
        :pswitch_19
        :pswitch_18
        :pswitch_17
        :pswitch_16
        :pswitch_15
        :pswitch_14
        :pswitch_13
        :pswitch_12
        :pswitch_11
        :pswitch_10
        :pswitch_f
        :pswitch_e
        :pswitch_d
        :pswitch_c
        :pswitch_b
        :pswitch_a
        :pswitch_9
        :pswitch_8
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method public final zzb(Ljava/lang/Object;)I
    .locals 8

    const/4 v0, 0x0

    move v1, v0

    .line 1
    :goto_0
    iget-object v2, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    array-length v2, v2

    if-ge v0, v2, :cond_2

    invoke-direct {p0, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v2

    iget-object v3, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    const v4, 0xfffff

    and-int/2addr v4, v2

    invoke-static {v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result v2

    .line 2
    aget v3, v3, v0

    int-to-long v4, v4

    const/16 v6, 0x25

    const/16 v7, 0x20

    packed-switch v2, :pswitch_data_0

    goto/16 :goto_4

    .line 3
    :pswitch_0
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 4
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    .line 5
    invoke-virtual {v2}, Ljava/lang/Object;->hashCode()I

    move-result v2

    goto/16 :goto_3

    .line 6
    :pswitch_1
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 7
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto/16 :goto_2

    .line 8
    :pswitch_2
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 9
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    .line 10
    :pswitch_3
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 11
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto/16 :goto_2

    .line 12
    :pswitch_4
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 13
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    .line 14
    :pswitch_5
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 15
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    .line 16
    :pswitch_6
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 17
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    .line 18
    :pswitch_7
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 19
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/Object;->hashCode()I

    move-result v2

    goto/16 :goto_3

    .line 20
    :pswitch_8
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 21
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    .line 22
    invoke-virtual {v2}, Ljava/lang/Object;->hashCode()I

    move-result v2

    goto/16 :goto_3

    .line 23
    :pswitch_9
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 24
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/lang/String;

    invoke-virtual {v2}, Ljava/lang/String;->hashCode()I

    move-result v2

    goto/16 :goto_3

    .line 25
    :pswitch_a
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 26
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzN(Ljava/lang/Object;J)Z

    move-result v2

    invoke-static {v2}, Lcom/google/android/gms/internal/wearable/zzcv;->zza(Z)I

    move-result v2

    goto/16 :goto_3

    .line 27
    :pswitch_b
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 28
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    .line 29
    :pswitch_c
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 30
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto/16 :goto_2

    .line 31
    :pswitch_d
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 32
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    .line 33
    :pswitch_e
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 34
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto/16 :goto_2

    .line 35
    :pswitch_f
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 36
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto/16 :goto_2

    .line 37
    :pswitch_10
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 38
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzn(Ljava/lang/Object;J)F

    move-result v2

    invoke-static {v2}, Ljava/lang/Float;->floatToIntBits(F)I

    move-result v2

    goto/16 :goto_3

    .line 39
    :pswitch_11
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_1

    mul-int/lit8 v1, v1, 0x35

    .line 40
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzm(Ljava/lang/Object;J)D

    move-result-wide v2

    invoke-static {v2, v3}, Ljava/lang/Double;->doubleToLongBits(D)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto/16 :goto_2

    :pswitch_12
    mul-int/lit8 v1, v1, 0x35

    .line 41
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/Object;->hashCode()I

    move-result v2

    goto/16 :goto_3

    :pswitch_13
    mul-int/lit8 v1, v1, 0x35

    .line 42
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/Object;->hashCode()I

    move-result v2

    goto/16 :goto_3

    :pswitch_14
    mul-int/lit8 v1, v1, 0x35

    .line 43
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    if-eqz v2, :cond_0

    .line 44
    invoke-virtual {v2}, Ljava/lang/Object;->hashCode()I

    move-result v6

    goto :goto_1

    :pswitch_15
    mul-int/lit8 v1, v1, 0x35

    .line 45
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto/16 :goto_2

    :pswitch_16
    mul-int/lit8 v1, v1, 0x35

    .line 46
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    :pswitch_17
    mul-int/lit8 v1, v1, 0x35

    .line 47
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto/16 :goto_2

    :pswitch_18
    mul-int/lit8 v1, v1, 0x35

    .line 48
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    :pswitch_19
    mul-int/lit8 v1, v1, 0x35

    .line 49
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    :pswitch_1a
    mul-int/lit8 v1, v1, 0x35

    .line 50
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    goto/16 :goto_3

    :pswitch_1b
    mul-int/lit8 v1, v1, 0x35

    .line 51
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/Object;->hashCode()I

    move-result v2

    goto/16 :goto_3

    :pswitch_1c
    mul-int/lit8 v1, v1, 0x35

    .line 52
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    if-eqz v2, :cond_0

    .line 53
    invoke-virtual {v2}, Ljava/lang/Object;->hashCode()I

    move-result v6

    :cond_0
    :goto_1
    add-int/2addr v1, v6

    goto :goto_4

    :pswitch_1d
    mul-int/lit8 v1, v1, 0x35

    .line 54
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/lang/String;

    invoke-virtual {v2}, Ljava/lang/String;->hashCode()I

    move-result v2

    goto :goto_3

    :pswitch_1e
    mul-int/lit8 v1, v1, 0x35

    .line 55
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzw(Ljava/lang/Object;J)Z

    move-result v2

    invoke-static {v2}, Lcom/google/android/gms/internal/wearable/zzcv;->zza(Z)I

    move-result v2

    goto :goto_3

    :pswitch_1f
    mul-int/lit8 v1, v1, 0x35

    .line 56
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    goto :goto_3

    :pswitch_20
    mul-int/lit8 v1, v1, 0x35

    .line 57
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto :goto_2

    :pswitch_21
    mul-int/lit8 v1, v1, 0x35

    .line 58
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    goto :goto_3

    :pswitch_22
    mul-int/lit8 v1, v1, 0x35

    .line 59
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto :goto_2

    :pswitch_23
    mul-int/lit8 v1, v1, 0x35

    .line 60
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    goto :goto_2

    :pswitch_24
    mul-int/lit8 v1, v1, 0x35

    .line 61
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzb(Ljava/lang/Object;J)F

    move-result v2

    invoke-static {v2}, Ljava/lang/Float;->floatToIntBits(F)I

    move-result v2

    goto :goto_3

    :pswitch_25
    mul-int/lit8 v1, v1, 0x35

    .line 62
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zza(Ljava/lang/Object;J)D

    move-result-wide v2

    invoke-static {v2, v3}, Ljava/lang/Double;->doubleToLongBits(D)J

    move-result-wide v2

    .line 63
    sget-object v4, Lcom/google/android/gms/internal/wearable/zzcv;->zzb:[B

    :goto_2
    ushr-long v4, v2, v7

    xor-long/2addr v2, v4

    long-to-int v2, v2

    :goto_3
    add-int/2addr v1, v2

    :cond_1
    :goto_4
    add-int/lit8 v0, v0, 0x3

    goto/16 :goto_0

    :cond_2
    mul-int/lit8 v1, v1, 0x35

    .line 64
    move-object v0, p1

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzco;

    iget-object v0, v0, Lcom/google/android/gms/internal/wearable/zzco;->zzc:Lcom/google/android/gms/internal/wearable/zzeq;

    .line 65
    invoke-virtual {v0}, Ljava/lang/Object;->hashCode()I

    move-result v0

    add-int/2addr v1, v0

    iget-boolean v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    if-eqz v0, :cond_3

    mul-int/lit8 v1, v1, 0x35

    .line 66
    check-cast p1, Lcom/google/android/gms/internal/wearable/zzcl;

    iget-object p1, p1, Lcom/google/android/gms/internal/wearable/zzcl;->zzb:Lcom/google/android/gms/internal/wearable/zzcg;

    iget-object p1, p1, Lcom/google/android/gms/internal/wearable/zzcg;->zza:Lcom/google/android/gms/internal/wearable/zzel;

    .line 67
    invoke-virtual {p1}, Lcom/google/android/gms/internal/wearable/zzel;->hashCode()I

    move-result p1

    add-int/2addr v1, p1

    :cond_3
    return v1

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_25
        :pswitch_24
        :pswitch_23
        :pswitch_22
        :pswitch_21
        :pswitch_20
        :pswitch_1f
        :pswitch_1e
        :pswitch_1d
        :pswitch_1c
        :pswitch_1b
        :pswitch_1a
        :pswitch_19
        :pswitch_18
        :pswitch_17
        :pswitch_16
        :pswitch_15
        :pswitch_14
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_13
        :pswitch_12
        :pswitch_11
        :pswitch_10
        :pswitch_f
        :pswitch_e
        :pswitch_d
        :pswitch_c
        :pswitch_b
        :pswitch_a
        :pswitch_9
        :pswitch_8
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method final zzc(Ljava/lang/Object;[BIIILcom/google/android/gms/internal/wearable/zzbe;)I
    .locals 35
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    move-object/from16 v0, p0

    move-object/from16 v2, p1

    move-object/from16 v7, p2

    move/from16 v8, p4

    move-object/from16 v10, p6

    .line 1
    invoke-static {v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzA(Ljava/lang/Object;)V

    sget-object v1, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    const/4 v11, 0x0

    move/from16 v3, p3

    move v5, v11

    move v6, v5

    move v15, v6

    const/4 v4, -0x1

    const v14, 0xfffff

    :goto_0
    const/16 v16, 0x0

    if-ge v3, v8, :cond_80

    add-int/lit8 v6, v3, 0x1

    .line 2
    aget-byte v3, v7, v3

    if-gez v3, :cond_0

    .line 3
    invoke-static {v3, v7, v6, v10}, Lcom/google/android/gms/internal/wearable/zzbf;->zzi(I[BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v6

    iget v3, v10, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    :cond_0
    move/from16 v34, v6

    move v6, v3

    move/from16 v3, v34

    const v17, 0xfffff

    ushr-int/lit8 v13, v6, 0x3

    const/4 v12, 0x3

    if-le v13, v4, :cond_1

    div-int/2addr v5, v12

    iget v4, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zze:I

    if-lt v13, v4, :cond_2

    iget v4, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzf:I

    if-gt v13, v4, :cond_2

    .line 5
    invoke-direct {v0, v13, v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzq(II)I

    move-result v4

    goto :goto_1

    .line 264
    :cond_1
    iget v4, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zze:I

    if-lt v13, v4, :cond_2

    iget v4, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzf:I

    if-gt v13, v4, :cond_2

    .line 4
    invoke-direct {v0, v13, v11}, Lcom/google/android/gms/internal/wearable/zzdv;->zzq(II)I

    move-result v4

    goto :goto_1

    :cond_2
    const/4 v4, -0x1

    :goto_1
    const/4 v5, -0x1

    if-ne v4, v5, :cond_3

    move-object v9, v0

    move-object/from16 v23, v1

    move/from16 v18, v5

    move v12, v11

    move/from16 v20, v12

    move v0, v13

    move/from16 v21, v15

    move-object v11, v2

    move-object v15, v10

    move v10, v6

    move-object v6, v7

    move/from16 v7, p5

    goto/16 :goto_4e

    :cond_3
    and-int/lit8 v5, v6, 0x7

    .line 271
    iget-object v12, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    add-int/lit8 v19, v4, 0x1

    .line 6
    aget v11, v12, v19

    move/from16 v19, v4

    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result v4

    move/from16 v21, v6

    and-int v6, v11, v17

    int-to-long v8, v6

    const/high16 v22, 0x20000000

    const-string v6, "Protocol message had invalid UTF-8."

    const-wide/16 v24, 0x0

    move-wide/from16 v26, v8

    const-string v9, ""

    const-string v8, "CodedInputStream encountered an embedded string or message which claimed to have negative size."

    move-object/from16 v29, v12

    const/16 v30, 0x1

    const/16 v12, 0x11

    if-gt v4, v12, :cond_20

    add-int/lit8 v12, v19, 0x2

    .line 7
    aget v12, v29, v12

    ushr-int/lit8 v23, v12, 0x14

    shl-int v23, v30, v23

    and-int v12, v12, v17

    move/from16 v31, v13

    if-eq v12, v14, :cond_6

    move/from16 v13, v17

    if-eq v14, v13, :cond_4

    int-to-long v13, v14

    .line 8
    invoke-virtual {v1, v2, v13, v14, v15}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    const v13, 0xfffff

    :cond_4
    if-ne v12, v13, :cond_5

    const/4 v15, 0x0

    goto :goto_2

    :cond_5
    int-to-long v13, v12

    .line 9
    invoke-virtual {v1, v2, v13, v14}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v13

    move v15, v13

    :goto_2
    move v14, v12

    :cond_6
    packed-switch v4, :pswitch_data_0

    move-object/from16 p3, v10

    move-object v10, v7

    move-object/from16 v7, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    const/4 v11, 0x0

    const/16 v18, -0x1

    move-object v14, v2

    move/from16 v19, v15

    move-object v15, v1

    const/4 v1, 0x3

    if-ne v5, v1, :cond_1f

    or-int v8, v19, v23

    .line 10
    invoke-direct {v0, v14, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzx(Ljava/lang/Object;I)Ljava/lang/Object;

    move-result-object v1

    shl-int/lit8 v2, v31, 0x3

    or-int/lit8 v6, v2, 0x4

    .line 11
    invoke-direct {v0, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v2

    move/from16 v5, p4

    move v4, v3

    move-object v3, v10

    .line 12
    invoke-static/range {v1 .. v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zzl(Ljava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;[BIIILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    .line 13
    invoke-direct {v0, v14, v12, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzF(Ljava/lang/Object;ILjava/lang/Object;)V

    move-object/from16 v7, p2

    move-object/from16 v10, p6

    move v3, v2

    move v5, v12

    move v6, v13

    move-object v2, v14

    move-object v1, v15

    move/from16 v4, v31

    move/from16 v14, p3

    move v15, v8

    goto/16 :goto_13

    :pswitch_0
    if-nez v5, :cond_7

    or-int v15, v15, v23

    .line 14
    invoke-static {v7, v3, v10}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v8

    iget-wide v3, v10, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    .line 15
    invoke-static {v3, v4}, Lcom/google/android/gms/internal/wearable/zzbs;->zzc(J)J

    move-result-wide v5

    move/from16 v12, v19

    move/from16 v13, v21

    move-wide/from16 v3, v26

    const/16 v18, -0x1

    .line 16
    invoke-virtual/range {v1 .. v6}, Lsun/misc/Unsafe;->putLong(Ljava/lang/Object;JJ)V

    move v3, v8

    move v5, v12

    move v6, v13

    move/from16 v4, v31

    const/4 v11, 0x0

    goto/16 :goto_13

    :cond_7
    move/from16 v12, v19

    move/from16 v13, v21

    const/16 v18, -0x1

    move/from16 p3, v14

    move/from16 v19, v15

    const/4 v11, 0x0

    goto/16 :goto_14

    :pswitch_1
    move-object v9, v2

    move/from16 p3, v14

    move v2, v15

    move/from16 v12, v19

    move/from16 v13, v21

    move-wide/from16 v14, v26

    const/16 v18, -0x1

    if-nez v5, :cond_a

    or-int v2, v2, v23

    .line 17
    invoke-static {v7, v3, v10}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    iget v4, v10, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    .line 18
    invoke-static {v4}, Lcom/google/android/gms/internal/wearable/zzbs;->zzb(I)I

    move-result v4

    .line 19
    invoke-virtual {v1, v9, v14, v15, v4}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto :goto_4

    :pswitch_2
    move-object v9, v2

    move/from16 p3, v14

    move v2, v15

    move/from16 v12, v19

    move/from16 v13, v21

    move-wide/from16 v14, v26

    const/16 v18, -0x1

    if-nez v5, :cond_a

    .line 20
    invoke-static {v7, v3, v10}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    iget v4, v10, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    .line 21
    invoke-direct {v0, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzu(I)Lcom/google/android/gms/internal/wearable/zzcr;

    move-result-object v5

    const/high16 v6, -0x80000000

    and-int/2addr v6, v11

    if-eqz v6, :cond_9

    if-eqz v5, :cond_9

    invoke-interface {v5, v4}, Lcom/google/android/gms/internal/wearable/zzcr;->zza(I)Z

    move-result v5

    if-eqz v5, :cond_8

    goto :goto_3

    .line 23
    :cond_8
    invoke-static {v9}, Lcom/google/android/gms/internal/wearable/zzdv;->zzd(Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzeq;

    move-result-object v5

    int-to-long v14, v4

    invoke-static {v14, v15}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v4

    invoke-virtual {v5, v13, v4}, Lcom/google/android/gms/internal/wearable/zzeq;->zzj(ILjava/lang/Object;)V

    goto :goto_4

    :cond_9
    :goto_3
    or-int v2, v2, v23

    .line 22
    invoke-virtual {v1, v9, v14, v15, v4}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto :goto_4

    :pswitch_3
    move-object v9, v2

    move/from16 p3, v14

    move v2, v15

    move/from16 v12, v19

    move/from16 v13, v21

    move-wide/from16 v14, v26

    const/4 v4, 0x2

    const/16 v18, -0x1

    if-ne v5, v4, :cond_a

    or-int v2, v2, v23

    .line 24
    invoke-static {v7, v3, v10}, Lcom/google/android/gms/internal/wearable/zzbf;->zza([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    iget-object v4, v10, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    .line 25
    invoke-virtual {v1, v9, v14, v15, v4}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    :goto_4
    move/from16 v14, p3

    move/from16 v8, p4

    move v15, v2

    goto :goto_5

    :cond_a
    move-object v15, v1

    move/from16 v19, v2

    goto/16 :goto_6

    :pswitch_4
    move-object v9, v2

    move/from16 p3, v14

    move v2, v15

    move/from16 v12, v19

    move/from16 v13, v21

    const/4 v4, 0x2

    const/16 v18, -0x1

    if-ne v5, v4, :cond_b

    or-int v15, v2, v23

    move-object v2, v1

    .line 26
    invoke-direct {v0, v9, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzx(Ljava/lang/Object;I)Ljava/lang/Object;

    move-result-object v1

    move-object v4, v2

    .line 27
    invoke-direct {v0, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v2

    move-object v5, v4

    move v4, v3

    move-object v3, v7

    move-object v7, v5

    move/from16 v5, p4

    move-object v6, v10

    .line 28
    invoke-static/range {v1 .. v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzm(Ljava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;[BIILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    move-object v10, v3

    move-object v3, v1

    move-object v1, v6

    .line 29
    invoke-direct {v0, v9, v12, v3}, Lcom/google/android/gms/internal/wearable/zzdv;->zzF(Ljava/lang/Object;ILjava/lang/Object;)V

    move-object v3, v10

    move-object v10, v1

    move-object v1, v7

    move-object v7, v3

    move/from16 v14, p3

    move/from16 v8, p4

    move v3, v2

    :goto_5
    move-object v2, v9

    move v5, v12

    move v6, v13

    move/from16 v4, v31

    const/4 v11, 0x0

    goto/16 :goto_0

    :cond_b
    move-object/from16 v34, v7

    move-object v7, v1

    move-object v1, v10

    move-object/from16 v10, v34

    move/from16 v19, v2

    move-object v15, v7

    :goto_6
    move-object v14, v9

    const/4 v11, 0x0

    goto/16 :goto_16

    :pswitch_5
    move-object/from16 p3, v7

    move-object v7, v1

    move-object v1, v10

    move-object/from16 v10, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    const/4 v4, 0x2

    const/16 v18, -0x1

    move/from16 v19, v15

    move-wide/from16 v14, v26

    if-ne v5, v4, :cond_1a

    and-int v4, v11, v22

    if-eqz v4, :cond_17

    .line 32
    invoke-static {v10, v3, v1}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    iget v4, v1, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ltz v4, :cond_16

    or-int v5, v19, v23

    if-nez v4, :cond_c

    .line 279
    iput-object v9, v1, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    move/from16 v19, v5

    const/4 v11, 0x0

    goto/16 :goto_b

    .line 33
    :cond_c
    sget v8, Lcom/google/android/gms/internal/wearable/zzez;->zza:I

    .line 34
    array-length v8, v10

    sub-int v9, v8, v3

    or-int v11, v3, v4

    sub-int/2addr v9, v4

    or-int/2addr v9, v11

    if-ltz v9, :cond_15

    add-int v8, v3, v4

    .line 280
    new-array v4, v4, [C

    const/4 v9, 0x0

    :goto_7
    if-ge v3, v8, :cond_d

    .line 35
    aget-byte v11, v10, v3

    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzex;->zzd(B)Z

    move-result v16

    if-eqz v16, :cond_d

    add-int/lit8 v3, v3, 0x1

    add-int/lit8 v16, v9, 0x1

    int-to-char v11, v11

    .line 36
    aput-char v11, v4, v9

    move/from16 v9, v16

    goto :goto_7

    :cond_d
    :goto_8
    if-ge v3, v8, :cond_14

    add-int/lit8 v11, v3, 0x1

    move/from16 v16, v3

    .line 37
    aget-byte v3, v10, v16

    invoke-static {v3}, Lcom/google/android/gms/internal/wearable/zzex;->zzd(B)Z

    move-result v19

    if-eqz v19, :cond_e

    add-int/lit8 v16, v9, 0x1

    int-to-char v3, v3

    .line 41
    aput-char v3, v4, v9

    move v3, v11

    :goto_9
    move/from16 v9, v16

    if-ge v3, v8, :cond_d

    .line 42
    aget-byte v11, v10, v3

    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzex;->zzd(B)Z

    move-result v16

    if-eqz v16, :cond_d

    add-int/lit8 v3, v3, 0x1

    add-int/lit8 v16, v9, 0x1

    int-to-char v11, v11

    .line 43
    aput-char v11, v4, v9

    goto :goto_9

    :cond_e
    move/from16 v19, v5

    const/16 v5, -0x20

    if-ge v3, v5, :cond_10

    if-ge v11, v8, :cond_f

    add-int/lit8 v5, v9, 0x1

    add-int/lit8 v16, v16, 0x2

    .line 40
    aget-byte v11, v10, v11

    invoke-static {v3, v11, v4, v9}, Lcom/google/android/gms/internal/wearable/zzex;->zzc(BB[CI)V

    move v9, v5

    move/from16 v3, v16

    :goto_a
    move/from16 v5, v19

    goto :goto_8

    .line 43
    :cond_f
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 285
    invoke-direct {v1, v6}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 286
    throw v1

    :cond_10
    const/16 v5, -0x10

    if-ge v3, v5, :cond_12

    add-int/lit8 v5, v8, -0x1

    if-ge v11, v5, :cond_11

    add-int/lit8 v5, v9, 0x1

    add-int/lit8 v21, v16, 0x2

    .line 39
    aget-byte v11, v10, v11

    add-int/lit8 v16, v16, 0x3

    move/from16 v22, v5

    aget-byte v5, v10, v21

    invoke-static {v3, v11, v5, v4, v9}, Lcom/google/android/gms/internal/wearable/zzex;->zzb(BBB[CI)V

    move/from16 v3, v16

    move/from16 v5, v19

    move/from16 v9, v22

    goto :goto_8

    .line 40
    :cond_11
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 283
    invoke-direct {v1, v6}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 284
    throw v1

    :cond_12
    add-int/lit8 v5, v8, -0x2

    if-ge v11, v5, :cond_13

    add-int/lit8 v5, v16, 0x2

    .line 38
    aget-byte v22, v10, v11

    add-int/lit8 v11, v16, 0x3

    aget-byte v23, v10, v5

    add-int/lit8 v5, v16, 0x4

    aget-byte v24, v10, v11

    move/from16 v21, v3

    move-object/from16 v25, v4

    move/from16 v26, v9

    invoke-static/range {v21 .. v26}, Lcom/google/android/gms/internal/wearable/zzex;->zza(BBBB[CI)V

    move-object/from16 v3, v25

    add-int/lit8 v9, v9, 0x2

    move-object v4, v3

    move v3, v5

    goto :goto_a

    .line 39
    :cond_13
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 281
    invoke-direct {v1, v6}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 282
    throw v1

    :cond_14
    move-object v3, v4

    move/from16 v19, v5

    .line 38
    new-instance v4, Ljava/lang/String;

    const/4 v11, 0x0

    invoke-direct {v4, v3, v11, v9}, Ljava/lang/String;-><init>([CII)V

    iput-object v4, v1, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    move v3, v8

    :goto_b
    move/from16 v5, v19

    goto :goto_c

    .line 34
    :cond_15
    new-instance v1, Ljava/lang/ArrayIndexOutOfBoundsException;

    .line 280
    invoke-static {v8}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v4

    filled-new-array {v2, v3, v4}, [Ljava/lang/Object;

    move-result-object v2

    const-string v3, "buffer length=%d, index=%d, size=%d"

    invoke-static {v3, v2}, Ljava/lang/String;->format(Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v2

    invoke-direct {v1, v2}, Ljava/lang/ArrayIndexOutOfBoundsException;-><init>(Ljava/lang/String;)V

    throw v1

    .line 32
    :cond_16
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 278
    invoke-direct {v1, v8}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 279
    throw v1

    :cond_17
    const/4 v11, 0x0

    .line 30
    invoke-static {v10, v3, v1}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    iget v4, v1, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ltz v4, :cond_19

    or-int v5, v19, v23

    if-nez v4, :cond_18

    .line 277
    iput-object v9, v1, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    goto :goto_c

    :cond_18
    new-instance v6, Ljava/lang/String;

    .line 31
    sget-object v8, Lcom/google/android/gms/internal/wearable/zzcv;->zza:Ljava/nio/charset/Charset;

    invoke-direct {v6, v10, v3, v4, v8}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V

    iput-object v6, v1, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    add-int/2addr v3, v4

    .line 279
    :goto_c
    iget-object v4, v1, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    .line 44
    invoke-virtual {v7, v2, v14, v15, v4}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    move-object v4, v10

    move-object v10, v1

    move-object v1, v7

    move-object v7, v4

    move/from16 v14, p3

    move/from16 v8, p4

    goto/16 :goto_e

    .line 30
    :cond_19
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 276
    invoke-direct {v1, v8}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 277
    throw v1

    :cond_1a
    const/4 v11, 0x0

    goto/16 :goto_f

    :pswitch_6
    move-object/from16 p3, v7

    move-object v7, v1

    move-object v1, v10

    move-object/from16 v10, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    const/4 v11, 0x0

    const/16 v18, -0x1

    move/from16 v19, v15

    move-wide/from16 v14, v26

    if-nez v5, :cond_1c

    or-int v4, v19, v23

    .line 45
    invoke-static {v10, v3, v1}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    iget-wide v5, v1, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    cmp-long v5, v5, v24

    if-eqz v5, :cond_1b

    move/from16 v5, v30

    goto :goto_d

    :cond_1b
    move v5, v11

    .line 46
    :goto_d
    invoke-static {v2, v14, v15, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzm(Ljava/lang/Object;JZ)V

    move-object v5, v10

    move-object v10, v1

    move-object v1, v7

    goto/16 :goto_10

    :pswitch_7
    move-object/from16 p3, v7

    move-object v7, v1

    move-object v1, v10

    move-object/from16 v10, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    const/4 v4, 0x5

    const/4 v11, 0x0

    const/16 v18, -0x1

    move/from16 v19, v15

    move-wide/from16 v14, v26

    if-ne v5, v4, :cond_1c

    add-int/lit8 v4, v3, 0x4

    or-int v5, v19, v23

    .line 47
    invoke-static {v10, v3}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v3

    invoke-virtual {v7, v2, v14, v15, v3}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    move-object v3, v10

    move-object v10, v1

    move-object v1, v7

    move-object v7, v3

    move/from16 v14, p3

    move/from16 v8, p4

    move v3, v4

    :goto_e
    move v15, v5

    goto/16 :goto_11

    :cond_1c
    :goto_f
    move-object v14, v2

    move-object v15, v7

    goto/16 :goto_16

    :pswitch_8
    move-object/from16 p3, v7

    move-object v7, v1

    move-object v1, v10

    move-object/from16 v10, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    move/from16 v4, v30

    const/4 v11, 0x0

    const/16 v18, -0x1

    move/from16 v19, v15

    move-wide/from16 v14, v26

    if-ne v5, v4, :cond_1d

    add-int/lit8 v8, v3, 0x8

    or-int v9, v19, v23

    .line 48
    invoke-static {v10, v3}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v5

    move-object v3, v7

    move-object v7, v1

    move-object v1, v3

    move-wide v3, v14

    invoke-virtual/range {v1 .. v6}, Lsun/misc/Unsafe;->putLong(Ljava/lang/Object;JJ)V

    move-object v3, v10

    move-object v10, v7

    move-object v7, v3

    move/from16 v14, p3

    move v3, v8

    move v15, v9

    goto/16 :goto_12

    :cond_1d
    move-object/from16 v34, v7

    move-object v7, v1

    move-object/from16 v1, v34

    goto/16 :goto_14

    :pswitch_9
    move-object/from16 p3, v10

    move-object v10, v7

    move-object/from16 v7, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    const/4 v11, 0x0

    const/16 v18, -0x1

    move/from16 v19, v15

    move-wide/from16 v14, v26

    if-nez v5, :cond_1e

    or-int v4, v19, v23

    .line 49
    invoke-static {v10, v3, v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    iget v5, v7, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    .line 50
    invoke-virtual {v1, v2, v14, v15, v5}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    move-object v5, v10

    move-object v10, v7

    :goto_10
    move-object v7, v5

    move/from16 v14, p3

    move/from16 v8, p4

    move v15, v4

    :goto_11
    move v5, v12

    move v6, v13

    move/from16 v4, v31

    goto/16 :goto_0

    :pswitch_a
    move-object/from16 p3, v10

    move-object v10, v7

    move-object/from16 v7, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    const/4 v11, 0x0

    const/16 v18, -0x1

    move/from16 v19, v15

    move-wide/from16 v14, v26

    if-nez v5, :cond_1e

    or-int v8, v19, v23

    .line 51
    invoke-static {v10, v3, v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v9

    iget-wide v5, v7, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    move-wide v3, v14

    .line 52
    invoke-virtual/range {v1 .. v6}, Lsun/misc/Unsafe;->putLong(Ljava/lang/Object;JJ)V

    move-object v3, v10

    move-object v10, v7

    move-object v7, v3

    move/from16 v14, p3

    move v15, v8

    move v3, v9

    :goto_12
    move v5, v12

    move v6, v13

    move/from16 v4, v31

    :goto_13
    move/from16 v8, p4

    goto/16 :goto_0

    :cond_1e
    :goto_14
    move-object v15, v1

    move-object v14, v2

    goto/16 :goto_16

    :pswitch_b
    move-object/from16 p3, v10

    move-object v10, v7

    move-object/from16 v7, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    const/4 v4, 0x5

    const/4 v11, 0x0

    const/16 v18, -0x1

    move-object v14, v2

    move/from16 v19, v15

    move-object v15, v1

    move-wide/from16 v1, v26

    if-ne v5, v4, :cond_1f

    add-int/lit8 v4, v3, 0x4

    or-int v5, v19, v23

    .line 53
    invoke-static {v10, v3}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v3

    invoke-static {v3}, Ljava/lang/Float;->intBitsToFloat(I)F

    move-result v3

    .line 54
    invoke-static {v14, v1, v2, v3}, Lcom/google/android/gms/internal/wearable/zzew;->zzp(Ljava/lang/Object;JF)V

    goto :goto_15

    :pswitch_c
    move-object/from16 p3, v10

    move-object v10, v7

    move-object/from16 v7, p3

    move/from16 p3, v14

    move/from16 v12, v19

    move/from16 v13, v21

    move/from16 v4, v30

    const/4 v11, 0x0

    const/16 v18, -0x1

    move-object v14, v2

    move/from16 v19, v15

    move-object v15, v1

    move-wide/from16 v1, v26

    if-ne v5, v4, :cond_1f

    add-int/lit8 v4, v3, 0x8

    or-int v5, v19, v23

    .line 55
    invoke-static {v10, v3}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v8

    invoke-static {v8, v9}, Ljava/lang/Double;->longBitsToDouble(J)D

    move-result-wide v8

    .line 56
    invoke-static {v14, v1, v2, v8, v9}, Lcom/google/android/gms/internal/wearable/zzew;->zzo(Ljava/lang/Object;JD)V

    :goto_15
    move-object v1, v10

    move-object v10, v7

    move-object v7, v1

    move/from16 v8, p4

    move v3, v4

    move v6, v13

    move-object v2, v14

    move-object v1, v15

    move/from16 v4, v31

    move/from16 v14, p3

    move v15, v5

    move v5, v12

    goto/16 :goto_0

    :cond_1f
    :goto_16
    move-object/from16 v6, p2

    move/from16 v7, p5

    move-object v9, v0

    move/from16 v20, v11

    move v10, v13

    move-object v11, v14

    move-object/from16 v23, v15

    move/from16 v21, v19

    move/from16 v0, v31

    move/from16 v14, p3

    move-object/from16 v15, p6

    goto/16 :goto_4e

    :cond_20
    move-object v7, v1

    move-object v10, v2

    move/from16 v31, v13

    move/from16 v12, v19

    move/from16 v13, v21

    move-wide/from16 v1, v26

    const/16 v18, -0x1

    const/16 v20, 0x0

    move/from16 v19, v3

    const/16 v3, 0x1b

    if-ne v4, v3, :cond_24

    const/4 v3, 0x2

    if-ne v5, v3, :cond_23

    .line 57
    invoke-virtual {v7, v10, v1, v2}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/google/android/gms/internal/wearable/zzcu;

    .line 58
    invoke-interface {v3}, Lcom/google/android/gms/internal/wearable/zzcu;->zzc()Z

    move-result v4

    if-nez v4, :cond_22

    .line 59
    invoke-interface {v3}, Lcom/google/android/gms/internal/wearable/zzcu;->size()I

    move-result v4

    if-nez v4, :cond_21

    const/16 v4, 0xa

    goto :goto_17

    :cond_21
    add-int/2addr v4, v4

    .line 60
    :goto_17
    invoke-interface {v3, v4}, Lcom/google/android/gms/internal/wearable/zzcu;->zzd(I)Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v3

    .line 61
    invoke-virtual {v7, v10, v1, v2, v3}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    :cond_22
    move-object v6, v3

    .line 62
    invoke-direct {v0, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v1

    move-object/from16 v3, p2

    move/from16 v5, p4

    move v2, v13

    move/from16 v4, v19

    move-object v13, v7

    move-object/from16 v7, p6

    .line 63
    invoke-static/range {v1 .. v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zze(Lcom/google/android/gms/internal/wearable/zzed;I[BIILcom/google/android/gms/internal/wearable/zzcu;Lcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    move-object v7, v3

    move v3, v2

    move/from16 v8, p4

    move v6, v3

    move-object v2, v10

    move v5, v12

    move/from16 v11, v20

    move/from16 v4, v31

    move-object/from16 v10, p6

    move v3, v1

    move-object v1, v13

    goto/16 :goto_0

    :cond_23
    move v3, v13

    move-object v13, v7

    move-object/from16 v7, p2

    move-object/from16 v6, p6

    move-object v9, v0

    move v8, v3

    move-object v11, v10

    move-object/from16 v23, v13

    move/from16 v21, v15

    move/from16 v15, v19

    move/from16 v0, v31

    move/from16 v19, v14

    goto/16 :goto_41

    :cond_24
    move-object/from16 v26, v6

    move-object/from16 v23, v7

    move v3, v13

    move/from16 v21, v15

    move/from16 v15, v19

    move-object/from16 v7, p2

    move-object/from16 v6, p6

    move/from16 v19, v14

    move/from16 v14, p4

    const/16 v13, 0x31

    if-gt v4, v13, :cond_6c

    move-object/from16 v27, v8

    move-object v13, v9

    int-to-long v8, v11

    sget-object v11, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    .line 64
    invoke-virtual {v11, v10, v1, v2}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v22

    move-wide/from16 v32, v8

    move-object/from16 v8, v22

    check-cast v8, Lcom/google/android/gms/internal/wearable/zzcu;

    .line 65
    invoke-interface {v8}, Lcom/google/android/gms/internal/wearable/zzcu;->zzc()Z

    move-result v9

    if-nez v9, :cond_25

    .line 66
    invoke-interface {v8}, Lcom/google/android/gms/internal/wearable/zzcu;->size()I

    move-result v9

    add-int/2addr v9, v9

    .line 67
    invoke-interface {v8, v9}, Lcom/google/android/gms/internal/wearable/zzcu;->zzd(I)Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v8

    .line 68
    invoke-virtual {v11, v10, v1, v2, v8}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    :cond_25
    const-string v1, "While parsing a protocol message, the input ended unexpectedly in the middle of a field.  This could mean either that the input has been truncated or that an embedded message misreported its own length."

    packed-switch v4, :pswitch_data_1

    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move/from16 v0, v31

    const/4 v1, 0x3

    move-object v10, v8

    move v8, v3

    move v3, v15

    if-ne v5, v1, :cond_6a

    and-int/lit8 v1, v8, -0x8

    or-int/lit8 v5, v1, 0x4

    .line 69
    invoke-direct {v9, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v1

    .line 70
    invoke-static/range {v1 .. v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzc(Lcom/google/android/gms/internal/wearable/zzed;[BIIILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    move v15, v3

    iget-object v3, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    .line 71
    invoke-interface {v10, v3}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto/16 :goto_3d

    :pswitch_d
    const/4 v4, 0x2

    if-ne v5, v4, :cond_28

    .line 75
    sget v2, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 76
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzdh;

    .line 77
    invoke-static {v7, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    iget v4, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    add-int/2addr v4, v2

    :goto_18
    if-ge v2, v4, :cond_26

    .line 78
    invoke-static {v7, v2, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    iget-wide v9, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    .line 79
    invoke-static {v9, v10}, Lcom/google/android/gms/internal/wearable/zzbs;->zzc(J)J

    move-result-wide v9

    invoke-virtual {v8, v9, v10}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    move-object/from16 v10, p1

    goto :goto_18

    :cond_26
    if-ne v2, v4, :cond_27

    goto :goto_1b

    .line 330
    :cond_27
    new-instance v2, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 287
    invoke-direct {v2, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 288
    throw v2

    :cond_28
    if-nez v5, :cond_2d

    .line 80
    sget v1, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 81
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzdh;

    .line 82
    invoke-static {v7, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    iget-wide v4, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    .line 83
    invoke-static {v4, v5}, Lcom/google/android/gms/internal/wearable/zzbs;->zzc(J)J

    move-result-wide v4

    invoke-virtual {v8, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    :goto_19
    if-ge v1, v14, :cond_2c

    .line 84
    invoke-static {v7, v1, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    iget v4, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v3, v4, :cond_2c

    .line 85
    invoke-static {v7, v2, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    iget-wide v4, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    invoke-static {v4, v5}, Lcom/google/android/gms/internal/wearable/zzbs;->zzc(J)J

    move-result-wide v4

    .line 86
    invoke-virtual {v8, v4, v5}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    goto :goto_19

    :pswitch_e
    const/4 v4, 0x2

    if-ne v5, v4, :cond_2b

    .line 87
    sget v2, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 88
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzcp;

    .line 89
    invoke-static {v7, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    iget v4, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    add-int/2addr v4, v2

    :goto_1a
    if-ge v2, v4, :cond_29

    .line 90
    invoke-static {v7, v2, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    iget v5, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    .line 91
    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzbs;->zzb(I)I

    move-result v5

    invoke-virtual {v8, v5}, Lcom/google/android/gms/internal/wearable/zzcp;->zzf(I)V

    goto :goto_1a

    :cond_29
    if-ne v2, v4, :cond_2a

    :goto_1b
    move-object/from16 v11, p1

    move-object v9, v0

    move v8, v3

    move/from16 v0, v31

    move v3, v2

    goto/16 :goto_40

    .line 288
    :cond_2a
    new-instance v2, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 289
    invoke-direct {v2, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 290
    throw v2

    :cond_2b
    if-nez v5, :cond_2d

    .line 92
    sget v1, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 93
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzcp;

    .line 94
    invoke-static {v7, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    iget v2, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    .line 95
    invoke-static {v2}, Lcom/google/android/gms/internal/wearable/zzbs;->zzb(I)I

    move-result v2

    invoke-virtual {v8, v2}, Lcom/google/android/gms/internal/wearable/zzcp;->zzf(I)V

    :goto_1c
    if-ge v1, v14, :cond_2c

    .line 96
    invoke-static {v7, v1, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    iget v4, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v3, v4, :cond_2c

    .line 97
    invoke-static {v7, v2, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    iget v2, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    invoke-static {v2}, Lcom/google/android/gms/internal/wearable/zzbs;->zzb(I)I

    move-result v2

    .line 98
    invoke-virtual {v8, v2}, Lcom/google/android/gms/internal/wearable/zzcp;->zzf(I)V

    goto :goto_1c

    :cond_2c
    move-object/from16 v11, p1

    move-object v9, v0

    move v8, v3

    move/from16 v0, v31

    goto/16 :goto_34

    :cond_2d
    move-object/from16 v11, p1

    move-object v9, v0

    move v8, v3

    move/from16 v0, v31

    goto/16 :goto_3f

    :pswitch_f
    const/4 v4, 0x2

    if-ne v5, v4, :cond_2e

    .line 99
    invoke-static {v7, v15, v8, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzf([BILcom/google/android/gms/internal/wearable/zzcu;Lcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    move v13, v3

    move-object v2, v7

    move v4, v14

    move v3, v15

    goto :goto_1d

    :cond_2e
    if-nez v5, :cond_36

    move v1, v3

    move-object v2, v7

    move-object v5, v8

    move v4, v14

    move v3, v15

    .line 100
    invoke-static/range {v1 .. v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzj(I[BIILcom/google/android/gms/internal/wearable/zzcu;Lcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    move v13, v1

    move v1, v7

    .line 101
    :goto_1d
    invoke-direct {v0, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzu(I)Lcom/google/android/gms/internal/wearable/zzcr;

    move-result-object v5

    iget-object v7, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzl:Lcom/google/android/gms/internal/wearable/zzep;

    .line 102
    sget v9, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    if-eqz v5, :cond_34

    .line 103
    instance-of v9, v8, Ljava/util/RandomAccess;

    if-eqz v9, :cond_32

    .line 104
    invoke-interface {v8}, Ljava/util/List;->size()I

    move-result v9

    move-object/from16 v14, v16

    move/from16 v10, v20

    move v11, v10

    :goto_1e
    if-ge v11, v9, :cond_31

    .line 105
    invoke-interface {v8, v11}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v15

    check-cast v15, Ljava/lang/Integer;

    invoke-virtual {v15}, Ljava/lang/Integer;->intValue()I

    move-result v15

    invoke-interface {v5, v15}, Lcom/google/android/gms/internal/wearable/zzcr;->zza(I)Z

    move-result v22

    if-eqz v22, :cond_30

    if-eq v11, v10, :cond_2f

    .line 106
    invoke-static {v15}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v15

    invoke-interface {v8, v10, v15}, Ljava/util/List;->set(ILjava/lang/Object;)Ljava/lang/Object;

    :cond_2f
    add-int/lit8 v10, v10, 0x1

    move/from16 v22, v11

    move/from16 v0, v31

    move-object/from16 v11, p1

    goto :goto_1f

    :cond_30
    move/from16 v22, v11

    move/from16 v0, v31

    move-object/from16 v11, p1

    .line 107
    invoke-static {v11, v0, v15, v14, v7}, Lcom/google/android/gms/internal/wearable/zzef;->zzn(Ljava/lang/Object;IILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzep;)Ljava/lang/Object;

    move-result-object v14

    :goto_1f
    add-int/lit8 v15, v22, 0x1

    move/from16 v31, v0

    move v11, v15

    move-object/from16 v0, p0

    goto :goto_1e

    :cond_31
    move-object/from16 v11, p1

    move/from16 v0, v31

    if-eq v10, v9, :cond_35

    .line 108
    invoke-interface {v8, v10, v9}, Ljava/util/List;->subList(II)Ljava/util/List;

    move-result-object v5

    invoke-interface {v5}, Ljava/util/List;->clear()V

    goto :goto_21

    :cond_32
    move-object/from16 v11, p1

    move/from16 v0, v31

    .line 109
    invoke-interface {v8}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v8

    move-object/from16 v9, v16

    :cond_33
    :goto_20
    invoke-interface {v8}, Ljava/util/Iterator;->hasNext()Z

    move-result v10

    if-eqz v10, :cond_35

    .line 110
    invoke-interface {v8}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v10

    check-cast v10, Ljava/lang/Integer;

    invoke-virtual {v10}, Ljava/lang/Integer;->intValue()I

    move-result v10

    invoke-interface {v5, v10}, Lcom/google/android/gms/internal/wearable/zzcr;->zza(I)Z

    move-result v14

    if-nez v14, :cond_33

    .line 111
    invoke-static {v11, v0, v10, v9, v7}, Lcom/google/android/gms/internal/wearable/zzef;->zzn(Ljava/lang/Object;IILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzep;)Ljava/lang/Object;

    move-result-object v9

    .line 112
    invoke-interface {v8}, Ljava/util/Iterator;->remove()V

    goto :goto_20

    :cond_34
    move-object/from16 v11, p1

    move/from16 v0, v31

    :cond_35
    :goto_21
    move-object/from16 v9, p0

    move v15, v3

    move v8, v13

    goto/16 :goto_34

    :cond_36
    move-object/from16 v11, p1

    move v13, v3

    move-object v2, v7

    move v4, v14

    move/from16 v0, v31

    move-object/from16 v9, p0

    goto/16 :goto_24

    :pswitch_10
    move v13, v3

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move v3, v15

    move/from16 v0, v31

    const/4 v7, 0x2

    if-ne v5, v7, :cond_3e

    .line 113
    invoke-static {v2, v3, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ltz v7, :cond_3d

    .line 114
    array-length v9, v2

    sub-int/2addr v9, v5

    if-gt v7, v9, :cond_3c

    if-nez v7, :cond_37

    .line 115
    sget-object v7, Lcom/google/android/gms/internal/wearable/zzbp;->zzb:Lcom/google/android/gms/internal/wearable/zzbp;

    invoke-interface {v8, v7}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_23

    .line 116
    :cond_37
    invoke-static {v2, v5, v7}, Lcom/google/android/gms/internal/wearable/zzbp;->zzk([BII)Lcom/google/android/gms/internal/wearable/zzbp;

    move-result-object v9

    invoke-interface {v8, v9}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    :goto_22
    add-int/2addr v5, v7

    :goto_23
    if-ge v5, v4, :cond_3b

    .line 117
    invoke-static {v2, v5, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v9, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v13, v9, :cond_3b

    .line 118
    invoke-static {v2, v7, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ltz v7, :cond_3a

    .line 119
    array-length v9, v2

    sub-int/2addr v9, v5

    if-gt v7, v9, :cond_39

    if-nez v7, :cond_38

    .line 298
    sget-object v7, Lcom/google/android/gms/internal/wearable/zzbp;->zzb:Lcom/google/android/gms/internal/wearable/zzbp;

    .line 120
    invoke-interface {v8, v7}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_23

    .line 121
    :cond_38
    invoke-static {v2, v5, v7}, Lcom/google/android/gms/internal/wearable/zzbp;->zzk([BII)Lcom/google/android/gms/internal/wearable/zzbp;

    move-result-object v9

    invoke-interface {v8, v9}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_22

    .line 119
    :cond_39
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 297
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 298
    throw v0

    .line 118
    :cond_3a
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    move-object/from16 v1, v27

    .line 295
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 296
    throw v0

    :cond_3b
    move-object/from16 v9, p0

    move v15, v3

    move v3, v5

    move v8, v13

    goto/16 :goto_40

    .line 114
    :cond_3c
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 293
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 294
    throw v0

    :cond_3d
    move-object/from16 v1, v27

    .line 113
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 291
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 292
    throw v0

    :pswitch_11
    move v13, v3

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move v3, v15

    move/from16 v0, v31

    const/4 v7, 0x2

    if-ne v5, v7, :cond_3e

    move-object/from16 v9, p0

    .line 122
    invoke-direct {v9, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v1

    move v5, v4

    move-object v7, v6

    move-object v6, v8

    move v4, v3

    move-object v3, v2

    move v2, v13

    .line 123
    invoke-static/range {v1 .. v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zze(Lcom/google/android/gms/internal/wearable/zzed;I[BIILcom/google/android/gms/internal/wearable/zzcu;Lcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    move-object v15, v3

    move v3, v2

    move-object v2, v15

    move v15, v4

    move v4, v5

    move v8, v3

    move-object v6, v7

    goto/16 :goto_34

    :cond_3e
    move-object/from16 v9, p0

    move v15, v3

    :goto_24
    move v8, v13

    goto/16 :goto_3f

    :pswitch_12
    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move-object/from16 v1, v27

    move/from16 v0, v31

    const/4 v7, 0x2

    if-ne v5, v7, :cond_4a

    const-wide/32 v27, 0x20000000

    and-long v27, v32, v27

    cmp-long v5, v27, v24

    if-nez v5, :cond_43

    .line 124
    invoke-static {v2, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ltz v7, :cond_42

    if-nez v7, :cond_3f

    .line 125
    invoke-interface {v8, v13}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_26

    .line 132
    :cond_3f
    new-instance v10, Ljava/lang/String;

    .line 126
    sget-object v14, Lcom/google/android/gms/internal/wearable/zzcv;->zza:Ljava/nio/charset/Charset;

    invoke-direct {v10, v2, v5, v7, v14}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V

    .line 127
    invoke-interface {v8, v10}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    :goto_25
    add-int/2addr v5, v7

    :goto_26
    if-ge v5, v4, :cond_4d

    .line 128
    invoke-static {v2, v5, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v10, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v3, v10, :cond_4d

    .line 129
    invoke-static {v2, v7, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ltz v7, :cond_41

    if-nez v7, :cond_40

    .line 130
    invoke-interface {v8, v13}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_26

    :cond_40
    new-instance v10, Ljava/lang/String;

    .line 131
    sget-object v14, Lcom/google/android/gms/internal/wearable/zzcv;->zza:Ljava/nio/charset/Charset;

    invoke-direct {v10, v2, v5, v7, v14}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V

    .line 132
    invoke-interface {v8, v10}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_25

    .line 129
    :cond_41
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 301
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 302
    throw v0

    .line 124
    :cond_42
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 299
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 300
    throw v0

    .line 133
    :cond_43
    invoke-static {v2, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ltz v7, :cond_49

    if-nez v7, :cond_44

    .line 134
    invoke-interface {v8, v13}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_28

    :cond_44
    add-int v10, v5, v7

    .line 135
    invoke-static {v2, v5, v10}, Lcom/google/android/gms/internal/wearable/zzez;->zzd([BII)Z

    move-result v14

    if-eqz v14, :cond_48

    .line 306
    new-instance v14, Ljava/lang/String;

    move/from16 p3, v10

    .line 136
    sget-object v10, Lcom/google/android/gms/internal/wearable/zzcv;->zza:Ljava/nio/charset/Charset;

    invoke-direct {v14, v2, v5, v7, v10}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V

    .line 137
    invoke-interface {v8, v14}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    :goto_27
    move/from16 v5, p3

    :goto_28
    if-ge v5, v4, :cond_4d

    .line 138
    invoke-static {v2, v5, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v10, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v3, v10, :cond_4d

    .line 139
    invoke-static {v2, v7, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ltz v7, :cond_47

    if-nez v7, :cond_45

    .line 140
    invoke-interface {v8, v13}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_28

    :cond_45
    add-int v10, v5, v7

    .line 141
    invoke-static {v2, v5, v10}, Lcom/google/android/gms/internal/wearable/zzez;->zzd([BII)Z

    move-result v14

    if-eqz v14, :cond_46

    .line 310
    new-instance v14, Ljava/lang/String;

    move/from16 p3, v10

    .line 142
    sget-object v10, Lcom/google/android/gms/internal/wearable/zzcv;->zza:Ljava/nio/charset/Charset;

    invoke-direct {v14, v2, v5, v7, v10}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V

    .line 143
    invoke-interface {v8, v14}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    goto :goto_27

    .line 141
    :cond_46
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    move-object/from16 v7, v26

    .line 309
    invoke-direct {v0, v7}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 310
    throw v0

    .line 139
    :cond_47
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 307
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 308
    throw v0

    :cond_48
    move-object/from16 v7, v26

    .line 135
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 305
    invoke-direct {v0, v7}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 306
    throw v0

    .line 133
    :cond_49
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 303
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 304
    throw v0

    :cond_4a
    move v8, v3

    goto/16 :goto_3f

    :pswitch_13
    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move/from16 v0, v31

    const/4 v7, 0x2

    if-ne v5, v7, :cond_4f

    .line 144
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 145
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzbg;

    .line 146
    invoke-static {v2, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    add-int/2addr v7, v5

    :goto_29
    if-ge v5, v7, :cond_4c

    .line 147
    invoke-static {v2, v5, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget-wide v13, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    cmp-long v10, v13, v24

    if-eqz v10, :cond_4b

    const/4 v10, 0x1

    goto :goto_2a

    :cond_4b
    move/from16 v10, v20

    .line 148
    :goto_2a
    invoke-virtual {v8, v10}, Lcom/google/android/gms/internal/wearable/zzbg;->zze(Z)V

    goto :goto_29

    :cond_4c
    if-ne v5, v7, :cond_4e

    :cond_4d
    :goto_2b
    move v8, v3

    goto/16 :goto_35

    .line 290
    :cond_4e
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 311
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 312
    throw v0

    :cond_4f
    if-nez v5, :cond_4a

    .line 149
    sget v1, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 150
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzbg;

    .line 151
    invoke-static {v2, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    iget-wide v13, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    cmp-long v5, v13, v24

    if-eqz v5, :cond_50

    const/4 v5, 0x1

    goto :goto_2c

    :cond_50
    move/from16 v5, v20

    .line 152
    :goto_2c
    invoke-virtual {v8, v5}, Lcom/google/android/gms/internal/wearable/zzbg;->zze(Z)V

    :goto_2d
    if-ge v1, v4, :cond_5a

    .line 153
    invoke-static {v2, v1, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v3, v7, :cond_5a

    .line 154
    invoke-static {v2, v5, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    iget-wide v13, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    cmp-long v5, v13, v24

    if-eqz v5, :cond_51

    const/4 v5, 0x1

    goto :goto_2e

    :cond_51
    move/from16 v5, v20

    .line 155
    :goto_2e
    invoke-virtual {v8, v5}, Lcom/google/android/gms/internal/wearable/zzbg;->zze(Z)V

    goto :goto_2d

    :pswitch_14
    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move/from16 v0, v31

    const/4 v7, 0x2

    if-ne v5, v7, :cond_55

    .line 156
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 157
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzcp;

    .line 158
    invoke-static {v2, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    add-int v10, v5, v7

    .line 159
    array-length v13, v2

    if-gt v10, v13, :cond_54

    .line 160
    invoke-virtual {v8}, Lcom/google/android/gms/internal/wearable/zzcp;->size()I

    move-result v13

    div-int/lit8 v7, v7, 0x4

    add-int/2addr v13, v7

    invoke-virtual {v8, v13}, Lcom/google/android/gms/internal/wearable/zzcp;->zzg(I)V

    :goto_2f
    if-ge v5, v10, :cond_52

    .line 161
    invoke-static {v2, v5}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v7

    invoke-virtual {v8, v7}, Lcom/google/android/gms/internal/wearable/zzcp;->zzf(I)V

    add-int/lit8 v5, v5, 0x4

    goto :goto_2f

    :cond_52
    if-ne v5, v10, :cond_53

    goto :goto_32

    .line 312
    :cond_53
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 315
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 316
    throw v0

    .line 159
    :cond_54
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 313
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 314
    throw v0

    :cond_55
    const/4 v1, 0x5

    if-ne v5, v1, :cond_4a

    add-int/lit8 v1, v15, 0x4

    .line 162
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 163
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzcp;

    .line 164
    invoke-static {v2, v15}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v5

    invoke-virtual {v8, v5}, Lcom/google/android/gms/internal/wearable/zzcp;->zzf(I)V

    :goto_30
    if-ge v1, v4, :cond_5a

    .line 165
    invoke-static {v2, v1, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v3, v7, :cond_5a

    .line 166
    invoke-static {v2, v5}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v1

    invoke-virtual {v8, v1}, Lcom/google/android/gms/internal/wearable/zzcp;->zzf(I)V

    add-int/lit8 v1, v5, 0x4

    goto :goto_30

    :pswitch_15
    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move/from16 v0, v31

    const/4 v7, 0x2

    if-ne v5, v7, :cond_59

    .line 167
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 168
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzdh;

    .line 169
    invoke-static {v2, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    add-int v10, v5, v7

    .line 170
    array-length v13, v2

    if-gt v10, v13, :cond_58

    .line 171
    invoke-virtual {v8}, Lcom/google/android/gms/internal/wearable/zzdh;->size()I

    move-result v13

    div-int/lit8 v7, v7, 0x8

    add-int/2addr v13, v7

    invoke-virtual {v8, v13}, Lcom/google/android/gms/internal/wearable/zzdh;->zzh(I)V

    :goto_31
    if-ge v5, v10, :cond_56

    .line 172
    invoke-static {v2, v5}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v13

    invoke-virtual {v8, v13, v14}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    add-int/lit8 v5, v5, 0x8

    goto :goto_31

    :cond_56
    if-ne v5, v10, :cond_57

    :goto_32
    goto/16 :goto_2b

    .line 316
    :cond_57
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 319
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 320
    throw v0

    .line 170
    :cond_58
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 317
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 318
    throw v0

    :cond_59
    const/4 v1, 0x1

    if-ne v5, v1, :cond_4a

    add-int/lit8 v1, v15, 0x8

    .line 173
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 174
    check-cast v8, Lcom/google/android/gms/internal/wearable/zzdh;

    .line 175
    invoke-static {v2, v15}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v13

    invoke-virtual {v8, v13, v14}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    :goto_33
    if-ge v1, v4, :cond_5a

    .line 176
    invoke-static {v2, v1, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v3, v7, :cond_5a

    .line 177
    invoke-static {v2, v5}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v13

    invoke-virtual {v8, v13, v14}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    add-int/lit8 v1, v5, 0x8

    goto :goto_33

    :pswitch_16
    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move/from16 v0, v31

    const/4 v7, 0x2

    if-ne v5, v7, :cond_5b

    .line 178
    invoke-static {v2, v15, v8, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzf([BILcom/google/android/gms/internal/wearable/zzcu;Lcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v1

    :cond_5a
    move v8, v3

    :goto_34
    move v3, v1

    goto/16 :goto_40

    :cond_5b
    if-nez v5, :cond_4a

    move v1, v3

    move-object v5, v8

    move v3, v15

    .line 179
    invoke-static/range {v1 .. v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzj(I[BIILcom/google/android/gms/internal/wearable/zzcu;Lcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    move v8, v1

    :goto_35
    move v3, v5

    goto/16 :goto_40

    :pswitch_17
    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move/from16 v0, v31

    const/4 v7, 0x2

    move-object v10, v8

    move v8, v3

    move v3, v15

    if-ne v5, v7, :cond_5e

    .line 180
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 181
    move-object v5, v10

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzdh;

    .line 182
    invoke-static {v2, v3, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v10, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    add-int/2addr v10, v7

    :goto_36
    if-ge v7, v10, :cond_5c

    .line 183
    invoke-static {v2, v7, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget-wide v13, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    .line 184
    invoke-virtual {v5, v13, v14}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    goto :goto_36

    :cond_5c
    if-ne v7, v10, :cond_5d

    :goto_37
    move v15, v3

    goto/16 :goto_3e

    .line 320
    :cond_5d
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 321
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 322
    throw v0

    :cond_5e
    if-nez v5, :cond_6a

    .line 185
    sget v1, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 186
    move-object v1, v10

    check-cast v1, Lcom/google/android/gms/internal/wearable/zzdh;

    .line 187
    invoke-static {v2, v3, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget-wide v13, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    .line 188
    invoke-virtual {v1, v13, v14}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    :goto_38
    if-ge v5, v4, :cond_5f

    .line 189
    invoke-static {v2, v5, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v10, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v8, v10, :cond_5f

    .line 190
    invoke-static {v2, v7, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget-wide v13, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    .line 191
    invoke-virtual {v1, v13, v14}, Lcom/google/android/gms/internal/wearable/zzdh;->zzg(J)V

    goto :goto_38

    :cond_5f
    move v15, v3

    goto :goto_35

    :pswitch_18
    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move/from16 v0, v31

    const/4 v7, 0x2

    move-object v10, v8

    move v8, v3

    move v3, v15

    if-ne v5, v7, :cond_63

    .line 192
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 193
    move-object v5, v10

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzci;

    .line 194
    invoke-static {v2, v3, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v10, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    add-int v13, v7, v10

    .line 195
    array-length v14, v2

    if-gt v13, v14, :cond_62

    .line 196
    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzci;->size()I

    move-result v14

    div-int/lit8 v10, v10, 0x4

    add-int/2addr v14, v10

    invoke-virtual {v5, v14}, Lcom/google/android/gms/internal/wearable/zzci;->zzi(I)V

    :goto_39
    if-ge v7, v13, :cond_60

    .line 197
    invoke-static {v2, v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v10

    invoke-static {v10}, Ljava/lang/Float;->intBitsToFloat(I)F

    move-result v10

    .line 198
    invoke-virtual {v5, v10}, Lcom/google/android/gms/internal/wearable/zzci;->zzh(F)V

    add-int/lit8 v7, v7, 0x4

    goto :goto_39

    :cond_60
    if-ne v7, v13, :cond_61

    goto :goto_37

    .line 322
    :cond_61
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 325
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 326
    throw v0

    .line 195
    :cond_62
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 323
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 324
    throw v0

    :cond_63
    const/4 v1, 0x5

    if-ne v5, v1, :cond_6a

    add-int/lit8 v1, v3, 0x4

    .line 199
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 200
    move-object v5, v10

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzci;

    .line 201
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v7

    invoke-static {v7}, Ljava/lang/Float;->intBitsToFloat(I)F

    move-result v7

    .line 202
    invoke-virtual {v5, v7}, Lcom/google/android/gms/internal/wearable/zzci;->zzh(F)V

    :goto_3a
    if-ge v1, v4, :cond_68

    .line 203
    invoke-static {v2, v1, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v10, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v8, v10, :cond_68

    .line 204
    invoke-static {v2, v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v1

    invoke-static {v1}, Ljava/lang/Float;->intBitsToFloat(I)F

    move-result v1

    .line 205
    invoke-virtual {v5, v1}, Lcom/google/android/gms/internal/wearable/zzci;->zzh(F)V

    add-int/lit8 v1, v7, 0x4

    goto :goto_3a

    :pswitch_19
    move-object v9, v0

    move-object v2, v7

    move-object v11, v10

    move v4, v14

    move/from16 v0, v31

    const/4 v7, 0x2

    move-object v10, v8

    move v8, v3

    move v3, v15

    if-ne v5, v7, :cond_67

    .line 206
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 207
    move-object v5, v10

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzby;

    .line 208
    invoke-static {v2, v3, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v10, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    add-int v13, v7, v10

    .line 209
    array-length v14, v2

    if-gt v13, v14, :cond_66

    .line 210
    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzby;->size()I

    move-result v14

    div-int/lit8 v10, v10, 0x8

    add-int/2addr v14, v10

    invoke-virtual {v5, v14}, Lcom/google/android/gms/internal/wearable/zzby;->zzg(I)V

    :goto_3b
    if-ge v7, v13, :cond_64

    .line 211
    invoke-static {v2, v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v14

    invoke-static {v14, v15}, Ljava/lang/Double;->longBitsToDouble(J)D

    move-result-wide v14

    .line 212
    invoke-virtual {v5, v14, v15}, Lcom/google/android/gms/internal/wearable/zzby;->zzf(D)V

    add-int/lit8 v7, v7, 0x8

    goto :goto_3b

    :cond_64
    if-ne v7, v13, :cond_65

    goto/16 :goto_37

    .line 359
    :cond_65
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 329
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 330
    throw v0

    .line 209
    :cond_66
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 327
    invoke-direct {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 328
    throw v0

    :cond_67
    const/4 v1, 0x1

    if-ne v5, v1, :cond_6a

    add-int/lit8 v1, v3, 0x8

    .line 213
    sget v5, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 214
    move-object v5, v10

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzby;

    .line 215
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v13

    invoke-static {v13, v14}, Ljava/lang/Double;->longBitsToDouble(J)D

    move-result-wide v13

    .line 216
    invoke-virtual {v5, v13, v14}, Lcom/google/android/gms/internal/wearable/zzby;->zzf(D)V

    :goto_3c
    if-ge v1, v4, :cond_68

    .line 217
    invoke-static {v2, v1, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget v10, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v8, v10, :cond_68

    .line 218
    invoke-static {v2, v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v13

    invoke-static {v13, v14}, Ljava/lang/Double;->longBitsToDouble(J)D

    move-result-wide v13

    .line 219
    invoke-virtual {v5, v13, v14}, Lcom/google/android/gms/internal/wearable/zzby;->zzf(D)V

    add-int/lit8 v1, v7, 0x8

    goto :goto_3c

    :cond_68
    move v15, v3

    goto/16 :goto_34

    :goto_3d
    if-ge v7, v4, :cond_69

    .line 72
    invoke-static {v2, v7, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    iget v13, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-ne v8, v13, :cond_69

    .line 73
    invoke-static/range {v1 .. v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzc(Lcom/google/android/gms/internal/wearable/zzed;[BIIILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v7

    iget-object v2, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    .line 74
    invoke-interface {v10, v2}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    move-object/from16 v2, p2

    move/from16 v4, p4

    goto :goto_3d

    :cond_69
    :goto_3e
    move v3, v7

    goto :goto_40

    :cond_6a
    move v15, v3

    :goto_3f
    move v3, v15

    :goto_40
    if-eq v3, v15, :cond_6b

    move-object/from16 v7, p2

    move v4, v0

    move-object v10, v6

    move v6, v8

    move-object v0, v9

    move-object v2, v11

    move v5, v12

    move/from16 v14, v19

    move/from16 v11, v20

    move/from16 v15, v21

    move-object/from16 v1, v23

    goto/16 :goto_13

    :cond_6b
    move/from16 v7, p5

    move-object v15, v6

    move v10, v8

    move/from16 v14, v19

    goto :goto_42

    :cond_6c
    move v8, v3

    move-object v13, v9

    move v3, v11

    move-object/from16 v7, v26

    move-object v9, v0

    move-object v11, v10

    move/from16 v0, v31

    const/16 v10, 0x32

    if-ne v4, v10, :cond_6f

    const/4 v10, 0x2

    if-ne v5, v10, :cond_6e

    .line 205
    sget-object v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    .line 331
    invoke-direct {v9, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzw(I)Ljava/lang/Object;

    move-result-object v3

    .line 332
    invoke-virtual {v0, v11, v1, v2}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v4

    .line 333
    move-object v5, v4

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzdm;

    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzdm;->zze()Z

    move-result v5

    if-nez v5, :cond_6d

    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzdm;->zza()Lcom/google/android/gms/internal/wearable/zzdm;

    move-result-object v5

    .line 334
    invoke-virtual {v5}, Lcom/google/android/gms/internal/wearable/zzdm;->zzb()Lcom/google/android/gms/internal/wearable/zzdm;

    move-result-object v5

    .line 335
    invoke-static {v5, v4}, Lcom/google/android/gms/internal/wearable/zzdn;->zza(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 336
    invoke-virtual {v0, v11, v1, v2, v5}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 337
    :cond_6d
    check-cast v3, Lcom/google/android/gms/internal/wearable/zzdl;

    .line 338
    throw v16

    :cond_6e
    :goto_41
    move/from16 v7, p5

    move v10, v8

    move v3, v15

    move/from16 v14, v19

    move-object v15, v6

    :goto_42
    move-object/from16 v6, p2

    goto/16 :goto_4e

    :cond_6f
    add-int/lit8 v10, v12, 0x2

    sget-object v14, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    .line 220
    aget v10, v29, v10

    const v17, 0xfffff

    and-int v10, v10, v17

    move/from16 v27, v3

    move/from16 v26, v4

    int-to-long v3, v10

    packed-switch v26, :pswitch_data_2

    :cond_70
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    move-object v15, v6

    move-object/from16 v6, p2

    goto/16 :goto_4c

    :pswitch_1a
    const/4 v10, 0x3

    if-ne v5, v10, :cond_70

    and-int/lit8 v1, v8, -0x8

    or-int/lit8 v1, v1, 0x4

    move v6, v1

    .line 221
    invoke-direct {v9, v11, v0, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzy(Ljava/lang/Object;II)Ljava/lang/Object;

    move-result-object v1

    .line 222
    invoke-direct {v9, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v2

    move-object/from16 v3, p2

    move/from16 v5, p4

    move-object/from16 v7, p6

    move v4, v15

    .line 223
    invoke-static/range {v1 .. v7}, Lcom/google/android/gms/internal/wearable/zzbf;->zzl(Ljava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;[BIIILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    move-object v6, v7

    move-object v7, v3

    .line 224
    invoke-direct {v9, v11, v0, v12, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzG(Ljava/lang/Object;IILjava/lang/Object;)V

    move v3, v2

    move v10, v8

    goto/16 :goto_46

    :pswitch_1b
    move-object/from16 v7, p2

    if-nez v5, :cond_71

    .line 225
    invoke-static {v7, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    move v10, v8

    iget-wide v8, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    .line 226
    invoke-static {v8, v9}, Lcom/google/android/gms/internal/wearable/zzbs;->zzc(J)J

    move-result-wide v8

    invoke-static {v8, v9}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v8

    invoke-virtual {v14, v11, v1, v2, v8}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 227
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto :goto_43

    :cond_71
    move-object/from16 v9, p0

    move v10, v8

    goto/16 :goto_47

    :pswitch_1c
    move-object/from16 v7, p2

    move v10, v8

    if-nez v5, :cond_74

    .line 228
    invoke-static {v7, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v8, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    .line 229
    invoke-static {v8}, Lcom/google/android/gms/internal/wearable/zzbs;->zzb(I)I

    move-result v8

    invoke-static {v8}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v8

    invoke-virtual {v14, v11, v1, v2, v8}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 230
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    :goto_43
    move-object/from16 v9, p0

    goto :goto_45

    :pswitch_1d
    move-object/from16 v7, p2

    move v10, v8

    if-nez v5, :cond_74

    .line 231
    invoke-static {v7, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v8, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    move-object/from16 v9, p0

    .line 232
    invoke-direct {v9, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzu(I)Lcom/google/android/gms/internal/wearable/zzcr;

    move-result-object v13

    if-eqz v13, :cond_73

    invoke-interface {v13, v8}, Lcom/google/android/gms/internal/wearable/zzcr;->zza(I)Z

    move-result v13

    if-eqz v13, :cond_72

    goto :goto_44

    .line 235
    :cond_72
    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzdv;->zzd(Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzeq;

    move-result-object v1

    int-to-long v2, v8

    invoke-static {v2, v3}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v2

    invoke-virtual {v1, v10, v2}, Lcom/google/android/gms/internal/wearable/zzeq;->zzj(ILjava/lang/Object;)V

    goto :goto_45

    .line 233
    :cond_73
    :goto_44
    invoke-static {v8}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v8

    invoke-virtual {v14, v11, v1, v2, v8}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 234
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto :goto_45

    :cond_74
    move-object/from16 v9, p0

    goto :goto_47

    :pswitch_1e
    move-object/from16 v7, p2

    move v10, v8

    const/4 v8, 0x2

    if-ne v5, v8, :cond_75

    .line 236
    invoke-static {v7, v15, v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zza([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget-object v8, v6, Lcom/google/android/gms/internal/wearable/zzbe;->zzc:Ljava/lang/Object;

    .line 237
    invoke-virtual {v14, v11, v1, v2, v8}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 238
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    :goto_45
    move v3, v5

    :goto_46
    move/from16 v26, v12

    move v12, v15

    move-object v15, v6

    move-object v6, v7

    goto/16 :goto_4d

    :cond_75
    :goto_47
    move/from16 v26, v12

    move v12, v15

    move-object v15, v6

    move-object v6, v7

    goto/16 :goto_4c

    :pswitch_1f
    move-object/from16 v7, p2

    move v10, v8

    const/4 v8, 0x2

    if-ne v5, v8, :cond_76

    .line 239
    invoke-direct {v9, v11, v0, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzy(Ljava/lang/Object;II)Ljava/lang/Object;

    move-result-object v1

    .line 240
    invoke-direct {v9, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v2

    move/from16 v5, p4

    move-object v3, v7

    move v4, v15

    .line 241
    invoke-static/range {v1 .. v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzm(Ljava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;[BIILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v2

    move-object v15, v6

    move-object v6, v3

    move v3, v4

    .line 242
    invoke-direct {v9, v11, v0, v12, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzG(Ljava/lang/Object;IILjava/lang/Object;)V

    move/from16 v26, v12

    move v12, v3

    move v3, v2

    goto/16 :goto_4d

    :cond_76
    move v3, v15

    move-object v15, v6

    move-object v6, v7

    move/from16 v26, v12

    move v12, v3

    goto/16 :goto_4c

    :pswitch_20
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    const/4 v8, 0x2

    move-object v15, v6

    move-object/from16 v6, p2

    if-ne v5, v8, :cond_7b

    .line 243
    invoke-static {v6, v12, v15}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v8, v15, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    if-nez v8, :cond_77

    .line 244
    invoke-virtual {v14, v11, v1, v2, v13}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    goto :goto_49

    :cond_77
    and-int v13, v27, v22

    move/from16 p3, v13

    add-int v13, v5, v8

    if-eqz p3, :cond_79

    .line 245
    invoke-static {v6, v5, v13}, Lcom/google/android/gms/internal/wearable/zzez;->zzd([BII)Z

    move-result v22

    if-eqz v22, :cond_78

    goto :goto_48

    .line 4
    :cond_78
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 339
    invoke-direct {v0, v7}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 340
    throw v0

    .line 245
    :cond_79
    :goto_48
    new-instance v7, Ljava/lang/String;

    move/from16 p3, v13

    .line 246
    sget-object v13, Lcom/google/android/gms/internal/wearable/zzcv;->zza:Ljava/nio/charset/Charset;

    invoke-direct {v7, v6, v5, v8, v13}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V

    .line 247
    invoke-virtual {v14, v11, v1, v2, v7}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    move/from16 v5, p3

    .line 248
    :goto_49
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto/16 :goto_4b

    :pswitch_21
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    move-object v15, v6

    move-object/from16 v6, p2

    if-nez v5, :cond_7b

    .line 249
    invoke-static {v6, v12, v15}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget-wide v7, v15, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    cmp-long v7, v7, v24

    if-eqz v7, :cond_7a

    const/16 v30, 0x1

    goto :goto_4a

    :cond_7a
    move/from16 v30, v20

    .line 250
    :goto_4a
    invoke-static/range {v30 .. v30}, Ljava/lang/Boolean;->valueOf(Z)Ljava/lang/Boolean;

    move-result-object v7

    invoke-virtual {v14, v11, v1, v2, v7}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 251
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto/16 :goto_4b

    :pswitch_22
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    const/4 v7, 0x5

    move-object v15, v6

    move-object/from16 v6, p2

    if-ne v5, v7, :cond_7b

    add-int/lit8 v5, v12, 0x4

    .line 252
    invoke-static {v6, v12}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v7

    invoke-static {v7}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v7

    invoke-virtual {v14, v11, v1, v2, v7}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 253
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto/16 :goto_4b

    :pswitch_23
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    const/4 v7, 0x1

    move-object v15, v6

    move-object/from16 v6, p2

    if-ne v5, v7, :cond_7b

    add-int/lit8 v5, v12, 0x8

    .line 254
    invoke-static {v6, v12}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v7

    invoke-static {v7, v8}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v7

    invoke-virtual {v14, v11, v1, v2, v7}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 255
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto/16 :goto_4b

    :pswitch_24
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    move-object v15, v6

    move-object/from16 v6, p2

    if-nez v5, :cond_7b

    .line 256
    invoke-static {v6, v12, v15}, Lcom/google/android/gms/internal/wearable/zzbf;->zzh([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget v7, v15, Lcom/google/android/gms/internal/wearable/zzbe;->zza:I

    .line 257
    invoke-static {v7}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v7

    invoke-virtual {v14, v11, v1, v2, v7}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 258
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto :goto_4b

    :pswitch_25
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    move-object v15, v6

    move-object/from16 v6, p2

    if-nez v5, :cond_7b

    .line 259
    invoke-static {v6, v12, v15}, Lcom/google/android/gms/internal/wearable/zzbf;->zzk([BILcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v5

    iget-wide v7, v15, Lcom/google/android/gms/internal/wearable/zzbe;->zzb:J

    .line 260
    invoke-static {v7, v8}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v7

    invoke-virtual {v14, v11, v1, v2, v7}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 261
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto :goto_4b

    :pswitch_26
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    const/4 v7, 0x5

    move-object v15, v6

    move-object/from16 v6, p2

    if-ne v5, v7, :cond_7b

    add-int/lit8 v5, v12, 0x4

    .line 262
    invoke-static {v6, v12}, Lcom/google/android/gms/internal/wearable/zzbf;->zzb([BI)I

    move-result v7

    invoke-static {v7}, Ljava/lang/Float;->intBitsToFloat(I)F

    move-result v7

    .line 263
    invoke-static {v7}, Ljava/lang/Float;->valueOf(F)Ljava/lang/Float;

    move-result-object v7

    invoke-virtual {v14, v11, v1, v2, v7}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 264
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    goto :goto_4b

    :pswitch_27
    move v10, v8

    move/from16 v26, v12

    move v12, v15

    const/4 v7, 0x1

    move-object v15, v6

    move-object/from16 v6, p2

    if-ne v5, v7, :cond_7b

    add-int/lit8 v5, v12, 0x8

    .line 265
    invoke-static {v6, v12}, Lcom/google/android/gms/internal/wearable/zzbf;->zzn([BI)J

    move-result-wide v7

    invoke-static {v7, v8}, Ljava/lang/Double;->longBitsToDouble(J)D

    move-result-wide v7

    .line 266
    invoke-static {v7, v8}, Ljava/lang/Double;->valueOf(D)Ljava/lang/Double;

    move-result-object v7

    invoke-virtual {v14, v11, v1, v2, v7}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 267
    invoke-virtual {v14, v11, v3, v4, v0}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    :goto_4b
    move v3, v5

    goto :goto_4d

    :cond_7b
    :goto_4c
    move v3, v12

    :goto_4d
    if-eq v3, v12, :cond_7c

    move/from16 v8, p4

    move v4, v0

    move-object v7, v6

    move-object v0, v9

    move v6, v10

    move-object v2, v11

    move-object v10, v15

    move/from16 v14, v19

    move/from16 v11, v20

    move/from16 v15, v21

    move-object/from16 v1, v23

    move/from16 v5, v26

    goto/16 :goto_0

    :cond_7c
    move/from16 v7, p5

    move/from16 v14, v19

    move/from16 v12, v26

    :goto_4e
    if-ne v10, v7, :cond_7d

    if-eqz v7, :cond_7d

    move/from16 v4, p4

    move v6, v10

    move/from16 v15, v21

    goto/16 :goto_50

    .line 357
    :cond_7d
    iget-boolean v1, v9, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    if-eqz v1, :cond_7f

    iget-object v1, v15, Lcom/google/android/gms/internal/wearable/zzbe;->zzd:Lcom/google/android/gms/internal/wearable/zzcb;

    .line 268
    sget v2, Lcom/google/android/gms/internal/wearable/zzcb;->zzb:I

    .line 269
    sget v2, Lcom/google/android/gms/internal/wearable/zzea;->zza:I

    sget-object v2, Lcom/google/android/gms/internal/wearable/zzcb;->zza:Lcom/google/android/gms/internal/wearable/zzcb;

    if-eq v1, v2, :cond_7f

    iget-object v1, v9, Lcom/google/android/gms/internal/wearable/zzdv;->zzg:Lcom/google/android/gms/internal/wearable/zzds;

    iget-object v2, v15, Lcom/google/android/gms/internal/wearable/zzbe;->zzd:Lcom/google/android/gms/internal/wearable/zzcb;

    .line 272
    sget v4, Lcom/google/android/gms/internal/wearable/zzbf;->zza:I

    .line 273
    invoke-virtual {v2, v1, v0}, Lcom/google/android/gms/internal/wearable/zzcb;->zzb(Lcom/google/android/gms/internal/wearable/zzds;I)Lcom/google/android/gms/internal/wearable/zzcn;

    move-result-object v1

    if-nez v1, :cond_7e

    .line 274
    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzdv;->zzd(Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzeq;

    move-result-object v5

    move/from16 v4, p4

    move-object v2, v6

    move v1, v10

    move-object v6, v15

    .line 275
    invoke-static/range {v1 .. v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzg(I[BIILcom/google/android/gms/internal/wearable/zzeq;Lcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    goto :goto_4f

    .line 358
    :cond_7e
    move-object v0, v11

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzcl;

    .line 359
    throw v16

    :cond_7f
    move v1, v10

    .line 270
    invoke-static {v11}, Lcom/google/android/gms/internal/wearable/zzdv;->zzd(Ljava/lang/Object;)Lcom/google/android/gms/internal/wearable/zzeq;

    move-result-object v5

    move-object/from16 v2, p2

    move/from16 v4, p4

    move-object/from16 v6, p6

    .line 271
    invoke-static/range {v1 .. v6}, Lcom/google/android/gms/internal/wearable/zzbf;->zzg(I[BIILcom/google/android/gms/internal/wearable/zzeq;Lcom/google/android/gms/internal/wearable/zzbe;)I

    move-result v3

    :goto_4f
    move-object/from16 v7, p2

    move-object/from16 v10, p6

    move v6, v1

    move v8, v4

    move-object v2, v11

    move v5, v12

    move/from16 v11, v20

    move/from16 v15, v21

    move-object/from16 v1, v23

    move v4, v0

    move-object v0, v9

    goto/16 :goto_0

    :cond_80
    move/from16 v7, p5

    move-object v9, v0

    move-object/from16 v23, v1

    move-object v11, v2

    move v4, v8

    move/from16 v19, v14

    move/from16 v21, v15

    :goto_50
    const v13, 0xfffff

    if-eq v14, v13, :cond_81

    int-to-long v0, v14

    move-object/from16 v13, v23

    .line 341
    invoke-virtual {v13, v11, v0, v1, v15}, Lsun/misc/Unsafe;->putInt(Ljava/lang/Object;JI)V

    :cond_81
    iget v0, v9, Lcom/google/android/gms/internal/wearable/zzdv;->zzj:I

    :goto_51
    iget v1, v9, Lcom/google/android/gms/internal/wearable/zzdv;->zzk:I

    if-ge v0, v1, :cond_84

    iget-object v1, v9, Lcom/google/android/gms/internal/wearable/zzdv;->zzi:[I

    iget-object v2, v9, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 342
    aget v1, v1, v0

    .line 343
    aget v2, v2, v1

    .line 344
    invoke-direct {v9, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v2

    const v17, 0xfffff

    and-int v2, v2, v17

    int-to-long v12, v2

    .line 345
    invoke-static {v11, v12, v13}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    if-nez v2, :cond_82

    goto :goto_52

    .line 346
    :cond_82
    invoke-direct {v9, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzu(I)Lcom/google/android/gms/internal/wearable/zzcr;

    move-result-object v5

    if-nez v5, :cond_83

    .line 347
    :goto_52
    move-object/from16 v1, v16

    check-cast v1, Lcom/google/android/gms/internal/wearable/zzeq;

    add-int/lit8 v0, v0, 0x1

    goto :goto_51

    .line 348
    :cond_83
    check-cast v2, Lcom/google/android/gms/internal/wearable/zzdm;

    .line 349
    invoke-direct {v9, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzw(I)Ljava/lang/Object;

    move-result-object v0

    .line 350
    check-cast v0, Lcom/google/android/gms/internal/wearable/zzdl;

    .line 351
    throw v16

    .line 353
    :cond_84
    const-string v0, "Failed to parse the message."

    if-nez v7, :cond_86

    if-ne v3, v4, :cond_85

    goto :goto_53

    :cond_85
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 354
    invoke-direct {v1, v0}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 355
    throw v1

    :cond_86
    if-gt v3, v4, :cond_87

    if-ne v6, v7, :cond_87

    :goto_53
    return v3

    :cond_87
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzcx;

    .line 356
    invoke-direct {v1, v0}, Lcom/google/android/gms/internal/wearable/zzcx;-><init>(Ljava/lang/String;)V

    .line 357
    throw v1

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_c
        :pswitch_b
        :pswitch_a
        :pswitch_a
        :pswitch_9
        :pswitch_8
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_9
        :pswitch_2
        :pswitch_7
        :pswitch_8
        :pswitch_1
        :pswitch_0
    .end packed-switch

    :pswitch_data_1
    .packed-switch 0x12
        :pswitch_19
        :pswitch_18
        :pswitch_17
        :pswitch_17
        :pswitch_16
        :pswitch_15
        :pswitch_14
        :pswitch_13
        :pswitch_12
        :pswitch_11
        :pswitch_10
        :pswitch_16
        :pswitch_f
        :pswitch_14
        :pswitch_15
        :pswitch_e
        :pswitch_d
        :pswitch_19
        :pswitch_18
        :pswitch_17
        :pswitch_17
        :pswitch_16
        :pswitch_15
        :pswitch_14
        :pswitch_13
        :pswitch_16
        :pswitch_f
        :pswitch_14
        :pswitch_15
        :pswitch_e
        :pswitch_d
    .end packed-switch

    :pswitch_data_2
    .packed-switch 0x33
        :pswitch_27
        :pswitch_26
        :pswitch_25
        :pswitch_25
        :pswitch_24
        :pswitch_23
        :pswitch_22
        :pswitch_21
        :pswitch_20
        :pswitch_1f
        :pswitch_1e
        :pswitch_24
        :pswitch_1d
        :pswitch_22
        :pswitch_23
        :pswitch_1c
        :pswitch_1b
        :pswitch_1a
    .end packed-switch
.end method

.method public final zze()Ljava/lang/Object;
    .locals 1

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzg:Lcom/google/android/gms/internal/wearable/zzds;

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzco;

    invoke-virtual {v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzP()Lcom/google/android/gms/internal/wearable/zzco;

    move-result-object v0

    return-object v0
.end method

.method public final zzf(Ljava/lang/Object;)V
    .locals 7

    .line 1
    invoke-static {p1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzL(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_0

    goto/16 :goto_2

    :cond_0
    instance-of v0, p1, Lcom/google/android/gms/internal/wearable/zzco;

    const/4 v1, 0x0

    if-eqz v0, :cond_1

    .line 2
    move-object v0, p1

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzco;

    const v2, 0x7fffffff

    .line 3
    invoke-virtual {v0, v2}, Lcom/google/android/gms/internal/wearable/zzco;->zzab(I)V

    iput v1, v0, Lcom/google/android/gms/internal/wearable/zzco;->zza:I

    .line 4
    invoke-virtual {v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzZ()V

    :cond_1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    :goto_0
    array-length v2, v0

    if-ge v1, v2, :cond_5

    .line 5
    invoke-direct {p0, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v2

    const v3, 0xfffff

    and-int/2addr v3, v2

    invoke-static {v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result v2

    int-to-long v3, v3

    const/16 v5, 0x9

    if-eq v2, v5, :cond_3

    const/16 v5, 0x3c

    if-eq v2, v5, :cond_2

    const/16 v5, 0x44

    if-eq v2, v5, :cond_2

    packed-switch v2, :pswitch_data_0

    goto :goto_1

    .line 10
    :pswitch_0
    sget-object v2, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    .line 11
    invoke-virtual {v2, p1, v3, v4}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    if-eqz v5, :cond_4

    .line 12
    move-object v6, v5

    check-cast v6, Lcom/google/android/gms/internal/wearable/zzdm;

    invoke-virtual {v6}, Lcom/google/android/gms/internal/wearable/zzdm;->zzc()V

    .line 13
    invoke-virtual {v2, p1, v3, v4, v5}, Lsun/misc/Unsafe;->putObject(Ljava/lang/Object;JLjava/lang/Object;)V

    goto :goto_1

    .line 6
    :pswitch_1
    invoke-static {p1, v3, v4}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/google/android/gms/internal/wearable/zzcu;

    .line 7
    invoke-interface {v2}, Lcom/google/android/gms/internal/wearable/zzcu;->zzb()V

    goto :goto_1

    :cond_2
    iget-object v2, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 8
    aget v2, v2, v1

    .line 9
    invoke-direct {p0, p1, v2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v2

    if-eqz v2, :cond_4

    .line 10
    invoke-direct {p0, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v2

    sget-object v5, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    invoke-virtual {v5, p1, v3, v4}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    invoke-interface {v2, v3}, Lcom/google/android/gms/internal/wearable/zzed;->zzf(Ljava/lang/Object;)V

    goto :goto_1

    .line 14
    :cond_3
    :pswitch_2
    invoke-direct {p0, p1, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_4

    .line 15
    invoke-direct {p0, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v2

    sget-object v5, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    invoke-virtual {v5, p1, v3, v4}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    invoke-interface {v2, v3}, Lcom/google/android/gms/internal/wearable/zzed;->zzf(Ljava/lang/Object;)V

    :cond_4
    :goto_1
    add-int/lit8 v1, v1, 0x3

    goto :goto_0

    :cond_5
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzl:Lcom/google/android/gms/internal/wearable/zzep;

    .line 16
    invoke-virtual {v0, p1}, Lcom/google/android/gms/internal/wearable/zzep;->zza(Ljava/lang/Object;)V

    iget-boolean v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    if-eqz v0, :cond_6

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzm:Lcom/google/android/gms/internal/wearable/zzcc;

    .line 17
    invoke-virtual {v0, p1}, Lcom/google/android/gms/internal/wearable/zzcc;->zza(Ljava/lang/Object;)V

    :cond_6
    :goto_2
    return-void

    :pswitch_data_0
    .packed-switch 0x11
        :pswitch_2
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method public final zzg(Ljava/lang/Object;Ljava/lang/Object;)V
    .locals 8

    .line 1
    invoke-static {p1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzA(Ljava/lang/Object;)V

    .line 76
    invoke-virtual {p2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 v0, 0x0

    .line 1
    :goto_0
    iget-object v1, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    array-length v1, v1

    if-ge v0, v1, :cond_4

    .line 2
    invoke-direct {p0, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v1

    const v2, 0xfffff

    and-int/2addr v2, v1

    iget-object v3, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    invoke-static {v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result v1

    .line 3
    aget v3, v3, v0

    int-to-long v4, v2

    packed-switch v1, :pswitch_data_0

    goto/16 :goto_2

    .line 12
    :pswitch_0
    invoke-direct {p0, p1, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzC(Ljava/lang/Object;Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 13
    :pswitch_1
    invoke-direct {p0, p2, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 14
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzs(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 15
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzE(Ljava/lang/Object;II)V

    goto/16 :goto_2

    .line 16
    :pswitch_2
    invoke-direct {p0, p1, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzC(Ljava/lang/Object;Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 17
    :pswitch_3
    invoke-direct {p0, p2, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 18
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzs(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 19
    invoke-direct {p0, p1, v3, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzE(Ljava/lang/Object;II)V

    goto/16 :goto_2

    .line 20
    :pswitch_4
    sget v1, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    .line 21
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v1

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    .line 22
    invoke-static {v1, v2}, Lcom/google/android/gms/internal/wearable/zzdn;->zza(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v1

    .line 23
    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzs(Ljava/lang/Object;JLjava/lang/Object;)V

    goto/16 :goto_2

    .line 4
    :pswitch_5
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/google/android/gms/internal/wearable/zzcu;

    .line 5
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/google/android/gms/internal/wearable/zzcu;

    .line 6
    invoke-interface {v1}, Lcom/google/android/gms/internal/wearable/zzcu;->size()I

    move-result v3

    .line 7
    invoke-interface {v2}, Lcom/google/android/gms/internal/wearable/zzcu;->size()I

    move-result v6

    if-lez v3, :cond_1

    if-lez v6, :cond_1

    .line 8
    invoke-interface {v1}, Lcom/google/android/gms/internal/wearable/zzcu;->zzc()Z

    move-result v7

    if-nez v7, :cond_0

    add-int/2addr v6, v3

    .line 9
    invoke-interface {v1, v6}, Lcom/google/android/gms/internal/wearable/zzcu;->zzd(I)Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v1

    .line 10
    :cond_0
    invoke-interface {v1, v2}, Lcom/google/android/gms/internal/wearable/zzcu;->addAll(Ljava/util/Collection;)Z

    :cond_1
    if-gtz v3, :cond_2

    goto :goto_1

    :cond_2
    move-object v2, v1

    .line 11
    :goto_1
    invoke-static {p1, v4, v5, v2}, Lcom/google/android/gms/internal/wearable/zzew;->zzs(Ljava/lang/Object;JLjava/lang/Object;)V

    goto/16 :goto_2

    .line 24
    :pswitch_6
    invoke-direct {p0, p1, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzB(Ljava/lang/Object;Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 25
    :pswitch_7
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 26
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v1

    invoke-static {p1, v4, v5, v1, v2}, Lcom/google/android/gms/internal/wearable/zzew;->zzr(Ljava/lang/Object;JJ)V

    .line 27
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 28
    :pswitch_8
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 29
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzq(Ljava/lang/Object;JI)V

    .line 30
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 31
    :pswitch_9
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 32
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v1

    invoke-static {p1, v4, v5, v1, v2}, Lcom/google/android/gms/internal/wearable/zzew;->zzr(Ljava/lang/Object;JJ)V

    .line 33
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 34
    :pswitch_a
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 35
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzq(Ljava/lang/Object;JI)V

    .line 36
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 37
    :pswitch_b
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 38
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzq(Ljava/lang/Object;JI)V

    .line 39
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 40
    :pswitch_c
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 41
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzq(Ljava/lang/Object;JI)V

    .line 42
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 43
    :pswitch_d
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 44
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzs(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 45
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 46
    :pswitch_e
    invoke-direct {p0, p1, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzB(Ljava/lang/Object;Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 47
    :pswitch_f
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 48
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzs(Ljava/lang/Object;JLjava/lang/Object;)V

    .line 49
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 50
    :pswitch_10
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 51
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzw(Ljava/lang/Object;J)Z

    move-result v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzm(Ljava/lang/Object;JZ)V

    .line 52
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto/16 :goto_2

    .line 53
    :pswitch_11
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 54
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzq(Ljava/lang/Object;JI)V

    .line 55
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto :goto_2

    .line 56
    :pswitch_12
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 57
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v1

    invoke-static {p1, v4, v5, v1, v2}, Lcom/google/android/gms/internal/wearable/zzew;->zzr(Ljava/lang/Object;JJ)V

    .line 58
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto :goto_2

    .line 59
    :pswitch_13
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 60
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzq(Ljava/lang/Object;JI)V

    .line 61
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto :goto_2

    .line 62
    :pswitch_14
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 63
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v1

    invoke-static {p1, v4, v5, v1, v2}, Lcom/google/android/gms/internal/wearable/zzew;->zzr(Ljava/lang/Object;JJ)V

    .line 64
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto :goto_2

    .line 65
    :pswitch_15
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 66
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v1

    invoke-static {p1, v4, v5, v1, v2}, Lcom/google/android/gms/internal/wearable/zzew;->zzr(Ljava/lang/Object;JJ)V

    .line 67
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto :goto_2

    .line 68
    :pswitch_16
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 69
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzb(Ljava/lang/Object;J)F

    move-result v1

    invoke-static {p1, v4, v5, v1}, Lcom/google/android/gms/internal/wearable/zzew;->zzp(Ljava/lang/Object;JF)V

    .line 70
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    goto :goto_2

    .line 71
    :pswitch_17
    invoke-direct {p0, p2, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzI(Ljava/lang/Object;I)Z

    move-result v1

    if-eqz v1, :cond_3

    .line 72
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zza(Ljava/lang/Object;J)D

    move-result-wide v1

    invoke-static {p1, v4, v5, v1, v2}, Lcom/google/android/gms/internal/wearable/zzew;->zzo(Ljava/lang/Object;JD)V

    .line 73
    invoke-direct {p0, p1, v0}, Lcom/google/android/gms/internal/wearable/zzdv;->zzD(Ljava/lang/Object;I)V

    :cond_3
    :goto_2
    add-int/lit8 v0, v0, 0x3

    goto/16 :goto_0

    :cond_4
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzl:Lcom/google/android/gms/internal/wearable/zzep;

    .line 74
    invoke-static {v0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzef;->zzp(Lcom/google/android/gms/internal/wearable/zzep;Ljava/lang/Object;Ljava/lang/Object;)V

    iget-boolean v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    if-eqz v0, :cond_5

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzm:Lcom/google/android/gms/internal/wearable/zzcc;

    .line 75
    invoke-static {v0, p1, p2}, Lcom/google/android/gms/internal/wearable/zzef;->zzo(Lcom/google/android/gms/internal/wearable/zzcc;Ljava/lang/Object;Ljava/lang/Object;)V

    :cond_5
    return-void

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_17
        :pswitch_16
        :pswitch_15
        :pswitch_14
        :pswitch_13
        :pswitch_12
        :pswitch_11
        :pswitch_10
        :pswitch_f
        :pswitch_e
        :pswitch_d
        :pswitch_c
        :pswitch_b
        :pswitch_a
        :pswitch_9
        :pswitch_8
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_3
        :pswitch_3
        :pswitch_3
        :pswitch_3
        :pswitch_3
        :pswitch_3
        :pswitch_3
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method public final zzh(Ljava/lang/Object;[BIILcom/google/android/gms/internal/wearable/zzbe;)V
    .locals 7
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    const/4 v5, 0x0

    move-object v0, p0

    move-object v1, p1

    move-object v2, p2

    move v3, p3

    move v4, p4

    move-object v6, p5

    .line 1
    invoke-virtual/range {v0 .. v6}, Lcom/google/android/gms/internal/wearable/zzdv;->zzc(Ljava/lang/Object;[BIIILcom/google/android/gms/internal/wearable/zzbe;)I

    return-void
.end method

.method public final zzi(Ljava/lang/Object;Lcom/google/android/gms/internal/wearable/zzfc;)V
    .locals 18
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    move-object/from16 v0, p0

    move-object/from16 v1, p1

    move-object/from16 v6, p2

    .line 1
    iget-boolean v2, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    if-eqz v2, :cond_0

    move-object v2, v1

    check-cast v2, Lcom/google/android/gms/internal/wearable/zzcl;

    iget-object v2, v2, Lcom/google/android/gms/internal/wearable/zzcl;->zzb:Lcom/google/android/gms/internal/wearable/zzcg;

    iget-object v3, v2, Lcom/google/android/gms/internal/wearable/zzcg;->zza:Lcom/google/android/gms/internal/wearable/zzel;

    .line 2
    invoke-virtual {v3}, Lcom/google/android/gms/internal/wearable/zzel;->isEmpty()Z

    move-result v3

    if-nez v3, :cond_0

    .line 3
    invoke-virtual {v2}, Lcom/google/android/gms/internal/wearable/zzcg;->zze()Ljava/util/Iterator;

    move-result-object v2

    .line 4
    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/util/Map$Entry;

    move-object v8, v2

    goto :goto_0

    :cond_0
    const/4 v8, 0x0

    :goto_0
    iget-object v9, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    sget-object v10, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    const v11, 0xfffff

    move v3, v11

    const/4 v2, 0x0

    const/4 v4, 0x0

    :goto_1
    array-length v5, v9

    if-ge v2, v5, :cond_8

    .line 5
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v5

    iget-object v13, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    invoke-static {v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result v14

    .line 6
    aget v15, v13, v2

    const/16 v16, 0x0

    const/16 v7, 0x11

    const/4 v12, 0x1

    if-gt v14, v7, :cond_3

    add-int/lit8 v7, v2, 0x2

    .line 7
    aget v7, v13, v7

    and-int v13, v7, v11

    if-eq v13, v3, :cond_2

    if-ne v13, v11, :cond_1

    const/4 v3, 0x0

    goto :goto_2

    :cond_1
    int-to-long v3, v13

    .line 8
    invoke-virtual {v10, v1, v3, v4}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v3

    :goto_2
    move v4, v3

    move v3, v13

    :cond_2
    ushr-int/lit8 v7, v7, 0x14

    shl-int v7, v12, v7

    move/from16 v17, v7

    move v7, v5

    move/from16 v5, v17

    goto :goto_3

    :cond_3
    move v7, v5

    const/4 v5, 0x0

    :goto_3
    if-nez v8, :cond_7

    and-int/2addr v7, v11

    int-to-long v11, v7

    packed-switch v14, :pswitch_data_0

    :cond_4
    :goto_4
    const/4 v14, 0x0

    goto/16 :goto_7

    .line 117
    :pswitch_0
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 118
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v7

    .line 119
    invoke-interface {v6, v15, v5, v7}, Lcom/google/android/gms/internal/wearable/zzfc;->zzq(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;)V

    goto :goto_4

    .line 120
    :pswitch_1
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 121
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzD(IJ)V

    goto :goto_4

    .line 122
    :pswitch_2
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 123
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v5

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzB(II)V

    goto :goto_4

    .line 124
    :pswitch_3
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 125
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzz(IJ)V

    goto :goto_4

    .line 126
    :pswitch_4
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 127
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v5

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzx(II)V

    goto :goto_4

    .line 128
    :pswitch_5
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 129
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v5

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzi(II)V

    goto :goto_4

    .line 130
    :pswitch_6
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 131
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v5

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzI(II)V

    goto :goto_4

    .line 132
    :pswitch_7
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 133
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/google/android/gms/internal/wearable/zzbp;

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzd(ILcom/google/android/gms/internal/wearable/zzbp;)V

    goto :goto_4

    .line 134
    :pswitch_8
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 135
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    .line 136
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v7

    invoke-interface {v6, v15, v5, v7}, Lcom/google/android/gms/internal/wearable/zzfc;->zzv(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;)V

    goto/16 :goto_4

    .line 137
    :pswitch_9
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 138
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    invoke-static {v15, v5, v6}, Lcom/google/android/gms/internal/wearable/zzdv;->zzO(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzfc;)V

    goto/16 :goto_4

    .line 139
    :pswitch_a
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 140
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzN(Ljava/lang/Object;J)Z

    move-result v5

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzb(IZ)V

    goto/16 :goto_4

    .line 141
    :pswitch_b
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 142
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v5

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzk(II)V

    goto/16 :goto_4

    .line 143
    :pswitch_c
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 144
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzm(IJ)V

    goto/16 :goto_4

    .line 145
    :pswitch_d
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 146
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzo(Ljava/lang/Object;J)I

    move-result v5

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzr(II)V

    goto/16 :goto_4

    .line 147
    :pswitch_e
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 148
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzK(IJ)V

    goto/16 :goto_4

    .line 149
    :pswitch_f
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 150
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzt(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzt(IJ)V

    goto/16 :goto_4

    .line 151
    :pswitch_10
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 152
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzn(Ljava/lang/Object;J)F

    move-result v5

    invoke-interface {v6, v15, v5}, Lcom/google/android/gms/internal/wearable/zzfc;->zzo(IF)V

    goto/16 :goto_4

    .line 153
    :pswitch_11
    invoke-direct {v0, v1, v15, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result v5

    if-eqz v5, :cond_4

    .line 154
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzdv;->zzm(Ljava/lang/Object;J)D

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzf(ID)V

    goto/16 :goto_4

    .line 155
    :pswitch_12
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    if-nez v5, :cond_5

    goto/16 :goto_4

    .line 202
    :cond_5
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzw(I)Ljava/lang/Object;

    move-result-object v1

    .line 203
    check-cast v1, Lcom/google/android/gms/internal/wearable/zzdl;

    .line 204
    throw v16

    .line 109
    :pswitch_13
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 110
    aget v5, v5, v2

    .line 111
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 112
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v11

    .line 113
    sget v12, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    if-eqz v7, :cond_4

    .line 114
    invoke-interface {v7}, Ljava/util/List;->isEmpty()Z

    move-result v12

    if-nez v12, :cond_4

    const/4 v12, 0x0

    .line 115
    :goto_5
    invoke-interface {v7}, Ljava/util/List;->size()I

    move-result v14

    if-ge v12, v14, :cond_4

    .line 116
    invoke-interface {v7, v12}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v14

    move-object v15, v6

    check-cast v15, Lcom/google/android/gms/internal/wearable/zzbx;

    invoke-virtual {v15, v5, v14, v11}, Lcom/google/android/gms/internal/wearable/zzbx;->zzq(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;)V

    add-int/lit8 v12, v12, 0x1

    goto :goto_5

    .line 106
    :pswitch_14
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 107
    aget v5, v5, v2

    .line 108
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    const/4 v14, 0x1

    .line 109
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzB(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_15
    const/4 v14, 0x1

    .line 103
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 104
    aget v5, v5, v2

    .line 105
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 106
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzA(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_16
    const/4 v14, 0x1

    .line 100
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 101
    aget v5, v5, v2

    .line 102
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 103
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzz(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_17
    const/4 v14, 0x1

    .line 97
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 98
    aget v5, v5, v2

    .line 99
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 100
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzy(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_18
    const/4 v14, 0x1

    .line 94
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 95
    aget v5, v5, v2

    .line 96
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 97
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzs(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_19
    const/4 v14, 0x1

    .line 91
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 92
    aget v5, v5, v2

    .line 93
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 94
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzC(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_1a
    const/4 v14, 0x1

    .line 88
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 89
    aget v5, v5, v2

    .line 90
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 91
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzq(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_1b
    const/4 v14, 0x1

    .line 85
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 86
    aget v5, v5, v2

    .line 87
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 88
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzt(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_1c
    const/4 v14, 0x1

    .line 82
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 83
    aget v5, v5, v2

    .line 84
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 85
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzu(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_1d
    const/4 v14, 0x1

    .line 79
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 80
    aget v5, v5, v2

    .line 81
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 82
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzw(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_1e
    const/4 v14, 0x1

    .line 76
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 77
    aget v5, v5, v2

    .line 78
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 79
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzD(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_1f
    const/4 v14, 0x1

    .line 73
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 74
    aget v5, v5, v2

    .line 75
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 76
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzx(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_20
    const/4 v14, 0x1

    .line 70
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 71
    aget v5, v5, v2

    .line 72
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 73
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzv(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    :pswitch_21
    const/4 v14, 0x1

    .line 67
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 68
    aget v5, v5, v2

    .line 69
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 70
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzr(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_4

    .line 64
    :pswitch_22
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 65
    aget v5, v5, v2

    .line 66
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    const/4 v14, 0x0

    .line 67
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzB(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_23
    const/4 v14, 0x0

    .line 61
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 62
    aget v5, v5, v2

    .line 63
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 64
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzA(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_24
    const/4 v14, 0x0

    .line 58
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 59
    aget v5, v5, v2

    .line 60
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 61
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzz(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_25
    const/4 v14, 0x0

    .line 55
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 56
    aget v5, v5, v2

    .line 57
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 58
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzy(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_26
    const/4 v14, 0x0

    .line 52
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 53
    aget v5, v5, v2

    .line 54
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 55
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzs(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_27
    const/4 v14, 0x0

    .line 49
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 50
    aget v5, v5, v2

    .line 51
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 52
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzC(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    .line 44
    :pswitch_28
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 45
    aget v5, v5, v2

    .line 46
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 47
    sget v11, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    if-eqz v7, :cond_4

    .line 48
    invoke-interface {v7}, Ljava/util/List;->isEmpty()Z

    move-result v11

    if-nez v11, :cond_4

    .line 49
    invoke-interface {v6, v5, v7}, Lcom/google/android/gms/internal/wearable/zzfc;->zze(ILjava/util/List;)V

    goto/16 :goto_4

    .line 37
    :pswitch_29
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 38
    aget v5, v5, v2

    .line 39
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 40
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v11

    .line 41
    sget v12, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    if-eqz v7, :cond_4

    .line 42
    invoke-interface {v7}, Ljava/util/List;->isEmpty()Z

    move-result v12

    if-nez v12, :cond_4

    const/4 v14, 0x0

    .line 43
    :goto_6
    invoke-interface {v7}, Ljava/util/List;->size()I

    move-result v12

    if-ge v14, v12, :cond_4

    .line 44
    invoke-interface {v7, v14}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v12

    move-object v15, v6

    check-cast v15, Lcom/google/android/gms/internal/wearable/zzbx;

    invoke-virtual {v15, v5, v12, v11}, Lcom/google/android/gms/internal/wearable/zzbx;->zzv(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;)V

    add-int/lit8 v14, v14, 0x1

    goto :goto_6

    .line 32
    :pswitch_2a
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 33
    aget v5, v5, v2

    .line 34
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 35
    sget v11, Lcom/google/android/gms/internal/wearable/zzef;->zza:I

    if-eqz v7, :cond_4

    .line 36
    invoke-interface {v7}, Ljava/util/List;->isEmpty()Z

    move-result v11

    if-nez v11, :cond_4

    .line 37
    invoke-interface {v6, v5, v7}, Lcom/google/android/gms/internal/wearable/zzfc;->zzH(ILjava/util/List;)V

    goto/16 :goto_4

    .line 29
    :pswitch_2b
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 30
    aget v5, v5, v2

    .line 31
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    const/4 v14, 0x0

    .line 32
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzq(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_2c
    const/4 v14, 0x0

    .line 26
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 27
    aget v5, v5, v2

    .line 28
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 29
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzt(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_2d
    const/4 v14, 0x0

    .line 23
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 24
    aget v5, v5, v2

    .line 25
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 26
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzu(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_2e
    const/4 v14, 0x0

    .line 20
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 21
    aget v5, v5, v2

    .line 22
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 23
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzw(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_2f
    const/4 v14, 0x0

    .line 17
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 18
    aget v5, v5, v2

    .line 19
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 20
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzD(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_30
    const/4 v14, 0x0

    .line 14
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 15
    aget v5, v5, v2

    .line 16
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 17
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzx(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_31
    const/4 v14, 0x0

    .line 11
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 12
    aget v5, v5, v2

    .line 13
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 14
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzv(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_32
    const/4 v14, 0x0

    .line 7
    iget-object v5, v0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    .line 9
    aget v5, v5, v2

    .line 10
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/util/List;

    .line 11
    invoke-static {v5, v7, v6, v14}, Lcom/google/android/gms/internal/wearable/zzef;->zzr(ILjava/util/List;Lcom/google/android/gms/internal/wearable/zzfc;Z)V

    goto/16 :goto_7

    :pswitch_33
    const/4 v14, 0x0

    .line 156
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 157
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v7

    .line 158
    invoke-interface {v6, v15, v5, v7}, Lcom/google/android/gms/internal/wearable/zzfc;->zzq(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;)V

    goto/16 :goto_7

    :pswitch_34
    const/4 v14, 0x0

    .line 159
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 160
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getLong(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzD(IJ)V

    goto/16 :goto_7

    :pswitch_35
    const/4 v14, 0x0

    .line 161
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 162
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v0

    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzB(II)V

    goto/16 :goto_7

    :pswitch_36
    const/4 v14, 0x0

    .line 163
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 164
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getLong(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzz(IJ)V

    goto/16 :goto_7

    :pswitch_37
    const/4 v14, 0x0

    .line 165
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 166
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v0

    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzx(II)V

    goto/16 :goto_7

    :pswitch_38
    const/4 v14, 0x0

    .line 167
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 168
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v0

    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzi(II)V

    goto/16 :goto_7

    :pswitch_39
    const/4 v14, 0x0

    .line 169
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 170
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v0

    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzI(II)V

    goto/16 :goto_7

    :pswitch_3a
    const/4 v14, 0x0

    .line 171
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 172
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzbp;

    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzd(ILcom/google/android/gms/internal/wearable/zzbp;)V

    goto/16 :goto_7

    :pswitch_3b
    const/4 v14, 0x0

    .line 173
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 174
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v5

    .line 175
    invoke-direct {v0, v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v7

    invoke-interface {v6, v15, v5, v7}, Lcom/google/android/gms/internal/wearable/zzfc;->zzv(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzed;)V

    goto/16 :goto_7

    :pswitch_3c
    const/4 v14, 0x0

    .line 176
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 177
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getObject(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v0

    invoke-static {v15, v0, v6}, Lcom/google/android/gms/internal/wearable/zzdv;->zzO(ILjava/lang/Object;Lcom/google/android/gms/internal/wearable/zzfc;)V

    goto/16 :goto_7

    :pswitch_3d
    const/4 v14, 0x0

    .line 178
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 179
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzew;->zzw(Ljava/lang/Object;J)Z

    move-result v0

    .line 180
    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzb(IZ)V

    goto :goto_7

    :pswitch_3e
    const/4 v14, 0x0

    .line 181
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 182
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v0

    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzk(II)V

    goto :goto_7

    :pswitch_3f
    const/4 v14, 0x0

    .line 183
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 184
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getLong(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzm(IJ)V

    goto :goto_7

    :pswitch_40
    const/4 v14, 0x0

    .line 185
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 186
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v0

    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzr(II)V

    goto :goto_7

    :pswitch_41
    const/4 v14, 0x0

    .line 187
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 188
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getLong(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzK(IJ)V

    goto :goto_7

    :pswitch_42
    const/4 v14, 0x0

    .line 189
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 190
    invoke-virtual {v10, v1, v11, v12}, Lsun/misc/Unsafe;->getLong(Ljava/lang/Object;J)J

    move-result-wide v11

    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzt(IJ)V

    goto :goto_7

    :pswitch_43
    const/4 v14, 0x0

    .line 191
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 192
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzew;->zzb(Ljava/lang/Object;J)F

    move-result v0

    .line 193
    invoke-interface {v6, v15, v0}, Lcom/google/android/gms/internal/wearable/zzfc;->zzo(IF)V

    goto :goto_7

    :pswitch_44
    const/4 v14, 0x0

    .line 194
    invoke-direct/range {v0 .. v5}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result v5

    if-eqz v5, :cond_6

    .line 195
    invoke-static {v1, v11, v12}, Lcom/google/android/gms/internal/wearable/zzew;->zza(Ljava/lang/Object;J)D

    move-result-wide v11

    .line 196
    invoke-interface {v6, v15, v11, v12}, Lcom/google/android/gms/internal/wearable/zzfc;->zzf(ID)V

    :cond_6
    :goto_7
    add-int/lit8 v2, v2, 0x3

    const v11, 0xfffff

    move-object/from16 v0, p0

    goto/16 :goto_1

    .line 205
    :cond_7
    invoke-interface {v8}, Ljava/util/Map$Entry;->getKey()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzcm;

    .line 206
    throw v16

    :cond_8
    const/16 v16, 0x0

    if-nez v8, :cond_9

    .line 197
    move-object v0, v1

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzco;

    iget-object v0, v0, Lcom/google/android/gms/internal/wearable/zzco;->zzc:Lcom/google/android/gms/internal/wearable/zzeq;

    .line 198
    move-object v1, v0

    check-cast v1, Lcom/google/android/gms/internal/wearable/zzeq;

    .line 199
    invoke-virtual {v0, v6}, Lcom/google/android/gms/internal/wearable/zzeq;->zzl(Lcom/google/android/gms/internal/wearable/zzfc;)V

    return-void

    .line 200
    :cond_9
    invoke-interface {v8}, Ljava/util/Map$Entry;->getKey()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzcm;

    .line 201
    throw v16

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_44
        :pswitch_43
        :pswitch_42
        :pswitch_41
        :pswitch_40
        :pswitch_3f
        :pswitch_3e
        :pswitch_3d
        :pswitch_3c
        :pswitch_3b
        :pswitch_3a
        :pswitch_39
        :pswitch_38
        :pswitch_37
        :pswitch_36
        :pswitch_35
        :pswitch_34
        :pswitch_33
        :pswitch_32
        :pswitch_31
        :pswitch_30
        :pswitch_2f
        :pswitch_2e
        :pswitch_2d
        :pswitch_2c
        :pswitch_2b
        :pswitch_2a
        :pswitch_29
        :pswitch_28
        :pswitch_27
        :pswitch_26
        :pswitch_25
        :pswitch_24
        :pswitch_23
        :pswitch_22
        :pswitch_21
        :pswitch_20
        :pswitch_1f
        :pswitch_1e
        :pswitch_1d
        :pswitch_1c
        :pswitch_1b
        :pswitch_1a
        :pswitch_19
        :pswitch_18
        :pswitch_17
        :pswitch_16
        :pswitch_15
        :pswitch_14
        :pswitch_13
        :pswitch_12
        :pswitch_11
        :pswitch_10
        :pswitch_f
        :pswitch_e
        :pswitch_d
        :pswitch_c
        :pswitch_b
        :pswitch_a
        :pswitch_9
        :pswitch_8
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method public final zzj(Ljava/lang/Object;Ljava/lang/Object;)Z
    .locals 7

    const/4 v0, 0x0

    move v1, v0

    .line 1
    :goto_0
    iget-object v2, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    array-length v2, v2

    if-ge v1, v2, :cond_2

    invoke-direct {p0, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v2

    const v3, 0xfffff

    and-int v4, v2, v3

    invoke-static {v2}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result v2

    int-to-long v4, v4

    packed-switch v2, :pswitch_data_0

    goto/16 :goto_3

    .line 2
    :pswitch_0
    invoke-direct {p0, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzp(I)I

    move-result v2

    and-int/2addr v2, v3

    int-to-long v2, v2

    .line 3
    invoke-static {p1, v2, v3}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v6

    .line 4
    invoke-static {p2, v2, v3}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    if-ne v6, v2, :cond_0

    .line 5
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    .line 6
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzef;->zzE(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_1

    goto/16 :goto_2

    .line 7
    :pswitch_1
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    .line 8
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzef;->zzE(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v2

    goto :goto_1

    .line 9
    :pswitch_2
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    .line 10
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzef;->zzE(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v2

    :goto_1
    if-nez v2, :cond_1

    goto/16 :goto_2

    .line 11
    :pswitch_3
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 12
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    .line 13
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzef;->zzE(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_0

    goto/16 :goto_3

    .line 14
    :pswitch_4
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 15
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v4

    cmp-long v2, v2, v4

    if-nez v2, :cond_0

    goto/16 :goto_3

    .line 16
    :pswitch_5
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 17
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v3

    if-ne v2, v3, :cond_0

    goto/16 :goto_3

    .line 18
    :pswitch_6
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 19
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v4

    cmp-long v2, v2, v4

    if-nez v2, :cond_0

    goto/16 :goto_3

    .line 20
    :pswitch_7
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 21
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v3

    if-ne v2, v3, :cond_0

    goto/16 :goto_3

    .line 22
    :pswitch_8
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 23
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v3

    if-ne v2, v3, :cond_0

    goto/16 :goto_3

    .line 24
    :pswitch_9
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 25
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v3

    if-ne v2, v3, :cond_0

    goto/16 :goto_3

    .line 26
    :pswitch_a
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 27
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    .line 28
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzef;->zzE(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_0

    goto/16 :goto_3

    .line 29
    :pswitch_b
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 30
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    .line 31
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzef;->zzE(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_0

    goto/16 :goto_3

    .line 32
    :pswitch_c
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 33
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object v3

    .line 34
    invoke-static {v2, v3}, Lcom/google/android/gms/internal/wearable/zzef;->zzE(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_0

    goto/16 :goto_3

    .line 35
    :pswitch_d
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 36
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzw(Ljava/lang/Object;J)Z

    move-result v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzw(Ljava/lang/Object;J)Z

    move-result v3

    if-ne v2, v3, :cond_0

    goto/16 :goto_3

    .line 37
    :pswitch_e
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 38
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v3

    if-ne v2, v3, :cond_0

    goto/16 :goto_3

    .line 39
    :pswitch_f
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 40
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v4

    cmp-long v2, v2, v4

    if-nez v2, :cond_0

    goto/16 :goto_3

    .line 41
    :pswitch_10
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 42
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzc(Ljava/lang/Object;J)I

    move-result v3

    if-ne v2, v3, :cond_0

    goto :goto_3

    .line 43
    :pswitch_11
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 44
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v4

    cmp-long v2, v2, v4

    if-nez v2, :cond_0

    goto :goto_3

    .line 45
    :pswitch_12
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 46
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v2

    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzd(Ljava/lang/Object;J)J

    move-result-wide v4

    cmp-long v2, v2, v4

    if-nez v2, :cond_0

    goto :goto_3

    .line 47
    :pswitch_13
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 48
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzb(Ljava/lang/Object;J)F

    move-result v2

    invoke-static {v2}, Ljava/lang/Float;->floatToIntBits(F)I

    move-result v2

    .line 49
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zzb(Ljava/lang/Object;J)F

    move-result v3

    invoke-static {v3}, Ljava/lang/Float;->floatToIntBits(F)I

    move-result v3

    if-ne v2, v3, :cond_0

    goto :goto_3

    .line 50
    :pswitch_14
    invoke-direct {p0, p1, p2, v1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzH(Ljava/lang/Object;Ljava/lang/Object;I)Z

    move-result v2

    if-eqz v2, :cond_0

    .line 51
    invoke-static {p1, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zza(Ljava/lang/Object;J)D

    move-result-wide v2

    invoke-static {v2, v3}, Ljava/lang/Double;->doubleToLongBits(D)J

    move-result-wide v2

    .line 52
    invoke-static {p2, v4, v5}, Lcom/google/android/gms/internal/wearable/zzew;->zza(Ljava/lang/Object;J)D

    move-result-wide v4

    invoke-static {v4, v5}, Ljava/lang/Double;->doubleToLongBits(D)J

    move-result-wide v4

    cmp-long v2, v2, v4

    if-nez v2, :cond_0

    goto :goto_3

    :cond_0
    :goto_2
    return v0

    :cond_1
    :goto_3
    add-int/lit8 v1, v1, 0x3

    goto/16 :goto_0

    .line 53
    :cond_2
    move-object v1, p1

    check-cast v1, Lcom/google/android/gms/internal/wearable/zzco;

    iget-object v1, v1, Lcom/google/android/gms/internal/wearable/zzco;->zzc:Lcom/google/android/gms/internal/wearable/zzeq;

    .line 54
    move-object v2, p2

    check-cast v2, Lcom/google/android/gms/internal/wearable/zzco;

    iget-object v2, v2, Lcom/google/android/gms/internal/wearable/zzco;->zzc:Lcom/google/android/gms/internal/wearable/zzeq;

    .line 55
    invoke-virtual {v1, v2}, Ljava/lang/Object;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_3

    return v0

    :cond_3
    iget-boolean v0, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    if-eqz v0, :cond_4

    .line 56
    check-cast p1, Lcom/google/android/gms/internal/wearable/zzcl;

    iget-object p1, p1, Lcom/google/android/gms/internal/wearable/zzcl;->zzb:Lcom/google/android/gms/internal/wearable/zzcg;

    .line 57
    check-cast p2, Lcom/google/android/gms/internal/wearable/zzcl;

    iget-object p2, p2, Lcom/google/android/gms/internal/wearable/zzcl;->zzb:Lcom/google/android/gms/internal/wearable/zzcg;

    .line 58
    invoke-virtual {p1, p2}, Lcom/google/android/gms/internal/wearable/zzcg;->equals(Ljava/lang/Object;)Z

    move-result p1

    return p1

    :cond_4
    const/4 p1, 0x1

    return p1

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_14
        :pswitch_13
        :pswitch_12
        :pswitch_11
        :pswitch_10
        :pswitch_f
        :pswitch_e
        :pswitch_d
        :pswitch_c
        :pswitch_b
        :pswitch_a
        :pswitch_9
        :pswitch_8
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_2
        :pswitch_1
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
        :pswitch_0
    .end packed-switch
.end method

.method public final zzk(Ljava/lang/Object;)Z
    .locals 14

    const/4 v0, 0x0

    const v1, 0xfffff

    move v2, v0

    move v4, v2

    move v3, v1

    .line 1
    :goto_0
    iget v5, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzj:I

    const/4 v6, 0x1

    if-ge v2, v5, :cond_b

    iget-object v5, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzi:[I

    iget-object v7, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    aget v10, v5, v2

    .line 2
    aget v5, v7, v10

    .line 3
    invoke-direct {p0, v10}, Lcom/google/android/gms/internal/wearable/zzdv;->zzs(I)I

    move-result v7

    iget-object v8, p0, Lcom/google/android/gms/internal/wearable/zzdv;->zzc:[I

    add-int/lit8 v9, v10, 0x2

    .line 4
    aget v8, v8, v9

    and-int v9, v8, v1

    ushr-int/lit8 v8, v8, 0x14

    shl-int v13, v6, v8

    if-eq v9, v3, :cond_1

    if-eq v9, v1, :cond_0

    int-to-long v3, v9

    sget-object v6, Lcom/google/android/gms/internal/wearable/zzdv;->zzb:Lsun/misc/Unsafe;

    .line 5
    invoke-virtual {v6, p1, v3, v4}, Lsun/misc/Unsafe;->getInt(Ljava/lang/Object;J)I

    move-result v4

    :cond_0
    move v12, v4

    move v11, v9

    goto :goto_1

    :cond_1
    move v11, v3

    move v12, v4

    :goto_1
    const/high16 v3, 0x10000000

    and-int/2addr v3, v7

    move-object v8, p0

    move-object v9, p1

    if-eqz v3, :cond_3

    .line 6
    invoke-direct/range {v8 .. v13}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result p1

    if-eqz p1, :cond_2

    goto :goto_2

    :cond_2
    return v0

    :cond_3
    :goto_2
    invoke-static {v7}, Lcom/google/android/gms/internal/wearable/zzdv;->zzr(I)I

    move-result p1

    const/16 v3, 0x9

    if-eq p1, v3, :cond_9

    const/16 v3, 0x11

    if-eq p1, v3, :cond_9

    const/16 v3, 0x1b

    if-eq p1, v3, :cond_7

    const/16 v3, 0x3c

    if-eq p1, v3, :cond_6

    const/16 v3, 0x44

    if-eq p1, v3, :cond_6

    const/16 v3, 0x31

    if-eq p1, v3, :cond_7

    const/16 v3, 0x32

    if-eq p1, v3, :cond_4

    goto :goto_4

    :cond_4
    and-int p1, v7, v1

    int-to-long v3, p1

    .line 13
    invoke-static {v9, v3, v4}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p1

    .line 14
    check-cast p1, Lcom/google/android/gms/internal/wearable/zzdm;

    .line 15
    invoke-interface {p1}, Ljava/util/Map;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_5

    goto :goto_4

    .line 20
    :cond_5
    invoke-direct {p0, v10}, Lcom/google/android/gms/internal/wearable/zzdv;->zzw(I)Ljava/lang/Object;

    move-result-object p1

    .line 21
    check-cast p1, Lcom/google/android/gms/internal/wearable/zzdl;

    const/4 p1, 0x0

    .line 22
    throw p1

    .line 16
    :cond_6
    invoke-direct {p0, v9, v5, v10}, Lcom/google/android/gms/internal/wearable/zzdv;->zzM(Ljava/lang/Object;II)Z

    move-result p1

    if-eqz p1, :cond_a

    .line 17
    invoke-direct {p0, v10}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object p1

    invoke-static {v9, v7, p1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzK(Ljava/lang/Object;ILcom/google/android/gms/internal/wearable/zzed;)Z

    move-result p1

    if-nez p1, :cond_a

    return v0

    :cond_7
    and-int p1, v7, v1

    int-to-long v3, p1

    .line 7
    invoke-static {v9, v3, v4}, Lcom/google/android/gms/internal/wearable/zzew;->zzf(Ljava/lang/Object;J)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Ljava/util/List;

    .line 8
    invoke-interface {p1}, Ljava/util/List;->isEmpty()Z

    move-result v3

    if-nez v3, :cond_a

    .line 9
    invoke-direct {p0, v10}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object v3

    move v4, v0

    .line 10
    :goto_3
    invoke-interface {p1}, Ljava/util/List;->size()I

    move-result v5

    if-ge v4, v5, :cond_a

    .line 11
    invoke-interface {p1, v4}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v5

    .line 12
    invoke-interface {v3, v5}, Lcom/google/android/gms/internal/wearable/zzed;->zzk(Ljava/lang/Object;)Z

    move-result v5

    if-nez v5, :cond_8

    return v0

    :cond_8
    add-int/lit8 v4, v4, 0x1

    goto :goto_3

    .line 18
    :cond_9
    invoke-direct/range {v8 .. v13}, Lcom/google/android/gms/internal/wearable/zzdv;->zzJ(Ljava/lang/Object;IIII)Z

    move-result p1

    if-eqz p1, :cond_a

    .line 19
    invoke-direct {p0, v10}, Lcom/google/android/gms/internal/wearable/zzdv;->zzv(I)Lcom/google/android/gms/internal/wearable/zzed;

    move-result-object p1

    invoke-static {v9, v7, p1}, Lcom/google/android/gms/internal/wearable/zzdv;->zzK(Ljava/lang/Object;ILcom/google/android/gms/internal/wearable/zzed;)Z

    move-result p1

    if-nez p1, :cond_a

    return v0

    :cond_a
    :goto_4
    add-int/lit8 v2, v2, 0x1

    move-object p1, v9

    move v3, v11

    move v4, v12

    goto/16 :goto_0

    :cond_b
    move-object v8, p0

    move-object v9, p1

    iget-boolean p1, v8, Lcom/google/android/gms/internal/wearable/zzdv;->zzh:Z

    if-eqz p1, :cond_c

    .line 23
    move-object p1, v9

    check-cast p1, Lcom/google/android/gms/internal/wearable/zzcl;

    iget-object p1, p1, Lcom/google/android/gms/internal/wearable/zzcl;->zzb:Lcom/google/android/gms/internal/wearable/zzcg;

    .line 24
    invoke-virtual {p1}, Lcom/google/android/gms/internal/wearable/zzcg;->zzh()Z

    move-result p1

    if-nez p1, :cond_c

    return v0

    :cond_c
    return v6
.end method
