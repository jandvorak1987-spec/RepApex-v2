.class public Lch/duartesantos/opengym/HealthConnectPlugin;
.super Lcom/getcapacitor/Plugin;
.source "HealthConnectPlugin.java"


# annotations
.annotation runtime Lcom/getcapacitor/annotation/CapacitorPlugin;
    name = "HealthConnect"
.end annotation


# static fields
.field private static final CHUNK:I = 0x1f4

.field private static final MAX_PAGES:I = 0x32

.field private static final PAGE:I = 0x3e8

.field private static final PROVIDER:Ljava/lang/String; = "com.google.android.apps.healthdata"

.field private static final READ_HEART_RATE:Ljava/lang/String; = "android.permission.health.READ_HEART_RATE"

.field private static final READ_HISTORY:Ljava/lang/String; = "android.permission.health.READ_HEALTH_DATA_HISTORY"

.field private static final READ_WEIGHT:Ljava/lang/String; = "android.permission.health.READ_WEIGHT"

.field private static final WRITE_EXERCISE:Ljava/lang/String; = "android.permission.health.WRITE_EXERCISE"

.field private static final WRITE_WEIGHT:Ljava/lang/String; = "android.permission.health.WRITE_WEIGHT"


# instance fields
.field private final worker:Ljava/util/concurrent/ExecutorService;


