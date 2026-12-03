.class public final Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;
.super Ljava/lang/Object;
.source "IONFILEUriHelper.kt"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$WhenMappings;
    }
.end annotation

.annotation system Ldalvik/annotation/SourceDebugExtension;
    value = "SMAP\nIONFILEUriHelper.kt\nKotlin\n*S Kotlin\n*F\n+ 1 IONFILEUriHelper.kt\nio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper\n+ 2 Uri.kt\nandroidx/core/net/UriKt\n+ 3 fake.kt\nkotlin/jvm/internal/FakeKt\n+ 4 _Collections.kt\nkotlin/collections/CollectionsKt___CollectionsKt\n*L\n1#1,221:1\n29#2:222\n29#2:223\n1#3:224\n295#4,2:225\n*S KotlinDebug\n*F\n+ 1 IONFILEUriHelper.kt\nio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper\n*L\n40#1:222\n130#1:223\n199#1:225,2\n*E\n"
.end annotation

.annotation runtime Lkotlin/Metadata;
    d1 = {
        "\u0000h\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\u0008\u0002\n\u0002\u0018\u0002\n\u0002\u0008\u0005\n\u0002\u0010\u0002\n\u0002\u0008\u0003\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000e\n\u0002\u0008\u0004\n\u0002\u0018\u0002\n\u0002\u0008\u0002\n\u0002\u0010\u000b\n\u0002\u0008\u0002\n\u0002\u0018\u0002\n\u0002\u0008\u0002\n\u0002\u0018\u0002\n\u0002\u0008\u0003\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\u0008\u0003\n\u0002\u0018\u0002\n\u0000\u0008\u0000\u0018\u00002\u00020\u0001B\r\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u00a2\u0006\u0002\u0010\u0004J\u0018\u0010\u000b\u001a\u00020\u000c2\u0006\u0010\r\u001a\u00020\u00062\u0006\u0010\u000e\u001a\u00020\u0006H\u0002J\u0010\u0010\u000f\u001a\u00020\u00102\u0006\u0010\u0011\u001a\u00020\u0012H\u0002J\u001a\u0010\u0013\u001a\u00020\u00062\u0008\u0010\u0014\u001a\u0004\u0018\u00010\u00062\u0006\u0010\u0015\u001a\u00020\u0012H\u0002J\u0010\u0010\u0016\u001a\u00020\u00172\u0006\u0010\u0018\u001a\u00020\u0006H\u0002J\u0010\u0010\u0019\u001a\u00020\u001a2\u0006\u0010\u001b\u001a\u00020\u0012H\u0002J\u0010\u0010\u001c\u001a\u00020\u001d2\u0006\u0010\u001e\u001a\u00020\u0010H\u0002J,\u0010\u001f\u001a\u00020 2\u0008\u0010\u0014\u001a\u0004\u0018\u00010\u00062\u0006\u0010\u0015\u001a\u00020\u00122\n\u0008\u0002\u0010!\u001a\u0004\u0018\u00010\u001aH\u0082@\u00a2\u0006\u0002\u0010\"J$\u0010#\u001a\u0008\u0012\u0004\u0012\u00020%0$2\u0006\u0010&\u001a\u00020\'H\u0086@\u00f8\u0001\u0000\u00f8\u0001\u0001\u00a2\u0006\u0004\u0008(\u0010)J\u0010\u0010*\u001a\u0004\u0018\u00010\u0006*\u0004\u0018\u00010+H\u0002R\u0010\u0010\u0005\u001a\u0004\u0018\u00010\u0006X\u0082\u0004\u00a2\u0006\u0002\n\u0000R\u0010\u0010\u0007\u001a\u0004\u0018\u00010\u0006X\u0082\u0004\u00a2\u0006\u0002\n\u0000R\u0016\u0010\u0008\u001a\n \t*\u0004\u0018\u00010\u00060\u0006X\u0082\u0004\u00a2\u0006\u0002\n\u0000R\u0016\u0010\n\u001a\n \t*\u0004\u0018\u00010\u00060\u0006X\u0082\u0004\u00a2\u0006\u0002\n\u0000\u0082\u0002\u000b\n\u0002\u0008!\n\u0005\u0008\u00a1\u001e0\u0001\u00a8\u0006,"
    }
    d2 = {
        "Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;",
        "",
        "context",
        "Landroid/content/Context;",
        "(Landroid/content/Context;)V",
        "externalCacheDir",
        "Ljava/io/File;",
        "externalFilesDir",
        "internalCacheDir",
        "kotlin.jvm.PlatformType",
        "internalFilesDir",
        "assertContainedWithin",
        "",
        "file",
        "directory",
        "convertSyntheticToContentUri",
        "Landroid/net/Uri;",
        "path",
        "",
        "getLocalFileObject",
        "parentFolderFileObject",
        "localPath",
        "getLocalUriType",
        "Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;",
        "localFileObject",
        "isInExternalStorage",
        "",
        "localFilePath",
        "resolveAsContentUri",
        "Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved$Content;",
        "uri",
        "resolveAsLocalFile",
        "Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved$Local;",
        "assumeExternalStorage",
        "(Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;",
        "resolveUri",
        "Lkotlin/Result;",
        "Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved;",
        "unresolvedUri",
        "Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;",
        "resolveUri-gIAlu-s",
        "(Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;",
        "getFolderFileObject",
        "Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;",
        "IONFilesystemLib_release"
    }
    k = 0x1
    mv = {
        0x1,
        0x9,
        0x0
    }
    xi = 0x30
