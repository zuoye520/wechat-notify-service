# WeChat Notification API Service

这是一个基于 Node.js、Express 和 OpenClaw (携 `@tencent-weixin/openclaw-weixin` 插件) 构建的本地微信消息通知微服务。它提供了一个简单的 HTTP 接口 (`/notify`)，允许其他业务系统通过网络请求直接向指定的微信用户发送文本通知。

## 目录
- [前提条件](#前提条件)
- [环境安装](#环境安装)
- [配置说明](#配置说明)
- [运行服务](#运行服务)
- [API 接口文档](#api-接口文档)
- [安全警示](#安全警示)

## 前提条件
- 操作系统：Windows / macOS / Linux
- 运行环境：已安装 [Node.js](https://nodejs.org/) (推荐 18.x 或以上版本)。
- 账号要求：一个准备好可以扫码登录授权的**个人微信账号**。

---

## 环境安装

1. **安装本地 Node 项目依赖**
   在项目根目录下执行：
   ```bash
   npm install
   ```

2. **安装底层依赖 OpenClaw 及相应微信插件**
   运行项目中提供的快捷安装脚本。该脚本会自动将 OpenClaw 全局安装、安装对应的微信通道插件，并设定通道模式：
   ```bash
   bash install-openclaw.sh
   ```

3. **扫码授权登录**
   运行以下命令，您的终端界面上将会生成并展示一个二维码。请打开手机微信扫码并确认登录授权：
   ```bash
   openclaw channels login --channel openclaw-weixin
   ```

4. **重启底层网关服务**
   微信授权成功后，重启 OpenClaw 网关使其生效：
   ```bash
   openclaw gateway restart
   ```

---

## 配置说明
项目依赖于根目录中的 `.env` 文件进行配置：

```properties
# Node.js API 服务运行所使用的本地端口号
PORT=3000

# OpenClaw 底层网关的监听地址 (通常为默认值，无需修改)
OPENCLAW_API_URL=http://localhost:8080/api/v1/channels/openclaw-weixin

# (可选) 针对 OpenClaw API 的身份验证 Token。如果您设置了鉴权，请将口令填在此处
OPENCLAW_BOT_TOKEN=
```

---

## 运行服务
确认环境已就绪并且 OpenClaw 在后台稳定运行后，可以启动项目通知服务：

```bash
npm start
# 等价于 node index.js
```
如果顺利，命令行会输出：`WeChat Notification Service listening on port 3000`

---

## 如何获取 user_id

使用本 API 发送消息时，必须提供目标用户的 `to_user_id`。您可以通过以下几种方式获取：

1. **直接使用微信号 (最简单)**
   如果对方在微信设置里自定义过微信号（例如 `wx_zhangsan123`），您可以直接将此微信号作为 `to_user_id` 发送。

2. **使用系统默认 wxid**
   如果对方没有自定义微信号，其底层 ID 通常以 `wxid_` 开头。

3. **使用内置监听助手抓取 (100% 准确)**
   本项目附带了一个抓取消息来源的小工具（`get-user-id.js`）。
   - 确认 OpenClaw 已登录，且在项目目录中。
   - 在终端中运行：`node get-user-id.js`
   - 让**目标用户**用微信给您现在的这个微信号**随意发送一条消息**。
   - 终端将会实时拦截并打印出该用户的真实 `user_id`，您复制此 ID 使用即可！

---

## API 接口文档

### 1. 发送消息通知 (`POST /notify`)
该接口用于触发并执行给特定微信对象发送信息的操作。

- **URL 路径**: `http://localhost:<PORT>/notify` (如: `http://localhost:3000/notify`)
- **请求方法**: `POST`
- **Content-Type**: `application/json`

**请求参数 (JSON Body):**

| 字段名 | 类型 | 必填 | 说明 |
| :-- | :-- | :-- | :-- |
| `to_user_id` | String | 是 | 接收人的唯一标识（微信号或系统识别的 wxid）。您可以发送给自己作测试。 |
| `content` | String | 是 | 想要发送的通知文字内容。 |

**请求样例:**

```json
{
  "to_user_id": "wxid_xxxxxxxxxxx22",
  "content": "系统告警：您的服务器 CPU 占用率超过 90%，请即刻处理！"
}
```

**成功响应 (200 OK):**

```json
{
  "success": true,
  "message": "Notification sent",
  "data": {
    "ret": 0,
    "msgs": []
  }
}
```

**失败响应 (400 / 500):**
```json
{
  "error": "Missing to_user_id or content"
}
```
*(或者对应的 500 服务器错误描述)*

---

## 安全警示
> [!WARNING]
> 微信官方机器风控审核极其严风。
> 1. **严禁黑灰产**: 本项目和开源插件严禁用于任何形式的批量强制营销、广告骚扰、恶意推广活动。
> 2. **封号风险**: 短时间内高频向陌生人发送消息，极易导致用来发送消息的微信号被永久封禁。
> 3. **合规适用**: 建议本方案仅用于：开发者内部微小团队服务器自检报警消息接收、小商户特定的高确定性订单出货提醒等**低频发信息**的应用场景。
