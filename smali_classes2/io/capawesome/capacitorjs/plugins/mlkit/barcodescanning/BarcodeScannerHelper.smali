.class public Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;
.super Ljava/lang/Object;
.source "BarcodeScannerHelper.java"


# direct methods
.method public constructor <init>()V
    .locals 0

    .line 19
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method public static convertBarcodeScannerFormatToString(I)Ljava/lang/String;
    .locals 1

    const/4 v0, 0x1

    if-eq p0, v0, :cond_1

    const/4 v0, 0x2

    if-eq p0, v0, :cond_0

    sparse-switch p0, :sswitch_data_0

    const/4 p0, 0x0

    return-object p0

    .line 130
    :sswitch_0
    const-string p0, "AZTEC"

    return-object p0

    .line 148
    :sswitch_1
    const-string p0, "PDF_417"

    return-object p0

    .line 154
    :sswitch_2
    const-string p0, "UPC_E"

    return-object p0

    .line 152
    :sswitch_3
    const-string p0, "UPC_A"

    return-object p0

    .line 150
    :sswitch_4
    const-string p0, "QR_CODE"

    return-object p0

    .line 146
    :sswitch_5
    const-string p0, "ITF"

    return-object p0

    .line 142
    :sswitch_6
    const-string p0, "EAN_8"

    return-object p0

    .line 144
    :sswitch_7
    const-string p0, "EAN_13"

    return-object p0

    .line 140
    :sswitch_8
    const-string p0, "DATA_MATRIX"

    return-object p0

    .line 132
    :sswitch_9
    const-string p0, "CODABAR"

    return-object p0

    .line 136
    :sswitch_a
    const-string p0, "CODE_93"

    return-object p0

    .line 134
    :cond_0
    const-string p0, "CODE_39"

    return-object p0

    .line 138
    :cond_1
    const-string p0, "CODE_128"

    return-object p0

    :sswitch_data_0
    .sparse-switch
        0x4 -> :sswitch_a
        0x8 -> :sswitch_9
        0x10 -> :sswitch_8
        0x20 -> :sswitch_7
        0x40 -> :sswitch_6
        0x80 -> :sswitch_5
        0x100 -> :sswitch_4
        0x200 -> :sswitch_3
        0x400 -> :sswitch_2
        0x800 -> :sswitch_1
        0x1000 -> :sswitch_0
    .end sparse-switch
.end method

.method public static convertBarcodeValueTypeToString(I)Ljava/lang/String;
    .locals 0

    packed-switch p0, :pswitch_data_0

    .line 188
    const-string p0, "UNKNOWN"

    return-object p0

    .line 168
    :pswitch_0
    const-string p0, "DRIVERS_LICENSE"

    return-object p0

    .line 164
    :pswitch_1
    const-string p0, "CALENDAR_EVENT"

    return-object p0

    .line 172
    :pswitch_2
    const-string p0, "GEO"

    return-object p0

    .line 186
    :pswitch_3
    const-string p0, "WIFI"

    return-object p0

    .line 184
    :pswitch_4
    const-string p0, "URL"

    return-object p0

    .line 182
    :pswitch_5
    const-string p0, "TEXT"

    return-object p0

    .line 180
    :pswitch_6
    const-string p0, "SMS"

    return-object p0

    .line 178
    :pswitch_7
    const-string p0, "PRODUCT"

    return-object p0

    .line 176
    :pswitch_8
    const-string p0, "PHONE"

    return-object p0

    .line 174
    :pswitch_9
    const-string p0, "ISBN"

    return-object p0

    .line 170
    :pswitch_a
    const-string p0, "EMAIL"

    return-object p0

    .line 166
    :pswitch_b
    const-string p0, "CONTACT_INFO"

    return-object p0

    :pswitch_data_0
    .packed-switch 0x1
        :pswitch_b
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

