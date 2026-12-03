.class public Lch/duartesantos/opengym/RestAlertPlugin;
.super Lcom/getcapacitor/Plugin;
.source "RestAlertPlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "RestAlert"
.end annotation


# static fields
.field private static volatile inFront:Z

.field private static instance:Lch/duartesantos/opengym/RestAlertPlugin;


# direct methods
.method public constructor <init>()V
    .locals 0

    .line 26
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    return-void
.end method

.method static appInFront()Z
    .locals 1

    .line 49
    sget-boolean v0, Lch/duartesantos/opengym/RestAlertPlugin;->inFront:Z

    return v0
.end method

.method private static cuesOf(Lcom/getcapacitor/PluginCall;)Ljava/lang/String;
    .locals 1

    .line 222
    const-string v0, "cues"

    invoke-virtual {p0, v0}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;)Lcom/getcapacitor/JSArray;

    move-result-object p0

    if-eqz p0, :cond_1

    .line 223
    invoke-virtual {p0}, Lcom/getcapacitor/JSArray;->length()I

    move-result v0

    if-nez v0, :cond_0

    goto :goto_0

    .line 224
    :cond_0
    invoke-virtual {p0}, Lcom/getcapacitor/JSArray;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 223
    :cond_1
    :goto_0
    const-string p0, ""

    return-object p0
.end method