.end annotation


# instance fields
.field private final externalCacheDir:Ljava/io/File;

.field private final externalFilesDir:Ljava/io/File;

.field private final internalCacheDir:Ljava/io/File;

.field private final internalFilesDir:Ljava/io/File;


# direct methods
.method public constructor <init>(Landroid/content/Context;)V
    .locals 1

    const-string v0, "context"

    invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V

    .line 20
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 22
    invoke-virtual {p1}, Landroid/content/Context;->getCacheDir()Ljava/io/File;

    move-result-object v0

    iput-object v0, p0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->internalCacheDir:Ljava/io/File;

    .line 23
    invoke-virtual {p1}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v0

    iput-object v0, p0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->internalFilesDir:Ljava/io/File;

    .line 24
    invoke-virtual {p1}, Landroid/content/Context;->getExternalCacheDir()Ljava/io/File;

    move-result-object v0

    iput-object v0, p0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->externalCacheDir:Ljava/io/File;

    const/4 v0, 0x0

    .line 25
    invoke-virtual {p1, v0}, Landroid/content/Context;->getExternalFilesDir(Ljava/lang/String;)Ljava/io/File;

    move-result-object p1

    iput-object p1, p0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->externalFilesDir:Ljava/io/File;

    return-void
.end method

.method public static final synthetic access$getLocalFileObject(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Ljava/io/File;Ljava/lang/String;)Ljava/io/File;
    .locals 0

    .line 20
    invoke-direct {p0, p1, p2}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->getLocalFileObject(Ljava/io/File;Ljava/lang/String;)Ljava/io/File;

    move-result-object p0

    return-object p0
.end method

.method public static final synthetic access$getLocalUriType(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Ljava/io/File;)Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;
    .locals 0

    .line 20
    invoke-direct {p0, p1}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->getLocalUriType(Ljava/io/File;)Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;

    move-result-object p0

    return-object p0
.end method

.method public static final synthetic access$isInExternalStorage(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Ljava/lang/String;)Z
    .locals 0

    .line 20
    invoke-direct {p0, p1}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->isInExternalStorage(Ljava/lang/String;)Z

    move-result p0

    return p0
.end method

