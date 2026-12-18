import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "@whiskeysockets/baileys"
import pino from "pino"

const PHONE = "923358102352"

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState("session")
  const sock = makeWASocket({
    logger: pino({ level: "silent" }),
    auth: state,
    printQRInTerminal: false
  })

  sock.ev.on("creds.update", saveCreds)

  if (!state.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(PHONE)
        console.log("PAIRING CODE: " + code)
      } catch (e) {
        console.log("Pairing Error: ", e)
      }
    }, 3000)
  }

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update
    if (connection === "open") {
      console.log("CHUUZA-MD CONNECTED ✅")
    }
    if (connection === "close") {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      if (shouldReconnect) start()
    }
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const m = messages[0]
    if (!m.message || m.key.fromMe) return
    const text = m.message.conversation || m.message.extendedTextMessage?.text || ""
    const jid = m.key.remoteJid

    if (text === ".ping") {
      await sock.sendMessage(jid, { text: "Pong! CHUUZA-MD is Alive ✅" })
    }
    if (text === ".menu") {
      await sock.sendMessage(jid, { text: "CHUUZA-MD MENU\n\n.ping - Check Bot\n.menu - Menu\n\nMade by CHUUZA ❤️" })
    }
  })
}
start()
