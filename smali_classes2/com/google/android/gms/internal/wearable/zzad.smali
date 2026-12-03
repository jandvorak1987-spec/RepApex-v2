.class public final Lcom/google/android/gms/internal/wearable/zzad;
.super Lcom/google/android/gms/internal/wearable/zzco;
.source "com.google.android.gms:play-services-wearable@@19.0.0"

# interfaces
.implements Lcom/google/android/gms/internal/wearable/zzdt;


# static fields
.field private static final zzb:Lcom/google/android/gms/internal/wearable/zzad;


# instance fields
.field private zzd:I

.field private zze:Lcom/google/android/gms/internal/wearable/zzbp;

.field private zzf:Ljava/lang/String;

.field private zzg:D

.field private zzh:F

.field private zzi:J

.field private zzj:I

.field private zzk:I

.field private zzl:Z

.field private zzm:Lcom/google/android/gms/internal/wearable/zzcu;

.field private zzn:Lcom/google/android/gms/internal/wearable/zzcu;

.field private zzo:Lcom/google/android/gms/internal/wearable/zzcu;

.field private zzp:Lcom/google/android/gms/internal/wearable/zzct;

.field private zzq:Lcom/google/android/gms/internal/wearable/zzcs;

.field private zzr:J

.field private zzs:B


