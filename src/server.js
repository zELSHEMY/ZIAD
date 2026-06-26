import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import QRCode from 'qrcode';
import { config } from './config/dotenv.js';
import { startWhatsApp, getQR, getStatus } from './services/whatsapp.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/status', async (req, res) => {
  const status = getStatus();
  const rawQR = getQR();
  let qrImage = null;

  if (rawQR) {
    qrImage = await QRCode.toDataURL(rawQR);
  }

  res.json({ status, qr: qrImage });
});

app.listen(config.port, () => {
  console.log(`🌐 السيرفر شغال على http://localhost:${config.port}`);
});

startWhatsApp();