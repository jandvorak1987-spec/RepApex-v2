.class final Lch/duartesantos/opengym/UpdateFile;
.super Ljava/lang/Object;
.source "UpdateFile.java"


# static fields
.field private static final NAME:Ljava/util/regex/Pattern;

.field private static final SHA256:Ljava/util/regex/Pattern;


# direct methods
.method static constructor <clinit>()V
    .locals 1

    .line 12
    const-string v0, "opengym-update(-[a-z0-9]{1,16})?\\.apk"

    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lch/duartesantos/opengym/UpdateFile;->NAME:Ljava/util/regex/Pattern;

    .line 13
    const-string v0, "[0-9a-fA-F]{64}"

    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lch/duartesantos/opengym/UpdateFile;->SHA256:Ljava/util/regex/Pattern;

    return-void
.end method

.method private constructor <init>()V
    .locals 0

    .line 15
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static hashOk(Ljava/lang/String;)Z
    .locals 1

    if-eqz p0, :cond_0

    .line 24
    sget-object v0, Lch/duartesantos/opengym/UpdateFile;->SHA256:Ljava/util/regex/Pattern;

    invoke-virtual {v0, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object p0

    invoke-virtual {p0}, Ljava/util/regex/Matcher;->matches()Z

    move-result p0

    if-eqz p0, :cond_0

    const/4 p0, 0x1

    return p0

    :cond_0
    const/4 p0, 0x0

    return p0
.end method

.method static nameOk(Ljava/lang/String;)Z
    .locals 1

    if-eqz p0, :cond_0

    .line 19
    sget-object v0, Lch/duartesantos/opengym/UpdateFile;->NAME:Ljava/util/regex/Pattern;

    invoke-virtual {v0, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object p0

    invoke-virtual {p0}, Ljava/util/regex/Matcher;->matches()Z

    move-result p0

    if-eqz p0, :cond_0

    const/4 p0, 0x1

    return p0

    :cond_0
    const/4 p0, 0x0

    return p0
.end method
