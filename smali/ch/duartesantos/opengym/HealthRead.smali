.class final Lch/duartesantos/opengym/HealthRead;
.super Ljava/lang/Object;
.source "HealthRead.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lch/duartesantos/opengym/HealthRead$Weight;
    }
.end annotation


# static fields
.field static final BPM_MAX:J = 0xfaL

.field static final BPM_MIN:J = 0x19L

.field static final MAX_SAMPLES:I = 0xc350


# direct methods
.method private constructor <init>()V
    .locals 0

    .line 16
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static synthetic lambda$samples$0([J[J)I
    .locals 3

    const/4 v0, 0x0

    .line 37
    aget-wide v1, p0, v0

    aget-wide p0, p1, v0

    invoke-static {v1, v2, p0, p1}, Ljava/lang/Long;->compare(JJ)I

    move-result p0

    return p0
.end method

.method static readPermission(Ljava/lang/String;)Ljava/lang/String;
    .locals 2

    .line 66
    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    move-result v0

    const/4 v1, -0x1

    sparse-switch v0, :sswitch_data_0

    goto :goto_0

    :sswitch_0
    const-string v0, "history"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_0

    goto :goto_0

    :cond_0
    const/4 v1, 0x2

    goto :goto_0

    :sswitch_1
    const-string v0, "heartRate"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_1

    goto :goto_0

    :cond_1
    const/4 v1, 0x1

    goto :goto_0

    :sswitch_2
    const-string v0, "weight"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_2

    goto :goto_0

    :cond_2
    const/4 v1, 0x0

    :goto_0
    packed-switch v1, :pswitch_data_0

    const/4 p0, 0x0

    return-object p0

    .line 70
    :pswitch_0
    const-string p0, "android.permission.health.READ_HEALTH_DATA_HISTORY"

    return-object p0

    .line 67
    :pswitch_1
    const-string p0, "android.permission.health.READ_HEART_RATE"

    return-object p0

    .line 68
    :pswitch_2
    const-string p0, "android.permission.health.READ_WEIGHT"

    return-object p0

    :sswitch_data_0
    .sparse-switch
        -0x2f2ebd88 -> :sswitch_2
        0xbf21e46 -> :sswitch_1
        0x373fe494 -> :sswitch_0
    .end sparse-switch

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method static samples(Ljava/util/List;JJ)Ljava/util/List;
    .locals 10
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Landroidx/health/connect/client/records/HeartRateRecord;",
            ">;JJ)",
            "Ljava/util/List<",
            "[J>;"
        }
    .end annotation

    .line 26
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    .line 27
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_0
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_4

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroidx/health/connect/client/records/HeartRateRecord;

    .line 28
    invoke-virtual {v1}, Landroidx/health/connect/client/records/HeartRateRecord;->getSamples()Ljava/util/List;

    move-result-object v1

    invoke-interface {v1}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_1
    :goto_0
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    const v3, 0xc350

    if-eqz v2, :cond_3

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroidx/health/connect/client/records/HeartRateRecord$Sample;

    .line 29
    invoke-virtual {v2}, Landroidx/health/connect/client/records/HeartRateRecord$Sample;->getTime()Ljava/time/Instant;

    move-result-object v4

    invoke-virtual {v4}, Ljava/time/Instant;->toEpochMilli()J

    move-result-wide v4

    .line 30
    invoke-virtual {v2}, Landroidx/health/connect/client/records/HeartRateRecord$Sample;->getBeatsPerMinute()J

    move-result-wide v6

    cmp-long v2, v4, p1

    if-ltz v2, :cond_1

    cmp-long v2, v4, p3

    if-gtz v2, :cond_1

    const-wide/16 v8, 0x19

    cmp-long v2, v6, v8

    if-ltz v2, :cond_1

    const-wide/16 v8, 0xfa

    cmp-long v2, v6, v8

    if-lez v2, :cond_2

    goto :goto_0

    :cond_2
    const/4 v2, 0x2

    .line 32
    new-array v2, v2, [J

    const/4 v8, 0x0

    aput-wide v4, v2, v8

    const/4 v4, 0x1

    aput-wide v6, v2, v4

    invoke-interface {v0, v2}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    .line 33
    invoke-interface {v0}, Ljava/util/List;->size()I

    move-result v2

    if-lt v2, v3, :cond_1

    .line 35
    :cond_3
    invoke-interface {v0}, Ljava/util/List;->size()I

    move-result v1

    if-lt v1, v3, :cond_0

    .line 37
    :cond_4
    new-instance p0, Lch/duartesantos/opengym/HealthRead$$ExternalSyntheticLambda0;

    invoke-direct {p0}, Lch/duartesantos/opengym/HealthRead$$ExternalSyntheticLambda0;-><init>()V

    invoke-interface {v0, p0}, Ljava/util/List;->sort(Ljava/util/Comparator;)V

    return-object v0
.end method

.method static weights(Ljava/util/List;)Ljava/util/List;
    .locals 12
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Landroidx/health/connect/client/records/WeightRecord;",
            ">;)",
            "Ljava/util/List<",
            "Lch/duartesantos/opengym/HealthRead$Weight;",
            ">;"
        }
    .end annotation

    .line 53
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    .line 54
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_0
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_1

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroidx/health/connect/client/records/WeightRecord;

    .line 55
    invoke-virtual {v1}, Landroidx/health/connect/client/records/WeightRecord;->getMetadata()Landroidx/health/connect/client/records/metadata/Metadata;

    move-result-object v2

    .line 56
    invoke-virtual {v1}, Landroidx/health/connect/client/records/WeightRecord;->getWeight()Landroidx/health/connect/client/units/Mass;

    move-result-object v3

    invoke-virtual {v3}, Landroidx/health/connect/client/units/Mass;->getKilograms()D

    move-result-wide v7

    const-wide/16 v3, 0x0

    cmpl-double v3, v7, v3

    if-gtz v3, :cond_0

    goto :goto_0

    .line 58
    :cond_0
    new-instance v4, Lch/duartesantos/opengym/HealthRead$Weight;

    invoke-virtual {v1}, Landroidx/health/connect/client/records/WeightRecord;->getTime()Ljava/time/Instant;

    move-result-object v1

    invoke-virtual {v1}, Ljava/time/Instant;->toEpochMilli()J

    move-result-wide v5

    invoke-virtual {v2}, Landroidx/health/connect/client/records/metadata/Metadata;->getId()Ljava/lang/String;

    move-result-object v9

    .line 59
    invoke-virtual {v2}, Landroidx/health/connect/client/records/metadata/Metadata;->getDataOrigin()Landroidx/health/connect/client/records/metadata/DataOrigin;

    move-result-object v1

    invoke-virtual {v1}, Landroidx/health/connect/client/records/metadata/DataOrigin;->getPackageName()Ljava/lang/String;

    move-result-object v10

    invoke-virtual {v2}, Landroidx/health/connect/client/records/metadata/Metadata;->getClientRecordId()Ljava/lang/String;

    move-result-object v11

    invoke-direct/range {v4 .. v11}, Lch/duartesantos/opengym/HealthRead$Weight;-><init>(JDLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 58
    invoke-interface {v0, v4}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    goto :goto_0

    :cond_1
    return-object v0
.end method

.method static writePermission(Ljava/lang/String;)Ljava/lang/String;
    .locals 1

    .line 76
    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    const-string v0, "weight"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "exercise"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_0

    const/4 p0, 0x0

    return-object p0

    .line 77
    :cond_0
    const-string p0, "android.permission.health.WRITE_EXERCISE"

    return-object p0

    .line 78
    :cond_1
    const-string p0, "android.permission.health.WRITE_WEIGHT"

    return-object p0
.end method
