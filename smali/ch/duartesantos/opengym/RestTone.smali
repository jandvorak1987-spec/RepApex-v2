.class final Lch/duartesantos/opengym/RestTone;
.super Ljava/lang/Object;
.source "RestTone.java"


# static fields
.field private static final BEEP_NOTES:[[D

.field private static final BELL:[D

.field private static final BELL_NOTES:[[D

.field private static final BRIGHT:[D

.field private static final CHIME:[[D

.field private static final CHIME_HOLD:D = 0.6

.field static final CHIME_PEAK:D = 0.9

.field static final KINDS:[Ljava/lang/String;

.field static final RATE:I = 0x5622

.field private static final SINE:[D

.field private static final SOFT_NOTES:[[D

.field static final TAIL_SEC:D = 0.6

.field private static final WHISTLE_NOTES:[[D


# direct methods
.method static constructor <clinit>()V
    .locals 9

    const/4 v0, 0x3

    .line 26
    new-array v1, v0, [D

    fill-array-data v1, :array_0

    new-array v2, v0, [D

    fill-array-data v2, :array_1

    new-array v3, v0, [D

    fill-array-data v3, :array_2

    filled-new-array {v1, v2, v3}, [[D

    move-result-object v1

    sput-object v1, Lch/duartesantos/opengym/RestTone;->CHIME:[[D

    const/4 v1, 0x4

    .line 29
    new-array v2, v1, [D

    fill-array-data v2, :array_3

    sput-object v2, Lch/duartesantos/opengym/RestTone;->BRIGHT:[D

    const/4 v2, 0x5

    .line 30
    new-array v3, v2, [D

    fill-array-data v3, :array_4

    sput-object v3, Lch/duartesantos/opengym/RestTone;->BELL:[D

    const/4 v3, 0x1

    .line 31
    new-array v4, v3, [D

    const/4 v5, 0x0

    const-wide/high16 v6, 0x3ff0000000000000L    # 1.0

    aput-wide v6, v4, v5

    sput-object v4, Lch/duartesantos/opengym/RestTone;->SINE:[D

    .line 34
    new-array v4, v0, [D

    fill-array-data v4, :array_5

    new-array v6, v0, [D

    fill-array-data v6, :array_6

    filled-new-array {v4, v6}, [[D

    move-result-object v4

    sput-object v4, Lch/duartesantos/opengym/RestTone;->BELL_NOTES:[[D

    .line 35
    new-array v4, v0, [D

    fill-array-data v4, :array_7

    new-array v6, v0, [D

    fill-array-data v6, :array_8

    new-array v7, v0, [D

    fill-array-data v7, :array_9

    new-array v8, v0, [D

    fill-array-data v8, :array_a

    filled-new-array {v4, v6, v7, v8}, [[D

    move-result-object v4

    sput-object v4, Lch/duartesantos/opengym/RestTone;->BEEP_NOTES:[[D

    .line 36
    new-array v4, v1, [D

    fill-array-data v4, :array_b

    new-array v6, v1, [D

    fill-array-data v6, :array_c

    filled-new-array {v4, v6}, [[D

    move-result-object v4

    sput-object v4, Lch/duartesantos/opengym/RestTone;->WHISTLE_NOTES:[[D

    .line 37
    new-array v4, v0, [D

    fill-array-data v4, :array_d

    new-array v6, v0, [D

    fill-array-data v6, :array_e

    new-array v7, v0, [D

    fill-array-data v7, :array_f

    filled-new-array {v4, v6, v7}, [[D

    move-result-object v4

    sput-object v4, Lch/duartesantos/opengym/RestTone;->SOFT_NOTES:[[D

    const/4 v4, 0x6

    .line 40
    new-array v4, v4, [Ljava/lang/String;

    const-string v6, "chime"

    aput-object v6, v4, v5

    const-string v5, "classic"

    aput-object v5, v4, v3

    const/4 v3, 0x2

    const-string v5, "bell"

    aput-object v5, v4, v3

    const-string v3, "beep"

    aput-object v3, v4, v0

    const-string v0, "whistle"

    aput-object v0, v4, v1

    const-string v0, "soft"

    aput-object v0, v4, v2

    sput-object v4, Lch/duartesantos/opengym/RestTone;->KINDS:[Ljava/lang/String;

    return-void

    :array_0
    .array-data 8
        0x40949c0000000000L    # 1319.0
        0x3fc47ae147ae147bL    # 0.16
        0x0
    .end array-data

    :array_1
    .array-data 8
        0x408ee00000000000L    # 988.0
        0x3fc47ae147ae147bL    # 0.16
        0x3fcc28f5c28f5c29L    # 0.22
    .end array-data

    :array_2
    .array-data 8
        0x40949c0000000000L    # 1319.0
        0x3fe0000000000000L    # 0.5
        0x3fdc28f5c28f5c29L    # 0.44
    .end array-data

    :array_3
    .array-data 8
        0x3ff0000000000000L    # 1.0
        0x3fe3333333333333L    # 0.6
        0x3fd6666666666666L    # 0.35
        0x3fc999999999999aL    # 0.2
    .end array-data

    :array_4
    .array-data 8
        0x3ff0000000000000L    # 1.0
        0x3fd0000000000000L    # 0.25
        0x3fe0000000000000L    # 0.5
        0x3fb999999999999aL    # 0.1
        0x3fd3333333333333L    # 0.3
    .end array-data

    :array_5
    .array-data 8
        0x40949c0000000000L    # 1319.0
        0x3feccccccccccccdL    # 0.9
        0x0
    .end array-data

    :array_6
    .array-data 8
        0x40905c0000000000L    # 1047.0
        0x3ff4cccccccccccdL    # 1.3
        0x3fd999999999999aL    # 0.4
    .end array-data

    :array_7
    .array-data 8
        0x409b800000000000L    # 1760.0
        0x3fb47ae147ae147bL    # 0.08
        0x0
    .end array-data

    :array_8
    .array-data 8
        0x409b800000000000L    # 1760.0
        0x3fb47ae147ae147bL    # 0.08
        0x3fc0a3d70a3d70a4L    # 0.13
    .end array-data

    :array_9
    .array-data 8
        0x409b800000000000L    # 1760.0
        0x3fb47ae147ae147bL    # 0.08
        0x3fd999999999999aL    # 0.4
    .end array-data

    :array_a
    .array-data 8
        0x409b800000000000L    # 1760.0
        0x3fb47ae147ae147bL    # 0.08
        0x3fe0f5c28f5c28f6L    # 0.53
    .end array-data

    :array_b
    .array-data 8
        0x4094500000000000L    # 1300.0
        0x3fc47ae147ae147bL    # 0.16
        0x0
        0x40a0680000000000L    # 2100.0
    .end array-data

    :array_c
    .array-data 8
        0x4097700000000000L    # 1500.0
        0x3fdae147ae147ae1L    # 0.42
        0x3fcc28f5c28f5c29L    # 0.22
        0x40a3880000000000L    # 2500.0
    .end array-data

    :array_d
    .array-data 8
        0x4084980000000000L    # 659.0
        0x3fd999999999999aL    # 0.4
        0x0
    .end array-data

    :array_e
    .array-data 8
        0x4088800000000000L    # 784.0
        0x3fd999999999999aL    # 0.4
        0x3fc999999999999aL    # 0.2
    .end array-data

    :array_f
    .array-data 8
        0x408ee00000000000L    # 988.0
        0x3fe999999999999aL    # 0.8
        0x3fd999999999999aL    # 0.4
    .end array-data
.end method

.method private constructor <init>()V
    .locals 0

    .line 42
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static chimeGain(DD)D
    .locals 8

    const-wide v4, 0x3feccccccccccccdL    # 0.9

    const-wide v6, 0x3fe3333333333333L    # 0.6

    move-wide v0, p0

    move-wide v2, p2

    .line 101
    invoke-static/range {v0 .. v7}, Lch/duartesantos/opengym/RestTone;->gain(DDDD)D

    move-result-wide p0

    return-wide p0
.end method

.method static gain(DDDD)D
    .locals 7

    mul-double/2addr p6, p2

    const-wide v0, 0x3f947ae147ae147bL    # 0.02

    .line 110
    invoke-static {v0, v1, p6, p7}, Ljava/lang/Math;->max(DD)D

    move-result-wide p6

    const-wide/16 v2, 0x0

    cmpg-double v4, p0, v2

    if-gez v4, :cond_0

    return-wide v2

    :cond_0
    cmpg-double v4, p0, v0

    const-wide v5, 0x3f50624dd2f1a9fcL    # 0.001

    if-gez v4, :cond_1

    div-double/2addr p4, v5

    div-double/2addr p0, v0

    .line 112
    invoke-static {p4, p5, p0, p1}, Ljava/lang/Math;->pow(DD)D

    move-result-wide p0

    mul-double/2addr p0, v5

    return-wide p0

    :cond_1
    cmpg-double v0, p0, p6

    if-gez v0, :cond_2

    return-wide p4

    :cond_2
    cmpg-double v0, p0, p2

    if-gez v0, :cond_3

    div-double/2addr v5, p4

    sub-double/2addr p0, p6

    sub-double/2addr p2, p6

    div-double/2addr p0, p2

    .line 114
    invoke-static {v5, v6, p0, p1}, Ljava/lang/Math;->pow(DD)D

    move-result-wide p0

    mul-double/2addr p4, p0

    return-wide p4

    :cond_3
    return-wide v2
.end method

.method static render(Ljava/lang/String;)[S
    .locals 6

    if-nez p0, :cond_0

    .line 50
    const-string p0, "chime"

    .line 51
    :cond_0
    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    move-result v0

    const/4 v1, -0x1

    sparse-switch v0, :sswitch_data_0

    goto :goto_0

    :sswitch_0
    const-string v0, "whistle"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_1

    goto :goto_0

    :cond_1
    const/4 v1, 0x4

    goto :goto_0

    :sswitch_1
    const-string v0, "classic"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_2

    goto :goto_0

    :cond_2
    const/4 v1, 0x3

    goto :goto_0

    :sswitch_2
    const-string v0, "soft"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_3

    goto :goto_0

    :cond_3
    const/4 v1, 0x2

    goto :goto_0

    :sswitch_3
    const-string v0, "bell"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_4

    goto :goto_0

    :cond_4
    const/4 v1, 0x1

    goto :goto_0

    :sswitch_4
    const-string v0, "beep"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_5

    goto :goto_0

    :cond_5
    const/4 v1, 0x0

    :goto_0
    packed-switch v1, :pswitch_data_0

    .line 57
    invoke-static {}, Lch/duartesantos/opengym/RestTone;->renderChime()[S

    move-result-object p0

    invoke-static {p0}, Lch/duartesantos/opengym/RestTone;->withTail([S)[S

    move-result-object p0

    return-object p0

    .line 55
    :pswitch_0
    sget-object v0, Lch/duartesantos/opengym/RestTone;->WHISTLE_NOTES:[[D

    const-wide v3, 0x3fe199999999999aL    # 0.55

    sget-object v5, Lch/duartesantos/opengym/RestTone;->SINE:[D

    const-wide v1, 0x3fe6666666666666L    # 0.7

    invoke-static/range {v0 .. v5}, Lch/duartesantos/opengym/RestTone;->renderNotes([[DDD[D)[S

    move-result-object p0

    invoke-static {p0}, Lch/duartesantos/opengym/RestTone;->withTail([S)[S

    move-result-object p0

    return-object p0

    .line 52
    :pswitch_1
    invoke-static {}, Lch/duartesantos/opengym/RestTone;->renderBeeps()[S

    move-result-object p0

    invoke-static {p0}, Lch/duartesantos/opengym/RestTone;->withTail([S)[S

    move-result-object p0

    return-object p0

    .line 56
    :pswitch_2
    sget-object v0, Lch/duartesantos/opengym/RestTone;->SOFT_NOTES:[[D

    const-wide/16 v3, 0x0

    sget-object v5, Lch/duartesantos/opengym/RestTone;->SINE:[D

    const-wide v1, 0x3fd3333333333333L    # 0.3

    invoke-static/range {v0 .. v5}, Lch/duartesantos/opengym/RestTone;->renderNotes([[DDD[D)[S

    move-result-object p0

    invoke-static {p0}, Lch/duartesantos/opengym/RestTone;->withTail([S)[S

    move-result-object p0

    return-object p0

    .line 53
    :pswitch_3
    sget-object v0, Lch/duartesantos/opengym/RestTone;->BELL_NOTES:[[D

    const-wide/16 v3, 0x0

    sget-object v5, Lch/duartesantos/opengym/RestTone;->BELL:[D

    const-wide v1, 0x3fe199999999999aL    # 0.55

    invoke-static/range {v0 .. v5}, Lch/duartesantos/opengym/RestTone;->renderNotes([[DDD[D)[S

    move-result-object p0

    invoke-static {p0}, Lch/duartesantos/opengym/RestTone;->withTail([S)[S

    move-result-object p0

    return-object p0

    .line 54
    :pswitch_4
    sget-object v0, Lch/duartesantos/opengym/RestTone;->BEEP_NOTES:[[D

    const-wide v3, 0x3fe999999999999aL    # 0.8

    sget-object v5, Lch/duartesantos/opengym/RestTone;->BRIGHT:[D

    const-wide v1, 0x3fe999999999999aL    # 0.8

    invoke-static/range {v0 .. v5}, Lch/duartesantos/opengym/RestTone;->renderNotes([[DDD[D)[S

    move-result-object p0

    invoke-static {p0}, Lch/duartesantos/opengym/RestTone;->withTail([S)[S

    move-result-object p0

    return-object p0

    nop

    :sswitch_data_0
    .sparse-switch
        0x2e142e -> :sswitch_4
        0x2e1503 -> :sswitch_3
        0x35f42a -> :sswitch_2
        0x32e13892 -> :sswitch_1
        0x4e7b3752 -> :sswitch_0
    .end sparse-switch

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method static render(Z)[S
    .locals 0

    if-eqz p0, :cond_0

    .line 45
    const-string p0, "classic"

    goto :goto_0

    :cond_0
    const-string p0, "chime"

    :goto_0
    invoke-static {p0}, Lch/duartesantos/opengym/RestTone;->render(Ljava/lang/String;)[S

    move-result-object p0

    return-object p0
.end method

.method static renderBeeps()[S
    .locals 19

    const/16 v0, 0x370

    const/16 v1, 0x528

    .line 134
    filled-new-array {v0, v0, v1}, [I

    move-result-object v0

    const/4 v1, 0x3

    .line 135
    new-array v2, v1, [D

    fill-array-data v2, :array_0

    .line 136
    new-array v3, v1, [D

    fill-array-data v3, :array_1

    const/4 v5, 0x0

    const/4 v6, 0x0

    :goto_0
    const-wide v7, 0x40d5888000000000L    # 22050.0

    if-ge v5, v1, :cond_0

    .line 138
    aget-wide v9, v2, v5

    aget-wide v11, v3, v5

    add-double/2addr v9, v11

    mul-double/2addr v9, v7

    double-to-int v7, v9

    add-int/2addr v6, v7

    add-int/lit8 v5, v5, 0x1

    goto :goto_0

    .line 139
    :cond_0
    new-array v5, v6, [S

    const/4 v6, 0x0

    const/4 v9, 0x0

    :goto_1
    if-ge v6, v1, :cond_4

    .line 142
    aget-wide v10, v2, v6

    mul-double/2addr v10, v7

    double-to-int v10, v10

    .line 143
    aget-wide v11, v3, v6

    mul-double/2addr v11, v7

    double-to-int v11, v11

    const/16 v12, 0x6e

    const/4 v13, 0x1

    .line 144
    invoke-static {v13, v12}, Ljava/lang/Math;->max(II)I

    move-result v12

    const/4 v13, 0x0

    :goto_2
    if-ge v13, v10, :cond_3

    if-ge v13, v12, :cond_1

    int-to-double v14, v13

    move-object/from16 v16, v2

    int-to-double v1, v12

    div-double/2addr v14, v1

    goto :goto_3

    :cond_1
    move-object/from16 v16, v2

    sub-int v1, v10, v12

    if-le v13, v1, :cond_2

    sub-int v1, v10, v13

    int-to-double v1, v1

    int-to-double v14, v12

    div-double v14, v1, v14

    goto :goto_3

    :cond_2
    const-wide/high16 v14, 0x3ff0000000000000L    # 1.0

    .line 149
    :goto_3
    aget v1, v0, v6

    int-to-double v1, v1

    const-wide v17, 0x401921fb54442d18L    # 6.283185307179586

    mul-double v1, v1, v17

    move-object/from16 v18, v5

    int-to-double v4, v13

    mul-double/2addr v1, v4

    div-double/2addr v1, v7

    invoke-static {v1, v2}, Ljava/lang/Math;->sin(D)D

    move-result-wide v1

    add-int/lit8 v4, v9, 0x1

    mul-double/2addr v1, v14

    const-wide v14, 0x3feb333333333333L    # 0.85

    mul-double/2addr v1, v14

    const-wide v14, 0x40dfffc000000000L    # 32767.0

    mul-double/2addr v1, v14

    .line 150
    invoke-static {v14, v15, v1, v2}, Ljava/lang/Math;->min(DD)D

    move-result-wide v1

    const-wide v14, -0x3f20004000000000L    # -32767.0

    invoke-static {v14, v15, v1, v2}, Ljava/lang/Math;->max(DD)D

    move-result-wide v1

    double-to-int v1, v1

    int-to-short v1, v1

    aput-short v1, v18, v9

    add-int/lit8 v13, v13, 0x1

    move v9, v4

    move-object/from16 v2, v16

    move-object/from16 v5, v18

    const/4 v1, 0x3

    goto :goto_2

    :cond_3
    move-object/from16 v16, v2

    move-object/from16 v18, v5

    add-int/2addr v9, v11

    add-int/lit8 v6, v6, 0x1

    const/4 v1, 0x3

    goto :goto_1

    :cond_4
    move-object/from16 v18, v5

    return-object v18

    :array_0
    .array-data 8
        0x3fc3333333333333L    # 0.15
        0x3fc3333333333333L    # 0.15
        0x3fd999999999999aL    # 0.4
    .end array-data

    :array_1
    .array-data 8
        0x3fb999999999999aL    # 0.1
        0x3fb999999999999aL    # 0.1
        0x0
    .end array-data
.end method

.method static renderChime()[S
    .locals 6

    .line 67
    sget-object v0, Lch/duartesantos/opengym/RestTone;->CHIME:[[D

    const-wide v3, 0x3fe3333333333333L    # 0.6

    sget-object v5, Lch/duartesantos/opengym/RestTone;->BRIGHT:[D

    const-wide v1, 0x3feccccccccccccdL    # 0.9

    invoke-static/range {v0 .. v5}, Lch/duartesantos/opengym/RestTone;->renderNotes([[DDD[D)[S

    move-result-object v0

    return-object v0
.end method

.method static renderNotes([[DDD[D)[S
    .locals 31

    move-object/from16 v0, p0

    move-object/from16 v1, p5

    .line 78
    array-length v2, v0

    const/4 v5, 0x0

    move v6, v5

    const-wide/16 v7, 0x0

    :goto_0
    const/4 v9, 0x2

    const/4 v10, 0x1

    if-ge v6, v2, :cond_0

    aget-object v11, v0, v6

    aget-wide v12, v11, v9

    aget-wide v9, v11, v10

    add-double/2addr v12, v9

    invoke-static {v7, v8, v12, v13}, Ljava/lang/Math;->max(DD)D

    move-result-wide v7

    add-int/lit8 v6, v6, 0x1

    goto :goto_0

    :cond_0
    const-wide v11, 0x40d5888000000000L    # 22050.0

    mul-double/2addr v7, v11

    .line 79
    invoke-static {v7, v8}, Ljava/lang/Math;->ceil(D)D

    move-result-wide v6

    double-to-int v2, v6

    new-array v6, v2, [D

    .line 80
    invoke-static {v1}, Lch/duartesantos/opengym/RestTone;->wavePeak([D)D

    move-result-wide v7

    .line 81
    array-length v13, v0

    move v14, v5

    :goto_1
    if-ge v14, v13, :cond_4

    aget-object v15, v0, v14

    .line 82
    aget-wide v16, v15, v5

    aget-wide v20, v15, v10

    array-length v3, v15

    const/4 v4, 0x3

    if-le v3, v4, :cond_1

    aget-wide v3, v15, v4

    goto :goto_2

    :cond_1
    move-wide/from16 v3, v16

    .line 83
    :goto_2
    aget-wide v18, v15, v9

    mul-double v18, v18, v11

    move-object/from16 v26, v6

    invoke-static/range {v18 .. v19}, Ljava/lang/Math;->round(D)J

    move-result-wide v5

    long-to-int v5, v5

    mul-double v9, v20, v11

    double-to-int v9, v9

    const/4 v10, 0x0

    :goto_3
    if-ge v10, v9, :cond_3

    add-int v6, v5, v10

    if-ge v6, v2, :cond_3

    move-wide/from16 v27, v11

    int-to-double v11, v10

    div-double v18, v11, v27

    mul-double v11, v16, v18

    sub-double v22, v3, v16

    mul-double v22, v22, v18

    mul-double v22, v22, v18

    const-wide/high16 v24, 0x4000000000000000L    # 2.0

    mul-double v24, v24, v20

    div-double v22, v22, v24

    add-double v11, v11, v22

    const/4 v15, 0x0

    const-wide/16 v22, 0x0

    .line 90
    :goto_4
    array-length v0, v1

    if-ge v15, v0, :cond_2

    aget-wide v24, v1, v15

    const-wide v29, 0x401921fb54442d18L    # 6.283185307179586

    mul-double v29, v29, v11

    add-int/lit8 v15, v15, 0x1

    int-to-double v0, v15

    mul-double v29, v29, v0

    invoke-static/range {v29 .. v30}, Ljava/lang/Math;->sin(D)D

    move-result-wide v0

    mul-double v24, v24, v0

    add-double v22, v22, v24

    move-object/from16 v1, p5

    goto :goto_4

    .line 91
    :cond_2
    aget-wide v0, v26, v6

    div-double v11, v22, v7

    move-wide/from16 v22, p1

    move-wide/from16 v24, p3

    invoke-static/range {v18 .. v25}, Lch/duartesantos/opengym/RestTone;->gain(DDDD)D

    move-result-wide v18

    mul-double v11, v11, v18

    add-double/2addr v0, v11

    aput-wide v0, v26, v6

    add-int/lit8 v10, v10, 0x1

    move-object/from16 v0, p0

    move-object/from16 v1, p5

    move-wide/from16 v11, v27

    goto :goto_3

    :cond_3
    move-wide/from16 v27, v11

    add-int/lit8 v14, v14, 0x1

    move-object/from16 v0, p0

    move-object/from16 v1, p5

    move-object/from16 v6, v26

    move-wide/from16 v11, v27

    const/4 v5, 0x0

    const/4 v9, 0x2

    const/4 v10, 0x1

    goto/16 :goto_1

    :cond_4
    move-object/from16 v26, v6

    .line 94
    new-array v0, v2, [S

    const/4 v5, 0x0

    :goto_5
    if-ge v5, v2, :cond_5

    .line 95
    aget-wide v3, v26, v5

    const-wide v6, 0x40dfffc000000000L    # 32767.0

    mul-double/2addr v3, v6

    invoke-static {v3, v4}, Ljava/lang/Math;->round(D)J

    move-result-wide v3

    const-wide/16 v6, 0x7fff

    invoke-static {v6, v7, v3, v4}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v3

    const-wide/16 v6, -0x7fff

    invoke-static {v6, v7, v3, v4}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v3

    long-to-int v1, v3

    int-to-short v1, v1

    aput-short v1, v0, v5

    add-int/lit8 v5, v5, 0x1

    goto :goto_5

    :cond_5
    return-object v0
.end method

.method private static wavePeak([D)D
    .locals 14

    const/4 v2, 0x0

    move v3, v2

    const-wide/16 v4, 0x0

    :goto_0
    const/16 v6, 0x1000

    if-ge v3, v6, :cond_1

    const-wide v6, 0x401921fb54442d18L    # 6.283185307179586

    int-to-double v8, v3

    mul-double/2addr v8, v6

    const-wide/high16 v6, 0x40b0000000000000L    # 4096.0

    div-double/2addr v8, v6

    move v6, v2

    const-wide/16 v10, 0x0

    .line 123
    :goto_1
    array-length v7, p0

    if-ge v6, v7, :cond_0

    aget-wide v12, p0, v6

    add-int/lit8 v6, v6, 0x1

    int-to-double v0, v6

    mul-double/2addr v0, v8

    invoke-static {v0, v1}, Ljava/lang/Math;->sin(D)D

    move-result-wide v0

    mul-double/2addr v12, v0

    add-double/2addr v10, v12

    goto :goto_1

    .line 124
    :cond_0
    invoke-static {v10, v11}, Ljava/lang/Math;->abs(D)D

    move-result-wide v0

    invoke-static {v4, v5, v0, v1}, Ljava/lang/Math;->max(DD)D

    move-result-wide v4

    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :cond_1
    return-wide v4
.end method

.method static withTail([S)[S
    .locals 3

    .line 158
    array-length v0, p0

    add-int/lit16 v0, v0, 0x33ae

    new-array v0, v0, [S

    const/4 v1, 0x0

    .line 159
    array-length v2, p0

    invoke-static {p0, v1, v0, v1, v2}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    return-object v0
.end method
