.class Lch/duartesantos/opengym/DeviceAuthPlugin$1;
.super Landroid/hardware/biometrics/BiometricPrompt$AuthenticationCallback;
.source "DeviceAuthPlugin.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lch/duartesantos/opengym/DeviceAuthPlugin;->prompt(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lch/duartesantos/opengym/DeviceAuthPlugin;

.field final synthetic val$call:Lcom/getcapacitor/PluginCall;


# direct methods
.method constructor <init>(Lch/duartesantos/opengym/DeviceAuthPlugin;Lcom/getcapacitor/PluginCall;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010,
            0x1010
        }
        names = {
            null,
            null
        }
    .end annotation

    .line 87
    iput-object p1, p0, Lch/duartesantos/opengym/DeviceAuthPlugin$1;->this$0:Lch/duartesantos/opengym/DeviceAuthPlugin;

    iput-object p2, p0, Lch/duartesantos/opengym/DeviceAuthPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-direct {p0}, Landroid/hardware/biometrics/BiometricPrompt$AuthenticationCallback;-><init>()V

    return-void
.end method


# virtual methods
.method public onAuthenticationError(ILjava/lang/CharSequence;)V
    .locals 1

    const/4 v0, 0x5

    if-eq p1, v0, :cond_2

    const/16 v0, 0xa

    if-eq p1, v0, :cond_2

    const/16 v0, 0xe

    if-eq p1, v0, :cond_1

    .line 109
    iget-object p1, p0, Lch/duartesantos/opengym/DeviceAuthPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    const-string v0, "failed"

    if-eqz p2, :cond_0

    invoke-virtual {p2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p2

    goto :goto_0

    :cond_0
    move-object p2, v0

    :goto_0
    invoke-virtual {p1, p2, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 106
    :cond_1
    iget-object p1, p0, Lch/duartesantos/opengym/DeviceAuthPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    const-string p2, "no screen lock"

    const-string v0, "not-secure"

    invoke-virtual {p1, p2, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 103
    :cond_2
    iget-object p1, p0, Lch/duartesantos/opengym/DeviceAuthPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    const-string p2, "cancelled"

    invoke-virtual {p1, p2, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public onAuthenticationFailed()V
    .locals 0

    return-void
.end method

.method public onAuthenticationSucceeded(Landroid/hardware/biometrics/BiometricPrompt$AuthenticationResult;)V
    .locals 1

    .line 90
    iget-object p1, p0, Lch/duartesantos/opengym/DeviceAuthPlugin$1;->this$0:Lch/duartesantos/opengym/DeviceAuthPlugin;

    iget-object v0, p0, Lch/duartesantos/opengym/DeviceAuthPlugin$1;->val$call:Lcom/getcapacitor/PluginCall;

    invoke-static {p1, v0}, Lch/duartesantos/opengym/DeviceAuthPlugin;->-$$Nest$mresolveVerified(Lch/duartesantos/opengym/DeviceAuthPlugin;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method
