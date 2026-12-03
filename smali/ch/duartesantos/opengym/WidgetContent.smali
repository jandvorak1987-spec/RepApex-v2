.class final Lch/duartesantos/opengym/WidgetContent;
.super Ljava/lang/Object;
.source "WidgetContent.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lch/duartesantos/opengym/WidgetContent$Icon;
    }
.end annotation


# static fields
.field static final DEFAULT_KIND:Ljava/lang/String; = "streak"

.field static final KINDS:[Ljava/lang/String;


# instance fields
.field final caption:Ljava/lang/String;

.field final freezes:I

.field final icon:Lch/duartesantos/opengym/WidgetContent$Icon;

.field final kind:Ljava/lang/String;

.field final link:Ljava/lang/String;

.field final title:Ljava/lang/String;

.field final trend:[D

.field final value:Ljava/lang/String;


# direct methods
.method static constructor <clinit>()V
    .locals 3

    const/4 v0, 0x7

    .line 16
    new-array v0, v0, [Ljava/lang/String;

    const/4 v1, 0x0

    const-string v2, "streak"

    aput-object v2, v0, v1

    const/4 v1, 0x1

    const-string v2, "weight"

    aput-object v2, v0, v1

    const/4 v1, 0x2

    const-string v2, "week"

    aput-object v2, v0, v1

    const/4 v1, 0x3

    const-string v2, "next"

    aput-object v2, v0, v1

    const/4 v1, 0x4

    const-string v2, "records"

    aput-object v2, v0, v1

    const/4 v1, 0x5

    const-string v2, "volume"

    aput-object v2, v0, v1

    const/4 v1, 0x6

    const-string v2, "challenges"

    aput-object v2, v0, v1

    sput-object v0, Lch/duartesantos/opengym/WidgetContent;->KINDS:[Ljava/lang/String;

    return-void
.end method

.method private constructor <init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V
    .locals 0

    .line 33
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 34
    iput-object p1, p0, Lch/duartesantos/opengym/WidgetContent;->kind:Ljava/lang/String;

    .line 35
    iput-object p2, p0, Lch/duartesantos/opengym/WidgetContent;->icon:Lch/duartesantos/opengym/WidgetContent$Icon;

    .line 36
    const-string p1, ""

    if-nez p3, :cond_0

    move-object p3, p1

    :cond_0
    iput-object p3, p0, Lch/duartesantos/opengym/WidgetContent;->title:Ljava/lang/String;

    if-nez p4, :cond_1

    move-object p4, p1

    .line 37
    :cond_1
    iput-object p4, p0, Lch/duartesantos/opengym/WidgetContent;->value:Ljava/lang/String;

    if-nez p5, :cond_2

    move-object p5, p1

    .line 38
    :cond_2
    iput-object p5, p0, Lch/duartesantos/opengym/WidgetContent;->caption:Ljava/lang/String;

    .line 39
    iput-object p6, p0, Lch/duartesantos/opengym/WidgetContent;->link:Ljava/lang/String;

    if-nez p7, :cond_3

    const/4 p1, 0x0

    .line 40
    new-array p7, p1, [D

    :cond_3
    iput-object p7, p0, Lch/duartesantos/opengym/WidgetContent;->trend:[D

    .line 41
    iput p8, p0, Lch/duartesantos/opengym/WidgetContent;->freezes:I

    return-void
.end method

.method static defaultSecond(Ljava/lang/String;)Ljava/lang/String;
    .locals 1

    .line 51
    const-string v0, "week"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_0

    const-string p0, "streak"

    return-object p0

    :cond_0
    return-object v0
.end method

.method private static label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 1

    const/4 v0, 0x0

    if-nez p0, :cond_0

    goto :goto_0

    .line 55
    :cond_0
    invoke-virtual {p0, p1, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    :goto_0
    if-eqz v0, :cond_2

    .line 56
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    if-eqz p0, :cond_1

    goto :goto_1

    :cond_1
    return-object v0

    :cond_2
    :goto_1
    return-object p2
.end method

.method static nextDay(Lorg/json/JSONObject;Ljava/lang/String;)Lorg/json/JSONObject;
    .locals 7

    .line 138
    const-string v0, "days"

    invoke-virtual {p0, v0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v0

    const/4 v1, 0x0

    if-nez v0, :cond_0

    return-object v1

    :cond_0
    const/4 v2, 0x0

    move v3, v2

    .line 140
    :goto_0
    invoke-virtual {v0}, Lorg/json/JSONArray;->length()I

    move-result v4

    if-ge v3, v4, :cond_5

    .line 141
    invoke-virtual {v0, v3}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v4

    if-eqz v4, :cond_4

    .line 142
    const-string v5, "name"

    invoke-virtual {v4, v5}, Lorg/json/JSONObject;->isNull(Ljava/lang/String;)Z

    move-result v6

    if-nez v6, :cond_4

    const-string v6, ""

    invoke-virtual {v4, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_1

    goto :goto_1

    .line 143
    :cond_1
    const-string v5, "iso"

    invoke-virtual {v4, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    .line 144
    invoke-virtual {v5, p1}, Ljava/lang/String;->compareTo(Ljava/lang/String;)I

    move-result v6

    if-gez v6, :cond_2

    goto :goto_1

    .line 146
    :cond_2
    invoke-virtual {v5, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_3

    const-string v5, "today"

    invoke-virtual {p0, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {p1, v5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_3

    const-string v5, "done"

    invoke-virtual {v4, v5, v2}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v5

    if-eqz v5, :cond_3

    goto :goto_1

    :cond_3
    return-object v4

    :cond_4
    :goto_1
    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :cond_5
    return-object v1
.end method

.method static of(Ljava/lang/String;Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Lch/duartesantos/opengym/WidgetContent;
    .locals 23

    move-object/from16 v0, p1

    .line 71
    invoke-static/range {p0 .. p0}, Lch/duartesantos/opengym/WidgetContent;->validKind(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    if-nez v0, :cond_0

    .line 72
    new-instance v0, Lch/duartesantos/opengym/WidgetContent;

    move-object v1, v2

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->DUMBBELL:Lch/duartesantos/opengym/WidgetContent$Icon;

    const/4 v7, 0x0

    const/4 v8, 0x0

    const-string v3, "openGym"

    const-string v4, ""

    const-string v6, "opengym://home"

    move-object/from16 v5, p3

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    :cond_0
    move-object v1, v2

    move-object/from16 v2, p2

    .line 73
    const-string v3, "labels"

    invoke-virtual {v0, v3}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v3

    .line 74
    invoke-virtual {v1}, Ljava/lang/String;->hashCode()I

    invoke-virtual {v1}, Ljava/lang/String;->hashCode()I

    move-result v4

    const-string v5, "week"

    const-string v6, "weight"

    const-string v7, "records"

    const-string v8, "challenges"

    const-string v9, "next"

    const-string v10, "volume"

    const/4 v12, -0x1

    sparse-switch v4, :sswitch_data_0

    goto :goto_0

    :sswitch_0
    invoke-virtual {v1, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_1

    goto :goto_0

    :cond_1
    const/4 v12, 0x5

    goto :goto_0

    :sswitch_1
    invoke-virtual {v1, v8}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_2

    goto :goto_0

    :cond_2
    const/4 v12, 0x4

    goto :goto_0

    :sswitch_2
    invoke-virtual {v1, v5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_3

    goto :goto_0

    :cond_3
    const/4 v12, 0x3

    goto :goto_0

    :sswitch_3
    invoke-virtual {v1, v9}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_4

    goto :goto_0

    :cond_4
    const/4 v12, 0x2

    goto :goto_0

    :sswitch_4
    invoke-virtual {v1, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_5

    goto :goto_0

    :cond_5
    const/4 v12, 0x1

    goto :goto_0

    :sswitch_5
    invoke-virtual {v1, v10}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_6

    goto :goto_0

    :cond_6
    const/4 v12, 0x0

    .line 127
    :goto_0
    const-string v4, "name"

    const-string v13, " / "

    const-string v14, "0"

    const-string v15, "done"

    const-string v11, "streakInfo"

    move-object/from16 p3, v1

    const-string v1, "line"

    move/from16 v16, v12

    const/4 v12, 0x0

    packed-switch v16, :pswitch_data_0

    invoke-virtual {v0, v11}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v1

    if-nez v1, :cond_7

    .line 128
    const-string v2, "streak"

    const/4 v4, 0x0

    invoke-virtual {v0, v2, v4}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v0

    goto :goto_1

    :cond_7
    const/4 v4, 0x0

    const-string v0, "current"

    invoke-virtual {v1, v0, v4}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v0

    :goto_1
    if-nez v1, :cond_8

    move/from16 v21, v4

    goto :goto_2

    .line 129
    :cond_8
    const-string v2, "freezes"

    invoke-virtual {v1, v2, v4}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v11

    move/from16 v21, v11

    :goto_2
    if-nez v1, :cond_9

    goto :goto_3

    .line 130
    :cond_9
    const-string v2, "bestLine"

    invoke-static {v1, v2}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v12

    :goto_3
    move-object/from16 v18, v12

    .line 131
    new-instance v13, Lch/duartesantos/opengym/WidgetContent;

    sget-object v15, Lch/duartesantos/opengym/WidgetContent$Icon;->FLAME:Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "weekStreak"

    const-string v2, "Week streak"

    invoke-static {v3, v1, v2}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v16

    invoke-static {v0}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v17

    const-string v19, "opengym://stats"

    const/16 v20, 0x0

    const-string v14, "streak"

    invoke-direct/range {v13 .. v21}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v13

    .line 104
    :pswitch_0
    invoke-virtual {v0, v7}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v1

    if-nez v1, :cond_a

    .line 105
    const-string v2, "lastPR"

    invoke-virtual {v0, v2}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    goto :goto_4

    :cond_a
    const-string v0, "last"

    invoke-virtual {v1, v0}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    :goto_4
    if-nez v1, :cond_b

    move-object v2, v12

    goto :goto_5

    .line 106
    :cond_b
    const-string v2, "monthLine"

    invoke-static {v1, v2}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    :goto_5
    if-eqz v0, :cond_e

    .line 108
    invoke-static {v0, v4}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    const-string v5, "value"

    invoke-static {v0, v5}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-nez v4, :cond_c

    goto :goto_6

    :cond_c
    if-nez v0, :cond_d

    move-object v12, v4

    goto :goto_6

    .line 109
    :cond_d
    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v5, " \u00b7 "

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v12

    :goto_6
    if-eqz v12, :cond_e

    move-object v5, v12

    goto :goto_7

    :cond_e
    move-object v5, v2

    :goto_7
    if-nez v1, :cond_f

    goto :goto_8

    .line 112
    :cond_f
    const-string v0, "month"

    const/4 v4, 0x0

    invoke-virtual {v1, v0, v4}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v0

    invoke-static {v0}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v14

    :goto_8
    move-object v4, v14

    .line 113
    new-instance v0, Lch/duartesantos/opengym/WidgetContent;

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->TROPHY:Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v1, "Records"

    invoke-static {v3, v7, v1}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const/4 v7, 0x0

    const/4 v8, 0x0

    const-string v6, "opengym://stats"

    move-object/from16 v1, p3

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    :pswitch_1
    move-object/from16 v2, p3

    .line 121
    invoke-virtual {v0, v8}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    if-nez v0, :cond_10

    .line 122
    const-string v4, "\u2013"

    goto :goto_9

    :cond_10
    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const/4 v5, 0x0

    invoke-virtual {v0, v15, v5}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v6

    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v6, "total"

    invoke-virtual {v0, v6, v5}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v5

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    :goto_9
    if-nez v0, :cond_11

    :goto_a
    move-object v5, v12

    goto :goto_b

    .line 123
    :cond_11
    invoke-static {v0, v9}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    if-eqz v5, :cond_12

    invoke-static {v0, v9}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v12

    goto :goto_a

    :cond_12
    invoke-static {v0, v1}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v12

    goto :goto_a

    .line 124
    :goto_b
    new-instance v0, Lch/duartesantos/opengym/WidgetContent;

    move-object v1, v2

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->MEDAL:Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v6, "Challenges"

    invoke-static {v3, v8, v6}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const/4 v7, 0x0

    const/4 v8, 0x0

    const-string v6, "opengym://home"

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    :pswitch_2
    move-object/from16 v4, p3

    .line 85
    invoke-virtual {v0, v5}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v5

    if-nez v5, :cond_13

    const/4 v6, 0x0

    const/4 v7, 0x0

    goto :goto_c

    :cond_13
    const/4 v7, 0x0

    .line 86
    invoke-virtual {v5, v15, v7}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v6

    :goto_c
    if-nez v5, :cond_14

    move v5, v7

    goto :goto_d

    .line 87
    :cond_14
    const-string v8, "planned"

    invoke-virtual {v5, v8, v7}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v5

    .line 89
    :goto_d
    const-string v8, "weekUntil"

    invoke-static {v0, v8}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v8

    if-eqz v8, :cond_15

    .line 90
    invoke-virtual {v2, v8}, Ljava/lang/String;->compareTo(Ljava/lang/String;)I

    move-result v2

    if-ltz v2, :cond_15

    move v6, v7

    .line 91
    :cond_15
    invoke-virtual {v0, v11}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    if-lez v5, :cond_16

    .line 92
    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, v6}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, v5}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    goto :goto_e

    :cond_16
    invoke-static {v6}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v2

    .line 93
    :goto_e
    new-instance v5, Lch/duartesantos/opengym/WidgetContent;

    move-object v6, v4

    move-object v4, v2

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->CALENDAR:Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v7, "thisWeek"

    const-string v8, "This week"

    invoke-static {v3, v7, v8}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    if-nez v0, :cond_17

    goto :goto_f

    :cond_17
    invoke-static {v0, v1}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v12

    :goto_f
    const/4 v7, 0x0

    const/4 v8, 0x0

    move-object v1, v6

    const-string v6, "opengym://home"

    move-object v0, v5

    move-object v5, v12

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    :pswitch_3
    move-object/from16 v1, p3

    .line 96
    const-string v5, "nextWorkout"

    const-string v6, "Next workout"

    invoke-static {v3, v5, v6}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    .line 97
    invoke-static/range {p1 .. p2}, Lch/duartesantos/opengym/WidgetContent;->nextDay(Lorg/json/JSONObject;Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    if-nez v0, :cond_18

    .line 98
    new-instance v0, Lch/duartesantos/opengym/WidgetContent;

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->DUMBBELL:Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v4, "nothingPlanned"

    const-string v6, "Nothing planned"

    invoke-static {v3, v4, v6}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    const-string v6, "restDay"

    invoke-static {v3, v6, v12}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const/4 v7, 0x0

    const/4 v8, 0x0

    const-string v6, "opengym://home"

    move-object/from16 v22, v5

    move-object v5, v3

    move-object/from16 v3, v22

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    .line 99
    :cond_18
    const-string v6, "iso"

    invoke-virtual {v0, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v2, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_19

    .line 100
    const-string v2, "today"

    const-string v6, "Today"

    invoke-static {v3, v2, v6}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    goto :goto_10

    :cond_19
    const-string v2, "weekday"

    invoke-static {v0, v2}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    .line 101
    :goto_10
    new-instance v3, Lch/duartesantos/opengym/WidgetContent;

    move-object v6, v3

    move-object v3, v5

    move-object v5, v2

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->DUMBBELL:Lch/duartesantos/opengym/WidgetContent$Icon;

    invoke-static {v0, v4}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    const-string v7, "ids"

    invoke-virtual {v0, v7}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/WidgetContent;->startLink(Lorg/json/JSONArray;)Ljava/lang/String;

    move-result-object v0

    const/4 v7, 0x0

    const/4 v8, 0x0

    move-object/from16 v22, v6

    move-object v6, v0

    move-object/from16 v0, v22

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    :pswitch_4
    move-object/from16 v2, p3

    const/4 v7, 0x0

    .line 76
    invoke-virtual {v0, v6}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    .line 77
    const-string v4, "weightGoal"

    const-string v5, "Weight goal"

    invoke-static {v3, v4, v5}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    if-nez v0, :cond_1a

    .line 78
    new-instance v0, Lch/duartesantos/opengym/WidgetContent;

    move-object v1, v2

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->SCALE:Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v5, "noWeighIn"

    const-string v6, "No weigh-ins yet"

    invoke-static {v3, v5, v6}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    const/4 v7, 0x0

    const/4 v8, 0x0

    move-object v3, v4

    const-string v4, "\u2013"

    const-string v6, "opengym://weigh-in"

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    :cond_1a
    move-object v3, v4

    .line 79
    const-string v4, "trend"

    invoke-virtual {v0, v4}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v4

    if-nez v4, :cond_1b

    move v5, v7

    move v6, v5

    goto :goto_11

    .line 80
    :cond_1b
    invoke-virtual {v4}, Lorg/json/JSONArray;->length()I

    move-result v5

    move v6, v7

    :goto_11
    new-array v7, v5, [D

    move v11, v6

    :goto_12
    if-ge v11, v5, :cond_1c

    const-wide/high16 v8, 0x7ff8000000000000L    # Double.NaN

    .line 81
    invoke-virtual {v4, v11, v8, v9}, Lorg/json/JSONArray;->optDouble(ID)D

    move-result-wide v8

    aput-wide v8, v7, v11

    add-int/lit8 v11, v11, 0x1

    goto :goto_12

    .line 82
    :cond_1c
    new-instance v4, Lch/duartesantos/opengym/WidgetContent;

    move-object v6, v2

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->SCALE:Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v5, "currentText"

    invoke-static {v0, v5}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-static {v0, v1}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    move-object v1, v6

    const-string v6, "opengym://weigh-in"

    const/4 v8, 0x0

    move-object/from16 v22, v5

    move-object v5, v0

    move-object v0, v4

    move-object/from16 v4, v22

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    :pswitch_5
    move-object/from16 v2, p3

    .line 116
    invoke-virtual {v0, v10}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    .line 117
    new-instance v4, Lch/duartesantos/opengym/WidgetContent;

    move-object v6, v2

    sget-object v2, Lch/duartesantos/opengym/WidgetContent$Icon;->CHART:Lch/duartesantos/opengym/WidgetContent$Icon;

    const-string v5, "Volume"

    invoke-static {v3, v10, v5}, Lch/duartesantos/opengym/WidgetContent;->label(Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    if-nez v0, :cond_1d

    goto :goto_13

    :cond_1d
    const-string v5, "nowText"

    invoke-static {v0, v5}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v14

    :goto_13
    if-nez v0, :cond_1e

    goto :goto_14

    :cond_1e
    invoke-static {v0, v1}, Lch/duartesantos/opengym/WidgetContent;->str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v12

    :goto_14
    move-object v5, v12

    const/4 v7, 0x0

    const/4 v8, 0x0

    move-object v1, v6

    const-string v6, "opengym://stats"

    move-object v0, v4

    move-object v4, v14

    invoke-direct/range {v0 .. v8}, Lch/duartesantos/opengym/WidgetContent;-><init>(Ljava/lang/String;Lch/duartesantos/opengym/WidgetContent$Icon;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[DI)V

    return-object v0

    :sswitch_data_0
    .sparse-switch
        -0x305518e6 -> :sswitch_5
        -0x2f2ebd88 -> :sswitch_4
        0x338af3 -> :sswitch_3
        0x379ff4 -> :sswitch_2
        0x1fb51070 -> :sswitch_1
        0x40871e42 -> :sswitch_0
    .end sparse-switch

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method static startLink(Lorg/json/JSONArray;)Ljava/lang/String;
    .locals 6

    .line 153
    const-string v0, "opengym://home"

    if-eqz p0, :cond_5

    invoke-virtual {p0}, Lorg/json/JSONArray;->length()I

    move-result v1

    if-nez v1, :cond_0

    goto :goto_2

    .line 154
    :cond_0
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "opengym://start?r="

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    const/4 v2, 0x0

    .line 155
    :goto_0
    invoke-virtual {p0}, Lorg/json/JSONArray;->length()I

    move-result v3

    const/16 v4, 0x3d

    if-ge v2, v3, :cond_3

    const/16 v3, 0x8

    if-ge v2, v3, :cond_3

    .line 156
    const-string v3, ""

    invoke-virtual {p0, v2, v3}, Lorg/json/JSONArray;->optString(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 158
    const-string v5, "[A-Za-z0-9_.:-]{1,64}"

    invoke-virtual {v3, v5}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v5

    if-nez v5, :cond_1

    goto :goto_1

    .line 159
    :cond_1
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->length()I

    move-result v5

    add-int/lit8 v5, v5, -0x1

    invoke-virtual {v1, v5}, Ljava/lang/StringBuilder;->charAt(I)C

    move-result v5

    if-eq v5, v4, :cond_2

    const/16 v4, 0x2c

    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    .line 160
    :cond_2
    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :goto_1
    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    .line 162
    :cond_3
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->length()I

    move-result p0

    add-int/lit8 p0, p0, -0x1

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->charAt(I)C

    move-result p0

    if-ne p0, v4, :cond_4

    return-object v0

    :cond_4
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    :cond_5
    :goto_2
    return-object v0
.end method

.method private static str(Lorg/json/JSONObject;Ljava/lang/String;)Ljava/lang/String;
    .locals 2

    const/4 v0, 0x0

    if-eqz p0, :cond_2

    .line 60
    invoke-virtual {p0, p1}, Lorg/json/JSONObject;->isNull(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_0

    goto :goto_0

    .line 61
    :cond_0
    invoke-virtual {p0, p1, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    if-eqz p0, :cond_2

    .line 62
    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_1

    goto :goto_0

    :cond_1
    return-object p0

    :cond_2
    :goto_0
    return-object v0
.end method

.method static validKind(Ljava/lang/String;)Ljava/lang/String;
    .locals 5

    if-eqz p0, :cond_1

    .line 45
    sget-object v0, Lch/duartesantos/opengym/WidgetContent;->KINDS:[Ljava/lang/String;

    array-length v1, v0

    const/4 v2, 0x0

    :goto_0
    if-ge v2, v1, :cond_1

    aget-object v3, v0, v2

    invoke-virtual {v3, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_0

    return-object v3

    :cond_0
    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    .line 46
    :cond_1
    const-string p0, "streak"

    return-object p0
.end method
