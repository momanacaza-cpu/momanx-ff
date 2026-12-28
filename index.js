const express = require('express');
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8080;
const NOW = Math.floor(Date.now() / 1000);
const FIFTEEN_DAYS = NOW + (15 * 86400);

app.all(['/version', '/check', '/serverinfo', '/GetServerInfo'], (req, res) => {
  res.json({ status: 0, maintenance: false, server_url: `https://${req.headers.host}` });
});

app.all(['/MajorLogin', '/login', '/guest/register', '/oauth/*'], (req, res) => {
  res.json({
    status: 0, account_id: 1000847306, nickname: "MOMANX",
    region: "ME", level: 70, diamonds: 999999, gold: 999999, token: "MOMANX_2022"
  });
});

app.all(['/elitepass', '/GetElitePassInfo', '/missions', '/GetMissionList'], (req, res) => {
  res.json({
    status: 0, season_id: 25, badges: 0, is_unlocked: true,
    start_time: NOW, end_time: FIFTEEN_DAYS
  });
});

app.use((req, res) => res.status(200).json({ status: 0 }));
app.listen(PORT, () => console.log('Running on', PORT));