.method private static convertByteArrayToJsonArray([B)Lorg/json/JSONArray;
    .locals 4

    if-nez p0, :cond_0

    const/4 p0, 0x0

    return-object p0

    .line 197
    :cond_0
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    .line 198
    array-length v1, p0

    const/4 v2, 0x0

    :goto_0
    if-ge v2, v1, :cond_1

    aget-byte v3, p0, v2

    .line 199
    invoke-virtual {v0, v3}, Lorg/json/JSONArray;->put(I)Lorg/json/JSONArray;

    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :cond_1
    return-object v0
.end method

.method private static convertCalendarDateTimeToString(Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;)Ljava/lang/String;
    .locals 14

    .line 205
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getYear()I

    move-result v0

    const/4 v1, 0x0

    const/4 v2, -0x1

    if-ne v0, v2, :cond_0

    move v0, v1

    goto :goto_0

    :cond_0
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getYear()I

    move-result v0

    .line 206
    :goto_0
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getMonth()I

    move-result v3

    if-ne v3, v2, :cond_1

    move v3, v1

    goto :goto_1

    :cond_1
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getMonth()I

    move-result v3

    .line 207
    :goto_1
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getDay()I

    move-result v4

    if-ne v4, v2, :cond_2

    move v4, v1

    goto :goto_2

    :cond_2
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getDay()I

    move-result v4

    .line 208
    :goto_2
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getHours()I

    move-result v5

    if-ne v5, v2, :cond_3

    move v5, v1

    goto :goto_3

    :cond_3
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getHours()I

    move-result v5

    .line 209
    :goto_3
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getMinutes()I

    move-result v6

    if-ne v6, v2, :cond_4

    move v6, v1

    goto :goto_4

    :cond_4
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getMinutes()I

    move-result v6

    .line 210
    :goto_4
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getSeconds()I

    move-result v7

    if-ne v7, v2, :cond_5

    goto :goto_5

    :cond_5
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->getSeconds()I

    move-result v1

    .line 211
    :goto_5
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;->isUtc()Z

    move-result p0

    .line 212
    invoke-static {v0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v7

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v8

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v9

    invoke-static {v5}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v10

    invoke-static {v6}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v11

    invoke-static {v1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v12

    if-eqz p0, :cond_6

    const-string p0, "Z"

    goto :goto_6

    :cond_6
    const-string p0, ""

    :goto_6
    move-object v13, p0

    filled-new-array/range {v7 .. v13}, [Ljava/lang/Object;

    move-result-object p0

    const-string v0, "%04d-%02d-%02dT%02d:%02d:%02d%s"

    invoke-static {v0, p0}, Ljava/lang/String;->format(Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static convertIntegerToResolution(Ljava/lang/Integer;)Landroid/util/Size;
    .locals 2

    .line 398
    invoke-virtual {p0}, Ljava/lang/Integer;->intValue()I

    move-result p0

    if-eqz p0, :cond_2

    const/4 v0, 0x2

    if-eq p0, v0, :cond_1

    const/4 v0, 0x3

    if-eq p0, v0, :cond_0

    .line 402
    new-instance p0, Landroid/util/Size;

    const/16 v0, 0x500

    const/16 v1, 0x2d0

    invoke-direct {p0, v0, v1}, Landroid/util/Size;-><init>(II)V

    return-object p0

    .line 401
    :cond_0
    new-instance p0, Landroid/util/Size;

    const/16 v0, 0xf00

    const/16 v1, 0x870

    invoke-direct {p0, v0, v1}, Landroid/util/Size;-><init>(II)V

    return-object p0

    .line 400
    :cond_1
    new-instance p0, Landroid/util/Size;

    const/16 v0, 0x780

    const/16 v1, 0x438

    invoke-direct {p0, v0, v1}, Landroid/util/Size;-><init>(II)V

    return-object p0

    .line 399
    :cond_2
    new-instance p0, Landroid/util/Size;

    const/16 v0, 0x280

    const/16 v1, 0x1e0

    invoke-direct {p0, v0, v1}, Landroid/util/Size;-><init>(II)V

    return-object p0
.end method

.method public static convertStringToBarcodeScannerFormat(Ljava/lang/String;)Ljava/lang/Integer;
    .locals 6

    .line 94
    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    move-result v0

    const/16 v1, 0x8

    const/4 v2, 0x4

    const/4 v3, 0x2

    const/4 v4, 0x1

    const/4 v5, -0x1

    sparse-switch v0, :sswitch_data_0

    goto/16 :goto_0

    :sswitch_0
    const-string v0, "EAN_13"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_0

    goto/16 :goto_0

    :cond_0
    const/16 v5, 0xc

    goto/16 :goto_0

    :sswitch_1
    const-string v0, "CODE_93"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_1

    goto/16 :goto_0

    :cond_1
    const/16 v5, 0xb

    goto/16 :goto_0

    :sswitch_2
    const-string v0, "CODE_39"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_2

    goto/16 :goto_0

    :cond_2
    const/16 v5, 0xa

    goto/16 :goto_0

    :sswitch_3
    const-string v0, "CODABAR"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_3

    goto/16 :goto_0

    :cond_3
    const/16 v5, 0x9

    goto/16 :goto_0

    :sswitch_4
    const-string v0, "QR_CODE"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_4

    goto/16 :goto_0

    :cond_4
    move v5, v1

    goto/16 :goto_0

    :sswitch_5
    const-string v0, "UPC_E"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_5

    goto :goto_0

    :cond_5
    const/4 v5, 0x7

    goto :goto_0

    :sswitch_6
    const-string v0, "UPC_A"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_6

    goto :goto_0

    :cond_6
    const/4 v5, 0x6

    goto :goto_0

    :sswitch_7
    const-string v0, "EAN_8"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_7

    goto :goto_0

    :cond_7
    const/4 v5, 0x5

    goto :goto_0

    :sswitch_8
    const-string v0, "AZTEC"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_8

    goto :goto_0

    :cond_8
    move v5, v2

    goto :goto_0

    :sswitch_9
    const-string v0, "PDF_417"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_9

    goto :goto_0

    :cond_9
    const/4 v5, 0x3

    goto :goto_0

    :sswitch_a
    const-string v0, "ITF"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_a

    goto :goto_0

    :cond_a
    move v5, v3

    goto :goto_0

    :sswitch_b
    const-string v0, "CODE_128"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_b

    goto :goto_0

    :cond_b
    move v5, v4

    goto :goto_0

    :sswitch_c
    const-string v0, "DATA_MATRIX"

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-nez p0, :cond_c

    goto :goto_0

    :cond_c
    const/4 v5, 0x0

    :goto_0
    packed-switch v5, :pswitch_data_0

    const/4 p0, 0x0

    return-object p0

    :pswitch_0
    const/16 p0, 0x20

    .line 110
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    .line 102
    :pswitch_1
    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    .line 100
    :pswitch_2
    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    .line 98
    :pswitch_3
    invoke-static {v1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :pswitch_4
    const/16 p0, 0x100

    .line 116
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :pswitch_5
    const/16 p0, 0x400

    .line 120
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :pswitch_6
    const/16 p0, 0x200

    .line 118
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :pswitch_7
    const/16 p0, 0x40

    .line 108
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :pswitch_8
    const/16 p0, 0x1000

    .line 96
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :pswitch_9
    const/16 p0, 0x800

    .line 114
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :pswitch_a
    const/16 p0, 0x80

    .line 112
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    .line 104
    :pswitch_b
    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :pswitch_c
    const/16 p0, 0x10

    .line 106
    invoke-static {p0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p0

    return-object p0

    :sswitch_data_0
    .sparse-switch
        -0x3d69720a -> :sswitch_c
        -0x5032b1b -> :sswitch_b
        0x11c7b -> :sswitch_a
        0x2746d -> :sswitch_9
        0x3be2519 -> :sswitch_8
        0x3eb126b -> :sswitch_7
        0x4d332ca -> :sswitch_6
        0x4d332ce -> :sswitch_5
        0x4e20814b -> :sswitch_4
        0x62ed256a -> :sswitch_3
        0x62ef61f8 -> :sswitch_2
        0x62ef62ac -> :sswitch_1
        0x79773a4f -> :sswitch_0
    .end sparse-switch

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_c
        :pswitch_b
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

.method public static convertStringsToBarcodeScannerFormats([Ljava/lang/String;)[I
    .locals 3
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Lorg/json/JSONException;
        }
    .end annotation

    .line 81
    array-length v0, p0

    new-array v0, v0, [I

    const/4 v1, 0x0

    .line 82
    :goto_0
    array-length v2, p0

    if-ge v1, v2, :cond_1

    .line 83
    aget-object v2, p0, v1

    invoke-static {v2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertStringToBarcodeScannerFormat(Ljava/lang/String;)Ljava/lang/Integer;

    move-result-object v2

    if-nez v2, :cond_0

    goto :goto_1

    .line 87
    :cond_0
    invoke-virtual {v2}, Ljava/lang/Integer;->intValue()I

    move-result v2

    aput v2, v0, v1

    :goto_1
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_1
    return-object v0
.end method

.method public static createBarcodeResultForBarcode(Lcom/google/mlkit/vision/barcode/common/Barcode;Landroid/graphics/Point;Landroid/graphics/Point;)Lcom/getcapacitor/JSObject;
    .locals 5

    .line 22
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getCornerPoints()[Landroid/graphics/Point;

    move-result-object v0

    .line 23
    new-instance v1, Lcom/getcapacitor/JSArray;

    invoke-direct {v1}, Lcom/getcapacitor/JSArray;-><init>()V

    const/4 v2, 0x0

    if-eqz v0, :cond_0

    if-eqz p1, :cond_0

    if-eqz p2, :cond_0

    .line 25
    invoke-static {v0, p1, p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->normalizeCornerPoints([Landroid/graphics/Point;Landroid/graphics/Point;Landroid/graphics/Point;)[Landroid/graphics/Point;

    move-result-object p1

    .line 26
    :goto_0
    array-length p2, p1

    if-ge v2, p2, :cond_1

    .line 27
    new-instance p2, Lcom/getcapacitor/JSArray;

    invoke-direct {p2}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 28
    aget-object v3, p1, v2

    iget v3, v3, Landroid/graphics/Point;->x:I

    invoke-virtual {p2, v3}, Lcom/getcapacitor/JSArray;->put(I)Lorg/json/JSONArray;

    .line 29
    aget-object v3, p1, v2

    iget v3, v3, Landroid/graphics/Point;->y:I

    invoke-virtual {p2, v3}, Lcom/getcapacitor/JSArray;->put(I)Lorg/json/JSONArray;

    .line 30
    invoke-virtual {v1, p2}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :cond_0
    if-eqz v0, :cond_1

    if-nez p2, :cond_1

    .line 33
    array-length p1, v0

    :goto_1
    if-ge v2, p1, :cond_1

    aget-object p2, v0, v2

    .line 34
    new-instance v3, Lcom/getcapacitor/JSArray;

    invoke-direct {v3}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 35
    iget v4, p2, Landroid/graphics/Point;->x:I

    invoke-virtual {v3, v4}, Lcom/getcapacitor/JSArray;->put(I)Lorg/json/JSONArray;

    .line 36
    iget p2, p2, Landroid/graphics/Point;->y:I

    invoke-virtual {v3, p2}, Lcom/getcapacitor/JSArray;->put(I)Lorg/json/JSONArray;

    .line 37
    invoke-virtual {v1, v3}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    add-int/lit8 v2, v2, 0x1

    goto :goto_1

    .line 41
    :cond_1
    new-instance p1, Lcom/getcapacitor/JSObject;

    invoke-direct {p1}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 42
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getRawBytes()[B

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertByteArrayToJsonArray([B)Lorg/json/JSONArray;

    move-result-object p2

    const-string v2, "bytes"

    invoke-virtual {p1, v2, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    if-eqz v0, :cond_2

    .line 44
    const-string p2, "cornerPoints"

    invoke-virtual {p1, p2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 46
    :cond_2
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getCalendarEvent()Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;

    move-result-object p2

    if-eqz p2, :cond_3

    .line 47
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getCalendarEvent()Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractCalendarEventProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;)Lcom/getcapacitor/JSObject;

    move-result-object p2

    const-string v0, "calendarEvent"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 49
    :cond_3
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getContactInfo()Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;

    move-result-object p2

    if-eqz p2, :cond_4

    .line 50
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getContactInfo()Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractContactInfoProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;)Lcom/getcapacitor/JSObject;

    move-result-object p2

    const-string v0, "contactInfo"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 52
    :cond_4
    const-string p2, "displayValue"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getDisplayValue()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, p2, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 53
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getDriverLicense()Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;

    move-result-object p2

    if-eqz p2, :cond_5

    .line 54
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getDriverLicense()Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractDriverLicenseProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;)Lcom/getcapacitor/JSObject;

    move-result-object p2

    const-string v0, "driverLicense"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 56
    :cond_5
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getEmail()Lcom/google/mlkit/vision/barcode/common/Barcode$Email;

    move-result-object p2

    if-eqz p2, :cond_6

    .line 57
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getEmail()Lcom/google/mlkit/vision/barcode/common/Barcode$Email;

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractEmailProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$Email;)Lcom/getcapacitor/JSObject;

    move-result-object p2

    const-string v0, "email"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 59
    :cond_6
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getFormat()I

    move-result p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertBarcodeScannerFormatToString(I)Ljava/lang/String;

    move-result-object p2

    const-string v0, "format"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 60
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getGeoPoint()Lcom/google/mlkit/vision/barcode/common/Barcode$GeoPoint;

    move-result-object p2

    if-eqz p2, :cond_7

    .line 61
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getGeoPoint()Lcom/google/mlkit/vision/barcode/common/Barcode$GeoPoint;

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractGeoPointProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$GeoPoint;)Lcom/getcapacitor/JSObject;

    move-result-object p2

    const-string v0, "geoPoint"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 63
    :cond_7
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getPhone()Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;

    move-result-object p2

    if-eqz p2, :cond_8

    .line 64
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getPhone()Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractPhoneProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;)Lcom/getcapacitor/JSObject;

    move-result-object p2

    const-string v0, "phone"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 66
    :cond_8
    const-string p2, "rawValue"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getRawValue()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, p2, v0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 67
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getSms()Lcom/google/mlkit/vision/barcode/common/Barcode$Sms;

    move-result-object p2

    if-eqz p2, :cond_9

    .line 68
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getSms()Lcom/google/mlkit/vision/barcode/common/Barcode$Sms;

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractSmsProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$Sms;)Lcom/getcapacitor/JSObject;

    move-result-object p2

    const-string v0, "sms"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 70
    :cond_9
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getUrl()Lcom/google/mlkit/vision/barcode/common/Barcode$UrlBookmark;

    move-result-object p2

    if-eqz p2, :cond_a

    .line 71
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getUrl()Lcom/google/mlkit/vision/barcode/common/Barcode$UrlBookmark;

    move-result-object p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractUrlBookmark(Lcom/google/mlkit/vision/barcode/common/Barcode$UrlBookmark;)Lcom/getcapacitor/JSObject;

    move-result-object p2

    const-string v0, "urlBookmark"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 73
    :cond_a
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getValueType()I

    move-result p2

    invoke-static {p2}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertBarcodeValueTypeToString(I)Ljava/lang/String;

    move-result-object p2

    const-string v0, "valueType"

    invoke-virtual {p1, v0, p2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 74
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getWifi()Lcom/google/mlkit/vision/barcode/common/Barcode$WiFi;

    move-result-object p2

    if-eqz p2, :cond_b

    .line 75
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode;->getWifi()Lcom/google/mlkit/vision/barcode/common/Barcode$WiFi;

    move-result-object p0

    invoke-static {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractWifiProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$WiFi;)Lcom/getcapacitor/JSObject;

    move-result-object p0

    const-string p2, "wifi"

    invoke-virtual {p1, p2, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    :cond_b
    return-object p1
.end method

.method private static extractAddresses(Ljava/util/List;)Lcom/getcapacitor/JSArray;
    .locals 5
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode$Address;",
            ">;)",
            "Lcom/getcapacitor/JSArray;"
        }
    .end annotation

    .line 216
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 217
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_0
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/google/mlkit/vision/barcode/common/Barcode$Address;

    .line 218
    new-instance v2, Lcom/getcapacitor/JSObject;

    invoke-direct {v2}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 219
    const-string v3, "addressLines"

    invoke-virtual {v1}, Lcom/google/mlkit/vision/barcode/common/Barcode$Address;->getAddressLines()[Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v2, v3, v4}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 220
    const-string v3, "type"

    invoke-virtual {v1}, Lcom/google/mlkit/vision/barcode/common/Barcode$Address;->getType()I

    move-result v1

    invoke-virtual {v2, v3, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;I)Lcom/getcapacitor/JSObject;

    .line 221
    invoke-virtual {v0, v2}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_0

    :cond_0
    return-object v0
.end method

.method private static extractCalendarEventProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 228
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 230
    const-string v1, "description"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;->getDescription()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 231
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;->getEnd()Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;

    move-result-object v1

    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertCalendarDateTimeToString(Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;)Ljava/lang/String;

    move-result-object v1

    const-string v2, "end"

    invoke-virtual {v0, v2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 232
    const-string v1, "location"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;->getLocation()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 233
    const-string v1, "organizer"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;->getOrganizer()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 234
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;->getStart()Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;

    move-result-object v1

    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->convertCalendarDateTimeToString(Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarDateTime;)Ljava/lang/String;

    move-result-object v1

    const-string v2, "start"

    invoke-virtual {v0, v2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 235
    const-string v1, "status"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;->getStatus()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 236
    const-string v1, "summary"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$CalendarEvent;->getSummary()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractContactInfoProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 242
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 244
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;->getAddresses()Ljava/util/List;

    move-result-object v1

    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractAddresses(Ljava/util/List;)Lcom/getcapacitor/JSArray;

    move-result-object v1

    const-string v2, "addresses"

    invoke-virtual {v0, v2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 245
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;->getEmails()Ljava/util/List;

    move-result-object v1

    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractEmails(Ljava/util/List;)Lcom/getcapacitor/JSArray;

    move-result-object v1

    const-string v2, "emails"

    invoke-virtual {v0, v2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 246
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;->getName()Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;

    move-result-object v1

    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractPersonNameProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;)Lcom/getcapacitor/JSObject;

    move-result-object v1

    const-string v2, "name"

    invoke-virtual {v0, v2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 247
    const-string v1, "organization"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;->getOrganization()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 248
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;->getPhones()Ljava/util/List;

    move-result-object v1

    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractPhones(Ljava/util/List;)Lcom/getcapacitor/JSArray;

    move-result-object v1

    const-string v2, "phones"

    invoke-virtual {v0, v2, v1}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    .line 249
    const-string v1, "title"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;->getTitle()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 250
    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$ContactInfo;->getUrls()Ljava/util/List;

    move-result-object p0

    invoke-static {p0}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractUrls(Ljava/util/List;)Lcom/getcapacitor/JSArray;

    move-result-object p0

    const-string v1, "urls"

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractDriverLicenseProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 256
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 258
    const-string v1, "addressCity"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getAddressCity()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 259
    const-string v1, "addressState"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getAddressState()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 260
    const-string v1, "addressStreet"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getAddressStreet()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 261
    const-string v1, "addressZip"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getAddressZip()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 262
    const-string v1, "birthDate"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getBirthDate()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 263
    const-string v1, "documentType"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getDocumentType()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 264
    const-string v1, "expiryDate"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getExpiryDate()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 265
    const-string v1, "firstName"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getFirstName()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 266
    const-string v1, "gender"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getGender()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 267
    const-string v1, "issueDate"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getIssueDate()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 268
    const-string v1, "issuingCountry"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getIssuingCountry()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 269
    const-string v1, "lastName"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getLastName()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 270
    const-string v1, "licenseNumber"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getLicenseNumber()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 271
    const-string v1, "middleName"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$DriverLicense;->getMiddleName()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractEmailProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$Email;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 277
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 278
    const-string v1, "address"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$Email;->getAddress()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 279
    const-string v1, "body"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$Email;->getBody()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 280
    const-string v1, "subject"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$Email;->getSubject()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 281
    const-string v1, "type"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$Email;->getType()I

    move-result p0

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;I)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractEmails(Ljava/util/List;)Lcom/getcapacitor/JSArray;
    .locals 2
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode$Email;",
            ">;)",
            "Lcom/getcapacitor/JSArray;"
        }
    .end annotation

    .line 287
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 288
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_0
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/google/mlkit/vision/barcode/common/Barcode$Email;

    .line 289
    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractEmailProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$Email;)Lcom/getcapacitor/JSObject;

    move-result-object v1

    .line 290
    invoke-virtual {v0, v1}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_0

    :cond_0
    return-object v0
.end method

.method private static extractGeoPointProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$GeoPoint;)Lcom/getcapacitor/JSObject;
    .locals 4

    .line 297
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 298
    const-string v1, "latitude"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$GeoPoint;->getLat()D

    move-result-wide v2

    invoke-virtual {v0, v1, v2, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;D)Lcom/getcapacitor/JSObject;

    .line 299
    const-string v1, "longitude"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$GeoPoint;->getLng()D

    move-result-wide v2

    invoke-virtual {v0, v1, v2, v3}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;D)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractPersonNameProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 305
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 307
    const-string v1, "first"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;->getFirst()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 308
    const-string v1, "formattedName"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;->getFormattedName()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 309
    const-string v1, "last"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;->getLast()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 310
    const-string v1, "middle"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;->getMiddle()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 311
    const-string v1, "prefix"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;->getPrefix()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 312
    const-string v1, "pronunciation"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;->getPronunciation()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 313
    const-string v1, "suffix"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$PersonName;->getSuffix()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractPhoneProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 319
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 320
    const-string v1, "number"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;->getNumber()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 321
    const-string v1, "type"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;->getType()I

    move-result p0

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;I)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractPhones(Ljava/util/List;)Lcom/getcapacitor/JSArray;
    .locals 2
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;",
            ">;)",
            "Lcom/getcapacitor/JSArray;"
        }
    .end annotation

    .line 327
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 328
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_0
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;

    .line 329
    invoke-static {v1}, Lio/capawesome/capacitorjs/plugins/mlkit/barcodescanning/BarcodeScannerHelper;->extractPhoneProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$Phone;)Lcom/getcapacitor/JSObject;

    move-result-object v1

    .line 330
    invoke-virtual {v0, v1}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_0

    :cond_0
    return-object v0
.end method

.method private static extractSmsProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$Sms;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 337
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 338
    const-string v1, "message"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$Sms;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 339
    const-string v1, "phoneNumber"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$Sms;->getPhoneNumber()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractUrlBookmark(Lcom/google/mlkit/vision/barcode/common/Barcode$UrlBookmark;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 344
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 345
    const-string v1, "title"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$UrlBookmark;->getTitle()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 346
    const-string v1, "url"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$UrlBookmark;->getUrl()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static extractUrls(Ljava/util/List;)Lcom/getcapacitor/JSArray;
    .locals 2
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/util/List<",
            "Ljava/lang/String;",
            ">;)",
            "Lcom/getcapacitor/JSArray;"
        }
    .end annotation

    .line 351
    new-instance v0, Lcom/getcapacitor/JSArray;

    invoke-direct {v0}, Lcom/getcapacitor/JSArray;-><init>()V

    .line 352
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_0
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Ljava/lang/String;

    .line 353
    invoke-virtual {v0, v1}, Lcom/getcapacitor/JSArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_0

    :cond_0
    return-object v0
.end method

.method private static extractWifiProperties(Lcom/google/mlkit/vision/barcode/common/Barcode$WiFi;)Lcom/getcapacitor/JSObject;
    .locals 3

    .line 360
    new-instance v0, Lcom/getcapacitor/JSObject;

    invoke-direct {v0}, Lcom/getcapacitor/JSObject;-><init>()V

    .line 361
    const-string v1, "encryptionType"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$WiFi;->getEncryptionType()I

    move-result v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;I)Lcom/getcapacitor/JSObject;

    .line 362
    const-string v1, "password"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$WiFi;->getPassword()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    .line 363
    const-string v1, "ssid"

    invoke-virtual {p0}, Lcom/google/mlkit/vision/barcode/common/Barcode$WiFi;->getSsid()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, v1, p0}, Lcom/getcapacitor/JSObject;->put(Ljava/lang/String;Ljava/lang/String;)Lcom/getcapacitor/JSObject;

    return-object v0
.end method

.method private static normalizeCornerPoints([Landroid/graphics/Point;Landroid/graphics/Point;Landroid/graphics/Point;)[Landroid/graphics/Point;
    .locals 12

    .line 371
    iget v0, p2, Landroid/graphics/Point;->x:I

    int-to-double v0, v0

    .line 372
    iget p2, p2, Landroid/graphics/Point;->y:I

    int-to-double v2, p2

    .line 373
    iget p2, p1, Landroid/graphics/Point;->x:I

    int-to-double v4, p2

    .line 374
    iget p2, p1, Landroid/graphics/Point;->y:I

    int-to-double v6, p2

    cmpl-double p2, v0, v2

    if-lez p2, :cond_0

    .line 377
    iget p2, p1, Landroid/graphics/Point;->y:I

    int-to-double v4, p2

    .line 378
    iget p1, p1, Landroid/graphics/Point;->x:I

    int-to-double v6, p1

    :cond_0
    div-double p1, v2, v4

    div-double v8, v0, v6

    .line 381
    invoke-static {p1, p2, v8, v9}, Ljava/lang/Math;->max(DD)D

    move-result-wide p1

    mul-double/2addr v6, p1

    sub-double/2addr v6, v0

    mul-double/2addr v4, p1

    sub-double/2addr v4, v2

    .line 385
    array-length v0, p0

    new-array v0, v0, [Landroid/graphics/Point;

    const/4 v1, 0x0

    .line 386
    :goto_0
    array-length v2, p0

    if-ge v1, v2, :cond_1

    .line 388
    aget-object v2, p0, v1

    iget v2, v2, Landroid/graphics/Point;->x:I

    int-to-double v2, v2

    mul-double/2addr v2, p1

    const-wide/high16 v8, 0x4000000000000000L    # 2.0

    div-double v10, v6, v8

    sub-double/2addr v2, v10

    double-to-int v2, v2

    .line 389
    aget-object v3, p0, v1

    iget v3, v3, Landroid/graphics/Point;->y:I

    int-to-double v10, v3

    mul-double/2addr v10, p1

    div-double v8, v4, v8

    sub-double/2addr v10, v8

    double-to-int v3, v10

    .line 390
    new-instance v8, Landroid/graphics/Point;

    invoke-direct {v8, v2, v3}, Landroid/graphics/Point;-><init>(II)V

    aput-object v8, v0, v1

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_1
    return-object v0
.end method
