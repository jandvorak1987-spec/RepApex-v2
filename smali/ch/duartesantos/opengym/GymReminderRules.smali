.class final Lch/duartesantos/opengym/GymReminderRules;
.super Ljava/lang/Object;
.source "GymReminderRules.java"


# static fields
.field static final ACTIVE_FRESH_MS:J = 0x2932e00L

.field static final APPROACH_MIN_M:D = 800.0

.field static final AWAY_MARGIN_M:D = 250.0

.field static final SCANS_PER_DAY:I = 0x3

.field static final SCAN_INTERVAL_MS:J = 0x3a98L

.field static final SCAN_MAX_MS:J = 0xdbba0L

.field private static final TIME:Ljava/util/regex/Pattern;


# direct methods
.method static constructor <clinit>()V
    .locals 1

    .line 17
    const-string v0, "^([01]\\d|2[0-3]):([0-5]\\d)$"

    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lch/duartesantos/opengym/GymReminderRules;->TIME:Ljava/util/regex/Pattern;

    return-void
.end method

.method private constructor <init>()V
    .locals 0

    .line 19
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static approachOf(D)D
    .locals 2

    const-wide/high16 v0, 0x4014000000000000L    # 5.0

    mul-double/2addr p0, v0

    const-wide/high16 v0, 0x4089000000000000L    # 800.0

    .line 77
    invoke-static {v0, v1, p0, p1}, Ljava/lang/Math;->max(DD)D

    move-result-wide p0

    return-wide p0
.end method

