.class final Lch/duartesantos/opengym/HealthRead$Weight;
.super Ljava/lang/Object;
.source "HealthRead.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lch/duartesantos/opengym/HealthRead;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = "Weight"
.end annotation


# instance fields
.field final clientId:Ljava/lang/String;

.field final id:Ljava/lang/String;

.field final kg:D

.field final origin:Ljava/lang/String;

.field final t:J


# direct methods
.method constructor <init>(JDLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0

    .line 47
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 48
    iput-wide p1, p0, Lch/duartesantos/opengym/HealthRead$Weight;->t:J

    iput-wide p3, p0, Lch/duartesantos/opengym/HealthRead$Weight;->kg:D

    iput-object p5, p0, Lch/duartesantos/opengym/HealthRead$Weight;->id:Ljava/lang/String;

    iput-object p6, p0, Lch/duartesantos/opengym/HealthRead$Weight;->origin:Ljava/lang/String;

    iput-object p7, p0, Lch/duartesantos/opengym/HealthRead$Weight;->clientId:Ljava/lang/String;

    return-void
.end method
