import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import pino from 'pino';
import { askGrok } from './grok.js';

let qrCodeData = null;
let botStatus = 'disconnected';

export function getQR() { return qrCodeData; }
export function getStatus() { return botStatus; }

export async function startWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: ['Chrome (Linux)', '', ''],
    connectTimeoutMs: 60000,
    retryRequestDelayMs: 2000,
  });

  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      qrCodeData = qr;
      botStatus = 'qr_ready';
      console.log('✅ QR Code جاهز — افتح الداشبورد على http://localhost:3000');
    }

    if (connection === 'open') {
      botStatus = 'connected';
      qrCodeData = null;
      console.log('✅ واتساب اتوصل!');
    }

    if (connection === 'close') {
      botStatus = 'disconnected';
      const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode;
      console.log('❌ الاتصال اتقطع، كود:', statusCode);
      if (statusCode !== DisconnectReason.loggedOut) {
        setTimeout(() => startWhatsApp(), 5000);
      }
    }
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text;

    if (!text) return;

    const sender = msg.key.remoteJid;
    console.log(`📩 رسالة من ${sender}: ${text}`);

    try {
      const reply = await askGrok(text);
      await sock.sendMessage(sender, { text: reply });
      console.log(`📤 الرد: ${reply}`);
    } catch (err) {
      console.error('❌ خطأ في Grok:', err.message);
      await sock.sendMessage(sender, { text: '❌ حصل خطأ، جرب تاني.' });
    }
  });
}