# direct methods
.method public static synthetic $r8$lambda$7QTDmUlDhBJ0yd9i_yjsA_kgIdA(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/Long;Ljava/lang/Long;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$readHeartRate$6(Ljava/lang/Long;Ljava/lang/Long;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$BC0X2iHDtNOXkanZSk5ijI9BuJ0(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/Long;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$readWeights$7(Ljava/lang/Long;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$Cs6jvwB2mDjJYim88CW06dsnyZ8(Lch/duartesantos/opengym/HealthConnectPlugin;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$remove$5(Lcom/getcapacitor/JSArray;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$WarCno4Rj-w8H4kG0MLJRg-Yp7g(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/Class;Ljava/util/List;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 0

    invoke-direct {p0, p1, p2, p3, p4}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$delete$9(Ljava/lang/Class;Ljava/util/List;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p0

    return-object p0
.end method

.method public static synthetic $r8$lambda$fhQJlaEPQoN6QdxTjJVTSoFplfg(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/util/Set;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$permissionsResult$2(Ljava/util/Set;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$h18InsmjdUQEHbNJG4qK4su81XY(Lch/duartesantos/opengym/HealthConnectPlugin;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$write$4(Lcom/getcapacitor/JSArray;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public static synthetic $r8$lambda$i9aaHShEH44bmk84mubQwCUdB3E(Lch/duartesantos/opengym/HealthConnectPlugin;Landroidx/health/connect/client/request/ReadRecordsRequest;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$read$8(Landroidx/health/connect/client/request/ReadRecordsRequest;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p0

    return-object p0
.end method

.method public static synthetic $r8$lambda$lehJqwUe41R_pqYNM0wJI-ZB3hY(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/util/List;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 0

    invoke-direct {p0, p1, p2, p3}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$write$3(Ljava/util/List;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p0

    return-object p0
.end method

.method public static synthetic $r8$lambda$qAOZTK0Tv-hM8YMusqMtW4kIZWU(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/String;Lcom/getcapacitor/PluginCall;)V
    .locals 0

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/HealthConnectPlugin;->lambda$status$1(Ljava/lang/String;Lcom/getcapacitor/PluginCall;)V

    return-void
.end method

.method public constructor <init>()V
    .locals 1

    .line 78
    invoke-direct {p0}, Lcom/getcapacitor/Plugin;-><init>()V

    .line 94
    invoke-static {}, Ljava/util/concurrent/Executors;->newSingleThreadExecutor()Ljava/util/concurrent/ExecutorService;

    move-result-object v0

    iput-object v0, p0, Lch/duartesantos/opengym/HealthConnectPlugin;->worker:Ljava/util/concurrent/ExecutorService;

    return-void
.end method

.method private static asked(Lcom/getcapacitor/PluginCall;)Ljava/util/Set;
    .locals 5
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Lcom/getcapacitor/PluginCall;",
            ")",
            "Ljava/util/Set<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation

    .annotation system Ldalvik/annotation/Throws;
        value = {
            Lorg/json/JSONException;
        }
    .end annotation

    .line 337
    const-string v0, "read"

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v0

    const-string v2, "write"

    invoke-virtual {p0, v2, v1}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object p0

    if-nez v0, :cond_0

    if-nez p0, :cond_0

    .line 338
    invoke-static {}, Lch/duartesantos/opengym/HealthConnectPlugin;->permissions()Ljava/util/Set;

    move-result-object p0

    return-object p0

    .line 339
    :cond_0
    new-instance v1, Ljava/util/HashSet;

    invoke-direct {v1}, Ljava/util/HashSet;-><init>()V

    const/4 v2, 0x0

    if-eqz v0, :cond_2

    move v3, v2

    .line 340
    :goto_0
    invoke-virtual {v0}, Lcom/getcapacitor/JSArray;->length()I

    move-result v4

    if-ge v3, v4, :cond_2

    .line 341
    invoke-virtual {v0, v3}, Lcom/getcapacitor/JSArray;->getString(I)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Lch/duartesantos/opengym/HealthRead;->readPermission(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    if-eqz v4, :cond_1

    .line 342
    invoke-interface {v1, v4}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    :cond_1
    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :cond_2
    if-eqz p0, :cond_4

    .line 344
    :goto_1
    invoke-virtual {p0}, Lcom/getcapacitor/JSArray;->length()I

    move-result v0

    if-ge v2, v0, :cond_4

    .line 345
    invoke-virtual {p0, v2}, Lcom/getcapacitor/JSArray;->getString(I)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lch/duartesantos/opengym/HealthRead;->writePermission(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_3

    .line 346
    invoke-interface {v1, v0}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    :cond_3
    add-int/lit8 v2, v2, 0x1

    goto :goto_1

    :cond_4
    return-object v1
.end method

.method private client()Landroidx/health/connect/client/HealthConnectClient;
    .locals 3

    .line 118
    sget-object v0, Landroidx/health/connect/client/HealthConnectClient;->Companion:Landroidx/health/connect/client/HealthConnectClient$Companion;

    invoke-virtual {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    const-string v2, "com.google.android.apps.healthdata"

    invoke-virtual {v0, v1, v2}, Landroidx/health/connect/client/HealthConnectClient$Companion;->getOrCreate(Landroid/content/Context;Ljava/lang/String;)Landroidx/health/connect/client/HealthConnectClient;

    move-result-object v0

    return-object v0
.end method

.method private delete(Ljava/lang/Class;Ljava/util/List;)V
    .locals 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/lang/Class<",
            "+",
            "Landroidx/health/connect/client/records/Record;",
            ">;",
            "Ljava/util/List<",
            "Ljava/lang/String;",
            ">;)V"
        }
    .end annotation

    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/InterruptedException;
        }
    .end annotation

    const/4 v0, 0x0

    .line 387
    :goto_0
    invoke-interface {p2}, Ljava/util/List;->size()I

    move-result v1

    if-ge v0, v1, :cond_0

    .line 388
    invoke-interface {p2}, Ljava/util/List;->size()I

    move-result v1

    add-int/lit16 v2, v0, 0x1f4

    invoke-static {v1, v2}, Ljava/lang/Math;->min(II)I

    move-result v1

    invoke-interface {p2, v0, v1}, Ljava/util/List;->subList(II)Ljava/util/List;

    move-result-object v0

    .line 389
    sget-object v1, Lkotlin/coroutines/EmptyCoroutineContext;->INSTANCE:Lkotlin/coroutines/EmptyCoroutineContext;

    new-instance v3, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;

    invoke-direct {v3, p0, p1, v0}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda9;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/Class;Ljava/util/List;)V

    invoke-static {v1, v3}, Lkotlinx/coroutines/BuildersKt;->runBlocking(Lkotlin/coroutines/CoroutineContext;Lkotlin/jvm/functions/Function2;)Ljava/lang/Object;

    move v0, v2

    goto :goto_0

    :cond_0
    return-void
.end method

.method private static exerciseType(Ljava/lang/String;)I
    .locals 5

    .line 427
    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    move-result v0

    const/16 v1, 0x9

    const/16 v2, 0x8

    const/4 v3, 0x0

    const/4 v4, -0x1

    sparse-switch v0, :sswitch_data_0

    goto/16 :goto_0

    :sswitch_0
    const-string v0, "stair_climbing_machine"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_0

    goto/16 :goto_0

    :cond_0
    const/16 v4, 0xa

    goto/16 :goto_0

    :sswitch_1
    const-string v0, "biking_stationary"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_1

    goto/16 :goto_0

    :cond_1
    move v4, v1

    goto/16 :goto_0

    :sswitch_2
    const-string v0, "running"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_2

    goto/16 :goto_0

    :cond_2
    move v4, v2

    goto/16 :goto_0

    :sswitch_3
    const-string v0, "walking"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_3

    goto :goto_0

    :cond_3
    const/4 v4, 0x7

    goto :goto_0

    :sswitch_4
    const-string v0, "elliptical"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_4

    goto :goto_0

    :cond_4
    const/4 v4, 0x6

    goto :goto_0

    :sswitch_5
    const-string v0, "strength_training"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_5

    goto :goto_0

    :cond_5
    const/4 v4, 0x5

    goto :goto_0

    :sswitch_6
    const-string v0, "yoga"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_6

    goto :goto_0

    :cond_6
    const/4 v4, 0x4

    goto :goto_0

    :sswitch_7
    const-string v0, "hiit"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_7

    goto :goto_0

    :cond_7
    const/4 v4, 0x3

    goto :goto_0

    :sswitch_8
    const-string v0, "flexibility"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_8

    goto :goto_0

    :cond_8
    const/4 v4, 0x2

    goto :goto_0

    :sswitch_9
    const-string v0, "rowing"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_9

    goto :goto_0

    :cond_9
    const/4 v4, 0x1

    goto :goto_0

    :sswitch_a
    const-string v0, "biking"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_a

    goto :goto_0

    :cond_a
    move v4, v3

    :goto_0
    packed-switch v4, :pswitch_data_0

    return v3

    :pswitch_0
    const/16 p0, 0x45

    return p0

    :pswitch_1
    return v1

    :pswitch_2
    const/16 p0, 0x38

    return p0

    :pswitch_3
    const/16 p0, 0x4f

    return p0

    :pswitch_4
    const/16 p0, 0x19

    return p0

    :pswitch_5
    const/16 p0, 0x46

    return p0

    :pswitch_6
    const/16 p0, 0x53

    return p0

    :pswitch_7
    const/16 p0, 0x24

    return p0

    :pswitch_8
    const/16 p0, 0x47

    return p0

    :pswitch_9
    const/16 p0, 0x36

    return p0

    :pswitch_a
    return v2

    :sswitch_data_0
    .sparse-switch
        -0x52cb33a2 -> :sswitch_a
        -0x3723a838 -> :sswitch_9
        -0xdb4aae7 -> :sswitch_8
        0x30ddec -> :sswitch_7
        0x38ae70 -> :sswitch_6
        0x2e4fa318 -> :sswitch_5
        0x38f8582d -> :sswitch_4
        0x42afc579 -> :sswitch_3
        0x5c6f15bf -> :sswitch_2
        0x684e3f35 -> :sswitch_1
        0x70f8614b -> :sswitch_0
    .end sparse-switch

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_a
        :pswitch_9
        :pswitch_8
        :pswitch_7
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method private granted()Ljava/util/Set;
    .locals 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()",
            "Ljava/util/Set<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation

    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/InterruptedException;
        }
    .end annotation

    .line 134
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->client()Landroidx/health/connect/client/HealthConnectClient;

    move-result-object v0

    invoke-interface {v0}, Landroidx/health/connect/client/HealthConnectClient;->getPermissionController()Landroidx/health/connect/client/PermissionController;

    move-result-object v0

    .line 135
    sget-object v1, Lkotlin/coroutines/EmptyCoroutineContext;->INSTANCE:Lkotlin/coroutines/EmptyCoroutineContext;

    new-instance v2, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda8;

    invoke-direct {v2, v0}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda8;-><init>(Landroidx/health/connect/client/PermissionController;)V

    invoke-static {v1, v2}, Lkotlinx/coroutines/BuildersKt;->runBlocking(Lkotlin/coroutines/CoroutineContext;Lkotlin/jvm/functions/Function2;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/util/Set;

    return-object v0
.end method

.method private historyAvailable()Z
    .locals 3

    const/4 v0, 0x0

    .line 125
    :try_start_0
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->client()Landroidx/health/connect/client/HealthConnectClient;

    move-result-object v1

    invoke-interface {v1}, Landroidx/health/connect/client/HealthConnectClient;->getFeatures()Landroidx/health/connect/client/HealthConnectFeatures;

    move-result-object v1

    const/4 v2, 0x4

    invoke-interface {v1, v2}, Landroidx/health/connect/client/HealthConnectFeatures;->getFeatureStatus(I)I

    move-result v1
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    const/4 v2, 0x2

    if-ne v1, v2, :cond_0

    const/4 v0, 0x1

    :catch_0
    :cond_0
    return v0
.end method

.method private static ids(Lcom/getcapacitor/JSArray;)Ljava/util/List;
    .locals 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Lcom/getcapacitor/JSArray;",
            ")",
            "Ljava/util/List<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation

    .annotation system Ldalvik/annotation/Throws;
        value = {
            Lorg/json/JSONException;
        }
    .end annotation

    .line 395
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    const/4 v1, 0x0

    .line 396
    :goto_0
    invoke-virtual {p0}, Lcom/getcapacitor/JSArray;->length()I

    move-result v2

    if-ge v1, v2, :cond_0

    invoke-virtual {p0, v1}, Lcom/getcapacitor/JSArray;->getString(I)Ljava/lang/String;

    move-result-object v2

    invoke-interface {v0, v2}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_0
    return-object v0
.end method

.method private synthetic lambda$delete$9(Ljava/lang/Class;Ljava/util/List;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 1

    .line 390
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->client()Landroidx/health/connect/client/HealthConnectClient;

    move-result-object p3

    invoke-static {p1}, Lkotlin/jvm/JvmClassMappingKt;->getKotlinClass(Ljava/lang/Class;)Lkotlin/reflect/KClass;

    move-result-object p1

    invoke-static {}, Ljava/util/Collections;->emptyList()Ljava/util/List;

    move-result-object v0

    invoke-interface {p3, p1, v0, p2, p4}, Landroidx/health/connect/client/HealthConnectClient;->deleteRecords(Lkotlin/reflect/KClass;Ljava/util/List;Ljava/util/List;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p1

    return-object p1
.end method

.method static synthetic lambda$granted$0(Landroidx/health/connect/client/PermissionController;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 0

    .line 135
    invoke-interface {p0, p2}, Landroidx/health/connect/client/PermissionController;->getGrantedPermissions(Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p0

    return-object p0
.end method

.method private synthetic lambda$permissionsResult$2(Ljava/util/Set;Lcom/getcapacitor/PluginCall;)V
    .locals 3

    .line 191
    :try_start_0
    new-instance v0, Ljava/util/HashSet;

    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->granted()Ljava/util/Set;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/util/HashSet;-><init>(Ljava/util/Collection;)V

    if-eqz p1, :cond_0

    .line 192
    invoke-interface {v0, p1}, Ljava/util/Set;->addAll(Ljava/util/Collection;)Z

    .line 193
    :cond_0
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 194
    const-string v1, "granted"

    invoke-static {}, Lch/duartesantos/opengym/HealthConnectPlugin;->permissions()Ljava/util/Set;

    move-result-object v2

    invoke-interface {v0, v2}, Ljava/util/Set;->containsAll(Ljava/util/Collection;)Z

    move-result v2

    invoke-virtual {p1, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 195
    const-string v1, "read"

    invoke-static {v0}, Lch/duartesantos/opengym/HealthConnectPlugin;->readState(Ljava/util/Set;)Lcom/getcapacitor/JSObject;

    move-result-object v0

    invoke-virtual {p1, v1, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 196
    invoke-virtual {p2, p1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 198
    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string v0, "failed"

    invoke-virtual {p2, p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method private synthetic lambda$read$8(Landroidx/health/connect/client/request/ReadRecordsRequest;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 0

    .line 326
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->client()Landroidx/health/connect/client/HealthConnectClient;

    move-result-object p2

    invoke-interface {p2, p1, p3}, Landroidx/health/connect/client/HealthConnectClient;->readRecords(Landroidx/health/connect/client/request/ReadRecordsRequest;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p1

    return-object p1
.end method

.method private synthetic lambda$readHeartRate$6(Ljava/lang/Long;Ljava/lang/Long;Lcom/getcapacitor/PluginCall;)V
    .locals 5

    .line 264
    :try_start_0
    const-class v0, Landroidx/health/connect/client/records/HeartRateRecord;

    .line 265
    invoke-virtual {p1}, Ljava/lang/Long;->longValue()J

    move-result-wide v1

    invoke-static {v1, v2}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object v1

    invoke-virtual {p2}, Ljava/lang/Long;->longValue()J

    move-result-wide v2

    invoke-static {v2, v3}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object v2

    invoke-static {v1, v2}, Landroidx/health/connect/client/time/TimeRangeFilter;->between(Ljava/time/Instant;Ljava/time/Instant;)Landroidx/health/connect/client/time/TimeRangeFilter;

    move-result-object v1

    .line 264
    invoke-direct {p0, v0, v1}, Lch/duartesantos/opengym/HealthConnectPlugin;->read(Ljava/lang/Class;Landroidx/health/connect/client/time/TimeRangeFilter;)Ljava/util/List;

    move-result-object v0

    .line 266
    new-instance v1, Lcom/getcapacitor/JSArray;

    invoke-direct {v1}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 267
    invoke-virtual {p1}, Ljava/lang/Long;->longValue()J

    move-result-wide v2

    invoke-virtual {p2}, Ljava/lang/Long;->longValue()J

    move-result-wide p1

    invoke-static {v0, v2, v3, p1, p2}, Lch/duartesantos/opengym/HealthRead;->samples(Ljava/util/List;JJ)Ljava/util/List;

    move-result-object p1

    invoke-interface {p1}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :goto_0
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result p2

    if-eqz p2, :cond_0

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object p2

    check-cast p2, [J

    new-instance v2, Lcom/getcapacitor/JSArray;

    invoke-direct {v2}, Lcom/getcapacitor/JSArray;-><init>()V

    const/4 v3, 0x0

    aget-wide v3, p2, v3

    invoke-virtual {v2, v3, v4}, Lcom/getcapacitor/JSArray;->put(J)Lorg/json/JSONArray;

    move-result-object v2

    const/4 v3, 0x1

    aget-wide v3, p2, v3

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONArray;->put(J)Lorg/json/JSONArray;

    move-result-object p2

    invoke-virtual {v1, p2}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_0

    .line 268
    :cond_0
    new-instance p1, Ljava/util/HashSet;

    invoke-direct {p1}, Ljava/util/HashSet;-><init>()V

    .line 269
    invoke-interface {v0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p2

    :goto_1
    invoke-interface {p2}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_1

    invoke-interface {p2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroidx/health/connect/client/records/HeartRateRecord;

    invoke-virtual {v0}, Landroidx/health/connect/client/records/HeartRateRecord;->getMetadata()Landroidx/health/connect/client/records/metadata/Metadata;

    move-result-object v0

    invoke-virtual {v0}, Landroidx/health/connect/client/records/metadata/Metadata;->getDataOrigin()Landroidx/health/connect/client/records/metadata/DataOrigin;

    move-result-object v0

    invoke-virtual {v0}, Landroidx/health/connect/client/records/metadata/DataOrigin;->getPackageName()Ljava/lang/String;

    move-result-object v0

    invoke-interface {p1, v0}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    goto :goto_1

    .line 270
    :cond_1
    new-instance p2, Lcom/getcapacitor/JSObject;

    invoke-direct {p2}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 271
    const-string v0, "samples"

    invoke-virtual {p2, v0, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 272
    const-string v0, "origins"

    new-instance v1, Lcom/getcapacitor/JSArray;

    invoke-direct {v1, p1}, Lcom/getcapacitor/JSArray;-><init>(Ljava/util/Collection;)V

    invoke-virtual {p2, v0, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 273
    invoke-virtual {p3, p2}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_1
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 277
    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string p2, "failed"

    invoke-virtual {p3, p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_2

    :catch_1
    move-exception p1

    .line 275
    invoke-virtual {p1}, Ljava/lang/SecurityException;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string p2, "permission"

    invoke-virtual {p3, p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    :goto_2
    return-void
.end method

.method private synthetic lambda$readWeights$7(Ljava/lang/Long;Lcom/getcapacitor/PluginCall;)V
    .locals 6

    .line 295
    :try_start_0
    const-class v0, Landroidx/health/connect/client/records/WeightRecord;

    invoke-virtual {p1}, Ljava/lang/Long;->longValue()J

    move-result-wide v1

    invoke-static {v1, v2}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object p1

    invoke-static {p1}, Landroidx/health/connect/client/time/TimeRangeFilter;->after(Ljava/time/Instant;)Landroidx/health/connect/client/time/TimeRangeFilter;

    move-result-object p1

    invoke-direct {p0, v0, p1}, Lch/duartesantos/opengym/HealthConnectPlugin;->read(Ljava/lang/Class;Landroidx/health/connect/client/time/TimeRangeFilter;)Ljava/util/List;

    move-result-object p1

    .line 296
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 297
    invoke-static {p1}, Lch/duartesantos/opengym/HealthRead;->weights(Ljava/util/List;)Ljava/util/List;

    move-result-object p1

    invoke-interface {p1}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :goto_0
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lch/duartesantos/opengym/HealthRead$Weight;

    .line 298
    new-instance v2, Lcom/getcapacitor/JSObject;

    invoke-direct {v2}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 299
    const-string v3, "t"

    iget-wide v4, v1, Lch/duartesantos/opengym/HealthRead$Weight;->t:J

    invoke-virtual {v2, v3, v4, v5}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;J)Lcom/getcapacitor/JSObject;

    .line 300
    const-string v3, "kg"

    iget-wide v4, v1, Lch/duartesantos/opengym/HealthRead$Weight;->kg:D

    invoke-virtual {v2, v3, v4, v5}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;D)Lcom/getcapacitor/JSObject;

    .line 301
    const-string v3, "id"

    iget-object v4, v1, Lch/duartesantos/opengym/HealthRead$Weight;->id:Ljava/lang/String;

    invoke-virtual {v2, v3, v4}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 302
    const-string v3, "origin"

    iget-object v4, v1, Lch/duartesantos/opengym/HealthRead$Weight;->origin:Ljava/lang/String;

    invoke-virtual {v2, v3, v4}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 303
    const-string v3, "clientId"

    iget-object v1, v1, Lch/duartesantos/opengym/HealthRead$Weight;->clientId:Ljava/lang/String;

    invoke-virtual {v2, v3, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 304
    invoke-virtual {v0, v2}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_0

    .line 306
    :cond_0
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 307
    const-string v1, "records"

    invoke-virtual {p1, v1, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 308
    invoke-virtual {p2, p1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_1
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 312
    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string v0, "failed"

    invoke-virtual {p2, p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_1

    :catch_1
    move-exception p1

    .line 310
    invoke-virtual {p1}, Ljava/lang/SecurityException;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string v0, "permission"

    invoke-virtual {p2, p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    :goto_1
    return-void
.end method

.method private synthetic lambda$remove$5(Lcom/getcapacitor/JSArray;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/PluginCall;)V
    .locals 1

    .line 240
    :try_start_0
    const-class v0, Landroidx/health/connect/client/records/ExerciseSessionRecord;

    invoke-static {p1}, Lch/duartesantos/opengym/HealthConnectPlugin;->ids(Lcom/getcapacitor/JSArray;)Ljava/util/List;

    move-result-object p1

    invoke-direct {p0, v0, p1}, Lch/duartesantos/opengym/HealthConnectPlugin;->delete(Ljava/lang/Class;Ljava/util/List;)V

    .line 241
    const-class p1, Landroidx/health/connect/client/records/WeightRecord;

    invoke-static {p2}, Lch/duartesantos/opengym/HealthConnectPlugin;->ids(Lcom/getcapacitor/JSArray;)Ljava/util/List;

    move-result-object p2

    invoke-direct {p0, p1, p2}, Lch/duartesantos/opengym/HealthConnectPlugin;->delete(Ljava/lang/Class;Ljava/util/List;)V

    .line 242
    invoke-virtual {p3}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_1
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 246
    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string p2, "failed"

    invoke-virtual {p3, p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_0

    :catch_1
    move-exception p1

    .line 244
    invoke-virtual {p1}, Ljava/lang/SecurityException;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string p2, "permission"

    invoke-virtual {p3, p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    :goto_0
    return-void
.end method

.method private synthetic lambda$status$1(Ljava/lang/String;Lcom/getcapacitor/PluginCall;)V
    .locals 3

    .line 150
    :try_start_0
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 151
    const-string v1, "status"

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 152
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->granted()Ljava/util/Set;

    move-result-object p1

    .line 153
    const-string v1, "granted"

    invoke-static {}, Lch/duartesantos/opengym/HealthConnectPlugin;->permissions()Ljava/util/Set;

    move-result-object v2

    invoke-interface {p1, v2}, Ljava/util/Set;->containsAll(Ljava/util/Collection;)Z

    move-result v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 154
    const-string v1, "read"

    invoke-static {p1}, Lch/duartesantos/opengym/HealthConnectPlugin;->readState(Ljava/util/Set;)Lcom/getcapacitor/JSObject;

    move-result-object p1

    invoke-virtual {v0, v1, p1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 155
    const-string p1, "history"

    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->historyAvailable()Z

    move-result v1

    invoke-virtual {v0, p1, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 156
    invoke-virtual {p2, v0}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 158
    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string v0, "failed"

    invoke-virtual {p2, p1, v0}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method private synthetic lambda$write$3(Ljava/util/List;Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 0

    .line 219
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->client()Landroidx/health/connect/client/HealthConnectClient;

    move-result-object p2

    invoke-interface {p2, p1, p3}, Landroidx/health/connect/client/HealthConnectClient;->insertRecords(Ljava/util/List;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p1

    return-object p1
.end method

.method private synthetic lambda$write$4(Lcom/getcapacitor/JSArray;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/PluginCall;)V
    .locals 6

    .line 213
    :try_start_0
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    .line 214
    new-instance v2, Ljava/util/ArrayList;

    invoke-direct {v2}, Ljava/util/ArrayList;-><init>()V

    const/4 v3, 0x0

    move v4, v3

    .line 215
    :goto_0
    invoke-virtual {p1}, Lcom/getcapacitor/JSArray;->length()I

    move-result v5

    if-ge v4, v5, :cond_0

    invoke-virtual {p1, v4}, Lcom/getcapacitor/JSArray;->getJSONObject(I)Lorg/json/JSONObject;

    move-result-object v5

    invoke-static {v5, v0, v1}, Lch/duartesantos/opengym/HealthConnectPlugin;->session(Lorg/json/JSONObject;J)Landroidx/health/connect/client/records/ExerciseSessionRecord;

    move-result-object v5

    invoke-interface {v2, v5}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    add-int/lit8 v4, v4, 0x1

    goto :goto_0

    :cond_0
    move p1, v3

    .line 216
    :goto_1
    invoke-virtual {p2}, Lcom/getcapacitor/JSArray;->length()I

    move-result v4

    if-ge p1, v4, :cond_1

    invoke-virtual {p2, p1}, Lcom/getcapacitor/JSArray;->getJSONObject(I)Lorg/json/JSONObject;

    move-result-object v4

    invoke-static {v4, v0, v1}, Lch/duartesantos/opengym/HealthConnectPlugin;->weight(Lorg/json/JSONObject;J)Landroidx/health/connect/client/records/WeightRecord;

    move-result-object v4

    invoke-interface {v2, v4}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    add-int/lit8 p1, p1, 0x1

    goto :goto_1

    .line 217
    :cond_1
    :goto_2
    invoke-interface {v2}, Ljava/util/List;->size()I

    move-result p1

    if-ge v3, p1, :cond_2

    .line 218
    invoke-interface {v2}, Ljava/util/List;->size()I

    move-result p1

    add-int/lit16 p2, v3, 0x1f4

    invoke-static {p1, p2}, Ljava/lang/Math;->min(II)I

    move-result p1

    invoke-interface {v2, v3, p1}, Ljava/util/List;->subList(II)Ljava/util/List;

    move-result-object p1

    .line 219
    sget-object v0, Lkotlin/coroutines/EmptyCoroutineContext;->INSTANCE:Lkotlin/coroutines/EmptyCoroutineContext;

    new-instance v1, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda3;

    invoke-direct {v1, p0, p1}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda3;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/util/List;)V

    invoke-static {v0, v1}, Lkotlinx/coroutines/BuildersKt;->runBlocking(Lkotlin/coroutines/CoroutineContext;Lkotlin/jvm/functions/Function2;)Ljava/lang/Object;

    move v3, p2

    goto :goto_2

    .line 221
    :cond_2
    invoke-virtual {p3}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_1
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception p1

    .line 225
    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string p2, "failed"

    invoke-virtual {p3, p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_3

    :catch_1
    move-exception p1

    .line 223
    invoke-virtual {p1}, Ljava/lang/SecurityException;->getMessage()Ljava/lang/String;

    move-result-object p1

    const-string p2, "permission"

    invoke-virtual {p3, p1, p2}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    :goto_3
    return-void
.end method

.method private static millis(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)Ljava/lang/Long;
    .locals 0

    .line 353
    invoke-virtual {p0}, Lcom/getcapacitor/PluginCall;->getData()Lcom/getcapacitor/JSObject;

    move-result-object p0

    invoke-virtual {p0, p1}, Lcom/getcapacitor/JSObject;->opt(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    .line 354
    instance-of p1, p0, Ljava/lang/Number;

    if-eqz p1, :cond_0

    check-cast p0, Ljava/lang/Number;

    invoke-virtual {p0}, Ljava/lang/Number;->longValue()J

    move-result-wide p0

    invoke-static {p0, p1}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object p0

    return-object p0

    :cond_0
    const/4 p0, 0x0

    return-object p0
.end method

.method private static offsetAt(Ljava/time/Instant;)Ljava/time/ZoneOffset;
    .locals 1

    .line 403
    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v0

    invoke-virtual {v0}, Ljava/time/ZoneId;->getRules()Ljava/time/zone/ZoneRules;

    move-result-object v0

    invoke-virtual {v0, p0}, Ljava/time/zone/ZoneRules;->getOffset(Ljava/time/Instant;)Ljava/time/ZoneOffset;

    move-result-object p0

    return-object p0
.end method

.method private static permissions()Ljava/util/Set;
    .locals 2
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()",
            "Ljava/util/Set<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation

    .line 101
    new-instance v0, Ljava/util/HashSet;

    invoke-direct {v0}, Ljava/util/HashSet;-><init>()V

    .line 102
    const-string v1, "android.permission.health.WRITE_EXERCISE"

    invoke-interface {v0, v1}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    .line 103
    const-string v1, "android.permission.health.WRITE_WEIGHT"

    invoke-interface {v0, v1}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    return-object v0
.end method

.method private permissionsResult(Lcom/getcapacitor/PluginCall;Landroidx/activity/result/ActivityResult;)V
    .locals 2
    .annotation runtime Lcom/getcapacitor/annotation/ActivityCallback;
    .end annotation

    if-nez p1, :cond_0

    return-void

    .line 185
    :cond_0
    const-string v0, "com.google.android.apps.healthdata"

    invoke-static {v0}, Landroidx/health/connect/client/PermissionController;->createRequestPermissionResultContract(Ljava/lang/String;)Landroidx/activity/result/contract/ActivityResultContract;

    move-result-object v0

    .line 186
    invoke-virtual {p2}, Landroidx/activity/result/ActivityResult;->getResultCode()I

    move-result v1

    invoke-virtual {p2}, Landroidx/activity/result/ActivityResult;->getData()Landroid/content/Intent;

    move-result-object p2

    invoke-virtual {v0, v1, p2}, Landroidx/activity/result/contract/ActivityResultContract;->parseResult(ILandroid/content/Intent;)Ljava/lang/Object;

    move-result-object p2

    check-cast p2, Ljava/util/Set;

    .line 189
    iget-object v0, p0, Lch/duartesantos/opengym/HealthConnectPlugin;->worker:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda6;

    invoke-direct {v1, p0, p2, p1}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda6;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/util/Set;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method private read(Ljava/lang/Class;Landroidx/health/connect/client/time/TimeRangeFilter;)Ljava/util/List;
    .locals 10
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "<T::",
            "Landroidx/health/connect/client/records/Record;",
            ">(",
            "Ljava/lang/Class<",
            "TT;>;",
            "Landroidx/health/connect/client/time/TimeRangeFilter;",
            ")",
            "Ljava/util/List<",
            "TT;>;"
        }
    .end annotation

    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/InterruptedException;
        }
    .end annotation

    .line 320
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    const/4 v1, 0x0

    const/4 v2, 0x0

    move-object v9, v1

    :goto_0
    const/16 v1, 0x32

    if-ge v2, v1, :cond_1

    .line 323
    new-instance v3, Landroidx/health/connect/client/request/ReadRecordsRequest;

    invoke-static {p1}, Lkotlin/jvm/JvmClassMappingKt;->getKotlinClass(Ljava/lang/Class;)Lkotlin/reflect/KClass;

    move-result-object v4

    .line 324
    invoke-static {}, Ljava/util/Collections;->emptySet()Ljava/util/Set;

    move-result-object v6

    const/4 v7, 0x1

    const/16 v8, 0x3e8

    move-object v5, p2

    invoke-direct/range {v3 .. v9}, Landroidx/health/connect/client/request/ReadRecordsRequest;-><init>(Lkotlin/reflect/KClass;Landroidx/health/connect/client/time/TimeRangeFilter;Ljava/util/Set;ZILjava/lang/String;)V

    .line 325
    sget-object p2, Lkotlin/coroutines/EmptyCoroutineContext;->INSTANCE:Lkotlin/coroutines/EmptyCoroutineContext;

    new-instance v1, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda2;

    invoke-direct {v1, p0, v3}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda2;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Landroidx/health/connect/client/request/ReadRecordsRequest;)V

    invoke-static {p2, v1}, Lkotlinx/coroutines/BuildersKt;->runBlocking(Lkotlin/coroutines/CoroutineContext;Lkotlin/jvm/functions/Function2;)Ljava/lang/Object;

    move-result-object p2

    check-cast p2, Landroidx/health/connect/client/response/ReadRecordsResponse;

    .line 327
    invoke-virtual {p2}, Landroidx/health/connect/client/response/ReadRecordsResponse;->getRecords()Ljava/util/List;

    move-result-object v1

    invoke-interface {v0, v1}, Ljava/util/List;->addAll(Ljava/util/Collection;)Z

    .line 328
    invoke-virtual {p2}, Landroidx/health/connect/client/response/ReadRecordsResponse;->getPageToken()Ljava/lang/String;

    move-result-object v9

    if-eqz v9, :cond_1

    .line 329
    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result p2

    if-eqz p2, :cond_0

    goto :goto_1

    :cond_0
    add-int/lit8 v2, v2, 0x1

    move-object p2, v5

    goto :goto_0

    :cond_1
    :goto_1
    return-object v0
.end method

.method private static readState(Ljava/util/Set;)Lcom/getcapacitor/JSObject;
    .locals 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/Set<",
            "Ljava/lang/String;",
            ">;)",
            "Lcom/getcapacitor/JSObject;"
        }
    .end annotation

    .line 358
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 359
    const-string v1, "android.permission.health.READ_HEART_RATE"

    invoke-interface {p0, v1}, Ljava/util/Set;->contains(Ljava/lang/Object;)Z

    move-result v1

    const-string v2, "heartRate"

    invoke-virtual {v0, v2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 360
    const-string v1, "android.permission.health.READ_WEIGHT"

    invoke-interface {p0, v1}, Ljava/util/Set;->contains(Ljava/lang/Object;)Z

    move-result v1

    const-string v2, "weight"

    invoke-virtual {v0, v2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 361
    const-string v1, "android.permission.health.READ_HEALTH_DATA_HISTORY"

    invoke-interface {p0, v1}, Ljava/util/Set;->contains(Ljava/lang/Object;)Z

    move-result p0

    const-string v1, "history"

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private sdkStatus()Ljava/lang/String;
    .locals 4

    .line 108
    invoke-static {}, Lch/duartesantos/opengym/HealthConnectPlugin;->supported()Z

    move-result v0

    const-string v1, "unsupported"

    if-nez v0, :cond_0

    return-object v1

    .line 109
    :cond_0
    sget-object v0, Landroidx/health/connect/client/HealthConnectClient;->Companion:Landroidx/health/connect/client/HealthConnectClient$Companion;

    invoke-virtual {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->getContext()Landroid/content/Context;

    move-result-object v2

    const-string v3, "com.google.android.apps.healthdata"

    invoke-virtual {v0, v2, v3}, Landroidx/health/connect/client/HealthConnectClient$Companion;->getSdkStatus(Landroid/content/Context;Ljava/lang/String;)I

    move-result v0

    const/4 v2, 0x3

    if-ne v0, v2, :cond_1

    .line 110
    const-string v0, "available"

    return-object v0

    :cond_1
    const/4 v2, 0x2

    if-ne v0, v2, :cond_2

    .line 111
    const-string v0, "update"

    return-object v0

    .line 114
    :cond_2
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x22

    if-lt v0, v2, :cond_3

    return-object v1

    :cond_3
    const-string v0, "missing"

    return-object v0
.end method

.method private static session(Lorg/json/JSONObject;J)Landroidx/health/connect/client/records/ExerciseSessionRecord;
    .locals 11
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Lorg/json/JSONException;
        }
    .end annotation

    .line 407
    const-string v0, "start"

    invoke-virtual {p0, v0}, Lorg/json/JSONObject;->getLong(Ljava/lang/String;)J

    move-result-wide v0

    invoke-static {v0, v1}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object v3

    .line 408
    const-string v0, "end"

    invoke-virtual {p0, v0}, Lorg/json/JSONObject;->getLong(Ljava/lang/String;)J

    move-result-wide v0

    invoke-static {v0, v1}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object v5

    .line 409
    const-string v0, "title"

    const-string v1, ""

    invoke-virtual {p0, v0, v1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 410
    const-string v2, "notes"

    invoke-virtual {p0, v2, v1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 411
    new-instance v2, Landroidx/health/connect/client/records/ExerciseSessionRecord;

    .line 412
    invoke-static {v3}, Lch/duartesantos/opengym/HealthConnectPlugin;->offsetAt(Ljava/time/Instant;)Ljava/time/ZoneOffset;

    move-result-object v4

    invoke-static {v5}, Lch/duartesantos/opengym/HealthConnectPlugin;->offsetAt(Ljava/time/Instant;)Ljava/time/ZoneOffset;

    move-result-object v6

    const-string v7, "id"

    .line 413
    invoke-virtual {p0, v7}, Lorg/json/JSONObject;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    invoke-static {v7, p1, p2}, Landroidx/health/connect/client/records/metadata/Metadata;->manualEntry(Ljava/lang/String;J)Landroidx/health/connect/client/records/metadata/Metadata;

    move-result-object v7

    const-string p1, "type"

    .line 414
    invoke-virtual {p0, p1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->exerciseType(Ljava/lang/String;)I

    move-result v8

    .line 415
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    const/4 p1, 0x0

    if-eqz p0, :cond_0

    move-object v9, p1

    goto :goto_0

    :cond_0
    move-object v9, v0

    .line 416
    :goto_0
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    if-eqz p0, :cond_1

    move-object v10, p1

    goto :goto_1

    :cond_1
    move-object v10, v1

    :goto_1
    invoke-direct/range {v2 .. v10}, Landroidx/health/connect/client/records/ExerciseSessionRecord;-><init>(Ljava/time/Instant;Ljava/time/ZoneOffset;Ljava/time/Instant;Ljava/time/ZoneOffset;Landroidx/health/connect/client/records/metadata/Metadata;ILjava/lang/String;Ljava/lang/String;)V

    return-object v2
.end method

.method private static supported()Z
    .locals 2

    .line 97
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1c

    if-lt v0, v1, :cond_0

    const/4 v0, 0x1

    return v0

    :cond_0
    const/4 v0, 0x0

    return v0
.end method

.method private static weight(Lorg/json/JSONObject;J)Landroidx/health/connect/client/records/WeightRecord;
    .locals 5
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Lorg/json/JSONException;
        }
    .end annotation

    .line 420
    const-string v0, "time"

    invoke-virtual {p0, v0}, Lorg/json/JSONObject;->getLong(Ljava/lang/String;)J

    move-result-wide v0

    invoke-static {v0, v1}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object v0

    .line 421
    new-instance v1, Landroidx/health/connect/client/records/WeightRecord;

    invoke-static {v0}, Lch/duartesantos/opengym/HealthConnectPlugin;->offsetAt(Ljava/time/Instant;)Ljava/time/ZoneOffset;

    move-result-object v2

    const-string v3, "kg"

    invoke-virtual {p0, v3}, Lorg/json/JSONObject;->getDouble(Ljava/lang/String;)D

    move-result-wide v3

    invoke-static {v3, v4}, Landroidx/health/connect/client/units/Mass;->kilograms(D)Landroidx/health/connect/client/units/Mass;

    move-result-object v3

    const-string v4, "id"

    .line 422
    invoke-virtual {p0, v4}, Lorg/json/JSONObject;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0, p1, p2}, Landroidx/health/connect/client/records/metadata/Metadata;->manualEntry(Ljava/lang/String;J)Landroidx/health/connect/client/records/metadata/Metadata;

    move-result-object p0

    invoke-direct {v1, v0, v2, v3, p0}, Landroidx/health/connect/client/records/WeightRecord;-><init>(Ljava/time/Instant;Ljava/time/ZoneOffset;Landroidx/health/connect/client/units/Mass;Landroidx/health/connect/client/records/metadata/Metadata;)V

    return-object v1
.end method


# virtual methods
.method public openSettings(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 369
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->sdkStatus()Ljava/lang/String;

    move-result-object v0

    .line 370
    const-string v1, "unsupported"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_0

    .line 371
    const-string v0, "Health Connect is not available"

    const-string v1, "unavailable"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 375
    :cond_0
    :try_start_0
    const-string v1, "available"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_1

    .line 376
    sget-object v0, Landroidx/health/connect/client/HealthConnectClient;->Companion:Landroidx/health/connect/client/HealthConnectClient$Companion;

    invoke-virtual {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    const-string v2, "com.google.android.apps.healthdata"

    invoke-virtual {v0, v1, v2}, Landroidx/health/connect/client/HealthConnectClient$Companion;->getHealthConnectManageDataIntent(Landroid/content/Context;Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    goto :goto_0

    .line 377
    :cond_1
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    const-string v2, "market://details?id=com.google.android.apps.healthdata&url=healthconnect%3A%2F%2Fonboarding"

    invoke-static {v2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    invoke-direct {v0, v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    :goto_0
    const/high16 v1, 0x10000000

    .line 378
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 379
    invoke-virtual {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->getContext()Landroid/content/Context;

    move-result-object v1

    invoke-virtual {v1, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V

    .line 380
    invoke-virtual {p1}, Lcom/getcapacitor/PluginCall;->resolve()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-void

    :catch_0
    move-exception v0

    .line 382
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    const-string v1, "failed"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public readHeartRate(Lcom/getcapacitor/PluginCall;)V
    .locals 6
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 253
    const-string v0, "available"

    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->sdkStatus()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 254
    const-string v0, "Health Connect is not available"

    const-string v1, "unavailable"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 257
    :cond_0
    const-string v0, "from"

    invoke-static {p1, v0}, Lch/duartesantos/opengym/HealthConnectPlugin;->millis(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)Ljava/lang/Long;

    move-result-object v0

    const-string v1, "to"

    invoke-static {p1, v1}, Lch/duartesantos/opengym/HealthConnectPlugin;->millis(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)Ljava/lang/Long;

    move-result-object v1

    if-eqz v0, :cond_2

    if-eqz v1, :cond_2

    .line 258
    invoke-virtual {v1}, Ljava/lang/Long;->longValue()J

    move-result-wide v2

    invoke-virtual {v0}, Ljava/lang/Long;->longValue()J

    move-result-wide v4

    cmp-long v2, v2, v4

    if-gtz v2, :cond_1

    goto :goto_0

    .line 262
    :cond_1
    iget-object v2, p0, Lch/duartesantos/opengym/HealthConnectPlugin;->worker:Ljava/util/concurrent/ExecutorService;

    new-instance v3, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda5;

    invoke-direct {v3, p0, v0, v1, p1}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda5;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/Long;Ljava/lang/Long;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v2, v3}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void

    .line 259
    :cond_2
    :goto_0
    const-string v0, "from and to are needed"

    const-string v1, "failed"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public readWeights(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 284
    const-string v0, "available"

    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->sdkStatus()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 285
    const-string v0, "Health Connect is not available"

    const-string v1, "unavailable"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 288
    :cond_0
    const-string v0, "since"

    invoke-static {p1, v0}, Lch/duartesantos/opengym/HealthConnectPlugin;->millis(Lcom/getcapacitor/PluginCall;Ljava/lang/String;)Ljava/lang/Long;

    move-result-object v0

    if-nez v0, :cond_1

    .line 290
    const-string v0, "since is needed"

    const-string v1, "failed"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 293
    :cond_1
    iget-object v1, p0, Lch/duartesantos/opengym/HealthConnectPlugin;->worker:Ljava/util/concurrent/ExecutorService;

    new-instance v2, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda4;

    invoke-direct {v2, p0, v0, p1}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda4;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/Long;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v1, v2}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public remove(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 232
    const-string v0, "available"

    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->sdkStatus()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 233
    const-string v0, "Health Connect is not available"

    const-string v1, "unavailable"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 236
    :cond_0
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    const-string v1, "sessions"

    invoke-virtual {p1, v1, v0}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v0

    .line 237
    new-instance v1, Lcom/getcapacitor/JSArray;

    invoke-direct {v1}, Lcom/getcapacitor/JSArray;-><init>()V

    const-string v2, "weights"

    invoke-virtual {p1, v2, v1}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v1

    .line 238
    iget-object v2, p0, Lch/duartesantos/opengym/HealthConnectPlugin;->worker:Ljava/util/concurrent/ExecutorService;

    new-instance v3, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda0;

    invoke-direct {v3, p0, v0, v1, p1}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda0;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v2, v3}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public requestPermissions(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 165
    const-string v0, "available"

    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->sdkStatus()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 166
    const-string v0, "Health Connect is not available"

    const-string v1, "unavailable"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 171
    :cond_0
    :try_start_0
    invoke-static {p1}, Lch/duartesantos/opengym/HealthConnectPlugin;->asked(Lcom/getcapacitor/PluginCall;)Ljava/util/Set;

    move-result-object v0
    :try_end_0
    .catch Lorg/json/JSONException; {:try_start_0 .. :try_end_0} :catch_0

    .line 176
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->historyAvailable()Z

    move-result v1

    if-nez v1, :cond_1

    const-string v1, "android.permission.health.READ_HEALTH_DATA_HISTORY"

    invoke-interface {v0, v1}, Ljava/util/Set;->remove(Ljava/lang/Object;)Z

    .line 177
    :cond_1
    const-string v1, "com.google.android.apps.healthdata"

    invoke-static {v1}, Landroidx/health/connect/client/PermissionController;->createRequestPermissionResultContract(Ljava/lang/String;)Landroidx/activity/result/contract/ActivityResultContract;

    move-result-object v1

    .line 178
    invoke-virtual {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->getContext()Landroid/content/Context;

    move-result-object v2

    invoke-virtual {v1, v2, v0}, Landroidx/activity/result/contract/ActivityResultContract;->createIntent(Landroid/content/Context;Ljava/lang/Object;)Landroid/content/Intent;

    move-result-object v0

    .line 179
    const-string v1, "permissionsResult"

    invoke-virtual {p0, p1, v0, v1}, Lch/duartesantos/opengym/HealthConnectPlugin;->startActivityForResult(Lcom/getcapacitor/PluginCall;Landroid/content/Intent;Ljava/lang/String;)V

    return-void

    :catch_0
    move-exception v0

    .line 173
    invoke-virtual {v0}, Lorg/json/JSONException;->getMessage()Ljava/lang/String;

    move-result-object v0

    const-string v1, "failed"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public status(Lcom/getcapacitor/PluginCall;)V
    .locals 3
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 140
    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->sdkStatus()Ljava/lang/String;

    move-result-object v0

    .line 141
    const-string v1, "available"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_0

    .line 142
    new-instance v1, Lcom/getcapacitor/JSObject;

    invoke-direct {v1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 143
    const-string v2, "status"

    invoke-virtual {v1, v2, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 144
    const-string v0, "granted"

    const/4 v2, 0x0

    invoke-virtual {v1, v0, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Z)Lcom/getcapacitor/JSObject;

    .line 145
    invoke-virtual {p1, v1}, Lcom/getcapacitor/PluginCall;->resolve(Lcom/getcapacitor/JSObject;)V

    return-void

    .line 148
    :cond_0
    iget-object v1, p0, Lch/duartesantos/opengym/HealthConnectPlugin;->worker:Ljava/util/concurrent/ExecutorService;

    new-instance v2, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda7;

    invoke-direct {v2, p0, v0, p1}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda7;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Ljava/lang/String;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v1, v2}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public write(Lcom/getcapacitor/PluginCall;)V
    .locals 4
    .annotation runtime Lcom/getcapacitor/PluginMethod;
    .end annotation

    .line 205
    const-string v0, "available"

    invoke-direct {p0}, Lch/duartesantos/opengym/HealthConnectPlugin;->sdkStatus()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_0

    .line 206
    const-string v0, "Health Connect is not available"

    const-string v1, "unavailable"

    invoke-virtual {p1, v0, v1}, Lcom/getcapacitor/PluginCall;->reject(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 209
    :cond_0
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    const-string v1, "sessions"

    invoke-virtual {p1, v1, v0}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v0

    .line 210
    new-instance v1, Lcom/getcapacitor/JSArray;

    invoke-direct {v1}, Lcom/getcapacitor/JSArray;-><init>()V

    const-string v2, "weights"

    invoke-virtual {p1, v2, v1}, Lcom/getcapacitor/PluginCall;->getArray(Ljava/lang/String;Lcom/getcapacitor/JSArray;)Lcom/getcapacitor/JSArray;

    move-result-object v1

    .line 211
    iget-object v2, p0, Lch/duartesantos/opengym/HealthConnectPlugin;->worker:Ljava/util/concurrent/ExecutorService;

    new-instance v3, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda1;

    invoke-direct {v3, p0, v0, v1, p1}, Lch/duartesantos/opengym/HealthConnectPlugin$$ExternalSyntheticLambda1;-><init>(Lch/duartesantos/opengym/HealthConnectPlugin;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/JSArray;Lcom/getcapacitor/PluginCall;)V

    invoke-interface {v2, v3}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method