# direct methods
.method static constructor <clinit>()V
    .locals 2

    .line 1
    new-instance v0, Lcom/google/android/gms/internal/wearable/zzad;

    invoke-direct {v0}, Lcom/google/android/gms/internal/wearable/zzad;-><init>()V

    sput-object v0, Lcom/google/android/gms/internal/wearable/zzad;->zzb:Lcom/google/android/gms/internal/wearable/zzad;

    const-class v1, Lcom/google/android/gms/internal/wearable/zzad;

    .line 2
    invoke-static {v1, v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzaa(Ljava/lang/Class;Lcom/google/android/gms/internal/wearable/zzco;)V

    return-void
.end method

.method private constructor <init>()V
    .locals 1

    .line 1
    invoke-direct {p0}, Lcom/google/android/gms/internal/wearable/zzco;-><init>()V

    const/4 v0, 0x2

    iput-byte v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzs:B

    .line 2
    sget-object v0, Lcom/google/android/gms/internal/wearable/zzbp;->zzb:Lcom/google/android/gms/internal/wearable/zzbp;

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zze:Lcom/google/android/gms/internal/wearable/zzbp;

    const-string v0, ""

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzf:Ljava/lang/String;

    .line 3
    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzad;->zzU()Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzm:Lcom/google/android/gms/internal/wearable/zzcu;

    .line 4
    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzad;->zzU()Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzn:Lcom/google/android/gms/internal/wearable/zzcu;

    .line 5
    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzco;->zzU()Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzo:Lcom/google/android/gms/internal/wearable/zzcu;

    .line 6
    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzad;->zzT()Lcom/google/android/gms/internal/wearable/zzct;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzp:Lcom/google/android/gms/internal/wearable/zzct;

    .line 7
    invoke-static {}, Lcom/google/android/gms/internal/wearable/zzad;->zzS()Lcom/google/android/gms/internal/wearable/zzcs;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzq:Lcom/google/android/gms/internal/wearable/zzcs;

    return-void
.end method

.method static synthetic zzA(Lcom/google/android/gms/internal/wearable/zzad;D)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit8 v0, v0, 0x4

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput-wide p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzg:D

    return-void
.end method

.method static synthetic zzB(Lcom/google/android/gms/internal/wearable/zzad;F)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit8 v0, v0, 0x8

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzh:F

    return-void
.end method

.method static synthetic zzC(Lcom/google/android/gms/internal/wearable/zzad;I)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit8 v0, v0, 0x20

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzj:I

    return-void
.end method

.method static synthetic zzD(Lcom/google/android/gms/internal/wearable/zzad;J)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit8 v0, v0, 0x10

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput-wide p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzi:J

    return-void
.end method

.method static synthetic zzE(Lcom/google/android/gms/internal/wearable/zzad;Ljava/lang/String;)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit8 v0, v0, 0x2

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput-object p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzf:Ljava/lang/String;

    return-void
.end method

.method public static zzh()Lcom/google/android/gms/internal/wearable/zzac;
    .locals 1

    .line 1
    sget-object v0, Lcom/google/android/gms/internal/wearable/zzad;->zzb:Lcom/google/android/gms/internal/wearable/zzad;

    invoke-virtual {v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzN()Lcom/google/android/gms/internal/wearable/zzck;

    move-result-object v0

    check-cast v0, Lcom/google/android/gms/internal/wearable/zzac;

    return-object v0
.end method

.method static bridge synthetic zzi()Lcom/google/android/gms/internal/wearable/zzad;
    .locals 1

    sget-object v0, Lcom/google/android/gms/internal/wearable/zzad;->zzb:Lcom/google/android/gms/internal/wearable/zzad;

    return-object v0
.end method

.method public static zzj()Lcom/google/android/gms/internal/wearable/zzad;
    .locals 1

    sget-object v0, Lcom/google/android/gms/internal/wearable/zzad;->zzb:Lcom/google/android/gms/internal/wearable/zzad;

    return-object v0
.end method

.method static synthetic zzr(Lcom/google/android/gms/internal/wearable/zzad;Ljava/lang/Iterable;)V
    .locals 2

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzm:Lcom/google/android/gms/internal/wearable/zzcu;

    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzcu;->zzc()Z

    move-result v1

    if-nez v1, :cond_0

    .line 2
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzV(Lcom/google/android/gms/internal/wearable/zzcu;)Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzm:Lcom/google/android/gms/internal/wearable/zzcu;

    :cond_0
    iget-object p0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzm:Lcom/google/android/gms/internal/wearable/zzcu;

    .line 3
    invoke-static {p1, p0}, Lcom/google/android/gms/internal/wearable/zzba;->zzJ(Ljava/lang/Iterable;Ljava/util/List;)V

    return-void
.end method

.method static synthetic zzs(Lcom/google/android/gms/internal/wearable/zzad;Ljava/lang/Iterable;)V
    .locals 2

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzq:Lcom/google/android/gms/internal/wearable/zzcs;

    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzcs;->zzc()Z

    move-result v1

    if-nez v1, :cond_0

    .line 2
    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzcs;->size()I

    move-result v1

    add-int/2addr v1, v1

    .line 3
    invoke-interface {v0, v1}, Lcom/google/android/gms/internal/wearable/zzcs;->zzg(I)Lcom/google/android/gms/internal/wearable/zzcs;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzq:Lcom/google/android/gms/internal/wearable/zzcs;

    :cond_0
    iget-object p0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzq:Lcom/google/android/gms/internal/wearable/zzcs;

    .line 4
    invoke-static {p1, p0}, Lcom/google/android/gms/internal/wearable/zzba;->zzJ(Ljava/lang/Iterable;Ljava/util/List;)V

    return-void
.end method

.method static synthetic zzt(Lcom/google/android/gms/internal/wearable/zzad;Ljava/lang/Iterable;)V
    .locals 2

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzp:Lcom/google/android/gms/internal/wearable/zzct;

    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzct;->zzc()Z

    move-result v1

    if-nez v1, :cond_0

    .line 2
    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzct;->size()I

    move-result v1

    add-int/2addr v1, v1

    .line 3
    invoke-interface {v0, v1}, Lcom/google/android/gms/internal/wearable/zzct;->zza(I)Lcom/google/android/gms/internal/wearable/zzct;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzp:Lcom/google/android/gms/internal/wearable/zzct;

    :cond_0
    iget-object p0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzp:Lcom/google/android/gms/internal/wearable/zzct;

    .line 4
    invoke-static {p1, p0}, Lcom/google/android/gms/internal/wearable/zzba;->zzJ(Ljava/lang/Iterable;Ljava/util/List;)V

    return-void
.end method

.method static synthetic zzu(Lcom/google/android/gms/internal/wearable/zzad;Ljava/lang/Iterable;)V
    .locals 2

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzo:Lcom/google/android/gms/internal/wearable/zzcu;

    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzcu;->zzc()Z

    move-result v1

    if-nez v1, :cond_0

    .line 2
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzV(Lcom/google/android/gms/internal/wearable/zzcu;)Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzo:Lcom/google/android/gms/internal/wearable/zzcu;

    :cond_0
    iget-object p0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzo:Lcom/google/android/gms/internal/wearable/zzcu;

    .line 3
    invoke-static {p1, p0}, Lcom/google/android/gms/internal/wearable/zzba;->zzJ(Ljava/lang/Iterable;Ljava/util/List;)V

    return-void
.end method

.method static synthetic zzv(Lcom/google/android/gms/internal/wearable/zzad;Lcom/google/android/gms/internal/wearable/zzae;)V
    .locals 2

    .line 1
    invoke-virtual {p1}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzn:Lcom/google/android/gms/internal/wearable/zzcu;

    .line 2
    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzcu;->zzc()Z

    move-result v1

    if-nez v1, :cond_0

    .line 3
    invoke-static {v0}, Lcom/google/android/gms/internal/wearable/zzco;->zzV(Lcom/google/android/gms/internal/wearable/zzcu;)Lcom/google/android/gms/internal/wearable/zzcu;

    move-result-object v0

    iput-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzn:Lcom/google/android/gms/internal/wearable/zzcu;

    :cond_0
    iget-object p0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzn:Lcom/google/android/gms/internal/wearable/zzcu;

    .line 4
    invoke-interface {p0, p1}, Lcom/google/android/gms/internal/wearable/zzcu;->add(Ljava/lang/Object;)Z

    return-void
.end method

.method static synthetic zzw(Lcom/google/android/gms/internal/wearable/zzad;J)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit16 v0, v0, 0x100

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput-wide p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzr:J

    return-void
.end method

.method static synthetic zzx(Lcom/google/android/gms/internal/wearable/zzad;Z)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit16 v0, v0, 0x80

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput-boolean p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzl:Z

    return-void
.end method

.method static synthetic zzy(Lcom/google/android/gms/internal/wearable/zzad;I)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit8 v0, v0, 0x40

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzk:I

    return-void
.end method

.method static synthetic zzz(Lcom/google/android/gms/internal/wearable/zzad;Lcom/google/android/gms/internal/wearable/zzbp;)V
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    or-int/lit8 v0, v0, 0x1

    iput v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzd:I

    iput-object p1, p0, Lcom/google/android/gms/internal/wearable/zzad;->zze:Lcom/google/android/gms/internal/wearable/zzbp;

    return-void
.end method


# virtual methods
.method public final zzF()Z
    .locals 1

    iget-boolean v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzl:Z

    return v0
.end method

.method protected final zzG(ILjava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    .locals 19

    move-object/from16 v0, p0

    add-int/lit8 v1, p1, -0x1

    if-eqz v1, :cond_5

    const/4 v2, 0x2

    if-eq v1, v2, :cond_4

    const/4 v2, 0x3

    if-eq v1, v2, :cond_3

    const/4 v2, 0x4

    const/4 v3, 0x0

    if-eq v1, v2, :cond_2

    const/4 v2, 0x5

    if-eq v1, v2, :cond_1

    if-nez p2, :cond_0

    const/4 v1, 0x0

    goto :goto_0

    :cond_0
    const/4 v1, 0x1

    .line 2
    :goto_0
    iput-byte v1, v0, Lcom/google/android/gms/internal/wearable/zzad;->zzs:B

    return-object v3

    .line 1
    :cond_1
    sget-object v1, Lcom/google/android/gms/internal/wearable/zzad;->zzb:Lcom/google/android/gms/internal/wearable/zzad;

    return-object v1

    :cond_2
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzac;

    .line 3
    invoke-direct {v1, v3}, Lcom/google/android/gms/internal/wearable/zzac;-><init>(Lcom/google/android/gms/internal/wearable/zzag;)V

    return-object v1

    :cond_3
    new-instance v1, Lcom/google/android/gms/internal/wearable/zzad;

    .line 4
    invoke-direct {v1}, Lcom/google/android/gms/internal/wearable/zzad;-><init>()V

    return-object v1

    .line 2
    :cond_4
    const-class v12, Lcom/google/android/gms/internal/wearable/zzaf;

    const-class v14, Lcom/google/android/gms/internal/wearable/zzae;

    const-string v17, "zzr"

    const-string v18, "zzq"

    const-string v2, "zzd"

    const-string v3, "zze"

    const-string v4, "zzf"

    const-string v5, "zzg"

    const-string v6, "zzh"

    const-string v7, "zzi"

    const-string v8, "zzj"

    const-string v9, "zzk"

    const-string v10, "zzl"

    const-string v11, "zzm"

    const-string v13, "zzn"

    const-string v15, "zzo"

    const-string v16, "zzp"

    filled-new-array/range {v2 .. v18}, [Ljava/lang/Object;

    move-result-object v1

    sget-object v2, Lcom/google/android/gms/internal/wearable/zzad;->zzb:Lcom/google/android/gms/internal/wearable/zzad;

    const-string v3, "\u0001\u000e\u0000\u0001\u0001\u000e\u000e\u0000\u0005\u0002\u0001\u100a\u0000\u0002\u1008\u0001\u0003\u1000\u0002\u0004\u1001\u0003\u0005\u1002\u0004\u0006\u1004\u0005\u0007\u100f\u0006\u0008\u1007\u0007\t\u041b\n\u041b\u000b\u001a\u000c\u0014\r\u1002\u0008\u000e\u0013"

    invoke-static {v2, v3, v1}, Lcom/google/android/gms/internal/wearable/zzad;->zzX(Lcom/google/android/gms/internal/wearable/zzds;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v1

    return-object v1

    :cond_5
    iget-byte v1, v0, Lcom/google/android/gms/internal/wearable/zzad;->zzs:B

    .line 1
    invoke-static {v1}, Ljava/lang/Byte;->valueOf(B)Ljava/lang/Byte;

    move-result-object v1

    return-object v1
.end method

.method public final zza()D
    .locals 2

    iget-wide v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzg:D

    return-wide v0
.end method

.method public final zzb()F
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzh:F

    return v0
.end method

.method public final zzc()I
    .locals 1

    .line 1
    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzn:Lcom/google/android/gms/internal/wearable/zzcu;

    invoke-interface {v0}, Lcom/google/android/gms/internal/wearable/zzcu;->size()I

    move-result v0

    return v0
.end method

.method public final zzd()I
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzk:I

    return v0
.end method

.method public final zze()I
    .locals 1

    iget v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzj:I

    return v0
.end method

.method public final zzf()J
    .locals 2

    iget-wide v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzr:J

    return-wide v0
.end method

.method public final zzg()J
    .locals 2

    iget-wide v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzi:J

    return-wide v0
.end method

.method public final zzk()Lcom/google/android/gms/internal/wearable/zzbp;
    .locals 1

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zze:Lcom/google/android/gms/internal/wearable/zzbp;

    return-object v0
.end method

.method public final zzl()Ljava/lang/String;
    .locals 1

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzf:Ljava/lang/String;

    return-object v0
.end method

.method public final zzm()Ljava/util/List;
    .locals 1

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzn:Lcom/google/android/gms/internal/wearable/zzcu;

    return-object v0
.end method

.method public final zzn()Ljava/util/List;
    .locals 1

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzm:Lcom/google/android/gms/internal/wearable/zzcu;

    return-object v0
.end method

.method public final zzo()Ljava/util/List;
    .locals 1

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzq:Lcom/google/android/gms/internal/wearable/zzcs;

    return-object v0
.end method

.method public final zzp()Ljava/util/List;
    .locals 1

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzp:Lcom/google/android/gms/internal/wearable/zzct;

    return-object v0
.end method

.method public final zzq()Ljava/util/List;
    .locals 1

    iget-object v0, p0, Lcom/google/android/gms/internal/wearable/zzad;->zzo:Lcom/google/android/gms/internal/wearable/zzcu;

    return-object v0
.end method