.method static emit(Ljava/lang/String;JJJZ)V
    .locals 2

    .line 53
    sget-object v0, Lch/duartesantos/opengym/RestAlertPlugin;->instance:Lch/duartesantos/opengym/RestAlertPlugin;

    if-nez v0, :cond_0

    return-void

    .line 54
    :cond_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 55
    const-string v1, "type"

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 56
    const-string p0, "endsAt"

    invoke-virtual {v0, p0, p1, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;J)Lcom/getcapacitor/JSObject;

    .line 57
    const-string p0, "totalMs"

    invoke-virtual {v0, p0, p3, p4}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;J)Lcom/getcapacitor/JSObject;

    .line 58
    const-string p0, "leftMs"

    invoke-virtual {v0, p0, p5, p6}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;J)Lcom/getcapacitor/JSObject;

    .line 59
    const-string p0, "paused"

    invoke-virtual {v0, p0, p7}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 60
    sget-object p0, Lch/duartesantos/opengym/RestAlertPlugin;->instance:Lch/duartesantos/opengym/RestAlertPlugin;

    const-string p1, "rest"

    invoke-virtual {p0, p1, v0}, Lch/duartesantos/opengym/RestAlertPlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method private static number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J
    .locals 0

    .line 230
    invoke-virtual {p0}, Lcom/getcapacitor/PluginCall;->getData()Lcom/getcapacitor/JSObject;

    move-result-object p0

    if-nez p0, :cond_0

    goto :goto_0

    .line 232
    :cond_0
    invoke-virtual {p0, p1}, Lcom/getcapacitor/JSObject;->opt(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    .line 233
    instance-of p1, p0, Ljava/lang/Number;

    if-eqz p1, :cond_1

    check-cast p0, Ljava/lang/Number;

    invoke-virtual {p0}, Ljava/lang/Number;->longValue()J

    move-result-wide p0

    return-wide p0

    :cond_1
    :goto_0
    return-wide p2
.end method


# virtual methods
.method public buzz(Lcom/getcapacitor/PluginCall;)V
    .locals 11
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 114
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestAlertPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    if-nez v0, :cond_0

    .line 116
    const-string v0, "no context"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    :cond_0
    const/4 v1, 0x4

    .line 119
    new-array v1, v1, [J

    const/4 v2, 0x0

    const-wide/16 v3, 0x0

    aput-wide v3, v1, v2

    const/4 v5, 0x1

    const-wide/16 v6, 0xc8

    aput-wide v6, v1, v5

    const/4 v8, 0x2

    const-wide/16 v9, 0x64

    aput-wide v9, v1, v8

    const/4 v8, 0x3

    aput-wide v6, v1, v8

    .line 120
    const-string v6, "pattern"

    invoke-virtual {p1, v6}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;)Lcom/getcapacitor/JSArray;

    move-result-object v6

    if-eqz v6, :cond_3

    .line 121
    invoke-virtual {v6}, Lcom/getcapacitor/JSArray;->length()I

    move-result v7

    if-lez v7, :cond_3

    invoke-virtual {v6}, Lcom/getcapacitor/JSArray;->length()I

    move-result v7

    const/16 v8, 0x14

    if-gt v7, v8, :cond_3

    .line 122
    invoke-virtual {v6}, Lcom/getcapacitor/JSArray;->length()I

    move-result v7

    add-int/2addr v7, v5

    new-array v5, v7, [J

    .line 124
    :goto_0
    invoke-virtual {v6}, Lcom/getcapacitor/JSArray;->length()I

    move-result v7

    if-ge v2, v7, :cond_2

    const-wide/16 v7, -0x1

    .line 125
    invoke-virtual {v6, v2, v7, v8}, Lcom/getcapacitor/JSArray;->optLong(IJ)J

    move-result-wide v7

    cmp-long v9, v7, v3

    if-ltz v9, :cond_3

    const-wide/16 v9, 0x2710

    cmp-long v9, v7, v9

    if-lez v9, :cond_1

    goto :goto_1

    :cond_1
    add-int/lit8 v2, v2, 0x1

    .line 127
    aput-wide v7, v5, v2

    goto :goto_0

    :cond_2
    move-object v1, v5

    .line 131
    :cond_3
    :goto_1
    invoke-virtual {v0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0, v1}, Lch/duartesantos/opengym/RestAlert;->buzz(Landroid/content/Context;[J)V

    .line 132
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method public cancel(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 173
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestAlertPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    if-nez v0, :cond_0

    .line 175
    const-string v0, "no context"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 178
    :cond_0
    invoke-virtual {v0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object v0

    const-string v1, "id"

    const-wide/16 v2, 0x2a

    invoke-static {p1, v1, v2, v3}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v1

    long-to-int v1, v1

    invoke-static {v0, v1}, Lch/duartesantos/opengym/RestAlert;->cancel(Landroid/content/Context;I)V

    .line 179
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method protected handleOnStart()V
    .locals 1

    const/4 v0, 0x1

    .line 40
    sput-boolean v0, Lch/duartesantos/opengym/RestAlertPlugin;->inFront:Z

    return-void
.end method

.method protected handleOnStop()V
    .locals 1

    const/4 v0, 0x0

    .line 45
    sput-boolean v0, Lch/duartesantos/opengym/RestAlertPlugin;->inFront:Z

    return-void
.end method

.method public hold(Lcom/getcapacitor/PluginCall;)V
    .locals 7
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 189
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestAlertPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    if-nez v0, :cond_0

    .line 191
    const-string v0, "no context"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 194
    :cond_0
    invoke-virtual {v0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object v0

    .line 195
    const-string v1, "id"

    const-wide/16 v2, 0x2a

    invoke-static {p1, v1, v2, v3}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v1

    long-to-int v1, v1

    invoke-static {v0, v1}, Lch/duartesantos/opengym/RestAlert;->cancelAlarmOnly(Landroid/content/Context;I)V

    .line 196
    new-instance v1, Landroid/content/Intent;

    const-class v2, Lch/duartesantos/opengym/RestTimerService;

    invoke-direct {v1, v0, v2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 197
    const-string v2, "ch.duartesantos.opengym.rest.HOLD"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    .line 198
    const-string v2, "leftMs"

    const-wide/16 v3, 0x0

    invoke-static {p1, v2, v3, v4}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v5

    invoke-virtual {v1, v2, v5, v6}, Landroid/content/Intent;->putExtra(Ljava/lang/String;J)Landroid/content/Intent;

    .line 199
    const-string v2, "totalMs"

    invoke-static {p1, v2, v3, v4}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v3

    invoke-virtual {v1, v2, v3, v4}, Landroid/content/Intent;->putExtra(Ljava/lang/String;J)Landroid/content/Intent;

    .line 200
    :try_start_0
    invoke-virtual {v0, v1}, Landroid/content/Context;->startService(Landroid/content/Intent;)Landroid/content/ComponentName;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 201
    :catch_0
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method public hush(Lcom/getcapacitor/PluginCall;)V
    .locals 0
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 167
    invoke-static {}, Lch/duartesantos/opengym/SpeechCue;->hush()V

    .line 168
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method public load()V
    .locals 0

    .line 34
    sput-object p0, Lch/duartesantos/opengym/RestAlertPlugin;->instance:Lch/duartesantos/opengym/RestAlertPlugin;

    .line 35
    invoke-super {p0}, Lcom/getcapacitor/Plugin;->load()V

    return-void
.end method

.method public schedule(Lcom/getcapacitor/PluginCall;)V
    .locals 23
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    move-object/from16 v0, p1

    .line 65
    invoke-virtual/range {p0 .. p0}, Lch/duartesantos/opengym/RestAlertPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    if-nez v1, :cond_0

    .line 67
    const-string v1, "no context"

    invoke-virtual {v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 70
    :cond_0
    const-string v2, "at"

    const-wide/16 v3, -0x1

    invoke-static {v0, v2, v3, v4}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v6

    .line 71
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    cmp-long v2, v6, v2

    if-gtz v2, :cond_1

    .line 72
    const-string v1, "at must be in the future"

    invoke-virtual {v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 75
    :cond_1
    const-string v2, "accent"

    const-wide v3, 0xff30d158L

    invoke-static {v0, v2, v3, v4}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v2

    long-to-int v2, v2

    const-string v3, "ink"

    const-wide v4, 0xff000000L

    invoke-static {v0, v3, v4, v5}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v3

    long-to-int v3, v3

    invoke-static {v2, v3}, Lch/duartesantos/opengym/RestAlert;->setAccentColor(II)V

    .line 76
    const-string v2, "pause"

    const-string v3, "Pause"

    .line 77
    invoke-virtual {v0, v2, v3}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v3, "resume"

    const-string v4, "Resume"

    .line 78
    invoke-virtual {v0, v3, v4}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const-string v4, "minus"

    const-string v5, "\u2212 15s"

    .line 79
    invoke-virtual {v0, v4, v5}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    const-string v5, "plus"

    const-string v8, "+ 15s"

    .line 80
    invoke-virtual {v0, v5, v8}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    const-string v8, "skip"

    const-string v9, "Skip"

    .line 81
    invoke-virtual {v0, v8, v9}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v8

    .line 76
    invoke-static {v2, v3, v4, v5, v8}, Lch/duartesantos/opengym/RestAlert;->setLabels(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 84
    invoke-virtual {v1}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object v5

    const-string v1, "id"

    const-wide/16 v2, 0x2a

    .line 86
    invoke-static {v0, v1, v2, v3}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v1

    long-to-int v8, v1

    const-string v1, "title"

    const-string v2, "Rest over"

    .line 87
    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    sget-object v1, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    const-string v2, "sound"

    sget-object v3, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    .line 88
    invoke-virtual {v0, v2, v3}, Lcom/getcapacitor/PluginCall;->getBoolean(Ljava/lang/String;Ljava/lang/Boolean;)Ljava/lang/Boolean;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/Boolean;->equals(Ljava/lang/Object;)Z

    move-result v1

    xor-int/lit8 v10, v1, 0x1

    .line 90
    sget-object v1, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    sget-object v2, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    const-string v3, "classic"

    invoke-virtual {v0, v3, v2}, Lcom/getcapacitor/PluginCall;->getBoolean(Ljava/lang/String;Ljava/lang/Boolean;)Ljava/lang/Boolean;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/Boolean;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_2

    goto :goto_0

    :cond_2
    const-string v3, "chime"

    :goto_0
    const-string v1, "tone"

    invoke-virtual {v0, v1, v3}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    sget-object v1, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    const-string v2, "vibrate"

    sget-object v3, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    .line 91
    invoke-virtual {v0, v2, v3}, Lcom/getcapacitor/PluginCall;->getBoolean(Ljava/lang/String;Ljava/lang/Boolean;)Ljava/lang/Boolean;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/Boolean;->equals(Ljava/lang/Object;)Z

    move-result v1

    xor-int/lit8 v12, v1, 0x1

    sget-object v1, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    const-string v2, "alarmBuzz"

    sget-object v3, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    .line 92
    invoke-virtual {v0, v2, v3}, Lcom/getcapacitor/PluginCall;->getBoolean(Ljava/lang/String;Ljava/lang/Boolean;)Ljava/lang/Boolean;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/Boolean;->equals(Ljava/lang/Object;)Z

    move-result v13

    const-string v1, "channelId"

    const-string v2, "rest-over"

    .line 93
    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v14

    const-string v1, "visibility"

    const-string v2, "public"

    .line 94
    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v15

    const-string v1, "importance"

    const-string v2, "high"

    .line 95
    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v16

    sget-object v1, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    const-string v2, "localOnly"

    sget-object v3, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    .line 96
    invoke-virtual {v0, v2, v3}, Lcom/getcapacitor/PluginCall;->getBoolean(Ljava/lang/String;Ljava/lang/Boolean;)Ljava/lang/Boolean;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/Boolean;->equals(Ljava/lang/Object;)Z

    move-result v17

    const-string v1, "countdownTitle"

    const-string v2, "Rest"

    .line 97
    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v18

    const-string v1, "totalMs"

    const-wide/16 v2, 0x0

    .line 98
    invoke-static {v0, v1, v2, v3}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v19

    .line 101
    invoke-static {v0}, Lch/duartesantos/opengym/RestAlertPlugin;->cuesOf(Lcom/getcapacitor/PluginCall;)Ljava/lang/String;

    move-result-object v21

    sget-object v1, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    const-string v2, "countdown"

    sget-object v3, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    .line 102
    invoke-virtual {v0, v2, v3}, Lcom/getcapacitor/PluginCall;->getBoolean(Ljava/lang/String;Ljava/lang/Boolean;)Ljava/lang/Boolean;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/Boolean;->equals(Ljava/lang/Object;)Z

    move-result v1

    xor-int/lit8 v22, v1, 0x1

    .line 83
    invoke-static/range {v5 .. v22}, Lch/duartesantos/opengym/RestAlert;->schedule(Landroid/content/Context;JILjava/lang/String;ZLjava/lang/String;ZZLjava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/String;JLjava/lang/String;Z)V

    .line 104
    invoke-virtual {v0}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method public setAccent(Lcom/getcapacitor/PluginCall;)V
    .locals 7
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    const-wide v0, 0xff30d158L

    .line 206
    const-string v2, "accent"

    invoke-static {p1, v2, v0, v1}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v0

    long-to-int v0, v0

    const-wide v3, 0xff000000L

    .line 207
    const-string v1, "ink"

    invoke-static {p1, v1, v3, v4}, Lch/duartesantos/opengym/RestAlertPlugin;->number(Lcom/getcapacitor/PluginCall;Ljava/lang/String;J)J

    move-result-wide v3

    long-to-int v3, v3

    .line 208
    invoke-static {v0, v3}, Lch/duartesantos/opengym/RestAlert;->setAccentColor(II)V

    .line 209
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestAlertPlugin;->getContext()Landroid/content/Context;

    move-result-object v4

    if-eqz v4, :cond_0

    .line 211
    new-instance v5, Landroid/content/Intent;

    const-class v6, Lch/duartesantos/opengym/RestTimerService;

    invoke-direct {v5, v4, v6}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 212
    const-string v6, "ch.duartesantos.opengym.rest.ACCENT"

    invoke-virtual {v5, v6}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    .line 213
    invoke-virtual {v5, v2, v0}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 214
    invoke-virtual {v5, v1, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 215
    :try_start_0
    invoke-virtual {v4, v5}, Landroid/content/Context;->startService(Landroid/content/Intent;)Landroid/content/ComponentName;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 217
    :catch_0
    :cond_0
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method public speak(Lcom/getcapacitor/PluginCall;)V
    .locals 7
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 153
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestAlertPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 154
    const-string v1, "text"

    const-string v2, ""

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    if-eqz v0, :cond_3

    if-eqz v1, :cond_3

    .line 155
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v3

    if-eqz v3, :cond_0

    goto :goto_1

    .line 159
    :cond_0
    const-string v3, "rate"

    invoke-virtual {p1, v3}, Lcom/getcapacitor/PluginCall;->getDouble(Ljava/lang/String;)Ljava/lang/Double;

    move-result-object v3

    .line 160
    const-string v4, "lang"

    invoke-virtual {p1, v4, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    if-nez v3, :cond_1

    const/high16 v3, 0x3f800000    # 1.0f

    goto :goto_0

    :cond_1
    invoke-virtual {v3}, Ljava/lang/Double;->floatValue()F

    move-result v3

    :goto_0
    sget-object v4, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    const/4 v5, 0x0

    invoke-static {v5}, Ljava/lang/Boolean;->valueOf(Z)Ljava/lang/Boolean;

    move-result-object v5

    const-string v6, "flush"

    invoke-virtual {p1, v6, v5}, Lcom/getcapacitor/PluginCall;->getBoolean(Ljava/lang/String;Ljava/lang/Boolean;)Ljava/lang/Boolean;

    move-result-object v5

    invoke-virtual {v4, v5}, Ljava/lang/Boolean;->equals(Ljava/lang/Object;)Z

    move-result v4

    invoke-static {v0, v1, v2, v3, v4}, Lch/duartesantos/opengym/SpeechCue;->speak(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;FZ)Z

    move-result v0

    if-eqz v0, :cond_2

    .line 161
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void

    .line 162
    :cond_2
    const-string v0, "no voice"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 156
    :cond_3
    :goto_1
    const-string v0, "nothing to say"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void
.end method

.method public tone(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 138
    invoke-virtual {p0}, Lch/duartesantos/opengym/RestAlertPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    if-nez v0, :cond_0

    .line 140
    const-string v0, "no context"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;)V

    return-void

    .line 143
    :cond_0
    invoke-virtual {v0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object v0

    const-string v1, "kind"

    const-string v2, "chime"

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-static {v0, v1}, Lch/duartesantos/opengym/RestAlert;->playNow(Landroid/content/Context;Ljava/lang/String;)V

    .line 144
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method
