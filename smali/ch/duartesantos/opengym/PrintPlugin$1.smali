.class Lch/duartesantos/opengym/PrintPlugin$1;
.super Landroid/webkit/WebViewClient;
.source "PrintPlugin.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lch/duartesantos/opengym/PrintPlugin;->printHtml(Lcom/getcapacitor/PluginCall;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lch/duartesantos/opengym/PrintPlugin;

.field final synthetic val$call:Lcom/getcapacitor/PluginCall;

.field final synthetic val$jobName:Ljava/lang/String;

.field final synthetic val$media:Landroid/print/PrintAttributes$MediaSize;


# direct methods
.method constructor <init>(Lch/duartesantos/opengym/PrintPlugin;Lcom/getcapacitor/PluginCall;Ljava/lang/String;Landroid/print/PrintAttributes$MediaSize;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010,
            0x1010,
            0x1010,
            0x1010
        }
        names = {
            null,
            null,
            null,
            null
        }
    .end annotation

    .line 50
    iput-object p1, p0, Lch/duartesantos/opengym/PrintPlugin$1;->this$0:Lch/duartesantos/opengym/PrintPlugin;

    iput-object p2, p0, Lch/duartesantos/opengym/PrintPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    iput-object p3, p0, Lch/duartesantos/opengym/PrintPlugin$1;->val$jobName:Ljava/lang/String;

    iput-object p4, p0, Lch/duartesantos/opengym/PrintPlugin$1;->val$media:Landroid/print/PrintAttributes$MediaSize;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public onPageFinished(Landroid/webkit/WebView;Ljava/lang/String;)V
    .locals 3

    .line 53
    iget-object p2, p0, Lch/duartesantos/opengym/PrintPlugin$1;->this$0:Lch/duartesantos/opengym/PrintPlugin;

    .line 54
    invoke-virtual {p2}, Lch/duartesantos/opengym/PrintPlugin;->getContext()Landroid/content/Context;

    move-result-object p2

    const-string v0, "print"

    invoke-virtual {p2, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p2

    check-cast p2, Landroid/print/PrintManager;

    if-nez p2, :cond_0

    .line 56
    iget-object p1, p0, Lch/duartesantos/opengym/PrintPlugin$1;->this$0:Lch/duartesantos/opengym/PrintPlugin;

    const/4 p2, 0x0

    invoke-static {p1, p2}, Lch/duartesantos/opengym/PrintPlugin;->-$$Nest$fputprintView(Lch/duartesantos/opengym/PrintPlugin;Landroid/webkit/WebView;)V

    .line 57
    iget-object p1, p0, Lch/duartesantos/opengym/PrintPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    const-string p2, "printing is not available on this device"

    invoke-virtual {p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 60
    :cond_0
    iget-object v0, p0, Lch/duartesantos/opengym/PrintPlugin$1;->val$jobName:Ljava/lang/String;

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->createPrintDocumentAdapter(Ljava/lang/String;)Landroid/print/PrintDocumentAdapter;

    move-result-object p1

    .line 61
    iget-object v0, p0, Lch/duartesantos/opengym/PrintPlugin$1;->val$jobName:Ljava/lang/String;

    new-instance v1, Landroid/print/PrintAttributes$Builder;

    invoke-direct {v1}, Landroid/print/PrintAttributes$Builder;-><init>()V

    iget-object v2, p0, Lch/duartesantos/opengym/PrintPlugin$1;->val$media:Landroid/print/PrintAttributes$MediaSize;

    .line 63
    invoke-virtual {v1, v2}, Landroid/print/PrintAttributes$Builder;->setMediaSize(Landroid/print/PrintAttributes$MediaSize;)Landroid/print/PrintAttributes$Builder;

    move-result-object v1

    .line 64
    invoke-virtual {v1}, Landroid/print/PrintAttributes$Builder;->build()Landroid/print/PrintAttributes;

    move-result-object v1

    .line 61
    invoke-virtual {p2, v0, p1, v1}, Landroid/print/PrintManager;->print(Ljava/lang/String;Landroid/print/PrintDocumentAdapter;Landroid/print/PrintAttributes;)Landroid/print/PrintJob;

    .line 65
    iget-object p1, p0, Lch/duartesantos/opengym/PrintPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method
