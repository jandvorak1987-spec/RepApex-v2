.class public Lch/duartesantos/opengym/MainActivity;
.super Lcom/getcapacitor/BridgeActivity;
.source "MainActivity.java"


# static fields
.field static final PRIVACY_URL:Ljava/lang/String; = "https://opengym.ch/privacy"


# instance fields
.field private barBottom:F

.field private barBottomPx:I

.field private barTop:F

.field private barTopPx:I

.field private keyboard:F


# direct methods
.method public static synthetic $r8$lambda$6uVj1haJBrebSmkwFjApnN11VbQ(Lch/duartesantos/opengym/MainActivity;Landroid/webkit/WebView;Landroid/view/View;IIIIIIII)V
    .locals 0

    invoke-direct/range {p0 .. p10}, Lch/duartesantos/opengym/MainActivity;->lambda$passSystemBarsToPage$1(Landroid/webkit/WebView;Landroid/view/View;IIIIIIII)V

    return-void
.end method

.method public static synthetic $r8$lambda$EN48iWTEa36xOHSfZY_QFk7N6zA(Lch/duartesantos/opengym/MainActivity;Landroid/webkit/WebView;Landroid/view/View;Landroidx/core/view/WindowInsetsCompat;)Landroidx/core/view/WindowInsetsCompat;
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lch/duartesantos/opengym/MainActivity;->lambda$passSystemBarsToPage$0(Landroid/webkit/WebView;Landroid/view/View;Landroidx/core/view/WindowInsetsCompat;)Landroidx/core/view/WindowInsetsCompat;

    move-result-object p0

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetkeyboard(Lch/duartesantos/opengym/MainActivity;)F
    .locals 0

    iget p0, p0, Lch/duartesantos/opengym/MainActivity;->keyboard:F

    return p0
.end method

.method static bridge synthetic -$$Nest$mapplyBars(Lch/duartesantos/opengym/MainActivity;Landroid/webkit/WebView;)V
    .locals 0

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/MainActivity;->applyBars(Landroid/webkit/WebView;)V

    return-void
.end method

.method public constructor <init>()V
    .locals 1

    .line 15
    invoke-direct {p0}, Lcom/getcapacitor/BridgeActivity;-><init>()V

    const/high16 v0, -0x40800000    # -1.0f

    .line 19
    iput v0, p0, Lch/duartesantos/opengym/MainActivity;->barTop:F

    .line 20
    iput v0, p0, Lch/duartesantos/opengym/MainActivity;->barBottom:F

    const/4 v0, -0x1

    .line 21
    iput v0, p0, Lch/duartesantos/opengym/MainActivity;->barTopPx:I

    .line 22
    iput v0, p0, Lch/duartesantos/opengym/MainActivity;->barBottomPx:I

    const/4 v0, 0x0

    .line 24
    iput v0, p0, Lch/duartesantos/opengym/MainActivity;->keyboard:F

    return-void
.end method

