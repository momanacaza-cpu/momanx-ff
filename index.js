const express = require('express');
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 8080;
const ADMIN_PASS = "MOMAN2026"; // كلمة سر لوحة التحكم الخاصة بك

// إعدادات السيرفر المركزية (تتغير مباشرة من لوحة التحكم عبر الإنترنت)
let serverConfig = {
  maintenance: false,
  region: "ME",
  version: "1.97.14",
  bannerUrl: "https://ibb.co",
  facebookUrl: "https://facebook.com",
  elitePass: { active: true, seasonId: 25, days: 15, freeDiamonds: 500 },
  modes: { classic: true, ranked: true, clashSquad: true, training: true },
  announcement: "مرحباً بكم في سيرفر PISCO & MOMAN الرسمي للشرق الأوسط!"
};

// قاعدة بيانات اللاعبين المؤقتة في الذاكرة
let users = {
  "MOMANX": { uid: 1000847306, username: "MOMANX", password: "123", diamonds: 999999, gold: 999999, level: 70, banned: false }
};

// 1. لوحة التحكم الشاملة عبر الإنترنت (/admin)
app.get('/admin', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>لوحة تحكم PISCO & MOMAN</title>
<style>
  body{font-family:sans-serif;background:#0b0f19;color:#fff;padding:16px;max-width:600px;margin:auto}
  .card{background:#151c2c;border:1px solid #26324d;border-radius:12px;padding:16px;margin-bottom:14px}
  h2{color:#00f2fe;margin-top:0} label{display:block;margin:8px 0 4px;color:#94a3b8}
  input,select{width:100%;padding:10px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;box-sizing:border-box}
  button{width:100%;padding:12px;margin-top:12px;border:none;border-radius:8px;background:linear-gradient(90deg,#00f2fe,#4facfe);color:#000;font-weight:bold;font-size:16px;cursor:pointer}
</style>
</head>
<body>
  <h2>🎛️ مركز تحكم PISCO & MOMAN</h2>
  <form method="POST" action="/admin/update">
    <div class="card">
      <h3>⚙️ إعدادات السيرفر والاتصال</h3>
      <label>كلمة سر المدير:</label><input type="password" name="pass" required placeholder="أدخل كلمة السر">
      <label>حالة الصيانة:</label>
      <select name="maintenance"><option value="false" ${!serverConfig.maintenance?'selected':''}>مفتوح للعب</option><option value="true" ${serverConfig.maintenance?'selected':''}>وضع الصيانة</option></select>
      <label>رسالة الترحيب والأخبار:</label><input type="text" name="announcement" value="${serverConfig.announcement}">
    </div>
    <div class="card">
      <h3>🎟️ الفاير باس والأحداث</h3>
      <label>تفعيل الفاير باس:</label>
      <select name="epActive"><option value="true" ${serverConfig.elitePass.active?'selected':''}>مفعّل</option><option value="false" ${!serverConfig.elitePass.active?'selected':''}>متوقف</option></select>
      <label>مدة الفاير باس (بالأيام):</label><input type="number" name="epDays" value="${serverConfig.elitePass.days}">
      <label>جواهر هدية الحدث:</label><input type="number" name="epDiamonds" value="${serverConfig.elitePass.freeDiamonds}">
    </div>
    <div class="card">
      <h3>🎮 الأوضاع المتاحة</h3>
      <label><input type="checkbox" name="classic" ${serverConfig.modes.classic?'checked':''}> باتل رويال كلاسيك</label>
      <label><input type="checkbox" name="ranked" ${serverConfig.modes.ranked?'checked':''}> مصنف (Ranked)</label>
      <label><input type="checkbox" name="clashSquad" ${serverConfig.modes.clashSquad?'checked':''}> كلاش سكواد</label>
    </div>
    <button type="submit">💾 حفظ وتطبيق التغييرات فوراً</button>
  </form>
</body></html>`);
});

app.post('/admin/update', (req, res) => {
  if (req.body.pass !== ADMIN_PASS) return res.send("<h3>❌ كلمة سر المدير غير صحيحة!</h3>");
  serverConfig.maintenance = req.body.maintenance === 'true';
  serverConfig.announcement = req.body.announcement || serverConfig.announcement;
  serverConfig.elitePass.active = req.body.epActive === 'true';
  serverConfig.elitePass.days = parseInt(req.body.epDays) || 15;
  serverConfig.elitePass.freeDiamonds = parseInt(req.body.epDiamonds) || 500;
  serverConfig.modes.classic = !!req.body.classic;
  serverConfig.modes.ranked = !!req.body.ranked;
  serverConfig.modes.clashSquad = !!req.body.clashSquad;
  res.send("<h3>✅ تم تحديث إعدادات السيرفر بنجاح! <a href='/admin'>عودة</a></h3>");
});

// 2. إنشاء حساب وتسجيل الدخول للاعبين
app.post('/api/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || users[username]) return res.json({ success: false, message: "الاسم مستعمل أو غير صالح" });
  const uid = Math.floor(100000000 + Math.random() * 900000000);
  users[username] = { uid, username, password, diamonds: serverConfig.elitePass.freeDiamonds, gold: 50000, level: 1, banned: false };
  res.json({ success: true, uid, message: "تم إنشاء الحساب بنجاح!" });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const u = users[username];
  if (!u || u.password !== password) return res.json({ success: false, message: "خطأ في البيانات" });
  if (u.banned) return res.json({ success: false, message: "الحساب محظور" });
  res.json({ success: true, status: 0, account_id: u.uid, nickname: u.username, diamonds: u.diamonds, gold: u.gold, region: serverConfig.region });
});

// 3. مسارات اللعبة العامة والفاير باس
app.all('*', (req, res) => {
  const now = Math.floor(Date.now() / 1000);
  res.json({
    status: serverConfig.maintenance ? 1 : 0,
    maintenance: serverConfig.maintenance,
    region: serverConfig.region,
    announcement: serverConfig.announcement,
    banner_url: serverConfig.bannerUrl,
    facebook_url: serverConfig.facebookUrl,
    elite_pass: {
      active: serverConfig.elitePass.active,
      season_id: serverConfig.elitePass.seasonId,
      start_time: now,
      end_time: now + (serverConfig.elitePass.days * 86400)
    },
    modes: serverConfig.modes
  });
});

app.listen(PORT, () => console.log('PISCO & MOMAN Master Server running on', PORT));
