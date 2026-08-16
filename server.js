const express = require("express");
const crypto = require("crypto");

const app = express();

/* =========================
   LƯU DONATE GẦN NHẤT
========================= */

let latestDonation = null;

/* =========================
   TRANG KIỂM TRA SERVER
========================= */

app.get("/", (req, res) => {
    res.send("SePay Webhook + TikTok Donate Overlay đang hoạt động!");
});

/* =========================
   OVERLAY CHO OBS
========================= */

app.get("/overlay", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">

<style>

html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: transparent;
    font-family: Arial, sans-serif;
}

#popup {
    position: absolute;

    left: 50%;
    top: 15%;

    transform: translateX(-50%) scale(0);

    min-width: 650px;

    padding: 25px 40px;

    text-align: center;

    background: rgba(0,0,0,0.85);

    border: 3px solid #00ff66;

    border-radius: 20px;

    box-shadow:
        0 0 20px #00ff66,
        0 0 50px rgba(0,255,100,0.5);

    color: white;

    opacity: 0;

    transition:
        transform 0.4s ease,
        opacity 0.4s ease;
}

#popup.show {
    transform: translateX(-50%) scale(1);
    opacity: 1;
}

.title {
    font-size: 32px;
    font-weight: bold;
    color: #ffd700;

    margin-bottom: 10px;
}

.amount {
    font-size: 42px;
    font-weight: bold;
    color: #00ff55;

    margin-bottom: 10px;

    text-shadow: 0 0 10px #00ff55;
}

.content {
    font-size: 25px;
    color: white;
}

</style>
</head>

<body>

<div id="popup">

    <div class="title">
        💰 CẢM ƠN BẠN ĐÃ DONATE 💰
    </div>

    <div id="amount" class="amount">
        0đ
    </div>

    <div id="content" class="content">
        Cảm ơn bạn rất nhiều ❤️
    </div>

</div>

<script>

let lastId = null;

async function checkDonation() {

    try {

        const response = await fetch("/api/donation");

        const data = await response.json();

        if (!data || !data.id) {
            return;
        }

        // Không hiển thị lại giao dịch cũ
        if (data.id === lastId) {
            return;
        }

        lastId = data.id;

        document.getElementById("amount").innerText =
            Number(data.amount).toLocaleString("vi-VN") + "đ";

        document.getElementById("content").innerText =
            data.content || "Cảm ơn bạn rất nhiều ❤️";

        const popup = document.getElementById("popup");

        popup.classList.add("show");

        // Hiện popup 7 giây
        setTimeout(() => {
            popup.classList.remove("show");
        }, 7000);

    } catch (error) {

        console.log("Không thể kiểm tra donate:", error);

    }

}

// kiểm tra mỗi 1 giây
setInterval(checkDonation, 1000);

</script>

</body>
</html>
    `);
});

/* =========================
   API CHO OVERLAY
========================= */

app.get("/api/donation", (req, res) => {

    res.json(latestDonation || {});

});

/* =========================
   SEPAY WEBHOOK
========================= */

app.post(
    "/webhook/sepay",
    express.raw({ type: "*/*" }),
    (req, res) => {

        try {

            const body = req.body.toString("utf8");

            if (!body) {
                return res.status(400).json({
                    success: false,
                    message: "Empty body"
                });
            }

            const signature =
                req.headers["x-sepay-signature"] || "";

            const timestamp =
                Number(req.headers["x-sepay-timestamp"] || 0);

            const secret =
                process.env.SEPAY_WEBHOOK_SECRET;

            if (!secret) {

                console.error(
                    "Missing SEPAY_WEBHOOK_SECRET"
                );

                return res.status(500).json({
                    success: false,
                    message: "Server configuration error"
                });

            }

            /* =========================
               KIỂM TRA TIMESTAMP
            ========================= */

            if (
                !timestamp ||
                Math.abs(Date.now() / 1000 - timestamp) > 300
            ) {

                return res.status(401).json({
                    success: false,
                    message: "Request expired"
                });

            }

            /* =========================
               XÁC THỰC CHỮ KÝ SEPAY
            ========================= */

            const expected =
                "sha256=" +
                crypto
                    .createHmac("sha256", secret)
                    .update(`${timestamp}.${body}`)
                    .digest("hex");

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
                    message: "Invalid signature"
                });

            }

            /* =========================
               ĐỌC DỮ LIỆU GIAO DỊCH
            ========================= */

            const data = JSON.parse(body);

            console.log("=== SEPAY WEBHOOK ===");

            console.log("ID:", data.id);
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

            /* =========================
               LƯU DONATE
            ========================= */

            latestDonation = {

                id: String(data.id),

                amount:
                    Number(data.transferAmount) || 0,

                content:
                    data.content || "Cảm ơn bạn ❤️",

                gateway:
                    data.gateway || "",

                time:
                    new Date().toISOString()

            };

            console.log(
                "DONATE ĐÃ ĐƯỢC LƯU:",
                latestDonation
            );

            return res.status(200).json({
                success: true
            });

        } catch (error) {

            console.error(
                "Webhook error:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });

        }

    }
);

/* =========================
   START SERVER
========================= */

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
