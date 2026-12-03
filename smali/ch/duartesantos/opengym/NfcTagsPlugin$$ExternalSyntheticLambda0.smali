.class public final synthetic Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Landroid/nfc/NfcAdapter;

.field public final synthetic f$1:Landroid/app/Activity;


# direct methods
.method public synthetic constructor <init>(Landroid/nfc/NfcAdapter;Landroid/app/Activity;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda0;->f$0:Landroid/nfc/NfcAdapter;

    iput-object p2, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda0;->f$1:Landroid/app/Activity;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 2

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda0;->f$0:Landroid/nfc/NfcAdapter;

    iget-object v1, p0, Lch/duartesantos/opengym/NfcTagsPlugin$$ExternalSyntheticLambda0;->f$1:Landroid/app/Activity;

    invoke-static {v0, v1}, Lch/duartesantos/opengym/NfcTagsPlugin;->lambda$stopReader$2(Landroid/nfc/NfcAdapter;Landroid/app/Activity;)V

    return-void
.end method
