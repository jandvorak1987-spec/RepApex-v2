.class public Lch/duartesantos/opengym/DeviceAuthPlugin;
.super Lcom/getcapacitor/Plugin;
.source "DeviceAuthPlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "DeviceAuth"
.end annotation


# direct methods
.method public static synthetic $r8$lambda$R0B8Gj6yA_Nq_jh3eFUSLLYgS-o(Lch/duartesantos/opengym/DeviceAuthPlugin;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/DeviceAuthPlugin;->lambda$verify$0(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    return-void
.end method

.method static bridge synthetic -$$Nest$mresolveVerified(Lch/duartesantos/opengym/DeviceAuthPlugin;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/DeviceAuthPlugin;->resolveVerified(Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public constructor <init>()V
    .locals 0

    .line 33
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    return-void
.end method

.method private confirmResult(Lcom/getcapacitor/PluginCall;Landroidx/activity/result/ActivityResult;)V
    .locals 1
    .annotation runtime Lcom/getcapacitor/annotation/ActivityCallback;
    .end annotation

    if-nez p1, :cond_0

    return-void

    .line 72
    :cond_0
    invoke-virtual {p2}, Landroidx/activity/result/ActivityResult;->getResultCode()I

    move-result p2

    const/4 v0, -0x1

    if-ne p2, v0, :cond_1

    invoke-direct {p0, p1}, Lch/duartesantos/opengym/DeviceAuthPlugin;->resolveVerified(Lcom/getcapacitor/PluginCall;)V

    return-void

    .line 73
    :cond_1
    const-string p2, "cancelled"

    invoke-virtual {p1, p2, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method private keyguard()Landroid/app/KeyguardManager;
    .locals 2

    .line 36
    invoke-virtual {p0}, Lch/duartesantos/opengym/DeviceAuthPlugin;->getContext()Landroid/content/Context;

    move-result-object v0

    const-string v1, "keyguard"

    invoke-virtual {v0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/KeyguardManager;

    return-object v0
.end method

.method private synthetic lambda$verify$0(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V
    .locals 0

    .line 57
    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/DeviceAuthPlugin;->prompt(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    return-void
.end method

.method private prompt(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V
    .locals 3

    .line 78
    new-instance v0, Landroid/hardware/biometrics/BiometricPrompt$Builder;

    invoke-virtual {p0}, Lch/duartesantos/opengym/DeviceAuthPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/hardware/biometrics/BiometricPrompt$Builder;-><init>(Landroid/content/Context;)V

    invoke-virtual {v0, p2}, Landroid/hardware/biometrics/BiometricPrompt$Builder;->setTitle(Ljava/lang/CharSequence;)Landroid/hardware/biometrics/BiometricPrompt$Builder;

    move-result-object p2

    .line 79
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    if-lt v0, v1, :cond_0

    const v0, 0x80ff

    .line 80
    invoke-virtual {p2, v0}, Landroid/hardware/biometrics/BiometricPrompt$Builder;->setAllowedAuthenticators(I)Landroid/hardware/biometrics/BiometricPrompt$Builder;

    goto :goto_0

    :cond_0
    const/4 v0, 0x1

    .line 84
    invoke-virtual {p2, v0}, Landroid/hardware/biometrics/BiometricPrompt$Builder;->setDeviceCredentialAllowed(Z)Landroid/hardware/biometrics/BiometricPrompt$Builder;

    .line 86
    :goto_0
    invoke-virtual {p2}, Landroid/hardware/biometrics/BiometricPrompt$Builder;->build()Landroid/hardware/biometrics/BiometricPrompt;

    move-result-object p2

    .line 87
    new-instance v0, Landroid/os/CancellationSignal;

    invoke-direct {v0}, Landroid/os/CancellationSignal;-><init>()V

    invoke-virtual {p0}, Lch/duartesantos/opengym/DeviceAuthPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/Context;->getMainExecutor()Ljava/util/concurrent/Executor;

    move-result-object v1

    new-instance v2, Lch/duartesantos/opengym/DeviceAuthPlugin$1;

    invoke-direct {v2, p0, p1}, Lch/duartesantos/opengym/DeviceAuthPlugin$1;-><init>(Lch/duartesantos/opengym/DeviceAuthPlugin;Lcom/getcapacitor/PluginCall;)V

    invoke-virtual {p2, v0, v1, v2}, Landroid/hardware/biometrics/BiometricPrompt;->authenticate(Landroid/os/CancellationSignal;Ljava/util/concurrent/Executor;Landroid/hardware/biometrics/BiometricPrompt$AuthenticationCallback;)V

    return-void
.end method

.method private resolveVerified(Lcom/getcapacitor/PluginCall;)V
    .locals 3

    .line 116
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 117
    const-string v1, "verified"

    const/4 v2, 0x1

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 118
    invoke-virtual {p1, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method


# virtual methods
.method public check(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 41
    invoke-direct {p0}, Lch/duartesantos/opengym/DeviceAuthPlugin;->keyguard()Landroid/app/KeyguardManager;

    move-result-object v0

    .line 42
    new-instance v1, Lcom/getcapacitor/JSObject;

    invoke-direct {v1}, Lcom/getcapacitor/JSObject;-><init>()V

    if-eqz v0, :cond_0

    .line 43
    invoke-virtual {v0}, Landroid/app/KeyguardManager;->isDeviceSecure()Z

    move-result v0

    if-eqz v0, :cond_0

    const/4 v0, 0x1

    goto :goto_0

    :cond_0
    const/4 v0, 0x0

    :goto_0
    const-string v2, "secure"

    invoke-virtual {v1, v2, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 44
    invoke-virtual {p1, v1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void
.end method

.method public verify(Lcom/getcapacitor/PluginCall;)V
    .locals 6
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 50
    invoke-direct {p0}, Lch/duartesantos/opengym/DeviceAuthPlugin;->keyguard()Landroid/app/KeyguardManager;

    move-result-object v0

    .line 51
    const-string v1, "not-secure"

    const-string v2, "no screen lock"

    if-eqz v0, :cond_3

    invoke-virtual {v0}, Landroid/app/KeyguardManager;->isDeviceSecure()Z

    move-result v3

    if-nez v3, :cond_0

    goto :goto_0

    .line 55
    :cond_0
    const-string v3, "reason"

    const-string v4, "Confirm it\'s you"

    invoke-virtual {p1, v3, v4}, Lcom/getcapacitor/PluginCall;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 56
    sget v4, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v5, 0x1d

    if-lt v4, v5, :cond_1

    .line 57
    invoke-virtual {p0}, Lch/duartesantos/opengym/DeviceAuthPlugin;->getActivity()Landroidx/appcompat/app/AppCompatActivity;

    move-result-object v0

    new-instance v1, Lch/duartesantos/opengym/DeviceAuthPlugin$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, p1, v3}, Lch/duartesantos/opengym/DeviceAuthPlugin$$ExternalSyntheticLambda0;-><init>(Lch/duartesantos/opengym/DeviceAuthPlugin;Lcom/getcapacitor/PluginCall;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroidx/appcompat/app/AppCompatActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void

    :cond_1
    const/4 v4, 0x0

    .line 61
    invoke-virtual {v0, v3, v4}, Landroid/app/KeyguardManager;->createConfirmDeviceCredentialIntent(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object v0

    if-nez v0, :cond_2

    .line 63
    invoke-virtual {p1, v2, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 66
    :cond_2
    const-string v1, "confirmResult"

    invoke-virtual {p0, p1, v0, v1}, Lch/duartesantos/opengym/DeviceAuthPlugin;->startActivityForResult(Lcom/getcapacitor/PluginCall;Landroid/content/Intent;Ljava/lang/String;)V

    return-void

    .line 52
    :cond_3
    :goto_0
    invoke-virtual {p1, v2, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method
