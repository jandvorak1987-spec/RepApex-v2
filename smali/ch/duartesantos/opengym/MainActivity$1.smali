.class Lch/duartesantos/opengym/MainActivity$1;
.super Lcom/getcapacitor/WebViewListener;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lch/duartesantos/opengym/MainActivity;->passSystemBarsToPage()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lch/duartesantos/opengym/MainActivity;


# direct methods
.method constructor <init>(Lch/duartesantos/opengym/MainActivity;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010
        }
        names = {
            null
        }
    .end annotation

    .line 112
    iput-object p1, p0, Lch/duartesantos/opengym/MainActivity$1;->this$0:Lch/duartesantos/opengym/MainActivity;

    invoke-direct {p0}, Lcom/getcapacitor/WebViewListener;-><init>()V

    return-void
.end method


# virtual methods
.method public onPageLoaded(Landroid/webkit/WebView;)V
    .locals 2

    .line 115
    iget-object v0, p0, Lch/duartesantos/opengym/MainActivity$1;->this$0:Lch/duartesantos/opengym/MainActivity;

    invoke-static {v0, p1}, Lch/duartesantos/opengym/MainActivity;->-$$Nest$mapplyBars(Lch/duartesantos/opengym/MainActivity;Landroid/webkit/WebView;)V

    .line 116
    iget-object v0, p0, Lch/duartesantos/opengym/MainActivity$1;->this$0:Lch/duartesantos/opengym/MainActivity;

    invoke-static {v0}, Lch/duartesantos/opengym/MainActivity;->-$$Nest$fgetkeyboard(Lch/duartesantos/opengym/MainActivity;)F

    move-result v0

    invoke-static {v0}, Lch/duartesantos/opengym/MainActivity;->keyboardScript(F)Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    invoke-virtual {p1, v0, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    return-void
.end method
