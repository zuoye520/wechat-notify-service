import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const OPENCLAW_API_URL = process.env.OPENCLAW_API_URL || 'http://127.0.0.1:8080/api/v1/channels/openclaw-weixin';
const OPENCLAW_BOT_TOKEN = process.env.OPENCLAW_BOT_TOKEN;

const headers = {
  'Content-Type': 'application/json',
  ...(OPENCLAW_BOT_TOKEN && { 'Authorization': `Bearer ${OPENCLAW_BOT_TOKEN}` }),
};

console.log("正在监听微信消息... 请让目标用户给您发一条微信消息。");
console.log("收到消息后，这里会打印出对方的 user_id (微信ID)。\n");

async function pollUpdates(cursor = "") {
  try {
    const response = await axios.post(`${OPENCLAW_API_URL}/getupdates`, {
      get_updates_buf: cursor
    }, { headers });

    const data = response.data;
    
    if (data.msgs && data.msgs.length > 0) {
      for (const msg of data.msgs) {
        // 如果是从别人发来的消息
        if (msg.from_user_id) {
          console.log(`[收到新消息]`);
          console.log(`- 对方 user_id: ${msg.from_user_id}`);
          
          if (msg.item_list && msg.item_list.length > 0) {
            const content = msg.item_list[0].text_item ? msg.item_list[0].text_item.text : '[非文本消息]';
            console.log(`- 消息内容: ${content}\n`);
          }
        }
      }
    }

    // 继续下一轮长轮询
    const nextCursor = data.get_updates_buf || cursor;
    setTimeout(() => pollUpdates(nextCursor), 1000);
    
  } catch (error) {
    console.error("轮询失败:", error.message);
    console.log("5秒后重试...");
    setTimeout(() => pollUpdates(cursor), 5000);
  }
}

// 开始轮询
pollUpdates();
