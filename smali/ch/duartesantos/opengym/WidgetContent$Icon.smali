.class final enum Lch/duartesantos/opengym/WidgetContent$Icon;
.super Ljava/lang/Enum;
.source "WidgetContent.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lch/duartesantos/opengym/WidgetContent;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x4018
    name = "Icon"
.end annotation

.annotation system Ldalvik/annotation/Signature;
    value = {
        "Ljava/lang/Enum<",
        "Lch/duartesantos/opengym/WidgetContent$Icon;",
        ">;"
    }
.end annotation


# static fields
.field private static final synthetic $VALUES:[Lch/duartesantos/opengym/WidgetContent$Icon;

.field public static final enum CALENDAR:Lch/duartesantos/opengym/WidgetContent$Icon;

.field public static final enum CHART:Lch/duartesantos/opengym/WidgetContent$Icon;

.field public static final enum DUMBBELL:Lch/duartesantos/opengym/WidgetContent$Icon;

.field public static final enum FLAME:Lch/duartesantos/opengym/WidgetContent$Icon;

.field public static final enum MEDAL:Lch/duartesantos/opengym/WidgetContent$Icon;

.field public static final enum SCALE:Lch/duartesantos/opengym/WidgetContent$Icon;

.field public static final enum TROPHY:Lch/duartesantos/opengym/WidgetContent$Icon;


# direct methods
.method private static synthetic $values()[Lch/duartesantos/opengym/WidgetContent$Icon;
    .locals 7

    .line 20
    sget-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->FLAME:Lch/duartesantos/opengym/WidgetContent$Icon;

    sget-object v1, Lch/duartesantos/opengym/WidgetContent$Icon;->SCALE:Lch/duartesantos/opengym/WidgetContent$Icon;

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->CALENDAR:Lch/duartesantos/opengym/WidgetContent$Icon;

    sget-object v3, Lch/duartesantos/opengym/WidgetContent$Icon;->DUMBBELL:Lch/duartesantos/opengym/WidgetContent$Icon;

    sget-object v4, Lch/duartesantos/opengym/WidgetContent$Icon;->TROPHY:Lch/duartesantos/opengym/WidgetContent$Icon;

    sget-object v5, Lch/duartesantos/opengym/WidgetContent$Icon;->CHART:Lch/duartesantos/opengym/WidgetContent$Icon;

    sget-object v6, Lch/duartesantos/opengym/WidgetContent$Icon;->MEDAL:Lch/duartesantos/opengym/WidgetContent$Icon;

    filled-new-array/range {v0 .. v6}, [Lch/duartesantos/opengym/WidgetContent$Icon;

    move-result-object v0

    return-object v0
.end method

.method static constructor <clinit>()V
    .locals 3

    .line 20
    new-instance v0, Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "FLAME"

    const/4 v2, 0x0

    invoke-direct {v0, v1, v2}, Lch/duartesantos/opengym/WidgetContent$Icon;-><init>(Ljava/lang/String;I)V

    sput-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->FLAME:Lch/duartesantos/opengym/WidgetContent$Icon;

    new-instance v0, Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "SCALE"

    const/4 v2, 0x1

    invoke-direct {v0, v1, v2}, Lch/duartesantos/opengym/WidgetContent$Icon;-><init>(Ljava/lang/String;I)V

    sput-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->SCALE:Lch/duartesantos/opengym/WidgetContent$Icon;

    new-instance v0, Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "CALENDAR"

    const/4 v2, 0x2

    invoke-direct {v0, v1, v2}, Lch/duartesantos/opengym/WidgetContent$Icon;-><init>(Ljava/lang/String;I)V

    sput-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->CALENDAR:Lch/duartesantos/opengym/WidgetContent$Icon;

    new-instance v0, Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "DUMBBELL"

    const/4 v2, 0x3

    invoke-direct {v0, v1, v2}, Lch/duartesantos/opengym/WidgetContent$Icon;-><init>(Ljava/lang/String;I)V

    sput-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->DUMBBELL:Lch/duartesantos/opengym/WidgetContent$Icon;

    new-instance v0, Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "TROPHY"

    const/4 v2, 0x4

    invoke-direct {v0, v1, v2}, Lch/duartesantos/opengym/WidgetContent$Icon;-><init>(Ljava/lang/String;I)V

    sput-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->TROPHY:Lch/duartesantos/opengym/WidgetContent$Icon;

    new-instance v0, Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "CHART"

    const/4 v2, 0x5

    invoke-direct {v0, v1, v2}, Lch/duartesantos/opengym/WidgetContent$Icon;-><init>(Ljava/lang/String;I)V

    sput-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->CHART:Lch/duartesantos/opengym/WidgetContent$Icon;

    new-instance v0, Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "MEDAL"

    const/4 v2, 0x6

    invoke-direct {v0, v1, v2}, Lch/duartesantos/opengym/WidgetContent$Icon;-><init>(Ljava/lang/String;I)V

    sput-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->MEDAL:Lch/duartesantos/opengym/WidgetContent$Icon;

    invoke-static {}, Lch/duartesantos/opengym/WidgetContent$Icon;->$values()[Lch/duartesantos/opengym/WidgetContent$Icon;

    move-result-object v0

    sput-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->$VALUES:[Lch/duartesantos/opengym/WidgetContent$Icon;

    return-void
.end method

.method private constructor <init>(Ljava/lang/String;I)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x1000,
            0x1000
        }
        names = {
            null,
            null
        }
    .end annotation

    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .line 20
    invoke-direct {p0, p1, p2}, Ljava/lang/Enum;-><init>(Ljava/lang/String;I)V

    return-void
.end method

.method public static valueOf(Ljava/lang/String;)Lch/duartesantos/opengym/WidgetContent$Icon;
    .locals 1
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8000
        }
        names = {
            null
        }
    .end annotation

    .line 20
    const-class v0, Lch/duartesantos/opengym/WidgetContent$Icon;

    invoke-static {v0, p0}, Ljava/lang/Enum;->valueOf(Ljava/lang/Class;Ljava/lang/String;)Ljava/lang/Enum;

    move-result-object p0

    check-cast p0, Lch/duartesantos/opengym/WidgetContent$Icon;

    return-object p0
.end method

.method public static values()[Lch/duartesantos/opengym/WidgetContent$Icon;
    .locals 1

    .line 20
    sget-object v0, Lch/duartesantos/opengym/WidgetContent$Icon;->$VALUES:[Lch/duartesantos/opengym/WidgetContent$Icon;

    invoke-virtual {v0}, [Lch/duartesantos/opengym/WidgetContent$Icon;->clone()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, [Lch/duartesantos/opengym/WidgetContent$Icon;

    return-object v0
.end method