.method static awayFromAll([D[D)Z
    .locals 8

    const/4 v0, 0x0

    move v1, v0

    .line 95
    :goto_0
    array-length v2, p0

    if-ge v1, v2, :cond_1

    aget-wide v2, p0, v1

    aget-wide v4, p1, v1

    invoke-static {v4, v5}, Lch/duartesantos/opengym/GymReminderRules;->approachOf(D)D

    move-result-wide v4

    const-wide v6, 0x406f400000000000L    # 250.0

    add-double/2addr v4, v6

    cmpg-double v2, v2, v4

    if-gtz v2, :cond_0

    return v0

    :cond_0
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_1
    const/4 p0, 0x1

    return p0
.end method

.method static inWindow(Ljava/lang/String;Ljava/lang/String;I)Z
    .locals 2

    .line 31
    invoke-static {p0}, Lch/duartesantos/opengym/GymReminderRules;->minuteOf(Ljava/lang/String;)I

    move-result p0

    invoke-static {p1}, Lch/duartesantos/opengym/GymReminderRules;->minuteOf(Ljava/lang/String;)I

    move-result p1

    const/4 v0, 0x1

    if-ltz p0, :cond_4

    if-ltz p1, :cond_4

    if-ne p0, p1, :cond_0

    goto :goto_0

    :cond_0
    const/4 v1, 0x0

    if-ge p0, p1, :cond_2

    if-lt p2, p0, :cond_1

    if-ge p2, p1, :cond_1

    return v0

    :cond_1
    return v1

    :cond_2
    if-ge p2, p0, :cond_4

    if-ge p2, p1, :cond_3

    goto :goto_0

    :cond_3
    return v1

    :cond_4
    :goto_0
    return v0
.end method

.method static insideOf([D[DD)I
    .locals 6

    const/4 v0, -0x1

    const/4 v1, 0x0

    .line 86
    :goto_0
    array-length v2, p0

    if-ge v1, v2, :cond_3

    .line 87
    aget-wide v2, p0, v1

    aget-wide v4, p1, v1

    cmpl-double v2, v2, v4

    if-gtz v2, :cond_2

    const-wide/high16 v2, 0x4000000000000000L    # 2.0

    mul-double/2addr v4, v2

    const-wide/high16 v2, 0x4059000000000000L    # 100.0

    invoke-static {v2, v3, v4, v5}, Ljava/lang/Math;->max(DD)D

    move-result-wide v2

    cmpl-double v2, p2, v2

    if-lez v2, :cond_0

    goto :goto_1

    :cond_0
    if-ltz v0, :cond_1

    .line 88
    aget-wide v2, p0, v1

    aget-wide v4, p0, v0

    cmpg-double v2, v2, v4

    if-gez v2, :cond_2

    :cond_1
    move v0, v1

    :cond_2
    :goto_1
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_3
    return v0
.end method

.method static isoOf(Ljava/util/Calendar;)Ljava/lang/String;
    .locals 4

    .line 37
    sget-object v0, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    const/4 v1, 0x1

    invoke-virtual {p0, v1}, Ljava/util/Calendar;->get(I)I

    move-result v2

    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    const/4 v3, 0x2

    invoke-virtual {p0, v3}, Ljava/util/Calendar;->get(I)I

    move-result v3

    add-int/2addr v3, v1

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v1

    const/4 v3, 0x5

    invoke-virtual {p0, v3}, Ljava/util/Calendar;->get(I)I

    move-result p0

    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    filled-new-array {v2, v1, p0}, [Ljava/lang/Object;

    move-result-object p0

    const-string v1, "%04d-%02d-%02d"

    invoke-static {v0, v1, p0}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static mayScan(Ljava/lang/String;ILjava/lang/String;)Z
    .locals 0

    .line 101
    invoke-virtual {p2, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_1

    const/4 p0, 0x3

    if-ge p1, p0, :cond_0

    goto :goto_0

    :cond_0
    const/4 p0, 0x0

    return p0

    :cond_1
    :goto_0
    const/4 p0, 0x1

    return p0
.end method

.method static minuteOf(Ljava/lang/String;)I
    .locals 2

    const/4 v0, -0x1

    if-nez p0, :cond_0

    return v0

    .line 24
    :cond_0
    sget-object v1, Lch/duartesantos/opengym/GymReminderRules;->TIME:Ljava/util/regex/Pattern;

    invoke-virtual {v1, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object p0

    .line 25
    invoke-virtual {p0}, Ljava/util/regex/Matcher;->matches()Z

    move-result v1

    if-nez v1, :cond_1

    return v0

    :cond_1
    const/4 v0, 0x1

    .line 26
    invoke-virtual {p0, v0}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v0

    mul-int/lit8 v0, v0, 0x3c

    const/4 v1, 0x2

    invoke-virtual {p0, v1}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result p0

    add-int/2addr v0, p0

    return v0
.end method

.method static skipReason(ZILjava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;JLjava/lang/String;Ljava/util/Calendar;)Ljava/lang/String;
    .locals 0

    if-eqz p0, :cond_6

    if-gtz p1, :cond_0

    goto :goto_0

    .line 48
    :cond_0
    invoke-static {p9}, Lch/duartesantos/opengym/GymReminderRules;->isoOf(Ljava/util/Calendar;)Ljava/lang/String;

    move-result-object p0

    .line 49
    invoke-virtual {p0, p8}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_1

    const-string p0, "fired"

    return-object p0

    .line 50
    :cond_1
    invoke-virtual {p0, p4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_2

    const-string p0, "trained"

    return-object p0

    .line 51
    :cond_2
    invoke-virtual {p0, p5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_3

    const-string p0, "quiet"

    return-object p0

    :cond_3
    const-wide/16 p0, 0x0

    cmp-long p0, p6, p0

    if-lez p0, :cond_4

    .line 52
    invoke-virtual {p9}, Ljava/util/Calendar;->getTimeInMillis()J

    move-result-wide p0

    sub-long/2addr p0, p6

    const-wide/32 p4, 0x2932e00

    cmp-long p0, p0, p4

    if-gez p0, :cond_4

    const-string p0, "active"

    return-object p0

    :cond_4
    const/16 p0, 0xb

    .line 53
    invoke-virtual {p9, p0}, Ljava/util/Calendar;->get(I)I

    move-result p0

    mul-int/lit8 p0, p0, 0x3c

    const/16 p1, 0xc

    invoke-virtual {p9, p1}, Ljava/util/Calendar;->get(I)I

    move-result p1

    add-int/2addr p0, p1

    .line 54
    invoke-static {p2, p3, p0}, Lch/duartesantos/opengym/GymReminderRules;->inWindow(Ljava/lang/String;Ljava/lang/String;I)Z

    move-result p0

    if-nez p0, :cond_5

    const-string p0, "window"

    return-object p0

    :cond_5
    const/4 p0, 0x0

    return-object p0

    .line 47
    :cond_6
    :goto_0
    const-string p0, "off"

    return-object p0
.end method
