?:::
```javascript
require("dotenv").config();

const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const BOT_NAME = "DENEX MINI BOT";
const OWNER_NAME = "Deneth Anujaya";

const rents = new Map();

async function sendMessage(number, message) {
    const url = `https://graph.facebook.com/${process.env.GRAPH_API_VERSION}/${process.env.PHONE_NUMBER_ID}/messages`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${process.env.WHATSAPP_TOKEN}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            messaging_product: "whatsapp",
            to: number,
            type: "text",
            text: { body: message }
        })
    });

    return response.json();
}

app.get("/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (
        mode === "subscribe" &&
        token === process.env.VERIFY_TOKEN
    ) {
        return res.status(200).send(challenge);
    }

    res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
    res.sendStatus(200);

    try {
        const entry = req.body.entry?.[0];
        const changes = entry?.changes?.[0];
        const messages = changes?.value?.messages;

        if (!messages) return;

        for (const msg of messages) {
            if (msg.type !== "text") continue;

            const number = msg.from;
            const command = msg.text.body.trim().toLowerCase();

            if (command === ".menu") {
                await sendMessage(number,
`🐉 ${BOT_NAME}

╭━━━「 MAIN MENU 」━━━╮
┃
┃ .menu
┃ .ping
┃ .owner
┃ .rent
┃ .rentlist
┃ .rentover
┃
╰━━━━━━━━━━━━━━━━━━╯

Owner: ${OWNER_NAME}`);
            }

            else if (command === ".ping") {
                await sendMessage(number, "🏓 DENEX MINI BOT is Online!");
            }

            else if (command === ".owner") {
                await sendMessage(number,
`👑 BOT OWNER

Name: ${OWNER_NAME}
Bot: ${BOT_NAME}`);
            }

            else if (command === ".rent") {
                await sendMessage(number,
"💎 DENEX RENT SYSTEM\n\nRental information සඳහා Owner සම්බන්ධ කරගන්න.");
            }

            else if (command === ".rentlist") {
                const list = [...rents.keys()];

                await sendMessage(number,
                    list.length
                    ? "📋 ACTIVE RENT LIST\n" + list.join("\n")
                    : "📋 දැනට Active Rentals නැත."
                );
            }

            else if (command === ".rentover") {
                await sendMessage(number,
"⚠️ Rent එක අවසන් කිරීමට Owner Authorization අවශ්‍යයි.");
            }
        }
    } catch (error) {
        console.error("Bot Error:", error);
    }
});

app.get("/", (req, res) => {
    res.send(`${BOT_NAME} is Running!`);
});

app.listen(PORT, () => {
    console.log(`${BOT_NAME} Started on Port ${PORT}`);
});
```
