.class final Lch/duartesantos/opengym/RestCountdownPlan;
.super Ljava/lang/Object;
.source "RestCountdownPlan.java"


# static fields
.field static final END_GRACE_MS:J = 0x2710L


# direct methods
.method private constructor <init>()V
    .locals 0

    .line 19
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static chronometerBase(JJ)J
    .locals 2

    const-wide/16 v0, 0x0

    .line 45
    invoke-static {v0, v1, p2, p3}, Ljava/lang/Math;->max(JJ)J

    move-result-wide p2

    add-long/2addr p0, p2

    const-wide/16 p2, 0x3e7

    add-long/2addr p0, p2

    return-wide p0
.end method

.method static chronometerShows(JJ)J
    .locals 0

    sub-long/2addr p0, p2

    const-wide/16 p2, 0x3e8

    .line 50
    div-long/2addr p0, p2

    return-wide p0
.end method

.method static clockSeconds(J)J
    .locals 2

    const-wide/16 v0, 0x0

    .line 55
    invoke-static {v0, v1, p0, p1}, Ljava/lang/Math;->max(JJ)J

    move-result-wide p0

    const-wide/16 v0, 0x3e7

    add-long/2addr p0, v0

    const-wide/16 v0, 0x3e8

    div-long/2addr p0, v0

    return-wide p0
.end method

.method static cpuHoldMs(ZJ)J
    .locals 2

    const-wide/16 v0, 0x0

    if-eqz p0, :cond_0

    return-wide v0

    .line 24
    :cond_0
    invoke-static {v0, v1, p1, p2}, Ljava/lang/Math;->max(JJ)J

    move-result-wide p0

    const-wide/16 v0, 0x2710

    add-long/2addr p0, v0

    return-wide p0
.end method

.method static nextTickMs(JZ)J
    .locals 4

    const-wide/16 v0, 0x0

    cmp-long v2, p0, v0

    if-gtz v2, :cond_0

    return-wide v0

    :cond_0
    if-nez p2, :cond_1

    return-wide p0

    :cond_1
    const-wide/16 v0, 0x1

    sub-long/2addr p0, v0

    const-wide/16 v2, 0x3e8

    .line 35
    rem-long/2addr p0, v2

    add-long/2addr p0, v0

    return-wide p0
.end method