.method public static final synthetic access$resolveAsLocalFile(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 0

    .line 20
    invoke-direct {p0, p1, p2, p3, p4}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->resolveAsLocalFile(Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p0

    return-object p0
.end method

.method private final assertContainedWithin(Ljava/io/File;Ljava/io/File;)V
    .locals 6

    .line 156
    invoke-virtual {p1}, Ljava/io/File;->getCanonicalFile()Ljava/io/File;

    move-result-object p1

    .line 157
    invoke-virtual {p2}, Ljava/io/File;->getCanonicalFile()Ljava/io/File;

    move-result-object p2

    .line 158
    invoke-virtual {p2}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v0

    sget-object v1, Ljava/io/File;->separator:Ljava/lang/String;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    .line 159
    invoke-static {p1, p2}, Lkotlin/jvm/internal/Intrinsics;->areEqual(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_1

    .line 160
    invoke-virtual {p1}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v1

    const-string v2, "getPath(...)"

    invoke-static {v1, v2}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullExpressionValue(Ljava/lang/Object;Ljava/lang/String;)V

    const/4 v3, 0x2

    const/4 v4, 0x0

    const/4 v5, 0x0

    invoke-static {v1, v0, v5, v3, v4}, Lkotlin/text/StringsKt;->startsWith$default(Ljava/lang/String;Ljava/lang/String;ZILjava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    goto :goto_0

    .line 162
    :cond_0
    new-instance v0, Lio/ionic/libs/ionfilesystemlib/model/IONFILEExceptions$PathEscapesDirectory;

    .line 163
    invoke-virtual {p1}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1, v2}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullExpressionValue(Ljava/lang/Object;Ljava/lang/String;)V

    .line 164
    invoke-virtual {p2}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object p2

    invoke-static {p2, v2}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullExpressionValue(Ljava/lang/Object;Ljava/lang/String;)V

    .line 162
    invoke-direct {v0, p1, p2}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEExceptions$PathEscapesDirectory;-><init>(Ljava/lang/String;Ljava/lang/String;)V

    throw v0

    :cond_1
    :goto_0
    return-void
.end method

.method private final convertSyntheticToContentUri(Ljava/lang/String;)Landroid/net/Uri;
    .locals 7

    .line 122
    move-object v0, p1

    check-cast v0, Ljava/lang/CharSequence;

    const/4 v4, 0x6

    const/4 v5, 0x0

    const-string v1, "/synthetic/"

    const/4 v2, 0x0

    const/4 v3, 0x0

    invoke-static/range {v0 .. v5}, Lkotlin/text/StringsKt;->lastIndexOf$default(Ljava/lang/CharSequence;Ljava/lang/String;IZILjava/lang/Object;)I

    move-result v1

    add-int/lit8 v6, v1, 0xb

    const/16 v1, 0x2e

    .line 123
    invoke-static/range {v0 .. v5}, Lkotlin/text/StringsKt;->lastIndexOf$default(Ljava/lang/CharSequence;CIZILjava/lang/Object;)I

    move-result v0

    if-lt v0, v6, :cond_0

    .line 128
    invoke-virtual {p1, v6, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p1

    const-string v0, "substring(...)"

    invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullExpressionValue(Ljava/lang/Object;Ljava/lang/String;)V

    .line 130
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "content://media/"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 223
    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    return-object p1

    .line 126
    :cond_0
    new-instance v0, Lio/ionic/libs/ionfilesystemlib/model/IONFILEExceptions$UnresolvableUri;

    invoke-direct {v0, p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEExceptions$UnresolvableUri;-><init>(Ljava/lang/String;)V

    throw v0
.end method

.method private final getFolderFileObject(Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;)Ljava/io/File;
    .locals 1

    if-nez p1, :cond_0

    const/4 p1, -0x1

    goto :goto_0

    .line 211
    :cond_0
    sget-object v0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$WhenMappings;->$EnumSwitchMapping$0:[I

    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;->ordinal()I

    move-result p1

    aget p1, v0, p1

    :goto_0
    packed-switch p1, :pswitch_data_0

    .line 218
    :pswitch_0
    new-instance p1, Lkotlin/NoWhenBranchMatchedException;

    invoke-direct {p1}, Lkotlin/NoWhenBranchMatchedException;-><init>()V

    throw p1

    .line 217
    :pswitch_1
    sget-object p1, Landroid/os/Environment;->DIRECTORY_DOCUMENTS:Ljava/lang/String;

    invoke-static {p1}, Landroid/os/Environment;->getExternalStoragePublicDirectory(Ljava/lang/String;)Ljava/io/File;

    move-result-object p1

    return-object p1

    .line 216
    :pswitch_2
    invoke-static {}, Landroid/os/Environment;->getExternalStorageDirectory()Ljava/io/File;

    move-result-object p1

    return-object p1

    .line 215
    :pswitch_3
    iget-object p1, p0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->externalFilesDir:Ljava/io/File;

    return-object p1

    .line 214
    :pswitch_4
    iget-object p1, p0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->externalCacheDir:Ljava/io/File;

    return-object p1

    .line 213
    :pswitch_5
    iget-object p1, p0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->internalFilesDir:Ljava/io/File;

    return-object p1

    .line 212
    :pswitch_6
    iget-object p1, p0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->internalCacheDir:Ljava/io/File;

    return-object p1

    :pswitch_7
    const/4 p1, 0x0

    return-object p1

    nop

    :pswitch_data_0
    .packed-switch -0x1
        :pswitch_7
        :pswitch_0
        :pswitch_6
        :pswitch_5
        :pswitch_4
        :pswitch_3
        :pswitch_2
        :pswitch_1
    .end packed-switch
.end method

.method private final getLocalFileObject(Ljava/io/File;Ljava/lang/String;)Ljava/io/File;
    .locals 1

    .line 141
    new-instance v0, Ljava/io/File;

    if-eqz p1, :cond_0

    invoke-direct {v0, p1, p2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    goto :goto_0

    :cond_0
    invoke-direct {v0, p2}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    :goto_0
    if-eqz p1, :cond_1

    .line 143
    invoke-direct {p0, v0, p1}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->assertContainedWithin(Ljava/io/File;Ljava/io/File;)V

    :cond_1
    return-object v0
.end method

.method private final getLocalUriType(Ljava/io/File;)Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;
    .locals 1

    .line 177
    :try_start_0
    invoke-virtual {p1}, Ljava/io/File;->exists()Z

    move-result v0

    if-nez v0, :cond_0

    sget-object p1, Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;->UNKNOWN:Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;

    return-object p1

    .line 178
    :cond_0
    invoke-virtual {p1}, Ljava/io/File;->isDirectory()Z

    move-result v0

    if-eqz v0, :cond_1

    sget-object p1, Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;->DIRECTORY:Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;

    return-object p1

    .line 179
    :cond_1
    invoke-virtual {p1}, Ljava/io/File;->isFile()Z

    move-result p1

    if-eqz p1, :cond_2

    sget-object p1, Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;->FILE:Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;

    return-object p1

    .line 180
    :cond_2
    sget-object p1, Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;->UNKNOWN:Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;
    :try_end_0
    .catch Ljava/lang/SecurityException; {:try_start_0 .. :try_end_0} :catch_0

    return-object p1

    .line 184
    :catch_0
    sget-object p1, Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;->UNKNOWN:Lio/ionic/libs/ionfilesystemlib/model/LocalUriType;

    return-object p1
.end method

.method private final isInExternalStorage(Ljava/lang/String;)Z
    .locals 7

    .line 199
    invoke-static {}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;->getEntries()Lkotlin/enums/EnumEntries;

    move-result-object v0

    check-cast v0, Ljava/lang/Iterable;

    .line 225
    invoke-interface {v0}, Ljava/lang/Iterable;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :cond_0
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    const/4 v2, 0x0

    if-eqz v1, :cond_2

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    move-object v3, v1

    check-cast v3, Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;

    .line 200
    invoke-direct {p0, v3}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->getFolderFileObject(Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;)Ljava/io/File;

    move-result-object v3

    const/4 v4, 0x0

    if-eqz v3, :cond_1

    .line 201
    move-object v5, p1

    check-cast v5, Ljava/lang/CharSequence;

    invoke-virtual {v3}, Ljava/io/File;->getAbsolutePath()Ljava/lang/String;

    move-result-object v3

    const-string v6, "getAbsolutePath(...)"

    invoke-static {v3, v6}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullExpressionValue(Ljava/lang/Object;Ljava/lang/String;)V

    check-cast v3, Ljava/lang/CharSequence;

    const/4 v6, 0x2

    invoke-static {v5, v3, v4, v6, v2}, Lkotlin/text/StringsKt;->contains$default(Ljava/lang/CharSequence;Ljava/lang/CharSequence;ZILjava/lang/Object;)Z

    move-result v4

    :cond_1
    if-eqz v4, :cond_0

    move-object v2, v1

    .line 199
    :cond_2
    check-cast v2, Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;

    if-eqz v2, :cond_3

    .line 203
    invoke-virtual {v2}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;->getInExternalStorage()Z

    move-result p1

    return p1

    :cond_3
    const/4 p1, 0x1

    return p1
.end method

.method private final resolveAsContentUri(Landroid/net/Uri;)Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved$Content;
    .locals 1

    .line 76
    new-instance v0, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved$Content;

    invoke-direct {v0, p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved$Content;-><init>(Landroid/net/Uri;)V

    return-object v0
.end method

.method private final resolveAsLocalFile(Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 7
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/io/File;",
            "Ljava/lang/String;",
            "Ljava/lang/Boolean;",
            "Lkotlin/coroutines/Continuation<",
            "-",
            "Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved$Local;",
            ">;)",
            "Ljava/lang/Object;"
        }
    .end annotation

    .line 92
    invoke-static {}, Lkotlinx/coroutines/Dispatchers;->getIO()Lkotlinx/coroutines/CoroutineDispatcher;

    move-result-object v0

    check-cast v0, Lkotlin/coroutines/CoroutineContext;

    new-instance v1, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveAsLocalFile$2;

    const/4 v6, 0x0

    move-object v2, p0

    move-object v3, p1

    move-object v4, p2

    move-object v5, p3

    invoke-direct/range {v1 .. v6}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveAsLocalFile$2;-><init>(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;)V

    check-cast v1, Lkotlin/jvm/functions/Function2;

    invoke-static {v0, v1, p4}, Lkotlinx/coroutines/BuildersKt;->withContext(Lkotlin/coroutines/CoroutineContext;Lkotlin/jvm/functions/Function2;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p1

    return-object p1
.end method

.method static synthetic resolveAsLocalFile$default(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;ILjava/lang/Object;)Ljava/lang/Object;
    .locals 0

    and-int/lit8 p5, p5, 0x4

    if-eqz p5, :cond_0

    const/4 p3, 0x0

    .line 88
    :cond_0
    invoke-direct {p0, p1, p2, p3, p4}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->resolveAsLocalFile(Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p0

    return-object p0
.end method


# virtual methods
.method public final resolveUri-gIAlu-s(Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .locals 8
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;",
            "Lkotlin/coroutines/Continuation<",
            "-",
            "Lkotlin/Result<",
            "+",
            "Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved;",
            ">;>;)",
            "Ljava/lang/Object;"
        }
    .end annotation

    instance-of v0, p2, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;

    if-eqz v0, :cond_0

    move-object v0, p2

    check-cast v0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;

    iget v1, v0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;->label:I

    const/high16 v2, -0x80000000

    and-int/2addr v1, v2

    if-eqz v1, :cond_0

    iget p2, v0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;->label:I

    sub-int/2addr p2, v2

    iput p2, v0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;->label:I

    goto :goto_0

    :cond_0
    new-instance v0, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;

    invoke-direct {v0, p0, p2}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;-><init>(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Lkotlin/coroutines/Continuation;)V

    :goto_0
    move-object v5, v0

    iget-object p2, v5, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;->result:Ljava/lang/Object;

    invoke-static {}, Lkotlin/coroutines/intrinsics/IntrinsicsKt;->getCOROUTINE_SUSPENDED()Ljava/lang/Object;

    move-result-object v0

    .line 35
    iget v1, v5, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;->label:I

    const/4 v2, 0x3

    const/4 v3, 0x1

    const/4 v4, 0x2

    if-eqz v1, :cond_4

    if-eq v1, v3, :cond_3

    if-eq v1, v4, :cond_2

    if-ne v1, v2, :cond_1

    :try_start_0
    invoke-static {p2}, Lkotlin/ResultKt;->throwOnFailure(Ljava/lang/Object;)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    move-object v3, p0

    goto/16 :goto_5

    :cond_1
    new-instance p1, Ljava/lang/IllegalStateException;

    const-string p2, "call to \'resume\' before \'invoke\' with coroutine"

    invoke-direct {p1, p2}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p1

    :cond_2
    :try_start_1
    invoke-static {p2}, Lkotlin/ResultKt;->throwOnFailure(Ljava/lang/Object;)V

    move-object v3, p0

    goto/16 :goto_3

    :cond_3
    invoke-static {p2}, Lkotlin/ResultKt;->throwOnFailure(Ljava/lang/Object;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto/16 :goto_1

    :catchall_0
    move-exception v0

    move-object p1, v0

    move-object v3, p0

    goto/16 :goto_8

    :cond_4
    invoke-static {p2}, Lkotlin/ResultKt;->throwOnFailure(Ljava/lang/Object;)V

    .line 37
    :try_start_2
    sget-object p2, Lkotlin/Result;->Companion:Lkotlin/Result$Companion;

    move-object p2, p0

    check-cast p2, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;

    .line 38
    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;->getParentFolder()Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;

    move-result-object p2

    invoke-direct {p0, p2}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->getFolderFileObject(Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;)Ljava/io/File;

    move-result-object p2

    const/4 v1, 0x0

    if-nez p2, :cond_c

    .line 40
    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;->getUriPath()Ljava/lang/String;

    move-result-object p2

    .line 222
    invoke-static {p2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p2

    .line 42
    invoke-virtual {p2}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v2

    const-string v6, "content"

    invoke-static {v2, v6}, Lkotlin/jvm/internal/Intrinsics;->areEqual(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v2
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_3

    if-eqz v2, :cond_5

    :try_start_3
    invoke-direct {p0, p2}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->resolveAsContentUri(Landroid/net/Uri;)Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved$Content;

    move-result-object p1

    check-cast p1, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved;
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    goto :goto_2

    .line 44
    :cond_5
    :try_start_4
    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;->getUriPath()Ljava/lang/String;

    move-result-object v2

    check-cast v2, Ljava/lang/CharSequence;

    const-string v6, "/synthetic/"

    check-cast v6, Ljava/lang/CharSequence;

    const/4 v7, 0x0

    invoke-static {v2, v6, v7, v4, v1}, Lkotlin/text/StringsKt;->contains$default(Ljava/lang/CharSequence;Ljava/lang/CharSequence;ZILjava/lang/Object;)Z

    move-result v1
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_3

    if-eqz v1, :cond_6

    .line 45
    :try_start_5
    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;->getUriPath()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->convertSyntheticToContentUri(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-direct {p0, p1}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->resolveAsContentUri(Landroid/net/Uri;)Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved$Content;

    move-result-object p1

    check-cast p1, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved;
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_0

    goto :goto_2

    .line 47
    :cond_6
    :try_start_6
    invoke-virtual {p2}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v1

    const-string v2, "file"

    invoke-static {v1, v2}, Lkotlin/jvm/internal/Intrinsics;->areEqual(Ljava/lang/Object;Ljava/lang/Object;)Z

    move-result v1
    :try_end_6
    .catchall {:try_start_6 .. :try_end_6} :catchall_3

    if-eqz v1, :cond_9

    .line 49
    :try_start_7
    invoke-virtual {p2}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_7

    const-string p1, ""

    .line 47
    :cond_7
    iput v3, v5, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;->label:I

    const/4 v2, 0x0

    const/4 v4, 0x0

    const/4 v6, 0x4

    const/4 v7, 0x0

    move-object v1, p0

    move-object v3, p1

    invoke-static/range {v1 .. v7}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->resolveAsLocalFile$default(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;ILjava/lang/Object;)Ljava/lang/Object;

    move-result-object p2

    if-ne p2, v0, :cond_8

    move-object v3, p0

    goto :goto_4

    :cond_8
    :goto_1
    move-object p1, p2

    check-cast p1, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved;
    :try_end_7
    .catchall {:try_start_7 .. :try_end_7} :catchall_0

    :goto_2
    move-object v3, p0

    goto :goto_6

    .line 52
    :cond_9
    :try_start_8
    invoke-virtual {p2}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object p2

    if-nez p2, :cond_b

    .line 54
    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;->getUriPath()Ljava/lang/String;

    move-result-object v3

    .line 52
    iput v4, v5, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;->label:I
    :try_end_8
    .catchall {:try_start_8 .. :try_end_8} :catchall_3

    const/4 v2, 0x0

    const/4 v4, 0x0

    const/4 v6, 0x4

    const/4 v7, 0x0

    move-object v1, p0

    :try_start_9
    invoke-static/range {v1 .. v7}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->resolveAsLocalFile$default(Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;ILjava/lang/Object;)Ljava/lang/Object;

    move-result-object p2
    :try_end_9
    .catchall {:try_start_9 .. :try_end_9} :catchall_2

    move-object v3, v1

    if-ne p2, v0, :cond_a

    goto :goto_4

    :cond_a
    :goto_3
    :try_start_a
    move-object p1, p2

    check-cast p1, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved;

    goto :goto_6

    :catchall_1
    move-exception v0

    goto :goto_7

    :catchall_2
    move-exception v0

    move-object v3, v1

    goto :goto_7

    :cond_b
    move-object v3, p0

    .line 57
    new-instance p2, Lio/ionic/libs/ionfilesystemlib/model/IONFILEExceptions$UnresolvableUri;

    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;->getUriPath()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p2, p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEExceptions$UnresolvableUri;-><init>(Ljava/lang/String;)V

    throw p2

    :cond_c
    move-object v3, p0

    .line 62
    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;->getUriPath()Ljava/lang/String;

    move-result-object v4

    .line 63
    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Unresolved;->getParentFolder()Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;

    move-result-object p1

    if-eqz p1, :cond_d

    invoke-virtual {p1}, Lio/ionic/libs/ionfilesystemlib/model/IONFILEFolderType;->getInExternalStorage()Z

    move-result p1

    invoke-static {p1}, Lkotlin/coroutines/jvm/internal/Boxing;->boxBoolean(Z)Ljava/lang/Boolean;

    move-result-object v1

    .line 60
    :cond_d
    iput v2, v5, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper$resolveUri$1;->label:I

    invoke-direct {p0, p2, v4, v1, v5}, Lio/ionic/libs/ionfilesystemlib/helper/IONFILEUriHelper;->resolveAsLocalFile(Ljava/io/File;Ljava/lang/String;Ljava/lang/Boolean;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    move-result-object p2

    if-ne p2, v0, :cond_e

    :goto_4
    return-object v0

    .line 35
    :cond_e
    :goto_5
    move-object p1, p2

    check-cast p1, Lio/ionic/libs/ionfilesystemlib/model/IONFILEUri$Resolved;

    .line 37
    :goto_6
    invoke-static {p1}, Lkotlin/Result;->constructor-impl(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object p1
    :try_end_a
    .catchall {:try_start_a .. :try_end_a} :catchall_1

    return-object p1

    :catchall_3
    move-exception v0

    move-object v3, p0

    :goto_7
    move-object p1, v0

    :goto_8
    sget-object p2, Lkotlin/Result;->Companion:Lkotlin/Result$Companion;

    invoke-static {p1}, Lkotlin/ResultKt;->createFailure(Ljava/lang/Throwable;)Ljava/lang/Object;

    move-result-object p1

    invoke-static {p1}, Lkotlin/Result;->constructor-impl(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object p1

    return-object p1
.end method
