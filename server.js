const express = require("express");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("SePay Webhook is running!");
});

app.post("/webhook/sepay", (req, res) => {
  console.log("=== SEPAY WEBHOOK ===");
  console.log(req.body);

  const amount = req.body.transferAmount;
  const content = req.body.content;

  console.log("Amount:", amount);
  console.log("Content:", content);

  res.status(200).json({
    success: true
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
