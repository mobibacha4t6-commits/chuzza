import { makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } from "@whiskeysockets/baileys";
import pino from "pino";
import express from "express";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send(`
  <html><head><title>CHUUZA-MD PAIRING</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>body{background:#0b141a;color:white;font-family:sans-serif;text-align:center;padding:30px}input{padding:12px;width:80%;border-radius:10px;border:none;margin:10px}button{padding:12px 25px;background:#25D366;border:none;border-radius:10px;font-weight:bold}</style>
  </head><body>
  <h1>🔥 CHUUZA-MD 🔥</h1>
  <h3>Pairing Site</h3>
  <p>Apna Number Likho (92 ke sath)</p>
  <form method="POST" action="/pair">
  <input name="number" placeholder="9233358102352" required><br>
  <button>Get Pairing Code</button>
  </form></body></html>`);
});

app.post("/pair", async (req, res) => {
  let num = req.body.number.replace(/[^0-9]/g, "");
  try {
    const { state, saveCreds } = await useMultiFileAuthState("./session-" + num);
    const { version } = await fetchLatestBaileysVersion();
    const sock = makeWASocket({ version, auth: state, logger: pino({ level: "silent" }), printQRInTerminal: false, browser: ["CHUUZA-MD", "Chrome", "1.0"] });
    sock.ev.on("creds.update", saveCreds);
    if (!sock.authState.creds.registered) {
      let code = await sock.requestPairingCode(num);
      return res.send(`<body style="background:#0b141a;color:white;text-align:center;font-family:sans-serif;padding:40px"><h2>Tumhara Code:</h2><h1 style="font-size:45px;color:#25D366">${code}</h1><p>WhatsApp > Linked Devices > Link with phone number me ye code dalo</p><p>Linked Devices me naam aayega: CHUUZA-MD</p><a href="/" style="color:white">Wapis Jao</a></body>`);
    } else {
      return res.send("Pehle se connected hai!");
    }
  } catch (e) { res.send("Error: " + e.message); }
});

app.listen(PORT, () => console.log("CHUUZA Pairing chal rahi hai: " + PORT));