.method private applyBars(Landroid/webkit/WebView;)V
    .locals 6

    .line 149
    iget v0, p0, Lch/duartesantos/opengym/MainActivity;->barTopPx:I

    if-ltz v0, :cond_3

    iget v0, p0, Lch/duartesantos/opengym/MainActivity;->barBottomPx:I

    if-ltz v0, :cond_3

    if-nez p1, :cond_0

    goto :goto_1

    :cond_0
    const/4 v0, 0x2

    .line 150
    new-array v0, v0, [I

    .line 151
    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->getLocationInWindow([I)V

    .line 152
    invoke-virtual {p1}, Landroid/webkit/WebView;->getRootView()Landroid/view/View;

    move-result-object v1

    invoke-virtual {v1}, Landroid/view/View;->getHeight()I

    move-result v1

    .line 153
    invoke-virtual {p1}, Landroid/webkit/WebView;->getResources()Landroid/content/res/Resources;

    move-result-object v2

    invoke-virtual {v2}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v2

    iget v2, v2, Landroid/util/DisplayMetrics;->density:F

    .line 154
    iget v3, p0, Lch/duartesantos/opengym/MainActivity;->barTopPx:I

    const/4 v4, 0x1

    aget v5, v0, v4

    invoke-static {v3, v5}, Lch/duartesantos/opengym/MainActivity;->overlapTop(II)I

    move-result v3

    int-to-float v3, v3

    div-float/2addr v3, v2

    if-lez v1, :cond_1

    .line 155
    iget v5, p0, Lch/duartesantos/opengym/MainActivity;->barBottomPx:I

    aget v0, v0, v4

    invoke-virtual {p1}, Landroid/webkit/WebView;->getHeight()I

    move-result v4

    add-int/2addr v0, v4

    invoke-static {v5, v0, v1}, Lch/duartesantos/opengym/MainActivity;->overlapBottom(III)I

    move-result v0

    int-to-float v0, v0

    div-float/2addr v0, v2

    goto :goto_0

    :cond_1
    const/4 v0, 0x0

    .line 156
    :goto_0
    iget v1, p0, Lch/duartesantos/opengym/MainActivity;->barTop:F

    cmpl-float v1, v3, v1

    if-nez v1, :cond_2

    iget v1, p0, Lch/duartesantos/opengym/MainActivity;->barBottom:F

    cmpl-float v1, v0, v1

    if-nez v1, :cond_2

    goto :goto_1

    .line 157
    :cond_2
    iput v3, p0, Lch/duartesantos/opengym/MainActivity;->barTop:F

    .line 158
    iput v0, p0, Lch/duartesantos/opengym/MainActivity;->barBottom:F

    .line 159
    invoke-static {v3, v0}, Lch/duartesantos/opengym/MainActivity;->barsScript(FF)Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    invoke-virtual {p1, v0, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_3
    :goto_1
    return-void
.end method

.method static barsScript(FF)Ljava/lang/String;
    .locals 2

    .line 164
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "(function(e){if(!e)return;e.style.setProperty(\'--native-sat\',\'"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    .line 165
    invoke-static {p0}, Ljava/lang/Float;->toString(F)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    const-string v0, "px\');e.style.setProperty(\'--native-sab\',\'"

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    .line 166
    invoke-static {p1}, Ljava/lang/Float;->toString(F)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    const-string p1, "px\')})(document.documentElement)"

    invoke-virtual {p0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static coveredByKeyboard(Landroid/view/View;I)I
    .locals 4

    const/4 v0, 0x0

    if-gtz p1, :cond_0

    return v0

    .line 141
    :cond_0
    invoke-virtual {p0}, Landroid/view/View;->getRootView()Landroid/view/View;

    move-result-object v1

    const/4 v2, 0x2

    .line 142
    new-array v2, v2, [I

    .line 143
    invoke-virtual {p0, v2}, Landroid/view/View;->getLocationInWindow([I)V

    .line 144
    invoke-virtual {v1}, Landroid/view/View;->getHeight()I

    move-result v1

    const/4 v3, 0x1

    aget v2, v2, v3

    invoke-virtual {p0}, Landroid/view/View;->getHeight()I

    move-result p0

    add-int/2addr v2, p0

    sub-int/2addr v1, v2

    .line 145
    invoke-static {v0, v1}, Ljava/lang/Math;->max(II)I

    move-result p0

    sub-int/2addr p1, p0

    invoke-static {v0, p1}, Ljava/lang/Math;->max(II)I

    move-result p0

    return p0
.end method

.method static isHealthRationale(Ljava/lang/String;)Z
    .locals 1

    .line 57
    const-string v0, "androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE"

    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "android.intent.action.VIEW_PERMISSION_USAGE"

    .line 58
    invoke-virtual {v0, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_0

    goto :goto_0

    :cond_0
    const/4 p0, 0x0

    return p0

    :cond_1
    :goto_0
    const/4 p0, 0x1

    return p0
.end method

.method static keyboardScript(F)Ljava/lang/String;
    .locals 2

    .line 172
    invoke-static {p0}, Ljava/lang/Float;->toString(F)Ljava/lang/String;

    move-result-object p0

    .line 173
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "(function(e){if(!e)return;e.style.setProperty(\'--native-kb\',\'"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, "px\');if("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ">0)e.setAttribute(\'data-native-kb\',\'\');else e.removeAttribute(\'data-native-kb\');window.dispatchEvent(new CustomEvent(\'opengym:native-keyboard\',{detail:{height:"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    const-string v0, "}}))})(document.documentElement)"

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private synthetic lambda$passSystemBarsToPage$0(Landroid/webkit/WebView;Landroid/view/View;Landroidx/core/view/WindowInsetsCompat;)Landroidx/core/view/WindowInsetsCompat;
    .locals 3

    .line 98
    invoke-static {}, Landroidx/core/view/WindowInsetsCompat$Type;->systemBars()I

    move-result v0

    invoke-static {}, Landroidx/core/view/WindowInsetsCompat$Type;->displayCutout()I

    move-result v1

    or-int/2addr v0, v1

    invoke-virtual {p3, v0}, Landroidx/core/view/WindowInsetsCompat;->getInsets(I)Landroidx/core/graphics/Insets;

    move-result-object v0

    .line 99
    iget v1, v0, Landroidx/core/graphics/Insets;->top:I

    iput v1, p0, Lch/duartesantos/opengym/MainActivity;->barTopPx:I

    .line 100
    iget v0, v0, Landroidx/core/graphics/Insets;->bottom:I

    iput v0, p0, Lch/duartesantos/opengym/MainActivity;->barBottomPx:I

    .line 101
    invoke-virtual {p2}, Landroid/view/View;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v0

    iget v0, v0, Landroid/util/DisplayMetrics;->density:F

    .line 103
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x23

    if-ge v1, v2, :cond_0

    const/4 v0, 0x0

    goto :goto_0

    :cond_0
    invoke-static {}, Landroidx/core/view/WindowInsetsCompat$Type;->ime()I

    move-result v1

    invoke-virtual {p3, v1}, Landroidx/core/view/WindowInsetsCompat;->getInsets(I)Landroidx/core/graphics/Insets;

    move-result-object v1

    iget v1, v1, Landroidx/core/graphics/Insets;->bottom:I

    invoke-static {p2, v1}, Lch/duartesantos/opengym/MainActivity;->coveredByKeyboard(Landroid/view/View;I)I

    move-result v1

    int-to-float v1, v1

    div-float v0, v1, v0

    .line 104
    :goto_0
    iget v1, p0, Lch/duartesantos/opengym/MainActivity;->keyboard:F

    cmpl-float v1, v0, v1

    if-eqz v1, :cond_1

    const/4 v1, 0x1

    goto :goto_1

    :cond_1
    const/4 v1, 0x0

    .line 105
    :goto_1
    iput v0, p0, Lch/duartesantos/opengym/MainActivity;->keyboard:F

    .line 106
    invoke-direct {p0, p1}, Lch/duartesantos/opengym/MainActivity;->applyBars(Landroid/webkit/WebView;)V

    if-eqz v1, :cond_2

    .line 107
    iget v0, p0, Lch/duartesantos/opengym/MainActivity;->keyboard:F

    invoke-static {v0}, Lch/duartesantos/opengym/MainActivity;->keyboardScript(F)Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    invoke-virtual {p1, v0, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    .line 108
    :cond_2
    invoke-static {p2, p3}, Landroidx/core/view/ViewCompat;->onApplyWindowInsets(Landroid/view/View;Landroidx/core/view/WindowInsetsCompat;)Landroidx/core/view/WindowInsetsCompat;

    move-result-object p1

    return-object p1
.end method

.method private synthetic lambda$passSystemBarsToPage$1(Landroid/webkit/WebView;Landroid/view/View;IIIIIIII)V
    .locals 0

    .line 110
    invoke-direct {p0, p1}, Lch/duartesantos/opengym/MainActivity;->applyBars(Landroid/webkit/WebView;)V

    return-void
.end method

.method static overlapBottom(III)I
    .locals 0

    sub-int/2addr p2, p1

    const/4 p1, 0x0

    .line 129
    invoke-static {p1, p2}, Ljava/lang/Math;->max(II)I

    move-result p2

    sub-int/2addr p0, p2

    invoke-static {p1, p0}, Ljava/lang/Math;->max(II)I

    move-result p0

    return p0
.end method

.method static overlapTop(II)I
    .locals 1

    const/4 v0, 0x0

    .line 124
    invoke-static {v0, p1}, Ljava/lang/Math;->max(II)I

    move-result p1

    sub-int/2addr p0, p1

    invoke-static {v0, p0}, Ljava/lang/Math;->max(II)I

    move-result p0

    return p0
.end method

.method private passSystemBarsToPage()V
    .locals 3

    .line 90
    iget-object v0, p0, Lch/duartesantos/opengym/MainActivity;->bridge:Lcom/getcapacitor/Bridge;

    if-nez v0, :cond_0

    goto :goto_0

    .line 91
    :cond_0
    iget-object v0, p0, Lch/duartesantos/opengym/MainActivity;->bridge:Lcom/getcapacitor/Bridge;

    invoke-virtual {v0}, Lcom/getcapacitor/Bridge;->getWebView()Landroid/webkit/WebView;

    move-result-object v0

    if-eqz v0, :cond_2

    .line 92
    invoke-virtual {v0}, Landroid/webkit/WebView;->getParent()Landroid/view/ViewParent;

    move-result-object v1

    instance-of v1, v1, Landroid/view/View;

    if-nez v1, :cond_1

    goto :goto_0

    .line 96
    :cond_1
    invoke-virtual {v0}, Landroid/webkit/WebView;->getParent()Landroid/view/ViewParent;

    move-result-object v1

    check-cast v1, Landroid/view/View;

    .line 97
    new-instance v2, Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda0;

    invoke-direct {v2, p0, v0}, Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda0;-><init>(Lch/duartesantos/opengym/MainActivity;Landroid/webkit/WebView;)V

    invoke-static {v1, v2}, Landroidx/core/view/ViewCompat;->setOnApplyWindowInsetsListener(Landroid/view/View;Landroidx/core/view/OnApplyWindowInsetsListener;)V

    .line 110
    new-instance v2, Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda1;

    invoke-direct {v2, p0, v0}, Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda1;-><init>(Lch/duartesantos/opengym/MainActivity;Landroid/webkit/WebView;)V

    invoke-virtual {v1, v2}, Landroid/view/View;->addOnLayoutChangeListener(Landroid/view/View$OnLayoutChangeListener;)V

    .line 112
    iget-object v0, p0, Lch/duartesantos/opengym/MainActivity;->bridge:Lcom/getcapacitor/Bridge;

    new-instance v2, Lch/duartesantos/opengym/MainActivity$1;

    invoke-direct {v2, p0}, Lch/duartesantos/opengym/MainActivity$1;-><init>(Lch/duartesantos/opengym/MainActivity;)V

    invoke-virtual {v0, v2}, Lcom/getcapacitor/Bridge;->addWebViewListener(Lcom/getcapacitor/WebViewListener;)V

    .line 119
    invoke-static {v1}, Landroidx/core/view/ViewCompat;->requestApplyInsets(Landroid/view/View;)V

    :cond_2
    :goto_0
    return-void
.end method

.method private showHealthPrivacy(Landroid/content/Intent;)V
    .locals 2

    if-eqz p1, :cond_1

    .line 62
    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lch/duartesantos/opengym/MainActivity;->isHealthRationale(Ljava/lang/String;)Z

    move-result p1

    if-nez p1, :cond_0

    goto :goto_0

    .line 64
    :cond_0
    :try_start_0
    new-instance p1, Landroid/content/Intent;

    const-string v0, "android.intent.action.VIEW"

    const-string v1, "https://opengym.ch/privacy"

    invoke-static {v1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    invoke-direct {p1, v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    const/high16 v0, 0x10000000

    invoke-virtual {p1, v0}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {p0, p1}, Lch/duartesantos/opengym/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_1
    :goto_0
    return-void
.end method


# virtual methods
.method public onCreate(Landroid/os/Bundle;)V
    .locals 1

    .line 28
    const-class v0, Lch/duartesantos/opengym/HealthConnectPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 29
    const-class v0, Lch/duartesantos/opengym/ChannelPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 30
    invoke-static {p0}, Lch/duartesantos/opengym/FlavorPlugins;->register(Lch/duartesantos/opengym/MainActivity;)V

    .line 31
    const-class v0, Lch/duartesantos/opengym/PrintPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 32
    const-class v0, Lch/duartesantos/opengym/RestAlertPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 33
    const-class v0, Lch/duartesantos/opengym/BackupFolderPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 34
    const-class v0, Lch/duartesantos/opengym/BarIconsPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 35
    const-class v0, Lch/duartesantos/opengym/DeviceAuthPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 36
    const-class v0, Lch/duartesantos/opengym/AnimationPacksPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 37
    const-class v0, Lch/duartesantos/opengym/NudgeCheckPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 38
    const-class v0, Lch/duartesantos/opengym/GymReminderPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 39
    const-class v0, Lch/duartesantos/opengym/AppIconPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 40
    const-class v0, Lch/duartesantos/opengym/NfcTagsPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 41
    const-class v0, Lch/duartesantos/opengym/WidgetBridgePlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 42
    const-class v0, Lch/duartesantos/opengym/WatchBridgePlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    .line 43
    invoke-super {p0, p1}, Lcom/getcapacitor/BridgeActivity;->onCreate(Landroid/os/Bundle;)V

    .line 44
    invoke-direct {p0}, Lch/duartesantos/opengym/MainActivity;->passSystemBarsToPage()V

    return-void
.end method

.method protected onNewIntent(Landroid/content/Intent;)V
    .locals 0

    .line 49
    invoke-super {p0, p1}, Lcom/getcapacitor/BridgeActivity;->onNewIntent(Landroid/content/Intent;)V

    .line 50
    invoke-direct {p0, p1}, Lch/duartesantos/opengym/MainActivity;->showHealthPrivacy(Landroid/content/Intent;)V

    return-void
.end method

.method registerFlavorPlugin(Ljava/lang/Class;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/lang/Class<",
            "+",
            "Lcom/getcapacitor/Plugin;",
            ">;)V"
        }
    .end annotation

    .line 72
    invoke-virtual {p0, p1}, Lch/duartesantos/opengym/MainActivity;->registerPlugin(Ljava/lang/Class;)V

    return-void
.end method
