.class final Lch/duartesantos/opengym/SpeechCue$Line;
.super Ljava/lang/Object;
.source "SpeechCue.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lch/duartesantos/opengym/SpeechCue;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x1a
    name = "Line"
.end annotation


# instance fields
.field final flush:Z

.field final lang:Ljava/lang/String;

.field final rate:F

.field final text:Ljava/lang/String;


# direct methods
.method constructor <init>(Ljava/lang/String;Ljava/lang/String;FZ)V
    .locals 0

    .line 44
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 45
    iput-object p1, p0, Lch/duartesantos/opengym/SpeechCue$Line;->text:Ljava/lang/String;

    .line 46
    iput-object p2, p0, Lch/duartesantos/opengym/SpeechCue$Line;->lang:Ljava/lang/String;

    .line 47
    iput p3, p0, Lch/duartesantos/opengym/SpeechCue$Line;->rate:F

    .line 48
    iput-boolean p4, p0, Lch/duartesantos/opengym/SpeechCue$Line;->flush:Z

    return-void
.end method
