const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const P = require("pino");
const os = require("os");

const BOT_NAME = "DENEX MINI BOT";
const OWNER_NAME = "Deneth Anujaya";

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger: P({ level: "silent" }),
    printQRInTerminal: false,
    browser: ["DENEX MINI BOT", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "open") {
      console.log("DENEX MINI BOT CONNECTED!");
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        startBot();
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    const command = text.trim().toLowerCase();

    if (command === ".menu") {
      await sock.sendMessage(from, {
        text: `🐉 ${BOT_NAME}

╭━━━「 MAIN MENU 」━━━╮
┃ .menu
┃ .ping
┃ .owner
┃ .rent
┃ .rentlist
┃ .rentover
╰━━━━━━━━━━━━━━━━━━╯

👑 Owner: ${OWNER_NAME}`
      });
    }

    else if (command === ".ping") {
      const start = Date.now();

      await sock.sendMessage(from, {
        text: `🏓 DENEX MINI BOT ONLINE\n⚡ Speed: ${Date.now() - start}ms`
      });
    }

    else if (command === ".owner") {
      await sock.sendMessage(from, {
        text: `👑 BOT OWNER\n\nName: ${OWNER_NAME}\nBot: ${BOT_NAME}`
      });
    }

    else if (command === ".rent") {
      await sock.sendMessage(from, {
        text: "💎 DENEX RENT SYSTEM\n\nContact Owner for rental information."
      });
    }
  });
}

startBot().catch(console.error);
