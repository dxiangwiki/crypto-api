# crypto-api

AES-128-CBC 加解密 HTTP 服务，运行在阿里云函数计算（Web 函数 / 自定义运行时），附一个可直接部署到 Pages 的测试前端。

## 目录结构

| 文件 | 用途 |
| --- | --- |
| `index.js` | 函数计算上的 Express 服务，提供 `/encrypt`、`/decrypt` |
| `package.json` | 依赖与启动脚本（`npm start` → `node index.js`） |
| `index.html` | 单文件测试台，本身就是一个可部署的 Pages 站点 |
| `.gitignore` | 忽略 `node_modules` 等 |

## 接口

基础地址：`https://crypto-api-uuluxombfz.cn-hangzhou.fcapp.run`

### `GET /`

健康检查，返回纯文本 `ok`。浏览器能打开看到 `ok`，就说明函数已正常运行。

### `POST /encrypt`

请求：

```json
{ "data": "hello" }
```

响应：

```json
{ "result": "39b071b5bf699723ef33a644741bfa31" }
```

### `POST /decrypt`

请求：

```json
{ "data": "39b071b5bf699723ef33a644741bfa31" }
```

响应：

```json
{ "result": "hello" }
```

命令行自测：

```bash
curl -X POST https://crypto-api-uuluxombfz.cn-hangzhou.fcapp.run/encrypt \
  -H "Content-Type: application/json" \
  -d '{"data":"hello"}'
```

参数说明：

- 请求字段固定为 `data`，字符串或数字都行，服务端会统一转成字符串；
- 只接受 `POST`，用浏览器直接访问 `/encrypt` 会得到 404，这是正常的；
- 缺少 `data`、密文格式非法时返回 `400` 和 `{ "msg": "..." }`。

## 部署到函数计算

1. 函数类型选 **Web 函数**、自定义运行时 Node.js；
2. 启动命令填 `node index.js`（或 `npm start`），监听端口 `9000`；
3. 上传代码包前先在本地执行 `npm install express`，包内必须带 `node_modules`，否则启动会报模块找不到；
4. 触发器认证方式设为「无需认证」；
5. 部署完成后用浏览器访问根地址，返回 `ok` 即成功。

## 部署到 Pages

`index.html` 是纯静态单文件，没有构建步骤。

- **Cloudflare Pages**：连接本仓库，构建命令留空，输出目录填 `/`；
- **GitHub Pages**：仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/`。

打开站点后：

1. 「接口地址」填函数域名，点「连通性检查」，返回 `连通正常：根路径返回 ok` 就通了；
2. 输入明文点「加密 →」，密文出现在下方；
3. 点「← 解密」验证能否还原成原文。

## 跨域说明

服务端已放开 `Access-Control-Allow-Origin: *`，并处理了 `OPTIONS` 预检。前端 `fetch` **不要**带 `credentials: 'include'`——函数计算网关同时会返回 `Allow-Credentials: true`，与 `Allow-Origin: *` 叠加时浏览器会直接判定跨域失败。

## 注意

`SECRET_KEY` 与 `IV` 是演示用的固定值（各 16 字节，对应 AES-128-CBC）。仅用于学习和靶场环境；真实业务请改为从环境变量读取，并且不要把密钥提交到仓库。
