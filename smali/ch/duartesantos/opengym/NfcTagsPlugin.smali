.class public Lch/duartesantos/opengym/NfcTagsPlugin;
.super Lcom/getcapacitor/Plugin;
.source "NfcTagsPlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "NfcTags"
.end annotation


# instance fields
.field private pending:Lcom/getcapacitor/PluginCall;


# direct methods
.method public static synthetic $r8$lambda$a_ReIvBwHhhzVJ8yVoZK7h4AGIs(Lch/duartesantos/opengym/NfcTagsPlugin;Landroid/nfc/NdefMessage;Lcom/getcapacitor/PluginCall;Landroid/nfc/Tag;)V
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lch/duartesantos/opengym/NfcTagsPlugin;->lambda$write$0(Landroid/nfc/NdefMessage;Lcom/getcapacitor/PluginCall;Landroid/nfc/Tag;)V

    return-void
.end method

.method public static synthetic $r8$lambda$pgeHE-AlLkkS5FPU9gVQ-9ep7fU(Lch/duartesantos/opengym/NfcTagsPlugin;Lcom/getcapacitor/PluginCall;Landroid/nfc/NfcAdapter;Landroid/app/Activity;Landroid/nfc/NdefMessage;)V
    .locals 0

    invoke-direct {p0, p1, p2, p3, p4}, Lch/duartesantos/opengym/NfcTagsPlugin;->lambda$write$1(Lcom/getcapacitor/PluginCall;Landroid/nfc/NfcAdapter;Landroid/app/Activity;Landroid/nfc/NdefMessage;)V

    return-void
.end method

.method public constructor <init>()V
    .locals 0

    .line 40
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    return-void
.end method

