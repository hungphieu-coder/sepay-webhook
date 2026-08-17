const express = require("express");
const crypto = require("crypto");

const app = express();

/* =========================================================
   LƯU DONATE GẦN NHẤT
========================================================= */

let latestDonation = null;


/* =========================================================
   TRANG KIỂM TRA SERVER
========================================================= */

app.get("/", (req, res) => {
    res.send("SePay Webhook + TikTok Donate Overlay đang hoạt động!");
});


/* =========================================================
   OVERLAY CHO OBS
========================================================= */

app.get("/overlay", (req, res) => {

    res.send(`

<!DOCTYPE html>
<html lang="vi">

<head>

<meta charset="UTF-8">

<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>TikTok Donate Overlay</title>


<style>

/* =========================================================
   TOÀN BỘ TRANG - TRONG SUỐT
========================================================= */

html,
body {

    margin: 0;
    padding: 0;

    width: 100%;
    height: 100%;

    overflow: hidden;

    background: transparent;

    font-family: Arial, Helvetica, sans-serif;

}


/* =========================================================
   POPUP DONATE
========================================================= */

#popup {

    position: absolute;

    left: 50%;
    top: 12%;

    transform:
        translateX(-50%)
        scale(0.5);

    min-width: 650px;

    max-width: 1000px;

    padding: 28px 45px;

    text-align: center;

    background: rgba(0, 0, 0, 0.88);

    border: 3px solid #00ff66;

    border-radius: 22px;

    box-shadow:

        0 0 20px #00ff66,

        0 0 45px rgba(0, 255, 100, 0.6),

        0 0 80px rgba(0, 255, 100, 0.3);

    color: white;

    opacity: 0;

    pointer-events: none;

    transition:

        transform 0.45s cubic-bezier(.17,.67,.3,1.3),

        opacity 0.4s ease;

    z-index: 999999;

}


/* =========================================================
   KHI POPUP HIỆN
========================================================= */

#popup.show {

    transform:
        translateX(-50%)
        scale(1);

    opacity: 1;

}


/* =========================================================
   TIÊU ĐỀ
========================================================= */

.title {

    font-size: 34px;

    font-weight: bold;

    color: #ffd700;

    margin-bottom: 12px;

    text-shadow:

        0 0 8px rgba(255, 215, 0, 0.8),

        0 0 18px rgba(255, 215, 0, 0.4);

}


/* =========================================================
   SỐ TIỀN
========================================================= */

.amount {

    font-size: 48px;

    font-weight: bold;

    color: #00ff55;

    margin-bottom: 12px;

    text-shadow:

        0 0 10px #00ff55,

        0 0 25px rgba(0, 255, 85, 0.7);

}


/* =========================================================
   NỘI DUNG DONATE
========================================================= */

.content {

    font-size: 26px;

    color: white;

    line-height: 1.4;

    word-break: break-word;

}


/* =========================================================
   HIỆU ỨNG NHẤP NHÁY
========================================================= */

#popup.show {

    animation: popupGlow 1.2s infinite alternate;

}


@keyframes popupGlow {

    from {

        box-shadow:

            0 0 20px #00ff66,

            0 0 45px rgba(0, 255, 100, 0.5);

    }

    to {

        box-shadow:

            0 0 30px #00ff66,

            0 0 70px rgba(0, 255, 100, 0.8);

    }

}

</style>

</head>


<body>


<!-- =====================================================
     POPUP
===================================================== -->

<div id="popup">

    <div class="title">

        💰 CẢM ƠN BẠN ĐÃ DONATE 💰

    </div>


    <div
        id="amount"
        class="amount">

        0đ

    </div>


    <div
        id="content"
        class="content">

        Cảm ơn bạn rất nhiều ❤️

    </div>

</div>


<script>

/* =========================================================
   BIẾN
========================================================= */

let lastId = null;

let firstCheck = true;

let popupTimer = null;


/* =========================================================
   HIỆN POPUP
========================================================= */

function showDonation(amount, content) {

    const amountElement =
        document.getElementById("amount");

    const contentElement =
        document.getElementById("content");

    const popup =
        document.getElementById("popup");


    /* -------------------------
       SỐ TIỀN
    ------------------------- */

    amountElement.innerText =
        Number(amount || 0)
            .toLocaleString("vi-VN") + "đ";


    /* -------------------------
       NỘI DUNG
    ------------------------- */

    contentElement.innerText =
        content ||
        "Cảm ơn bạn rất nhiều ❤️";


    /* -------------------------
       HIỆN POPUP
    ------------------------- */

    popup.classList.remove("show");


    /* Cho animation chạy lại */

    void popup.offsetWidth;


    popup.classList.add("show");


    /* -------------------------
       XÓA TIMER CŨ
    ------------------------- */

    if (popupTimer) {

        clearTimeout(popupTimer);

    }


    /* -------------------------
       ẨN SAU 7 GIÂY
    ------------------------- */

    popupTimer = setTimeout(() => {

        popup.classList.remove("show");

    }, 7000);

}


/* =========================================================
   KIỂM TRA DONATE
========================================================= */

async function checkDonation() {

    try {

        const response =
            await fetch(
                "/api/donation?_=" +
                Date.now()
            );


        if (!response.ok) {

            return;

        }


        const data =
            await response.json();


        /* Không có donate */

        if (!data || !data.id) {

            return;

        }


        /* =================================================
           LẦN KIỂM TRA ĐẦU TIÊN

           Không hiện donate cũ khi OBS vừa mở.
        ================================================= */

        if (firstCheck) {

            lastId =
                String(data.id);

            firstCheck = false;

            return;

        }


        /* =================================================
           DONATE CŨ
        ================================================= */

        if (
            String(data.id) ===
            String(lastId)
        ) {

            return;

        }


        /* =================================================
           DONATE MỚI
        ================================================= */

        lastId =
            String(data.id);


        console.log(
            "DONATE MỚI:",
            data
        );


        showDonation(

            data.amount,

            data.content

        );


    } catch (error) {

        console.log(
            "Không thể kiểm tra donate:",
            error
        );

    }

}


/* =========================================================
   KIỂM TRA MỖI 1 GIÂY
========================================================= */

setInterval(
    checkDonation,
    1000
);


/* =========================================================
   CHẠY NGAY LẦN ĐẦU
========================================================= */

checkDonation();


/* =========================================================
   CHẾ ĐỘ TEST
=========================================================

   Mở:

   /overlay?test=1

   để test popup mà không cần donate thật.
========================================================= */

const urlParams =
    new URLSearchParams(
        window.location.search
    );


const testMode =
    urlParams.get("test") === "1";


if (testMode) {

    setTimeout(() => {

        showDonation(

            50000,

            "Test donate - Anh Hùng Rơm ❤️"

        );

    }, 1500);

}

</script>


</body>

</html>

    `);

});


