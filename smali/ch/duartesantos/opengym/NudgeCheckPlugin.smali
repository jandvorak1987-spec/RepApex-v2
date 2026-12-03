.class public Lch/duartesantos/opengym/NudgeCheckPlugin;
.super Lcom/getcapacitor/Plugin;
.source "NudgeCheckPlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "NudgeCheck"
.end annotation


# direct methods
.method public constructor <init>()V
    .locals 0

    .line 21
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    return-void
.end method


# virtual methods
.method public arm(Lcom/getcapacitor/PluginCall;)V
    .locals 8
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 25
    const-string v0, "entries"

    const-string v1, "could not keep the check"

    const-string v2, "headers"

    const-string v3, "server"

    invoke-virtual {p1, v3}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    if-eqz v4, :cond_2

    .line 26
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_0

    goto :goto_0

    .line 31
    :cond_0
    :try_start_0
    new-instance v5, Lcom/getcapacitor/JSObject;

    invoke-direct {v5}, Lcom/getcapacitor/JSObject;-><init>()V

    invoke-virtual {p1, v2, v5}, Lcom/getcapacitor/PluginCall;->getObject(Ljava/lang/String;Lcom/getcapacitor/JSObject;)Lcom/getcapacitor/JSObject;

    move-result-object v5

    .line 32
    new-instance v6, Lcom/getcapacitor/JSArray;

    invoke-direct {v6}, Lcom/getcapacitor/JSArray;-><init>()V

    invoke-virtual {p1, v0, v6}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v6

    .line 33
    new-instance v7, Lorg/json/JSONObject;

    invoke-direct {v7}, Lorg/json/JSONObject;-><init>()V

    invoke-virtual {v7, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v3

    invoke-virtual {v3, v2, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v2

    invoke-virtual {v2, v0, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v0

    .line 34
    invoke-virtual {p0}, Lch/duartesantos/opengym/NudgeCheckPlugin;->getContext()Landroid/content/Context;

    move-result-object v2

    invoke-static {v2, v0}, Lch/duartesantos/opengym/NudgeCheck;->save(Landroid/content/Context;Lorg/json/JSONObject;)Z

    move-result v2

    if-nez v2, :cond_1

    .line 35
    invoke-virtual {p1, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 38
    :cond_1
    invoke-virtual {p0}, Lch/duartesantos/opengym/NudgeCheckPlugin;->getContext()Landroid/content/Context;

    move-result-object v2

    invoke-static {v2, v0}, Lch/duartesantos/opengym/NudgeCheck;->schedule(Landroid/content/Context;Lorg/json/JSONObject;)V

    .line 39
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 41
    invoke-virtual {p1, v1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/Exception;)V

    return-void

    .line 27
    :cond_2
    :goto_0
    const-string v0, "server is required"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public disarm(Lcom/getcapacitor/PluginCall;)V
    .locals 1
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 47
    invoke-virtual {p0}, Lch/duartesantos/opengym/NudgeCheckPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/NudgeCheck;->clear(Landroid/content/Context;)V

    .line 48
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method
