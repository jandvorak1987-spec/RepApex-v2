.class public final synthetic Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Landroidx/core/view/OnApplyWindowInsetsListener;


# instance fields
.field public final synthetic f$0:Lch/duartesantos/opengym/MainActivity;

.field public final synthetic f$1:Landroid/webkit/WebView;


# direct methods
.method public synthetic constructor <init>(Lch/duartesantos/opengym/MainActivity;Landroid/webkit/WebView;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda0;->f$0:Lch/duartesantos/opengym/MainActivity;

    iput-object p2, p0, Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda0;->f$1:Landroid/webkit/WebView;

    return-void
.end method


# virtual methods
.method public final onApplyWindowInsets(Landroid/view/View;Landroidx/core/view/WindowInsetsCompat;)Landroidx/core/view/WindowInsetsCompat;
    .locals 2

    .line 0
    iget-object v0, p0, Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda0;->f$0:Lch/duartesantos/opengym/MainActivity;

    iget-object v1, p0, Lch/duartesantos/opengym/MainActivity$$ExternalSyntheticLambda0;->f$1:Landroid/webkit/WebView;

    invoke-static {v0, v1, p1, p2}, Lch/duartesantos/opengym/MainActivity;->$r8$lambda$EN48iWTEa36xOHSfZY_QFk7N6zA(Lch/duartesantos/opengym/MainActivity;Landroid/webkit/WebView;Landroid/view/View;Landroidx/core/view/WindowInsetsCompat;)Landroidx/core/view/WindowInsetsCompat;

    move-result-object p1

    return-object p1
.end method