/* =========================================================
   API CHO OVERLAY
========================================================= */

app.get("/api/donation", (req, res) => {

    res.json(
        latestDonation || {}
    );

});


/* =========================================================
   SEPAY WEBHOOK
========================================================= */

app.post(

    "/webhook/sepay",

    express.raw({
        type: "*/*"
    }),

    (req, res) => {

        try {

            /* =================================================
               ĐỌC BODY
            ================================================= */

            const body =
                req.body.toString("utf8");


            if (!body) {

                return res.status(400).json({

                    success: false,

                    message: "Empty body"

                });

            }


            /* =================================================
               LẤY SIGNATURE
            ================================================= */

            const signature =
                req.headers[
                    "x-sepay-signature"
                ] || "";


            /* =================================================
               LẤY TIMESTAMP
            ================================================= */

            const timestamp =
                Number(
                    req.headers[
                        "x-sepay-timestamp"
                    ] || 0
                );


            /* =================================================
               SECRET
            ================================================= */

            const secret =
                process.env.SEPAY_WEBHOOK_SECRET;


            if (!secret) {

                console.error(
                    "Missing SEPAY_WEBHOOK_SECRET"
                );


                return res.status(500).json({

                    success: false,

                    message:
                        "Server configuration error"

                });

            }


            /* =================================================
               KIỂM TRA TIMESTAMP

               Cho phép chênh lệch tối đa 5 phút.
            ================================================= */

            if (

                !timestamp ||

                Math.abs(
                    Date.now() / 1000 -
                    timestamp
                ) > 300

            ) {

                console.log(
                    "Request expired"
                );


                return res.status(401).json({

                    success: false,

                    message:
                        "Request expired"

                });

            }


            /* =================================================
               TẠO CHỮ KÝ
            ================================================= */

            const expected =

                "sha256=" +

                crypto

                    .createHmac(
                        "sha256",
                        secret
                    )

                    .update(
                        `${timestamp}.${body}`
                    )

                    .digest("hex");


            /* =================================================
               SO SÁNH CHỮ KÝ
            ================================================= */

            const receivedBuffer =
                Buffer.from(signature);


            const expectedBuffer =
                Buffer.from(expected);


            if (

                receivedBuffer.length !==
                    expectedBuffer.length ||

                !crypto.timingSafeEqual(

                    receivedBuffer,

                    expectedBuffer

                )

            ) {

                console.log(
                    "Invalid SePay signature"
                );


                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid signature"

                });

            }


            /* =================================================
               ĐỌC JSON
            ================================================= */

            const data =
                JSON.parse(body);


            /* =================================================
               LOG
            ================================================= */

            console.log(
                "================================"
            );

            console.log(
                "       SEPAY WEBHOOK"
            );

            console.log(
                "================================"
            );


            console.log(
                "ID:",
                data.id
            );


            console.log(
                "Amount:",
                data.transferAmount
            );


            console.log(
                "Content:",
                data.content
            );


            console.log(
                "Type:",
                data.transferType
            );


            console.log(
                "Gateway:",
                data.gateway
            );


            console.log(
                "Account:",
                data.accountNumber
            );


            /* =================================================
               LƯU DONATE
            ================================================= */

            latestDonation = {

                id:
                    String(data.id),

                amount:
                    Number(
                        data.transferAmount
                    ) || 0,

                content:
                    data.content ||
                    "Cảm ơn bạn ❤️",

                gateway:
                    data.gateway ||
                    "",

                accountNumber:
                    data.accountNumber ||
                    "",

                transferType:
                    data.transferType ||
                    "",

                time:
                    new Date().toISOString()

            };


            console.log(
                "================================"
            );

            console.log(
                "DONATE ĐÃ ĐƯỢC LƯU:"
            );

            console.log(
                latestDonation
            );

            console.log(
                "================================"
            );


            /* =================================================
               TRẢ KẾT QUẢ CHO SEPAY
            ================================================= */

            return res.status(200).json({

                success: true

            });

        }


        catch (error) {

            console.error(
                "Webhook error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Internal server error"

            });

        }

    }

);


/* =========================================================
   START SERVER
========================================================= */

const PORT =
    process.env.PORT || 3000;


app.listen(

    PORT,

    "0.0.0.0",

    () => {

        console.log(
            `Server running on port ${PORT}`
        );

    }

);
