.class public final Lcom/google/android/gms/internal/wearable/zzae;
.super Lcom/google/android/gms/internal/wearable/zzco;
.source "com.google.android.gms:play-services-wearable@@19.0.0"

# interfaces
.implements Lcom/google/android/gms/internal/wearable/zzdt;


# static fields
.field private static final zzb:Lcom/google/android/gms/internal/wearable/zzae;


# instance fields
.field private zzd:I

.field private zze:I

.field private zzf:Lcom/google/android/gms/internal/wearable/zzad;

.field private zzg:B


# direct methods
.method static constructor <clinit>()V
    .locals 2

    .line 1
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzae;

    invoke-direct {v0}, Lcom/google/android/gms/internal/wearable/zzae;-><init>()V

    sput-object v0, Lcom/google/android/gms/internal/wearable/zzae;->zzb:Lcom/google/android/gms/internal/wearable/zzae;

    const-class v1, Lcom/google/android/gms/internal/wearable/zzae;

    invoke-static {v1, v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzaa(Ljava/lang/Class;Lcom/google/android/gms/internal/wearable/zzco;)V

    return-void
.end method

.method private constructor <init>()V
    .locals 1

    .line 1
    invoke-direct {p0}, Lcom/google/android/gms/internal/wearable/zzco;-><init>()V

    const/4 v0, 0x2

    iput-byte v0, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzg:B

    const/4 v0, 0x1

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzae;->zze:I

    return-void
.end method

.method public static zza()Lcom/google/android/gms/internal/wearable/zzz;
    .locals 1

    .line 1
    sget-object v0, Lcom/google/android/gms/internal/wearable/zzae;->zzb:Lcom/google/android/gms/internal/wearable/zzae;

    invoke-virtual {v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzN()Lcom/google/android/gms/internal/wearable/zzck;

    move-result-object v0

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzz;

    return-object v0
.end method

.method static bridge synthetic zzc()Lcom/google/android/gms/internal/wearable/zzae;
    .locals 1

    sget-object v0, Lcom/google/android/gms/internal/wearable/zzae;->zzb:Lcom/google/android/gms/internal/wearable/zzae;

    return-object v0
.end method

.method public static zzd()Lcom/google/android/gms/internal/wearable/zzae;
    .locals 1

    sget-object v0, Lcom/google/android/gms/internal/wearable/zzae;->zzb:Lcom/google/android/gms/internal/wearable/zzae;

    return-object v0
.end method

.method static synthetic zze(Lcom/google/android/gms/internal/wearable/zzae;Lcom/google/android/gms/internal/wearable/zzad;)V
    .locals 0

    .line 1
    invoke-virtual {p1}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    iput-object p1, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzf:Lcom/google/android/gms/internal/wearable/zzad;

    iget p1, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzd:I

    or-int/lit8 p1, p1, 0x2

    iput p1, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzd:I

    return-void
.end method

.method static synthetic zzg(Lcom/google/android/gms/internal/wearable/zzae;I)V
    .locals 0

    iput p1, p0, Lcom/google/android/gms/internal/wearable/zzae;->zze:I

    iget p1, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzd:I

    or-int/lit8 p1, p1, 0x1

    iput p1, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzd:I

    return-void
.end method


# virtual methods
.method protected final zzG(ILjava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    .locals 1

    add-int/lit8 p1, p1, -0x1

    if-eqz p1, :cond_5

    const/4 p3, 0x2

    if-eq p1, p3, :cond_4

    const/4 p3, 0x3

    if-eq p1, p3, :cond_3

    const/4 p3, 0x4

    const/4 v0, 0x0

    if-eq p1, p3, :cond_2

    const/4 p3, 0x5

    if-eq p1, p3, :cond_1

    if-nez p2, :cond_0

    const/4 p1, 0x0

    goto :goto_0

    :cond_0
    const/4 p1, 0x1

    .line 2
    :goto_0
    iput-byte p1, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzg:B

    return-object v0

    .line 1
    :cond_1
    sget-object p1, Lcom/google/android/gms/internal/wearable/zzae;->zzb:Lcom/google/android/gms/internal/wearable/zzae;

    return-object p1

    :cond_2
    new-instance p1, Lcom/google/android/gms/internal/wearable/zzz;

    .line 3
    invoke-direct {p1, v0}, Lcom/google/android/gms/internal/wearable/zzz;-><init>(Lcom/google/android/gms/internal/wearable/zzag;)V

    return-object p1

    :cond_3
    new-instance p1, Lcom/google/android/gms/internal/wearable/zzae;

    invoke-direct {p1}, Lcom/google/android/gms/internal/wearable/zzae;-><init>()V

    return-object p1

    .line 2
    :cond_4
    sget-object p1, Lcom/google/android/gms/internal/wearable/zzaa;->zza:Lcom/google/android/gms/internal/wearable/zzcr;

    const-string p2, "zzf"

    const-string p3, "zzd"

    const-string v0, "zze"

    filled-new-array {p3, v0, p1, p2}, [Ljava/lang/Object;

    move-result-object p1

    sget-object p2, Lcom/google/android/gms/internal/wearable/zzae;->zzb:Lcom/google/android/gms/internal/wearable/zzae;

    const-string p3, "\u0001\u0002\u0000\u0001\u0001\u0002\u0002\u0000\u0000\u0002\u0001\u1d0c\u0000\u0002\u1409\u0001"

    invoke-static {p2, p3, p1}, Lcom/google/android/gms/internal/wearable/zzae;->zzX(Lcom/google/android/gms/internal/wearable/zzds;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object p1

    return-object p1

    :cond_5
    iget-byte p1, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzg:B

    .line 1
    invoke-static {p1}, Ljava/lang/Byte;->valueOf(B)Ljava/lang/Byte;

    move-result-object p1

    return-object p1
.end method

.method public final zzb()Lcom/google/android/gms/internal/wearable/zzad;
    .locals 1

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzae;->zzf:Lcom/google/android/gms/internal/wearable/zzad;

    if-nez v0, :cond_0

    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzad;->zzj()Lcom/google/android/gms/internal/wearable/zzad;

    move-result-object v0

    :cond_0
    return-object v0
.end method

.method public final zzf()I
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzae;->zze:I

    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzab;->zza(I)I

    move-result v0

    if-nez v0, :cond_0

    const/4 v0, 0x1

    :cond_0
    return v0
.end method
