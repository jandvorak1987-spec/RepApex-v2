.class final Lch/duartesantos/opengym/SpeechCue;
.super Ljava/lang/Object;
.source "SpeechCue.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lch/duartesantos/opengym/SpeechCue$Line;
    }
.end annotation


# static fields
.field private static final ATTRS:Landroid/media/AudioAttributes;

.field private static app:Landroid/content/Context;

.field private static failed:Z

.field private static focus:Ljava/lang/Object;

.field private static final open:Ljava/util/Set;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Ljava/util/Set<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation
.end field

.field private static ready:Z

.field private static seq:I

.field private static tts:Landroid/speech/tts/TextToSpeech;

.field private static final waiting:Ljava/util/List;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Ljava/util/List<",
            "Lch/duartesantos/opengym/SpeechCue$Line;",
            ">;"
        }
    .end annotation
.end field


# direct methods
.method static bridge synthetic -$$Nest$smfinished(Ljava/lang/String;)V
    .locals 0

    invoke-static {p0}, Lch/duartesantos/opengym/SpeechCue;->finished(Ljava/lang/String;)V

    return-void
.end method

.method static constructor <clinit>()V
    .locals 2

    .line 24
    new-instance v0, Landroid/media/AudioAttributes$Builder;

    invoke-direct {v0}, Landroid/media/AudioAttributes$Builder;-><init>()V

    const/16 v1, 0xc

    .line 25
    invoke-virtual {v0, v1}, Landroid/media/AudioAttributes$Builder;->setUsage(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v0

    const/4 v1, 0x1

    .line 26
    invoke-virtual {v0, v1}, Landroid/media/AudioAttributes$Builder;->setContentType(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v0

    .line 27
    invoke-virtual {v0}, Landroid/media/AudioAttributes$Builder;->build()Landroid/media/AudioAttributes;

    move-result-object v0

    sput-object v0, Lch/duartesantos/opengym/SpeechCue;->ATTRS:Landroid/media/AudioAttributes;

    .line 33
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    sput-object v0, Lch/duartesantos/opengym/SpeechCue;->waiting:Ljava/util/List;

    .line 35
    new-instance v0, Ljava/util/HashSet;

    invoke-direct {v0}, Ljava/util/HashSet;-><init>()V

    sput-object v0, Lch/duartesantos/opengym/SpeechCue;->open:Ljava/util/Set;

    return-void
.end method

.method private constructor <init>()V
    .locals 0

    .line 52
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method private static declared-synchronized finished(Ljava/lang/String;)V
    .locals 2

    const-class v0, Lch/duartesantos/opengym/SpeechCue;

    monitor-enter v0

    .line 122
    :try_start_0
    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->open:Ljava/util/Set;

    invoke-interface {v1, p0}, Ljava/util/Set;->remove(Ljava/lang/Object;)Z

    .line 123
    invoke-interface {v1}, Ljava/util/Set;->isEmpty()Z

    move-result p0

    if-eqz p0, :cond_0

    invoke-static {}, Lch/duartesantos/opengym/SpeechCue;->release()V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 124
    :cond_0
    monitor-exit v0

    return-void

    :catchall_0
    move-exception p0

    :try_start_1
    monitor-exit v0
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    throw p0
.end method

.method static declared-synchronized hush()V
    .locals 3

    const-class v0, Lch/duartesantos/opengym/SpeechCue;

    monitor-enter v0

    .line 79
    :try_start_0
    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->waiting:Ljava/util/List;

    invoke-interface {v1}, Ljava/util/List;->clear()V

    .line 80
    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->tts:Landroid/speech/tts/TextToSpeech;

    if-eqz v1, :cond_0

    sget-boolean v2, Lch/duartesantos/opengym/SpeechCue;->ready:Z
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-eqz v2, :cond_0

    .line 81
    :try_start_1
    invoke-virtual {v1}, Landroid/speech/tts/TextToSpeech;->stop()I
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 83
    :catch_0
    :cond_0
    :try_start_2
    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->open:Ljava/util/Set;

    invoke-interface {v1}, Ljava/util/Set;->clear()V

    .line 84
    invoke-static {}, Lch/duartesantos/opengym/SpeechCue;->release()V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    .line 85
    monitor-exit v0

    return-void

    :catchall_0
    move-exception v1

    :try_start_3
    monitor-exit v0
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    throw v1
.end method

.method static synthetic lambda$speak$0(I)V
    .locals 0

    .line 60
    invoke-static {p0}, Lch/duartesantos/opengym/SpeechCue;->started(I)V

    return-void
.end method

.method private static release()V
    .locals 2

    .line 127
    sget-object v0, Lch/duartesantos/opengym/SpeechCue;->focus:Ljava/lang/Object;

    if-eqz v0, :cond_1

    sget-object v0, Lch/duartesantos/opengym/SpeechCue;->app:Landroid/content/Context;

    if-nez v0, :cond_0

    goto :goto_0

    .line 128
    :cond_0
    const-string v1, "audio"

    invoke-virtual {v0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/media/AudioManager;

    .line 129
    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->focus:Ljava/lang/Object;

    invoke-static {v0, v1}, Lch/duartesantos/opengym/RestAlert;->unduck(Landroid/media/AudioManager;Ljava/lang/Object;)V

    const/4 v0, 0x0

    .line 130
    sput-object v0, Lch/duartesantos/opengym/SpeechCue;->focus:Ljava/lang/Object;

    :cond_1
    :goto_0
    return-void
.end method

.method private static say(Lch/duartesantos/opengym/SpeechCue$Line;)V
    .locals 4

    const-string v0, "cue"

    .line 102
    :try_start_0
    iget-object v1, p0, Lch/duartesantos/opengym/SpeechCue$Line;->lang:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_1

    .line 103
    iget-object v1, p0, Lch/duartesantos/opengym/SpeechCue$Line;->lang:Ljava/lang/String;

    invoke-static {v1}, Ljava/util/Locale;->forLanguageTag(Ljava/lang/String;)Ljava/util/Locale;

    move-result-object v1

    .line 104
    sget-object v2, Lch/duartesantos/opengym/SpeechCue;->tts:Landroid/speech/tts/TextToSpeech;

    invoke-virtual {v2, v1}, Landroid/speech/tts/TextToSpeech;->setLanguage(Ljava/util/Locale;)I

    move-result v2

    const/4 v3, -0x1

    if-eq v2, v3, :cond_0

    const/4 v3, -0x2

    if-ne v2, v3, :cond_1

    .line 105
    :cond_0
    sget-object v2, Lch/duartesantos/opengym/SpeechCue;->tts:Landroid/speech/tts/TextToSpeech;

    new-instance v3, Ljava/util/Locale;

    invoke-virtual {v1}, Ljava/util/Locale;->getLanguage()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v3, v1}, Ljava/util/Locale;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v3}, Landroid/speech/tts/TextToSpeech;->setLanguage(Ljava/util/Locale;)I

    .line 107
    :cond_1
    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->tts:Landroid/speech/tts/TextToSpeech;

    iget v2, p0, Lch/duartesantos/opengym/SpeechCue$Line;->rate:F

    invoke-virtual {v1, v2}, Landroid/speech/tts/TextToSpeech;->setSpeechRate(F)I

    .line 108
    iget-boolean v1, p0, Lch/duartesantos/opengym/SpeechCue$Line;->flush:Z

    if-eqz v1, :cond_2

    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->open:Ljava/util/Set;

    invoke-interface {v1}, Ljava/util/Set;->clear()V

    .line 109
    :cond_2
    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->open:Ljava/util/Set;

    invoke-interface {v1}, Ljava/util/Set;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_3

    sget-object v2, Lch/duartesantos/opengym/SpeechCue;->focus:Ljava/lang/Object;

    if-nez v2, :cond_3

    .line 110
    sget-object v2, Lch/duartesantos/opengym/SpeechCue;->app:Landroid/content/Context;

    const-string v3, "audio"

    invoke-virtual {v2, v3}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroid/media/AudioManager;

    .line 111
    sget-object v3, Lch/duartesantos/opengym/SpeechCue;->ATTRS:Landroid/media/AudioAttributes;

    invoke-static {v2, v3}, Lch/duartesantos/opengym/RestAlert;->duck(Landroid/media/AudioManager;Landroid/media/AudioAttributes;)Ljava/lang/Object;

    move-result-object v2

    sput-object v2, Lch/duartesantos/opengym/SpeechCue;->focus:Ljava/lang/Object;

    .line 113
    :cond_3
    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    sget v0, Lch/duartesantos/opengym/SpeechCue;->seq:I

    add-int/lit8 v0, v0, 0x1

    sput v0, Lch/duartesantos/opengym/SpeechCue;->seq:I

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    .line 114
    invoke-interface {v1, v0}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    .line 115
    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->tts:Landroid/speech/tts/TextToSpeech;

    iget-object v2, p0, Lch/duartesantos/opengym/SpeechCue$Line;->text:Ljava/lang/String;

    iget-boolean p0, p0, Lch/duartesantos/opengym/SpeechCue$Line;->flush:Z

    xor-int/lit8 p0, p0, 0x1

    const/4 v3, 0x0

    invoke-virtual {v1, v2, p0, v3, v0}, Landroid/speech/tts/TextToSpeech;->speak(Ljava/lang/CharSequence;ILandroid/os/Bundle;Ljava/lang/String;)I
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    .line 117
    :catch_0
    invoke-static {}, Lch/duartesantos/opengym/SpeechCue;->release()V

    return-void
.end method

.method static declared-synchronized speak(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;FZ)Z
    .locals 2

    const-class v0, Lch/duartesantos/opengym/SpeechCue;

    monitor-enter v0

    .line 56
    :try_start_0
    sget-boolean v1, Lch/duartesantos/opengym/SpeechCue;->failed:Z

    if-nez v1, :cond_6

    if-eqz p1, :cond_6

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_0

    goto :goto_1

    .line 57
    :cond_0
    invoke-virtual {p0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p0

    sput-object p0, Lch/duartesantos/opengym/SpeechCue;->app:Landroid/content/Context;

    .line 58
    new-instance p0, Lch/duartesantos/opengym/SpeechCue$Line;

    if-nez p2, :cond_1

    const-string p2, ""

    :cond_1
    const/4 v1, 0x0

    cmpl-float v1, p3, v1

    if-lez v1, :cond_2

    goto :goto_0

    :cond_2
    const/high16 p3, 0x3f800000    # 1.0f

    :goto_0
    invoke-direct {p0, p1, p2, p3, p4}, Lch/duartesantos/opengym/SpeechCue$Line;-><init>(Ljava/lang/String;Ljava/lang/String;FZ)V

    .line 59
    sget-object p1, Lch/duartesantos/opengym/SpeechCue;->tts:Landroid/speech/tts/TextToSpeech;

    if-nez p1, :cond_3

    .line 60
    new-instance p1, Landroid/speech/tts/TextToSpeech;

    sget-object p2, Lch/duartesantos/opengym/SpeechCue;->app:Landroid/content/Context;

    new-instance p3, Lch/duartesantos/opengym/SpeechCue$$ExternalSyntheticLambda0;

    invoke-direct {p3}, Lch/duartesantos/opengym/SpeechCue$$ExternalSyntheticLambda0;-><init>()V

    invoke-direct {p1, p2, p3}, Landroid/speech/tts/TextToSpeech;-><init>(Landroid/content/Context;Landroid/speech/tts/TextToSpeech$OnInitListener;)V

    sput-object p1, Lch/duartesantos/opengym/SpeechCue;->tts:Landroid/speech/tts/TextToSpeech;

    .line 61
    new-instance p2, Lch/duartesantos/opengym/SpeechCue$1;

    invoke-direct {p2}, Lch/duartesantos/opengym/SpeechCue$1;-><init>()V

    invoke-virtual {p1, p2}, Landroid/speech/tts/TextToSpeech;->setOnUtteranceProgressListener(Landroid/speech/tts/UtteranceProgressListener;)I

    .line 68
    :cond_3
    sget-boolean p1, Lch/duartesantos/opengym/SpeechCue;->ready:Z

    const/4 p2, 0x1

    if-nez p1, :cond_5

    if-eqz p4, :cond_4

    .line 69
    sget-object p1, Lch/duartesantos/opengym/SpeechCue;->waiting:Ljava/util/List;

    invoke-interface {p1}, Ljava/util/List;->clear()V

    .line 70
    :cond_4
    sget-object p1, Lch/duartesantos/opengym/SpeechCue;->waiting:Ljava/util/List;

    invoke-interface {p1, p0}, Ljava/util/List;->add(Ljava/lang/Object;)Z
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 71
    monitor-exit v0

    return p2

    .line 73
    :cond_5
    :try_start_1
    invoke-static {p0}, Lch/duartesantos/opengym/SpeechCue;->say(Lch/duartesantos/opengym/SpeechCue$Line;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 74
    monitor-exit v0

    return p2

    .line 56
    :cond_6
    :goto_1
    monitor-exit v0

    const/4 p0, 0x0

    return p0

    :catchall_0
    move-exception p0

    :try_start_2
    monitor-exit v0
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    throw p0
.end method

.method private static declared-synchronized started(I)V
    .locals 2

    const-class v0, Lch/duartesantos/opengym/SpeechCue;

    monitor-enter v0

    const/4 v1, 0x1

    if-eqz p0, :cond_0

    .line 89
    :try_start_0
    sput-boolean v1, Lch/duartesantos/opengym/SpeechCue;->failed:Z

    .line 90
    sget-object p0, Lch/duartesantos/opengym/SpeechCue;->waiting:Ljava/util/List;

    invoke-interface {p0}, Ljava/util/List;->clear()V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 91
    monitor-exit v0

    return-void

    .line 93
    :cond_0
    :try_start_1
    sput-boolean v1, Lch/duartesantos/opengym/SpeechCue;->ready:Z
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 94
    :try_start_2
    sget-object p0, Lch/duartesantos/opengym/SpeechCue;->tts:Landroid/speech/tts/TextToSpeech;

    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->ATTRS:Landroid/media/AudioAttributes;

    invoke-virtual {p0, v1}, Landroid/speech/tts/TextToSpeech;->setAudioAttributes(Landroid/media/AudioAttributes;)I
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    .line 95
    :catch_0
    :try_start_3
    new-instance p0, Ljava/util/ArrayList;

    sget-object v1, Lch/duartesantos/opengym/SpeechCue;->waiting:Ljava/util/List;

    invoke-direct {p0, v1}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    .line 96
    invoke-interface {v1}, Ljava/util/List;->clear()V

    .line 97
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_0
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_1

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lch/duartesantos/opengym/SpeechCue$Line;

    invoke-static {v1}, Lch/duartesantos/opengym/SpeechCue;->say(Lch/duartesantos/opengym/SpeechCue$Line;)V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    goto :goto_0

    .line 98
    :cond_1
    monitor-exit v0

    return-void

    :catchall_0
    move-exception p0

    :try_start_4
    monitor-exit v0
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    throw p0
.end method
