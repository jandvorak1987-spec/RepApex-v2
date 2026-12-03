.class final Lch/duartesantos/opengym/AppIcons;
.super Ljava/lang/Object;
.source "AppIcons.java"


# static fields
.field static final ALIASES:[Ljava/lang/String;

.field static final IDS:[Ljava/lang/String;


# direct methods
.method static constructor <clinit>()V
    .locals 13

    const/16 v0, 0xa

    .line 12
    new-array v1, v0, [Ljava/lang/String;

    const-string v2, "default"

    const/4 v3, 0x0

    aput-object v2, v1, v3

    const-string v2, "light"

    const/4 v4, 0x1

    aput-object v2, v1, v4

    const-string v2, "mono"

    const/4 v5, 0x2

    aput-object v2, v1, v5

    const-string v2, "neon"

    const/4 v6, 0x3

    aput-object v2, v1, v6

    const-string v2, "sky"

    const/4 v7, 0x4

    aput-object v2, v1, v7

    const-string v2, "orange"

    const/4 v8, 0x5

    aput-object v2, v1, v8

    const-string v2, "pink"

    const/4 v9, 0x6

    aput-object v2, v1, v9

    const-string v2, "violet"

    const/4 v10, 0x7

    aput-object v2, v1, v10

    const-string v2, "halloween"

    const/16 v11, 0x8

    aput-object v2, v1, v11

    const-string v2, "christmas"

    const/16 v12, 0x9

    aput-object v2, v1, v12

    sput-object v1, Lch/duartesantos/opengym/AppIcons;->IDS:[Ljava/lang/String;

    .line 13
    new-array v0, v0, [Ljava/lang/String;

    const-string v1, "IconDefault"

    aput-object v1, v0, v3

    const-string v1, "IconLight"

    aput-object v1, v0, v4

    const-string v1, "IconMono"

    aput-object v1, v0, v5

    const-string v1, "IconNeon"

    aput-object v1, v0, v6

    const-string v1, "IconSky"

    aput-object v1, v0, v7

    const-string v1, "IconOrange"

    aput-object v1, v0, v8

    const-string v1, "IconPink"

    aput-object v1, v0, v9

    const-string v1, "IconViolet"

    aput-object v1, v0, v10

    const-string v1, "IconHalloween"

    aput-object v1, v0, v11

    const-string v1, "IconChristmas"

    aput-object v1, v0, v12

    sput-object v0, Lch/duartesantos/opengym/AppIcons;->ALIASES:[Ljava/lang/String;

    return-void
.end method

.method private constructor <init>()V
    .locals 0

    .line 10
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static aliasFor(Ljava/lang/String;)Ljava/lang/String;
    .locals 3

    const/4 v0, 0x0

    .line 17
    :goto_0
    sget-object v1, Lch/duartesantos/opengym/AppIcons;->IDS:[Ljava/lang/String;

    array-length v2, v1

    if-ge v0, v2, :cond_1

    aget-object v1, v1, v0

    invoke-virtual {v1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_0

    sget-object p0, Lch/duartesantos/opengym/AppIcons;->ALIASES:[Ljava/lang/String;

    aget-object p0, p0, v0

    return-object p0

    :cond_0
    add-int/lit8 v0, v0, 0x1

    goto :goto_0

    :cond_1
    const/4 p0, 0x0

    return-object p0
.end method

.method static current([Z)Ljava/lang/String;
    .locals 3

    const/4 v0, 0x0

    move v1, v0

    .line 27
    :goto_0
    sget-object v2, Lch/duartesantos/opengym/AppIcons;->ALIASES:[Ljava/lang/String;

    array-length v2, v2

    if-ge v1, v2, :cond_1

    array-length v2, p0

    if-ge v1, v2, :cond_1

    aget-boolean v2, p0, v1

    if-eqz v2, :cond_0

    sget-object p0, Lch/duartesantos/opengym/AppIcons;->IDS:[Ljava/lang/String;

    aget-object p0, p0, v1

    return-object p0

    :cond_0
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    .line 28
    :cond_1
    sget-object p0, Lch/duartesantos/opengym/AppIcons;->IDS:[Ljava/lang/String;

    aget-object p0, p0, v0

    return-object p0
.end method
