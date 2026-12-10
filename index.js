const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false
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

    if (!msg?.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;
    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text || "";

    if (text === ".menu") {
      await sock.sendMessage(from, {
        text: "🐉 DENEX MINI BOT\n\n.menu\n.ping\n.owner\n.rent\n.rentlist\n.rentover"
      });
    }

    if (text === ".ping") {
      await sock.sendMessage(from, {
        text: "🏓 DENEX MINI BOT ONLINE!"
      });
    }

    if (text === ".owner") {
      await sock.sendMessage(from, {
        text: "👑 Owner: Deneth Anujaya"
      });
    }
  });
}

startBot().catch(console.error);