.method private adapter()Landroid/nfc/NfcAdapter;
    .locals 1

    .line 79
    invoke-virtual {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    if-nez v0, :cond_0

    const/4 v0, 0x0

    return-object v0

    :cond_0
    invoke-virtual {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    invoke-static {v0}, Landroid/nfc/NfcAdapter;->getDefaultAdapter(Landroid/content/Context;)Landroid/nfc/NfcAdapter;

    move-result-object v0

    return-object v0
.end method

.method static isOurLink(Landroid/net/Uri;)Z
    .locals 5

    const/4 v0, 0x0

    if-eqz p0, :cond_7

    .line 57
    invoke-virtual {p0}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_0

    goto/16 :goto_2

    .line 58
    :cond_0
    invoke-virtual {p0}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v1

    .line 59
    const-string v2, "opengym"

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    const/4 v3, 0x1

    if-eqz v2, :cond_1

    return v3

    .line 60
    :cond_1
    const-string v2, "https"

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_2

    const-string v2, "http"

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_2

    return v0

    .line 61
    :cond_2
    invoke-virtual {p0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v1

    const-string v2, ""

    if-nez v1, :cond_3

    move-object v1, v2

    goto :goto_0

    :cond_3
    invoke-virtual {p0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v1

    .line 62
    :goto_0
    const-string v4, "www."

    invoke-virtual {v1, v4}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v4

    if-eqz v4, :cond_4

    const/4 v4, 0x4

    invoke-virtual {v1, v4}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v1

    .line 63
    :cond_4
    invoke-virtual {p0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object v4

    if-nez v4, :cond_5

    goto :goto_1

    :cond_5
    invoke-virtual {p0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object v2

    .line 64
    :goto_1
    const-string p0, "opengym.ch"

    invoke-virtual {v1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_7

    const-string p0, "/nfc"

    invoke-virtual {v2, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_6

    const-string p0, "/nfc/"

    invoke-virtual {v2, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_6

    const-string p0, "/nfc.html"

    invoke-virtual {v2, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_7

    :cond_6
    return v3

    :cond_7
    :goto_2
    return v0
.end method

.method static synthetic lambda$stopReader$2(Landroid/nfc/NfcAdapter;Landroid/app/Activity;)V
    .locals 0

    .line 144
    :try_start_0
    invoke-virtual {p0, p1}, Landroid/nfc/NfcAdapter;->disableReaderMode(Landroid/app/Activity;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method private synthetic lambda$write$0(Landroid/nfc/NdefMessage;Lcom/getcapacitor/PluginCall;Landroid/nfc/Tag;)V
    .locals 0

    .line 114
    invoke-direct {p0, p3, p1, p2}, Lch/duartesantos/opengym/NfcTagsPlugin;->writeTo(Landroid/nfc/Tag;Landroid/nfc/NdefMessage;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method private synthetic lambda$write$1(Lcom/getcapacitor/PluginCall;Landroid/nfc/NfcAdapter;Landroid/app/Activity;Landroid/nfc/NdefMessage;)V
    .locals 3

    .line 110
    iget-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    if-eqz v0, :cond_0

    const-string v1, "replaced by a newer write"

    const-string v2, "cancelled"

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    .line 111
    :cond_0
    iput-object p1, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    .line 114
    new-instance v0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;

    invoke-direct {v0, p0, p4, p1}, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;-><init>(Lch/duartesantos/opengym/NfcTagsPlugin;Landroid/nfc/NdefMessage;Lcom/getcapacitor/PluginCall;)V

    const/4 p1, 0x0

    const/16 p4, 0x10f

    invoke-virtual {p2, p3, v0, p4, p1}, Landroid/nfc/NfcAdapter;->enableReaderMode(Landroid/app/Activity;Landroid/nfc/NfcAdapter$ReaderCallback;ILandroid/os/Bundle;)V

    return-void
.end method

.method private passOn(Landroid/content/Intent;)V
    .locals 2

    if-nez p1, :cond_0

    goto :goto_0

    .line 69
    :cond_0
    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v0

    .line 70
    const-string v1, "android.nfc.action.NDEF_DISCOVERED"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_1

    const-string v1, "android.intent.action.VIEW"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_1

    goto :goto_0

    .line 71
    :cond_1
    invoke-virtual {p1}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    .line 72
    invoke-static {p1}, Lch/duartesantos/opengym/NfcTagsPlugin;->isOurLink(Landroid/net/Uri;)Z

    move-result v0

    if-nez v0, :cond_2

    :goto_0
    return-void

    .line 73
    :cond_2
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 74
    const-string v1, "url"

    invoke-virtual {p1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 75
    const-string p1, "open"

    const/4 v1, 0x1

    invoke-virtual {p0, p1, v0, v1}, Lch/duartesantos/opengym/NfcTagsPlugin;->notifyListeners(Ljava/lang/String;Lcom/getcapacitor/JSObject;Z)V

    return-void
.end method

.method private stopReader()V
    .locals 3

    .line 140
    invoke-virtual {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    .line 141
    invoke-direct {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->adapter()Landroid/nfc/NfcAdapter;

    move-result-object v1

    if-eqz v0, :cond_1

    if-nez v1, :cond_0

    goto :goto_0

    .line 143
    :cond_0
    new-instance v2, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda0;

    invoke-direct {v2, v1, v0}, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda0;-><init>(Landroid/nfc/NfcAdapter;Landroid/app/Activity;)V

    invoke-virtual {v0, v2}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    :cond_1
    :goto_0
    return-void
.end method

.method private writeTo(Landroid/nfc/Tag;Landroid/nfc/NdefMessage;Lcom/getcapacitor/PluginCall;)V
    .locals 3

    .line 150
    iget-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    if-eq p3, v0, :cond_0

    goto/16 :goto_3

    :cond_0
    const/4 v0, 0x0

    .line 153
    :try_start_0
    invoke-static {p1}, Landroid/nfc/tech/Ndef;->get(Landroid/nfc/Tag;)Landroid/nfc/tech/Ndef;

    move-result-object v1

    if-eqz v1, :cond_3

    .line 155
    invoke-virtual {v1}, Landroid/nfc/tech/Ndef;->connect()V
    :try_end_0
    .catch Ljava/io/IOException; {:try_start_0 .. :try_end_0} :catch_5
    .catch Landroid/nfc/FormatException; {:try_start_0 .. :try_end_0} :catch_4
    .catch Ljava/lang/RuntimeException; {:try_start_0 .. :try_end_0} :catch_3

    .line 157
    :try_start_1
    invoke-virtual {v1}, Landroid/nfc/tech/Ndef;->isWritable()Z

    move-result p1

    if-nez p1, :cond_1

    const-string p1, "read-only"

    const-string p2, "the sticker is read-only"

    goto :goto_0

    .line 158
    :cond_1
    invoke-virtual {v1}, Landroid/nfc/tech/Ndef;->getMaxSize()I

    move-result p1

    invoke-virtual {p2}, Landroid/nfc/NdefMessage;->getByteArrayLength()I

    move-result v2

    if-ge p1, v2, :cond_2

    const-string p1, "too-small"

    const-string p2, "the sticker is too small"

    goto :goto_0

    .line 159
    :cond_2
    invoke-virtual {v1, p2}, Landroid/nfc/tech/Ndef;->writeNdefMessage(Landroid/nfc/NdefMessage;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    move-object p1, v0

    move-object p2, p1

    .line 161
    :goto_0
    :try_start_2
    invoke-virtual {v1}, Landroid/nfc/tech/Ndef;->close()V
    :try_end_2
    .catch Ljava/io/IOException; {:try_start_2 .. :try_end_2} :catch_6
    .catch Landroid/nfc/FormatException; {:try_start_2 .. :try_end_2} :catch_4
    .catch Ljava/lang/RuntimeException; {:try_start_2 .. :try_end_2} :catch_3

    goto :goto_2

    :catchall_0
    move-exception p1

    :try_start_3
    invoke-virtual {v1}, Landroid/nfc/tech/Ndef;->close()V
    :try_end_3
    .catch Ljava/io/IOException; {:try_start_3 .. :try_end_3} :catch_0
    .catch Landroid/nfc/FormatException; {:try_start_3 .. :try_end_3} :catch_4
    .catch Ljava/lang/RuntimeException; {:try_start_3 .. :try_end_3} :catch_3

    .line 162
    :catch_0
    :try_start_4
    throw p1

    .line 164
    :cond_3
    invoke-static {p1}, Landroid/nfc/tech/NdefFormatable;->get(Landroid/nfc/Tag;)Landroid/nfc/tech/NdefFormatable;

    move-result-object p1

    if-nez p1, :cond_4

    .line 165
    const-string p1, "unsupported"

    const-string p2, "the sticker cannot hold NDEF"

    goto :goto_2

    .line 167
    :cond_4
    invoke-virtual {p1}, Landroid/nfc/tech/NdefFormatable;->connect()V
    :try_end_4
    .catch Ljava/io/IOException; {:try_start_4 .. :try_end_4} :catch_5
    .catch Landroid/nfc/FormatException; {:try_start_4 .. :try_end_4} :catch_4
    .catch Ljava/lang/RuntimeException; {:try_start_4 .. :try_end_4} :catch_3

    .line 168
    :try_start_5
    invoke-virtual {p1, p2}, Landroid/nfc/tech/NdefFormatable;->format(Landroid/nfc/NdefMessage;)V
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_1

    .line 169
    :try_start_6
    invoke-virtual {p1}, Landroid/nfc/tech/NdefFormatable;->close()V
    :try_end_6
    .catch Ljava/io/IOException; {:try_start_6 .. :try_end_6} :catch_1
    .catch Landroid/nfc/FormatException; {:try_start_6 .. :try_end_6} :catch_4
    .catch Ljava/lang/RuntimeException; {:try_start_6 .. :try_end_6} :catch_3

    :catch_1
    move-object p1, v0

    move-object p2, p1

    goto :goto_2

    :catchall_1
    move-exception p2

    :try_start_7
    invoke-virtual {p1}, Landroid/nfc/tech/NdefFormatable;->close()V
    :try_end_7
    .catch Ljava/io/IOException; {:try_start_7 .. :try_end_7} :catch_2
    .catch Landroid/nfc/FormatException; {:try_start_7 .. :try_end_7} :catch_4
    .catch Ljava/lang/RuntimeException; {:try_start_7 .. :try_end_7} :catch_3

    :catch_2
    :try_start_8
    throw p2
    :try_end_8
    .catch Ljava/io/IOException; {:try_start_8 .. :try_end_8} :catch_5
    .catch Landroid/nfc/FormatException; {:try_start_8 .. :try_end_8} :catch_4
    .catch Ljava/lang/RuntimeException; {:try_start_8 .. :try_end_8} :catch_3

    :catch_3
    move-exception p1

    goto :goto_1

    :catch_4
    move-exception p1

    goto :goto_1

    :catch_5
    move-exception p1

    .line 175
    :goto_1
    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p2

    const-string p1, "failed"

    .line 177
    :catch_6
    :goto_2
    invoke-direct {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->stopReader()V

    .line 178
    iput-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    if-eqz p1, :cond_5

    .line 179
    invoke-virtual {p3, p2, p1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_3

    .line 181
    :cond_5
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 182
    const-string p2, "written"

    const/4 v0, 0x1

    invoke-virtual {p1, p2, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 183
    invoke-virtual {p3, p1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    :goto_3
    return-void
.end method


# virtual methods
.method public cancel(Lcom/getcapacitor/PluginCall;)V
    .locals 2
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 120
    invoke-direct {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->stopReader()V

    .line 121
    iget-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    if-eqz v0, :cond_0

    .line 122
    const-string v1, "cancelled"

    invoke-virtual {v0, v1, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    const/4 v0, 0x0

    .line 123
    iput-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    .line 125
    :cond_0
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V

    return-void
.end method

.method protected handleOnNewIntent(Landroid/content/Intent;)V
    .locals 0

    .line 51
    invoke-super {p0, p1}, Lcom/getcapacitor/Plugin;->handleOnNewIntent(Landroid/content/Intent;)V

    .line 52
    invoke-direct {p0, p1}, Lch/duartesantos/opengym/NfcTagsPlugin;->passOn(Landroid/content/Intent;)V

    return-void
.end method

.method protected handleOnPause()V
    .locals 2

    .line 130
    invoke-super {p0}, Lcom/getcapacitor/Plugin;->handleOnPause()V

    .line 132
    iget-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    if-eqz v0, :cond_0

    .line 133
    invoke-direct {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->stopReader()V

    .line 134
    iget-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    const-string v1, "cancelled"

    invoke-virtual {v0, v1, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    const/4 v0, 0x0

    .line 135
    iput-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin;->pending:Lcom/getcapacitor/PluginCall;

    :cond_0
    return-void
.end method

.method public isAvailable(Lcom/getcapacitor/PluginCall;)V
    .locals 6
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 84
    invoke-direct {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->adapter()Landroid/nfc/NfcAdapter;

    move-result-object v0

    .line 85
    new-instance v1, Lcom/getcapacitor/JSObject;

    invoke-direct {v1}, Lcom/getcapacitor/JSObject;-><init>()V

    const/4 v2, 0x1

    const/4 v3, 0x0

    if-eqz v0, :cond_0

    move v4, v2

    goto :goto_0

    :cond_0
    move v4, v3

    .line 86
    :goto_0
    const-string v5, "supported"

    invoke-virtual {v1, v5, v4}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    if-eqz v0, :cond_1

    .line 87
    invoke-virtual {v0}, Landroid/nfc/NfcAdapter;->isEnabled()Z

    move-result v0

    if-eqz v0, :cond_1

    goto :goto_1

    :cond_1
    move v2, v3

    :goto_1
    const-string v0, "enabled"

    invoke-virtual {v1, v0, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 88
    invoke-virtual {p1, v1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method public load()V
    .locals 1

    .line 45
    invoke-virtual {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    if-eqz v0, :cond_0

    .line 46
    invoke-virtual {v0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object v0

    invoke-direct {p0, v0}, Lch/duartesantos/opengym/NfcTagsPlugin;->passOn(Landroid/content/Intent;)V

    :cond_0
    return-void
.end method

.method public write(Lcom/getcapacitor/PluginCall;)V
    .locals 9
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 93
    const-string v0, "url"

    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_3

    .line 94
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_3

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    const/16 v2, 0x200

    if-le v1, v2, :cond_0

    goto :goto_0

    .line 98
    :cond_0
    invoke-direct {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->adapter()Landroid/nfc/NfcAdapter;

    move-result-object v6

    if-nez v6, :cond_1

    .line 100
    const-string v0, "this phone has no NFC"

    const-string v1, "unsupported"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 103
    :cond_1
    invoke-virtual {v6}, Landroid/nfc/NfcAdapter;->isEnabled()Z

    move-result v1

    if-nez v1, :cond_2

    .line 104
    const-string v0, "NFC is disabled"

    const-string v1, "disabled"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 107
    :cond_2
    new-instance v8, Landroid/nfc/NdefMessage;

    const/4 v1, 0x1

    new-array v1, v1, [Landroid/nfc/NdefRecord;

    const/4 v2, 0x0

    invoke-static {v0}, Landroid/nfc/NdefRecord;->createUri(Ljava/lang/String;)Landroid/nfc/NdefRecord;

    move-result-object v0

    aput-object v0, v1, v2

    invoke-direct {v8, v1}, Landroid/nfc/NdefMessage;-><init>([Landroid/nfc/NdefRecord;)V

    .line 108
    invoke-virtual {p0}, Lch/duartesantos/opengym/NfcTagsPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v7

    .line 109
    new-instance v3, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda2;

    move-object v4, p0

    move-object v5, p1

    invoke-direct/range {v3 .. v8}, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda2;-><init>(Lch/duartesantos/opengym/NfcTagsPlugin;Lcom/getcapacitor/PluginCall;Landroid/nfc/NfcAdapter;Landroid/app/Activity;Landroid/nfc/NdefMessage;)V

    invoke-virtual {v7, v3}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void

    :cond_3
    :goto_0
    move-object v5, p1

    .line 95
    const-string p1, "url is required"

    const-string v0, "failed"

    invoke-virtual {v5, p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method
