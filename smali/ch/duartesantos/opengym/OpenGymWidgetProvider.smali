.class public Lch/duartesantos/opengym/OpenGymWidgetProvider;
.super Landroid/appwidget/AppWidgetProvider;
.source "OpenGymWidgetProvider.java"


# static fields
.field static final PREFS:Ljava/lang/String; = "opengym_widgets"

.field static final SNAPSHOT:Ljava/lang/String; = "snapshot"


# direct methods
.method public constructor <init>()V
    .locals 0

    .line 30
    invoke-direct {p0}, Landroid/appwidget/AppWidgetProvider;-><init>()V

    return-void
.end method

.method static accentOf(Lorg/json/JSONObject;)I
    .locals 2

    const/4 v0, 0x0

    if-nez p0, :cond_0

    goto :goto_0

    .line 156
    :cond_0
    :try_start_0
    const-string v1, "accent"

    invoke-virtual {p0, v1, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    :goto_0
    if-eqz v0, :cond_1

    .line 157
    const-string p0, "#[0-9a-fA-F]{6}"

    invoke-virtual {v0, p0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result p0

    if-eqz p0, :cond_1

    invoke-static {v0}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result p0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return p0

    :catch_0
    :cond_1
    const p0, -0xcf2ea8

    return p0
.end method

.method static build(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;I)Landroid/widget/RemoteViews;
    .locals 16

    move-object/from16 v0, p0

    .line 85
    invoke-virtual/range {p1 .. p2}, Landroid/appwidget/AppWidgetManager;->getAppWidgetOptions(I)Landroid/os/Bundle;

    move-result-object v1

    const/4 v2, 0x0

    if-nez v1, :cond_0

    move v3, v2

    goto :goto_0

    .line 86
    :cond_0
    const-string v3, "appWidgetMinWidth"

    invoke-virtual {v1, v3, v2}, Landroid/os/Bundle;->getInt(Ljava/lang/String;I)I

    move-result v3

    :goto_0
    if-nez v1, :cond_1

    move v1, v2

    goto :goto_1

    .line 87
    :cond_1
    const-string v4, "appWidgetMinHeight"

    invoke-virtual {v1, v4, v2}, Landroid/os/Bundle;->getInt(Ljava/lang/String;I)I

    move-result v1

    :goto_1
    const/16 v4, 0xdc

    const/4 v5, 0x1

    if-lt v3, v4, :cond_2

    move v10, v5

    goto :goto_2

    :cond_2
    move v10, v2

    :goto_2
    if-nez v10, :cond_3

    if-lez v1, :cond_3

    const/16 v3, 0x5a

    if-ge v1, v3, :cond_3

    move v4, v5

    goto :goto_3

    :cond_3
    move v4, v2

    .line 90
    :goto_3
    invoke-static {v0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->prefs(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object v1

    .line 91
    invoke-static/range {p2 .. p2}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->kindKey(I)Ljava/lang/String;

    move-result-object v2

    const/4 v3, 0x0

    invoke-interface {v1, v2, v3}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Lch/duartesantos/opengym/WidgetContent;->validKind(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    .line 92
    invoke-static/range {p2 .. p2}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->secondKey(I)Ljava/lang/String;

    move-result-object v3

    invoke-static {v2}, Lch/duartesantos/opengym/WidgetContent;->defaultSecond(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-interface {v1, v3, v5}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Lch/duartesantos/opengym/WidgetContent;->validKind(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    .line 93
    invoke-static {v0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->snapshot(Landroid/content/Context;)Lorg/json/JSONObject;

    move-result-object v12

    .line 94
    invoke-static {}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->today()Ljava/lang/String;

    move-result-object v13

    .line 95
    sget v1, Lch/duartesantos/opengym/R$string;->widget_empty:I

    invoke-virtual {v0, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v14

    .line 96
    invoke-static {v12}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->accentOf(Lorg/json/JSONObject;)I

    move-result v3

    if-eqz v10, :cond_4

    .line 98
    sget v1, Lch/duartesantos/opengym/R$layout;->widget_medium:I

    goto :goto_4

    :cond_4
    if-eqz v4, :cond_5

    sget v1, Lch/duartesantos/opengym/R$layout;->widget_row:I

    goto :goto_4

    :cond_5
    sget v1, Lch/duartesantos/opengym/R$layout;->widget_small:I

    .line 99
    :goto_4
    new-instance v5, Landroid/widget/RemoteViews;

    invoke-virtual {v0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v6

    invoke-direct {v5, v6, v1}, Landroid/widget/RemoteViews;-><init>(Ljava/lang/String;I)V

    .line 100
    invoke-static {v2, v12, v13, v14}, Lch/duartesantos/opengym/WidgetContent;->of(Ljava/lang/String;Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Lch/duartesantos/opengym/WidgetContent;

    move-result-object v2

    move-object v1, v5

    .line 101
    sget v5, Lch/duartesantos/opengym/R$id;->icon_a:I

    sget v6, Lch/duartesantos/opengym/R$id;->title_a:I

    sget v7, Lch/duartesantos/opengym/R$id;->value_a:I

    sget v8, Lch/duartesantos/opengym/R$id;->caption_a:I

    sget v9, Lch/duartesantos/opengym/R$id;->trend_a:I

    invoke-static/range {v0 .. v9}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->fill(Landroid/content/Context;Landroid/widget/RemoteViews;Lch/duartesantos/opengym/WidgetContent;IZIIIII)V

    move-object v15, v2

    .line 102
    sget v2, Lch/duartesantos/opengym/R$id;->widget_root:I

    iget-object v4, v15, Lch/duartesantos/opengym/WidgetContent;->link:Ljava/lang/String;

    mul-int/lit8 v5, p2, 0x4

    invoke-static {v0, v4, v5}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->open(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object v4

    invoke-virtual {v1, v2, v4}, Landroid/widget/RemoteViews;->setOnClickPendingIntent(ILandroid/app/PendingIntent;)V

    if-eqz v10, :cond_6

    .line 104
    invoke-static {v11, v12, v13, v14}, Lch/duartesantos/opengym/WidgetContent;->of(Ljava/lang/String;Lorg/json/JSONObject;Ljava/lang/String;Ljava/lang/String;)Lch/duartesantos/opengym/WidgetContent;

    move-result-object v2

    move v4, v5

    .line 105
    sget v5, Lch/duartesantos/opengym/R$id;->icon_b:I

    sget v6, Lch/duartesantos/opengym/R$id;->title_b:I

    sget v7, Lch/duartesantos/opengym/R$id;->value_b:I

    sget v8, Lch/duartesantos/opengym/R$id;->caption_b:I

    sget v9, Lch/duartesantos/opengym/R$id;->trend_b:I

    move v10, v4

    const/4 v4, 0x0

    invoke-static/range {v0 .. v9}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->fill(Landroid/content/Context;Landroid/widget/RemoteViews;Lch/duartesantos/opengym/WidgetContent;IZIIIII)V

    .line 106
    sget v3, Lch/duartesantos/opengym/R$id;->col_a:I

    iget-object v4, v15, Lch/duartesantos/opengym/WidgetContent;->link:Ljava/lang/String;

    add-int/lit8 v5, v10, 0x1

    invoke-static {v0, v4, v5}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->open(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object v4

    invoke-virtual {v1, v3, v4}, Landroid/widget/RemoteViews;->setOnClickPendingIntent(ILandroid/app/PendingIntent;)V

    .line 107
    sget v3, Lch/duartesantos/opengym/R$id;->col_b:I

    iget-object v2, v2, Lch/duartesantos/opengym/WidgetContent;->link:Ljava/lang/String;

    add-int/lit8 v5, v10, 0x2

    invoke-static {v0, v2, v5}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->open(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object v0

    invoke-virtual {v1, v3, v0}, Landroid/widget/RemoteViews;->setOnClickPendingIntent(ILandroid/app/PendingIntent;)V

    :cond_6
    return-object v1
.end method

.method static draw(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;I)V
    .locals 0

    .line 78
    :try_start_0
    invoke-static {p0, p1, p2}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->build(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;I)Landroid/widget/RemoteViews;

    move-result-object p0

    invoke-virtual {p1, p2, p0}, Landroid/appwidget/AppWidgetManager;->updateAppWidget(ILandroid/widget/RemoteViews;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method private static fill(Landroid/content/Context;Landroid/widget/RemoteViews;Lch/duartesantos/opengym/WidgetContent;IZIIIII)V
    .locals 4

    .line 114
    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->icon:Lch/duartesantos/opengym/WidgetContent$Icon;

    invoke-static {v0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->iconRes(Lch/duartesantos/opengym/WidgetContent$Icon;)I

    move-result v0

    invoke-virtual {p1, p5, v0}, Landroid/widget/RemoteViews;->setImageViewResource(II)V

    .line 116
    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->icon:Lch/duartesantos/opengym/WidgetContent$Icon;

    sget-object v1, Lch/duartesantos/opengym/WidgetContent$Icon;->FLAME:Lch/duartesantos/opengym/WidgetContent$Icon;

    if-ne v0, v1, :cond_0

    sget v0, Lch/duartesantos/opengym/R$color;->widget_flame:I

    invoke-virtual {p0, v0}, Landroid/content/Context;->getColor(I)I

    move-result v0

    goto :goto_0

    :cond_0
    move v0, p3

    .line 117
    :goto_0
    const-string v1, "setColorFilter"

    invoke-virtual {p1, p5, v1, v0}, Landroid/widget/RemoteViews;->setInt(ILjava/lang/String;I)V

    .line 118
    iget-object p5, p2, Lch/duartesantos/opengym/WidgetContent;->value:Ljava/lang/String;

    .line 120
    iget v0, p2, Lch/duartesantos/opengym/WidgetContent;->freezes:I

    const/4 v1, 0x2

    const/4 v2, 0x0

    if-lez v0, :cond_2

    .line 121
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0, p5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    const/16 p5, 0x20

    invoke-virtual {v0, p5}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move-result-object p5

    move v0, v2

    .line 122
    :goto_1
    iget v3, p2, Lch/duartesantos/opengym/WidgetContent;->freezes:I

    invoke-static {v1, v3}, Ljava/lang/Math;->min(II)I

    move-result v3

    if-ge v0, v3, :cond_1

    const-string v3, " \u2744\ufe0e"

    invoke-virtual {p5, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 v0, v0, 0x1

    goto :goto_1

    .line 123
    :cond_1
    invoke-virtual {p5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p5

    .line 125
    :cond_2
    invoke-virtual {p1, p7, p5}, Landroid/widget/RemoteViews;->setTextViewText(ILjava/lang/CharSequence;)V

    if-eqz p4, :cond_4

    .line 126
    iget-object p5, p2, Lch/duartesantos/opengym/WidgetContent;->title:Ljava/lang/String;

    invoke-virtual {p5}, Ljava/lang/String;->isEmpty()Z

    move-result p5

    if-nez p5, :cond_4

    new-instance p5, Ljava/lang/StringBuilder;

    invoke-direct {p5}, Ljava/lang/StringBuilder;-><init>()V

    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->title:Ljava/lang/String;

    invoke-virtual {p5, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p5

    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->caption:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_3

    const-string v0, ""

    goto :goto_2

    :cond_3
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v3, " \u00b7 "

    invoke-direct {v0, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    iget-object v3, p2, Lch/duartesantos/opengym/WidgetContent;->caption:Ljava/lang/String;

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    :goto_2
    invoke-virtual {p5, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p5

    invoke-virtual {p5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p5

    goto :goto_3

    :cond_4
    iget-object p5, p2, Lch/duartesantos/opengym/WidgetContent;->caption:Ljava/lang/String;

    :goto_3
    invoke-virtual {p1, p8, p5}, Landroid/widget/RemoteViews;->setTextViewText(ILjava/lang/CharSequence;)V

    const/16 p5, 0x8

    if-eqz p4, :cond_5

    .line 127
    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->title:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_5

    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->caption:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_5

    move v0, p5

    goto :goto_4

    :cond_5
    move v0, v2

    :goto_4
    invoke-virtual {p1, p8, v0}, Landroid/widget/RemoteViews;->setViewVisibility(II)V

    .line 128
    new-instance p8, Ljava/lang/StringBuilder;

    invoke-direct {p8}, Ljava/lang/StringBuilder;-><init>()V

    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->title:Ljava/lang/String;

    invoke-virtual {p8, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p8

    const-string v0, ": "

    invoke-virtual {p8, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p8

    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->value:Ljava/lang/String;

    invoke-virtual {p8, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p8

    const-string v0, ". "

    invoke-virtual {p8, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p8

    iget-object v0, p2, Lch/duartesantos/opengym/WidgetContent;->caption:Ljava/lang/String;

    invoke-virtual {p8, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p8

    invoke-virtual {p8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p8

    invoke-virtual {p1, p7, p8}, Landroid/widget/RemoteViews;->setContentDescription(ILjava/lang/CharSequence;)V

    if-nez p4, :cond_8

    .line 130
    iget-object p4, p2, Lch/duartesantos/opengym/WidgetContent;->title:Ljava/lang/String;

    invoke-virtual {p1, p6, p4}, Landroid/widget/RemoteViews;->setTextViewText(ILjava/lang/CharSequence;)V

    .line 131
    iget-object p4, p2, Lch/duartesantos/opengym/WidgetContent;->trend:[D

    array-length p4, p4

    if-lt p4, v1, :cond_6

    iget-object p2, p2, Lch/duartesantos/opengym/WidgetContent;->trend:[D

    invoke-static {p0, p2, p3}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->sparkline(Landroid/content/Context;[DI)Landroid/graphics/Bitmap;

    move-result-object p0

    goto :goto_5

    :cond_6
    const/4 p0, 0x0

    :goto_5
    if-eqz p0, :cond_7

    .line 133
    invoke-virtual {p1, p9, p0}, Landroid/widget/RemoteViews;->setImageViewBitmap(ILandroid/graphics/Bitmap;)V

    .line 134
    invoke-virtual {p1, p9, v2}, Landroid/widget/RemoteViews;->setViewVisibility(II)V

    return-void

    .line 136
    :cond_7
    invoke-virtual {p1, p9, p5}, Landroid/widget/RemoteViews;->setViewVisibility(II)V

    :cond_8
    return-void
.end method

.method private static iconRes(Lch/duartesantos/opengym/WidgetContent$Icon;)I
    .locals 1

    .line 142
    sget-object v0, Lch/duartesantos/opengym/OpenGymWidgetProvider$1;->$SwitchMap$ch$duartesantos$opengym$WidgetContent$Icon:[I

    invoke-virtual {p0}, Lch/duartesantos/opengym/WidgetContent$Icon;->ordinal()I

    move-result p0

    aget p0, v0, p0

    packed-switch p0, :pswitch_data_0

    .line 149
    sget p0, Lch/duartesantos/opengym/R$drawable;->ic_widget_flame:I

    return p0

    .line 148
    :pswitch_0
    sget p0, Lch/duartesantos/opengym/R$drawable;->ic_widget_medal:I

    return p0

    .line 147
    :pswitch_1
    sget p0, Lch/duartesantos/opengym/R$drawable;->ic_widget_chart:I

    return p0

    .line 146
    :pswitch_2
    sget p0, Lch/duartesantos/opengym/R$drawable;->ic_widget_trophy:I

    return p0

    .line 145
    :pswitch_3
    sget p0, Lch/duartesantos/opengym/R$drawable;->ic_widget_dumbbell:I

    return p0

    .line 144
    :pswitch_4
    sget p0, Lch/duartesantos/opengym/R$drawable;->ic_widget_calendar:I

    return p0

    .line 143
    :pswitch_5
    sget p0, Lch/duartesantos/opengym/R$drawable;->ic_widget_scale:I

    return p0

    :pswitch_data_0
    .packed-switch 0x1
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method static kindKey(I)Ljava/lang/String;
    .locals 2

    .line 34
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "kind_"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static open(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;
    .locals 2

    .line 200
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lch/duartesantos/opengym/MainActivity;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v1, "android.intent.action.VIEW"

    .line 201
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    .line 202
    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/content/Intent;->setData(Landroid/net/Uri;)Landroid/content/Intent;

    move-result-object p1

    const/high16 v0, 0x30000000

    .line 203
    invoke-virtual {p1, v0}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    move-result-object p1

    const/high16 v0, 0xc000000

    .line 204
    invoke-static {p0, p2, p1, v0}, Landroid/app/PendingIntent;->getActivity(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object p0

    return-object p0
.end method

.method static prefs(Landroid/content/Context;)Landroid/content/SharedPreferences;
    .locals 2

    .line 55
    const-string v0, "opengym_widgets"

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    return-object p0
.end method

.method static secondKey(I)Ljava/lang/String;
    .locals 2

    .line 35
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "kind2_"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static snapshot(Landroid/content/Context;)Lorg/json/JSONObject;
    .locals 2

    .line 66
    invoke-static {p0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->prefs(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    const-string v0, "snapshot"

    const/4 v1, 0x0

    invoke-interface {p0, v0, v1}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    if-nez p0, :cond_0

    return-object v1

    .line 68
    :cond_0
    :try_start_0
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object v0

    :catch_0
    return-object v1
.end method

.method static sparkline(Landroid/content/Context;[DI)Landroid/graphics/Bitmap;
    .locals 24

    move-object/from16 v0, p1

    .line 166
    invoke-virtual/range {p0 .. p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v1

    iget v1, v1, Landroid/util/DisplayMetrics;->density:F

    const/high16 v2, 0x43200000    # 160.0f

    mul-float/2addr v2, v1

    .line 167
    invoke-static {v2}, Ljava/lang/Math;->round(F)I

    move-result v2

    const/high16 v3, 0x41b00000    # 22.0f

    mul-float/2addr v3, v1

    invoke-static {v3}, Ljava/lang/Math;->round(F)I

    move-result v3

    .line 170
    array-length v4, v0

    const-wide/high16 v5, 0x7ff0000000000000L    # Double.POSITIVE_INFINITY

    const-wide/high16 v7, -0x10000000000000L    # Double.NEGATIVE_INFINITY

    const/4 v9, 0x0

    move v10, v9

    move v11, v10

    :goto_0
    if-ge v10, v4, :cond_1

    aget-wide v12, v0, v10

    invoke-static {v12, v13}, Ljava/lang/Double;->isNaN(D)Z

    move-result v14

    if-nez v14, :cond_0

    invoke-static {v5, v6, v12, v13}, Ljava/lang/Math;->min(DD)D

    move-result-wide v5

    invoke-static {v7, v8, v12, v13}, Ljava/lang/Math;->max(DD)D

    move-result-wide v7

    add-int/lit8 v11, v11, 0x1

    :cond_0
    add-int/lit8 v10, v10, 0x1

    goto :goto_0

    :cond_1
    const/4 v4, 0x2

    if-ge v11, v4, :cond_2

    const/4 v0, 0x0

    return-object v0

    :cond_2
    sub-double v10, v7, v5

    const-wide/high16 v12, 0x3fe0000000000000L    # 0.5

    cmpg-double v4, v10, v12

    if-gez v4, :cond_3

    add-double/2addr v7, v5

    const-wide/high16 v4, 0x4000000000000000L    # 2.0

    div-double/2addr v7, v4

    const-wide/high16 v4, 0x3fd0000000000000L    # 0.25

    sub-double v10, v7, v4

    add-double/2addr v7, v4

    move-wide v5, v10

    .line 173
    :cond_3
    sget-object v4, Landroid/graphics/Bitmap$Config;->ARGB_8888:Landroid/graphics/Bitmap$Config;

    invoke-static {v2, v3, v4}, Landroid/graphics/Bitmap;->createBitmap(IILandroid/graphics/Bitmap$Config;)Landroid/graphics/Bitmap;

    move-result-object v4

    .line 174
    new-instance v10, Landroid/graphics/Canvas;

    invoke-direct {v10, v4}, Landroid/graphics/Canvas;-><init>(Landroid/graphics/Bitmap;)V

    .line 175
    new-instance v11, Landroid/graphics/Paint;

    const/4 v12, 0x1

    invoke-direct {v11, v12}, Landroid/graphics/Paint;-><init>(I)V

    move/from16 v13, p2

    .line 176
    invoke-virtual {v11, v13}, Landroid/graphics/Paint;->setColor(I)V

    .line 177
    sget-object v13, Landroid/graphics/Paint$Style;->STROKE:Landroid/graphics/Paint$Style;

    invoke-virtual {v11, v13}, Landroid/graphics/Paint;->setStyle(Landroid/graphics/Paint$Style;)V

    const/high16 v13, 0x40000000    # 2.0f

    mul-float v14, v1, v13

    .line 178
    invoke-virtual {v11, v14}, Landroid/graphics/Paint;->setStrokeWidth(F)V

    .line 179
    sget-object v14, Landroid/graphics/Paint$Cap;->ROUND:Landroid/graphics/Paint$Cap;

    invoke-virtual {v11, v14}, Landroid/graphics/Paint;->setStrokeCap(Landroid/graphics/Paint$Cap;)V

    .line 180
    sget-object v14, Landroid/graphics/Paint$Join;->ROUND:Landroid/graphics/Paint$Join;

    invoke-virtual {v11, v14}, Landroid/graphics/Paint;->setStrokeJoin(Landroid/graphics/Paint$Join;)V

    .line 181
    new-instance v14, Landroid/graphics/Path;

    invoke-direct {v14}, Landroid/graphics/Path;-><init>()V

    const/high16 v15, 0x40400000    # 3.0f

    mul-float/2addr v15, v1

    const/16 v16, 0x0

    move/from16 v17, v1

    move/from16 p0, v12

    move/from16 p2, v13

    move/from16 v12, v16

    move v13, v12

    move/from16 v16, v9

    .line 185
    :goto_1
    array-length v1, v0

    if-ge v9, v1, :cond_6

    .line 186
    aget-wide v18, v0, v9

    invoke-static/range {v18 .. v19}, Ljava/lang/Double;->isNaN(D)Z

    move-result v1

    if-eqz v1, :cond_4

    move-wide/from16 v18, v5

    move-object v6, v4

    goto :goto_3

    :cond_4
    int-to-float v1, v2

    mul-float v13, v15, p2

    sub-float/2addr v1, v13

    int-to-float v12, v9

    mul-float/2addr v1, v12

    .line 187
    array-length v12, v0

    add-int/lit8 v12, v12, -0x1

    int-to-float v12, v12

    div-float/2addr v1, v12

    add-float/2addr v1, v15

    move-wide/from16 v18, v5

    move-object v6, v4

    float-to-double v4, v15

    int-to-float v12, v3

    sub-float/2addr v12, v13

    float-to-double v12, v12

    .line 188
    aget-wide v20, v0, v9

    sub-double v20, v20, v18

    sub-double v22, v7, v18

    div-double v20, v20, v22

    const-wide/high16 v22, 0x3ff0000000000000L    # 1.0

    sub-double v22, v22, v20

    mul-double v12, v12, v22

    add-double/2addr v4, v12

    double-to-float v4, v4

    if-nez v16, :cond_5

    .line 189
    invoke-virtual {v14, v1, v4}, Landroid/graphics/Path;->moveTo(FF)V

    move/from16 v16, p0

    goto :goto_2

    :cond_5
    invoke-virtual {v14, v1, v4}, Landroid/graphics/Path;->lineTo(FF)V

    :goto_2
    move v12, v1

    move v13, v4

    :goto_3
    add-int/lit8 v9, v9, 0x1

    move-object v4, v6

    move-wide/from16 v5, v18

    goto :goto_1

    :cond_6
    move-object v6, v4

    .line 192
    invoke-virtual {v10, v14, v11}, Landroid/graphics/Canvas;->drawPath(Landroid/graphics/Path;Landroid/graphics/Paint;)V

    .line 193
    sget-object v0, Landroid/graphics/Paint$Style;->FILL:Landroid/graphics/Paint$Style;

    invoke-virtual {v11, v0}, Landroid/graphics/Paint;->setStyle(Landroid/graphics/Paint$Style;)V

    const v0, 0x40266666    # 2.6f

    mul-float v1, v17, v0

    .line 194
    invoke-virtual {v10, v12, v13, v1, v11}, Landroid/graphics/Canvas;->drawCircle(FFFLandroid/graphics/Paint;)V

    return-object v6
.end method

.method static today()Ljava/lang/String;
    .locals 5

    .line 72
    invoke-static {}, Ljava/util/Calendar;->getInstance()Ljava/util/Calendar;

    move-result-object v0

    .line 73
    sget-object v1, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    const/4 v2, 0x1

    invoke-virtual {v0, v2}, Ljava/util/Calendar;->get(I)I

    move-result v3

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    const/4 v4, 0x2

    invoke-virtual {v0, v4}, Ljava/util/Calendar;->get(I)I

    move-result v4

    add-int/2addr v4, v2

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    const/4 v4, 0x5

    invoke-virtual {v0, v4}, Ljava/util/Calendar;->get(I)I

    move-result v0

    invoke-static {v0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v0

    filled-new-array {v3, v2, v0}, [Ljava/lang/Object;

    move-result-object v0

    const-string v2, "%04d-%02d-%02d"

    invoke-static {v1, v2, v0}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method static updateAll(Landroid/content/Context;)V
    .locals 5

    .line 60
    invoke-static {p0}, Landroid/appwidget/AppWidgetManager;->getInstance(Landroid/content/Context;)Landroid/appwidget/AppWidgetManager;

    move-result-object v0

    .line 61
    new-instance v1, Landroid/content/ComponentName;

    const-class v2, Lch/duartesantos/opengym/OpenGymWidgetProvider;

    invoke-direct {v1, p0, v2}, Landroid/content/ComponentName;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    invoke-virtual {v0, v1}, Landroid/appwidget/AppWidgetManager;->getAppWidgetIds(Landroid/content/ComponentName;)[I

    move-result-object v1

    .line 62
    array-length v2, v1

    const/4 v3, 0x0

    :goto_0
    if-ge v3, v2, :cond_0

    aget v4, v1, v3

    invoke-static {p0, v0, v4}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->draw(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;I)V

    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :cond_0
    return-void
.end method


# virtual methods
.method public onAppWidgetOptionsChanged(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;ILandroid/os/Bundle;)V
    .locals 0

    .line 44
    invoke-static {p1, p2, p3}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->draw(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;I)V

    return-void
.end method

.method public onDeleted(Landroid/content/Context;[I)V
    .locals 4

    .line 49
    invoke-static {p1}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->prefs(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    .line 50
    array-length v0, p2

    const/4 v1, 0x0

    :goto_0
    if-ge v1, v0, :cond_0

    aget v2, p2, v1

    invoke-static {v2}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->kindKey(I)Ljava/lang/String;

    move-result-object v3

    invoke-interface {p1, v3}, Landroid/content/SharedPreferences$Editor;->remove(Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object v3

    invoke-static {v2}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->secondKey(I)Ljava/lang/String;

    move-result-object v2

    invoke-interface {v3, v2}, Landroid/content/SharedPreferences$Editor;->remove(Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    .line 51
    :cond_0
    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V

    return-void
.end method

.method public onUpdate(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;[I)V
    .locals 3

    .line 39
    array-length v0, p3

    const/4 v1, 0x0

    :goto_0
    if-ge v1, v0, :cond_0

    aget v2, p3, v1

    invoke-static {p1, p2, v2}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->draw(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;I)V

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_0
    return-void
.end method
