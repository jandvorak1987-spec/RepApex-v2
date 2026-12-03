.class public Lch/duartesantos/opengym/OpenGymWidgetConfigure;
.super Landroid/app/Activity;
.source "OpenGymWidgetConfigure.java"


# static fields
.field private static final KIND_WORDS:[I


# instance fields
.field private widgetId:I


# direct methods
.method public static synthetic $r8$lambda$c1lfxja6oMy_n7gqkl73Em7zmsE(Lch/duartesantos/opengym/OpenGymWidgetConfigure;Landroid/widget/RadioGroup;Landroid/widget/RadioGroup;Landroid/view/View;)V
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->lambda$onCreate$0(Landroid/widget/RadioGroup;Landroid/widget/RadioGroup;Landroid/view/View;)V

    return-void
.end method

.method static constructor <clinit>()V
    .locals 7

    .line 85
    sget v0, Lch/duartesantos/opengym/R$string;->widget_kind_streak:I

    sget v1, Lch/duartesantos/opengym/R$string;->widget_kind_weight:I

    sget v2, Lch/duartesantos/opengym/R$string;->widget_kind_week:I

    sget v3, Lch/duartesantos/opengym/R$string;->widget_kind_next:I

    sget v4, Lch/duartesantos/opengym/R$string;->widget_kind_records:I

    sget v5, Lch/duartesantos/opengym/R$string;->widget_kind_volume:I

    sget v6, Lch/duartesantos/opengym/R$string;->widget_kind_challenges:I

    filled-new-array/range {v0 .. v6}, [I

    move-result-object v0

    sput-object v0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->KIND_WORDS:[I

    return-void
.end method

.method public constructor <init>()V
    .locals 1

    .line 25
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    const/4 v0, 0x0

    .line 26
    iput v0, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    return-void
.end method

.method private dp(I)I
    .locals 1

    int-to-float p1, p1

    .line 123
    invoke-virtual {p0}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v0

    iget v0, v0, Landroid/util/DisplayMetrics;->density:F

    mul-float/2addr p1, v0

    invoke-static {p1}, Ljava/lang/Math;->round(F)I

    move-result p1

    return p1
.end method

.method private group(Lorg/json/JSONObject;Ljava/lang/String;)Landroid/widget/RadioGroup;
    .locals 6

    .line 92
    new-instance v0, Landroid/widget/RadioGroup;

    invoke-direct {v0, p0}, Landroid/widget/RadioGroup;-><init>(Landroid/content/Context;)V

    const/4 v1, 0x0

    .line 93
    :goto_0
    sget-object v2, Lch/duartesantos/opengym/WidgetContent;->KINDS:[Ljava/lang/String;

    array-length v2, v2

    if-ge v1, v2, :cond_4

    .line 94
    sget-object v2, Lch/duartesantos/opengym/WidgetContent;->KINDS:[Ljava/lang/String;

    aget-object v2, v2, v1

    .line 95
    new-instance v3, Landroid/widget/RadioButton;

    invoke-direct {v3, p0}, Landroid/widget/RadioButton;-><init>(Landroid/content/Context;)V

    .line 96
    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v4

    invoke-virtual {v3, v4}, Landroid/widget/RadioButton;->setId(I)V

    .line 97
    invoke-virtual {v3, v2}, Landroid/widget/RadioButton;->setTag(Ljava/lang/Object;)V

    const/4 v4, 0x0

    if-nez p1, :cond_0

    goto :goto_1

    .line 98
    :cond_0
    invoke-virtual {p1, v2, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    :goto_1
    if-eqz v4, :cond_1

    .line 99
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_2

    :cond_1
    sget-object v4, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->KIND_WORDS:[I

    aget v4, v4, v1

    invoke-virtual {p0, v4}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->getString(I)Ljava/lang/String;

    move-result-object v4

    :cond_2
    invoke-virtual {v3, v4}, Landroid/widget/RadioButton;->setText(Ljava/lang/CharSequence;)V

    const/4 v4, 0x2

    const/high16 v5, 0x41800000    # 16.0f

    .line 100
    invoke-virtual {v3, v4, v5}, Landroid/widget/RadioButton;->setTextSize(IF)V

    const/16 v4, 0x2c

    .line 101
    invoke-direct {p0, v4}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->dp(I)I

    move-result v4

    invoke-virtual {v3, v4}, Landroid/widget/RadioButton;->setMinHeight(I)V

    .line 102
    invoke-virtual {v0, v3}, Landroid/widget/RadioGroup;->addView(Landroid/view/View;)V

    .line 103
    invoke-virtual {v2, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_3

    const/4 v2, 0x1

    invoke-virtual {v3, v2}, Landroid/widget/RadioButton;->setChecked(Z)V

    :cond_3
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_4
    return-object v0
.end method

.method private heading(Ljava/lang/String;)Landroid/widget/TextView;
    .locals 2

    .line 114
    new-instance v0, Landroid/widget/TextView;

    invoke-direct {v0, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    .line 115
    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/4 p1, 0x2

    const/high16 v1, 0x41900000    # 18.0f

    .line 116
    invoke-virtual {v0, p1, v1}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 117
    invoke-virtual {v0}, Landroid/widget/TextView;->getTypeface()Landroid/graphics/Typeface;

    move-result-object p1

    const/4 v1, 0x1

    invoke-virtual {v0, p1, v1}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;I)V

    const/4 p1, 0x4

    .line 118
    invoke-direct {p0, p1}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->dp(I)I

    move-result p1

    const/4 v1, 0x0

    invoke-virtual {v0, v1, v1, v1, p1}, Landroid/widget/TextView;->setPadding(IIII)V

    return-object v0
.end method

.method private kindOf(Landroid/widget/RadioGroup;)Ljava/lang/String;
    .locals 1

    .line 109
    invoke-virtual {p1}, Landroid/widget/RadioGroup;->getCheckedRadioButtonId()I

    move-result v0

    invoke-virtual {p1, v0}, Landroid/widget/RadioGroup;->findViewById(I)Landroid/view/View;

    move-result-object p1

    if-nez p1, :cond_0

    .line 110
    const-string p1, "streak"

    return-object p1

    :cond_0
    invoke-virtual {p1}, Landroid/view/View;->getTag()Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Ljava/lang/String;

    invoke-static {p1}, Lch/duartesantos/opengym/WidgetContent;->validKind(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    return-object p1
.end method

.method private synthetic lambda$onCreate$0(Landroid/widget/RadioGroup;Landroid/widget/RadioGroup;Landroid/view/View;)V
    .locals 0

    .line 63
    invoke-direct {p0, p1}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->kindOf(Landroid/widget/RadioGroup;)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p2}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->kindOf(Landroid/widget/RadioGroup;)Ljava/lang/String;

    move-result-object p2

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->save(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method private save(Ljava/lang/String;Ljava/lang/String;)V
    .locals 2

    .line 71
    invoke-static {p0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->prefs(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    iget v1, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    .line 72
    invoke-static {v1}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->kindKey(I)Ljava/lang/String;

    move-result-object v1

    invoke-interface {v0, v1, p1}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    iget v0, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    .line 73
    invoke-static {v0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->secondKey(I)Ljava/lang/String;

    move-result-object v0

    invoke-interface {p1, v0, p2}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    .line 74
    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 75
    invoke-static {p0}, Landroid/appwidget/AppWidgetManager;->getInstance(Landroid/content/Context;)Landroid/appwidget/AppWidgetManager;

    move-result-object p1

    iget p2, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    invoke-static {p0, p1, p2}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->draw(Landroid/content/Context;Landroid/appwidget/AppWidgetManager;I)V

    .line 76
    new-instance p1, Landroid/content/Intent;

    invoke-direct {p1}, Landroid/content/Intent;-><init>()V

    const-string p2, "appWidgetId"

    iget v0, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    invoke-virtual {p1, p2, v0}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    move-result-object p1

    const/4 p2, -0x1

    invoke-virtual {p0, p2, p1}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->setResult(ILandroid/content/Intent;)V

    .line 77
    invoke-virtual {p0}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->finish()V

    return-void
.end method

.method private word(Lorg/json/JSONObject;Ljava/lang/String;I)Ljava/lang/String;
    .locals 1

    const/4 v0, 0x0

    if-nez p1, :cond_0

    goto :goto_0

    .line 81
    :cond_0
    invoke-virtual {p1, p2, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    :goto_0
    if-eqz v0, :cond_2

    .line 82
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_1

    goto :goto_1

    :cond_1
    return-object v0

    :cond_2
    :goto_1
    invoke-virtual {p0, p3}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->getString(I)Ljava/lang/String;

    move-result-object p1

    return-object p1
.end method


# virtual methods
.method protected onCreate(Landroid/os/Bundle;)V
    .locals 8

    .line 30
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    const/4 p1, 0x0

    .line 31
    invoke-virtual {p0, p1}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->setResult(I)V

    .line 32
    invoke-virtual {p0}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->getIntent()Landroid/content/Intent;

    move-result-object v0

    const/4 v1, 0x0

    if-nez v0, :cond_0

    move-object v0, v1

    goto :goto_0

    :cond_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->getIntent()Landroid/content/Intent;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/Intent;->getExtras()Landroid/os/Bundle;

    move-result-object v0

    :goto_0
    if-eqz v0, :cond_1

    .line 33
    const-string v2, "appWidgetId"

    invoke-virtual {v0, v2, p1}, Landroid/os/Bundle;->getInt(Ljava/lang/String;I)I

    move-result v0

    iput v0, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    .line 34
    :cond_1
    iget v0, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    if-nez v0, :cond_2

    invoke-virtual {p0}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->finish()V

    return-void

    .line 36
    :cond_2
    invoke-static {p0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->snapshot(Landroid/content/Context;)Lorg/json/JSONObject;

    move-result-object v0

    if-nez v0, :cond_3

    move-object v0, v1

    goto :goto_1

    .line 37
    :cond_3
    const-string v2, "labels"

    invoke-virtual {v0, v2}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    :goto_1
    if-nez v0, :cond_4

    move-object v2, v1

    goto :goto_2

    .line 38
    :cond_4
    const-string v2, "kinds"

    invoke-virtual {v0, v2}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v2

    .line 40
    :goto_2
    invoke-static {p0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->prefs(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object v3

    iget v4, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    invoke-static {v4}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->kindKey(I)Ljava/lang/String;

    move-result-object v4

    invoke-interface {v3, v4, v1}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Lch/duartesantos/opengym/WidgetContent;->validKind(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 41
    invoke-static {p0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->prefs(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object v3

    iget v4, p0, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->widgetId:I

    invoke-static {v4}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->secondKey(I)Ljava/lang/String;

    move-result-object v4

    invoke-static {v1}, Lch/duartesantos/opengym/WidgetContent;->defaultSecond(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-interface {v3, v4, v5}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Lch/duartesantos/opengym/WidgetContent;->validKind(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const/16 v4, 0x14

    .line 43
    invoke-direct {p0, v4}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->dp(I)I

    move-result v4

    .line 44
    new-instance v5, Landroid/widget/LinearLayout;

    invoke-direct {v5, p0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v6, 0x1

    .line 45
    invoke-virtual {v5, v6}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v6, 0xc

    .line 46
    invoke-direct {p0, v6}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->dp(I)I

    move-result v7

    invoke-virtual {v5, v4, v4, v4, v7}, Landroid/widget/LinearLayout;->setPadding(IIII)V

    .line 48
    const-string v4, "whatToShow"

    sget v7, Lch/duartesantos/opengym/R$string;->widget_what:I

    invoke-direct {p0, v0, v4, v7}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->word(Lorg/json/JSONObject;Ljava/lang/String;I)Ljava/lang/String;

    move-result-object v4

    invoke-direct {p0, v4}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->heading(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object v4

    invoke-virtual {v5, v4}, Landroid/widget/LinearLayout;->addView(Landroid/view/View;)V

    .line 49
    invoke-direct {p0, v2, v1}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->group(Lorg/json/JSONObject;Ljava/lang/String;)Landroid/widget/RadioGroup;

    move-result-object v1

    .line 50
    invoke-virtual {v5, v1}, Landroid/widget/LinearLayout;->addView(Landroid/view/View;)V

    .line 51
    const-string v4, "secondThing"

    sget v7, Lch/duartesantos/opengym/R$string;->widget_beside:I

    invoke-direct {p0, v0, v4, v7}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->word(Lorg/json/JSONObject;Ljava/lang/String;I)Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->heading(Ljava/lang/String;)Landroid/widget/TextView;

    move-result-object v0

    const/16 v4, 0x10

    .line 52
    invoke-direct {p0, v4}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->dp(I)I

    move-result v4

    const/4 v7, 0x4

    invoke-direct {p0, v7}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->dp(I)I

    move-result v7

    invoke-virtual {v0, p1, v4, p1, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 53
    invoke-virtual {v5, v0}, Landroid/widget/LinearLayout;->addView(Landroid/view/View;)V

    .line 54
    invoke-direct {p0, v2, v3}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->group(Lorg/json/JSONObject;Ljava/lang/String;)Landroid/widget/RadioGroup;

    move-result-object p1

    .line 55
    invoke-virtual {v5, p1}, Landroid/widget/LinearLayout;->addView(Landroid/view/View;)V

    .line 57
    new-instance v0, Landroid/widget/Button;

    invoke-direct {v0, p0}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V

    .line 58
    sget v2, Lch/duartesantos/opengym/R$string;->widget_done:I

    invoke-virtual {v0, v2}, Landroid/widget/Button;->setText(I)V

    .line 59
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v3, -0x2

    invoke-direct {v2, v3, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const v3, 0x800005

    .line 60
    iput v3, v2, Landroid/widget/LinearLayout$LayoutParams;->gravity:I

    .line 61
    invoke-direct {p0, v6}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->dp(I)I

    move-result v3

    iput v3, v2, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 62
    invoke-virtual {v5, v0, v2}, Landroid/widget/LinearLayout;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 63
    new-instance v2, Lch/duartesantos/opengym/OpenGymWidgetConfigure$$ExternalSyntheticLambda0;

    invoke-direct {v2, p0, v1, p1}, Lch/duartesantos/opengym/OpenGymWidgetConfigure$$ExternalSyntheticLambda0;-><init>(Lch/duartesantos/opengym/OpenGymWidgetConfigure;Landroid/widget/RadioGroup;Landroid/widget/RadioGroup;)V

    invoke-virtual {v0, v2}, Landroid/widget/Button;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 65
    new-instance p1, Landroid/widget/ScrollView;

    invoke-direct {p1, p0}, Landroid/widget/ScrollView;-><init>(Landroid/content/Context;)V

    .line 66
    invoke-virtual {p1, v5}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    .line 67
    invoke-virtual {p0, p1}, Lch/duartesantos/opengym/OpenGymWidgetConfigure;->setContentView(Landroid/view/View;)V

    return-void
.end method
