.class public Lch/duartesantos/opengym/WidgetBridgePlugin;
.super Lcom/getcapacitor/Plugin;
.source "WidgetBridgePlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "WidgetBridge"
.end annotation


# direct methods
.method public constructor <init>()V
    .locals 0

    .line 15
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    return-void
.end method


# virtual methods
.method public write(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 18
    const-string v0, "json"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_0

    .line 20
    const-string v0, "json is required"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 24
    :cond_0
    :try_start_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/WidgetBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-static {v1}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->prefs(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object v1

    invoke-interface {v1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v1

    const-string v2, "snapshot"

    invoke-interface {v1, v2, v0}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 25
    invoke-virtual {p0}, Lch/duartesantos/opengym/WidgetBridgePlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/OpenGymWidgetProvider;->updateAll(Landroid/content/Context;)V

    .line 26
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    .line 28
    :catch_0
    const-string v0, "could not write the widget data"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method
