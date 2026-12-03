.class final Lch/duartesantos/opengym/FlavorPlugins;
.super Ljava/lang/Object;
.source "FlavorPlugins.java"


# direct methods
.method private constructor <init>()V
    .locals 0

    .line 6
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static register(Lch/duartesantos/opengym/MainActivity;)V
    .locals 1

    .line 9
    const-class v0, Lch/duartesantos/opengym/InstallPlugin;

    invoke-virtual {p0, v0}, Lch/duartesantos/opengym/MainActivity;->registerFlavorPlugin(Ljava/lang/Class;)V

    return-void
.end method
