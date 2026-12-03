.class public Lch/duartesantos/opengym/PrintPlugin;
.super Lcom/getcapacitor/Plugin;
.source "PrintPlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "Print"
.end annotation


# instance fields
.field private printView:Landroid/webkit/WebView;


# direct methods
.method public static synthetic $r8$lambda$5vhw9g3RUzlu8n1bAsLyygbCfS0(Lch/duartesantos/opengym/PrintPlugin;Lcom/getcapacitor/PluginCall;Ljava/lang/String;Landroid/print/PrintAttributes$MediaSize;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1, p2, p3, p4}, Lch/duartesantos/opengym/PrintPlugin;->lambda$printHtml$0(Lcom/getcapacitor/PluginCall;Ljava/lang/String;Landroid/print/PrintAttributes$MediaSize;Ljava/lang/String;)V

    return-void
.end method

.method static bridge synthetic -$$Nest$fputprintView(Lch/duartesantos/opengym/PrintPlugin;Landroid/webkit/WebView;)V
    .locals 0

    iput-object p1, p0, Lch/duartesantos/opengym/PrintPlugin;->printView:Landroid/webkit/WebView;

    return-void
.end method

.method public constructor <init>()V
    .locals 0

    .line 26
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    return-void
.end method

.method private synthetic lambda$printHtml$0(Lcom/getcapacitor/PluginCall;Ljava/lang/String;Landroid/print/PrintAttributes$MediaSize;Ljava/lang/String;)V
    .locals 6

    .line 49
    new-instance v0, Landroid/webkit/WebView;

    invoke-virtual {p0}, Lch/duartesantos/opengym/PrintPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V

    .line 50
    new-instance v1, Lch/duartesantos/opengym/PrintPlugin$1;

    invoke-direct {v1, p0, p1, p2, p3}, Lch/duartesantos/opengym/PrintPlugin$1;-><init>(Lch/duartesantos/opengym/PrintPlugin;Lcom/getcapacitor/PluginCall;Ljava/lang/String;Landroid/print/PrintAttributes$MediaSize;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    .line 70
    const-string v4, "UTF-8"

    const/4 v5, 0x0

    const/4 v1, 0x0

    const-string v3, "text/html"

    move-object v2, p4

    invoke-virtual/range {v0 .. v5}, Landroid/webkit/WebView;->loadDataWithBaseURL(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 71
    iput-object v0, p0, Lch/duartesantos/opengym/PrintPlugin;->printView:Landroid/webkit/WebView;

    return-void
.end method


# virtual methods
.method public printHtml(Lcom/getcapacitor/PluginCall;)V
    .locals 7
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 35
    const-string v0, "html"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    if-eqz v6, :cond_2

    .line 36
    invoke-virtual {v6}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_0

    goto :goto_1

    .line 40
    :cond_0
    const-string v0, "name"

    const-string v1, "openGym"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 44
    const-string v0, "paper"

    const-string v1, "a4"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    const-string v1, "letter"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_1

    .line 45
    sget-object v0, Landroid/print/PrintAttributes$MediaSize;->NA_LETTER:Landroid/print/PrintAttributes$MediaSize;

    goto :goto_0

    .line 46
    :cond_1
    sget-object v0, Landroid/print/PrintAttributes$MediaSize;->ISO_A4:Landroid/print/PrintAttributes$MediaSize;

    :goto_0
    move-object v5, v0

    .line 48
    invoke-virtual {p0}, Lch/duartesantos/opengym/PrintPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    new-instance v1, Lch/duartesantos/opengym/PrintPlugin$$ExternalSyntheticLambda0;

    move-object v2, p0

    move-object v3, p1

    invoke-direct/range {v1 .. v6}, Lch/duartesantos/opengym/PrintPlugin$$ExternalSyntheticLambda0;-><init>(Lch/duartesantos/opengym/PrintPlugin;Lcom/getcapacitor/PluginCall;Ljava/lang/String;Landroid/print/PrintAttributes$MediaSize;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroidx/appcompat/app/AppCompatActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void

    :cond_2
    :goto_1
    move-object v3, p1

    .line 37
    const-string p1, "html is required"

    invoke-virtual {v3, p1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method
