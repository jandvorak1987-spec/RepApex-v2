.class public final synthetic Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Landroid/nfc/NfcAdapter$ReaderCallback;


# instance fields
.field public final synthetic f$0:Lch/duartesantos/opengym/NfcTagsPlugin;

.field public final synthetic f$1:Landroid/nfc/NdefMessage;

.field public final synthetic f$2:Lcom/getcapacitor/PluginCall;


# direct methods
.method public synthetic constructor <init>(Lch/duartesantos/opengym/NfcTagsPlugin;Landroid/nfc/NdefMessage;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;->f$0:Lch/duartesantos/opengym/NfcTagsPlugin;

    iput-object p2, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;->f$1:Landroid/nfc/NdefMessage;

    iput-object p3, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;->f$2:Lcom/getcapacitor/PluginCall;

    return-void
.end method


# virtual methods
.method public final onTagDiscovered(Landroid/nfc/Tag;)V
    .locals 3

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;->f$0:Lch/duartesantos/opengym/NfcTagsPlugin;

    iget-object v1, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;->f$1:Landroid/nfc/NdefMessage;

    iget-object v2, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda1;->f$2:Lcom/getcapacitor/PluginCall;

    invoke-static {v0, v1, v2, p1}, Lch/duartesantos/opengym/NfcTagsPlugin;->$r8$lambda$a_ReIvBwHhhzVJ8yVoZK7h4AGIs(Lch/duartesantos/opengym/NfcTagsPlugin;Landroid/nfc/NdefMessage;Lcom/getcapacitor/PluginCall;Landroid/nfc/Tag;)V

    return-void
.end method
