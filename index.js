const express = require('express');
const crypto = require('crypto');
const app = express();
const PORT = 9000;

// 1. 跨域：必须放在所有路由之前
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// 2. 同时支持 JSON 和表单两种提交方式
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 靶场 / 学习用途：密钥直接写死。真实业务请改为环境变量读取。
const SECRET_KEY = '1234567890123456'; // 16 字节 = AES-128
const IV = '1234567890123456';

// 3. 健康检查：浏览器打开根路径看到 ok，说明服务活着
app.get('/', (req, res) => res.send('ok'));

function pickData(req) {
  const raw = req.body ? req.body.data : undefined;
  if (raw === undefined || raw === null || raw === '') return null;
  return String(raw);
}

app.post('/encrypt', (req, res) => {
  const text = pickData(req);
  if (text === null) return res.status(400).json({ msg: '缺少 data' });

  try {
    const cipher = crypto.createCipheriv('aes-128-cbc', SECRET_KEY, IV);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    res.json({ result: encrypted });
  } catch (e) {
    res.status(400).json({ msg: '加密失败', error: e.message });
  }
});

app.post('/decrypt', (req, res) => {
  const cipherText = pickData(req);
  if (cipherText === null) return res.status(400).json({ msg: '缺少 data' });

  try {
    const decipher = crypto.createDecipheriv('aes-128-cbc', SECRET_KEY, IV);
    let decrypted = decipher.update(cipherText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    res.json({ result: decrypted });
  } catch (e) {
    res.status(400).json({ msg: '解密失败，数据错误' });
  }
});

// 4. 兜底：未匹配路径也返回 JSON，不给浏览器丢 HTML 404
app.use((req, res) => res.status(404).json({ msg: 'not found', path: req.path }));

// 5. JSON 解析异常等统一返回 JSON
app.use((err, req, res, next) => {
  res.status(400).json({ msg: '请求体解析失败，检查 Content-Type 与 JSON 格式', error: err.message });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`app listening on 0.0.0.0:${PORT}`);
});
server.timeout = 0;
