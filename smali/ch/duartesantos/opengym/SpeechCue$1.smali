.class Lch/duartesantos/opengym/SpeechCue$1;
.super Landroid/speech/tts/UtteranceProgressListener;
.source "SpeechCue.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lch/duartesantos/opengym/SpeechCue;->speak(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;FZ)Z
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# direct methods
.method constructor <init>()V
    .locals 0

    .line 61
    invoke-direct {p0}, Landroid/speech/tts/UtteranceProgressListener;-><init>()V

    return-void
.end method


# virtual methods
.method public onDone(Ljava/lang/String;)V
    .locals 0

    .line 63
    invoke-static {p1}, Lch/duartesantos/opengym/SpeechCue;->-$$Nest$smfinished(Ljava/lang/String;)V

    return-void
.end method

.method public onError(Ljava/lang/String;)V
    .locals 0

    .line 64
    invoke-static {p1}, Lch/duartesantos/opengym/SpeechCue;->-$$Nest$smfinished(Ljava/lang/String;)V

    return-void
.end method

.method public onStart(Ljava/lang/String;)V
    .locals 0

    return-void
.end method

.method public onStop(Ljava/lang/String;Z)V
    .locals 0

    .line 65
    invoke-static {p1}, Lch/duartesantos/opengym/SpeechCue;->-$$Nest$smfinished(Ljava/lang/String;)V

    return-void
.end method
