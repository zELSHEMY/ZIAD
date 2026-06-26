async function fetchStatus() {
  const res = await fetch('/api/status');
  const data = await res.json();

  document.getElementById('status').textContent = data.status;

  const img = document.getElementById('qr-img');
  const msg = document.getElementById('qr-msg');

  if (data.status === 'qr_ready' && data.qr) {
    img.src = data.qr;
    img.style.display = 'block';
    msg.textContent = 'امسح الكود ده بواتساب';
  } else if (data.status === 'connected') {
    img.style.display = 'none';
    msg.textContent = '✅ البوت شغال!';
  } else {
    msg.textContent = '⏳ جاري الاتصال...';
  }
}

fetchStatus();
setInterval(fetchStatus, 3000);