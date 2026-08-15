const express = require("express");
const crypto = require("crypto");

const app = express();

app.get("/", (req, res) => {
    res.send("Webhook của SePay đang hoạt động!");
});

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
                console.error("Missing SEPAY_WEBHOOK_SECRET");

                return res.status(500).json({
                    success: false,
                    message: "Server configuration error"
                });
            }

            // Kiểm tra timestamp, chống request cũ/replay
            if (
                !timestamp ||
                Math.abs(Date.now() / 1000 - timestamp) > 300
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Request expired"
                });
            }

            // Tạo chữ ký giống SePay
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
                receivedBuffer.length !== expectedBuffer.length ||
                !crypto.timingSafeEqual(
                    receivedBuffer,
                    expectedBuffer
                )
            ) {
                console.log("Invalid SePay signature");

                return res.status(401).json({
                    success: false,
                    message: "Invalid signature"
                });
            }

            // Sau khi xác thực mới đọc JSON
            const data = JSON.parse(body);

            console.log("=== SEPAY WEBHOOK ===");
            console.log("ID:", data.id);
            console.log("Amount:", data.transferAmount);
            console.log("Content:", data.content);
            console.log("Type:", data.transferType);
            console.log("Gateway:", data.gateway);
            console.log("Account:", data.accountNumber);

            return res.status(200).json({
                success: true
            });

        } catch (error) {
            console.error("Webhook error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
);

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
