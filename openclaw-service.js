import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const OPENCLAW_API_URL = process.env.OPENCLAW_API_URL || 'http://127.0.0.1:8080/api/v1/channels/openclaw-weixin';
const OPENCLAW_BOT_TOKEN = process.env.OPENCLAW_BOT_TOKEN;

/**
 * Sends a text message to a specified WeChat user.
 * @param {string} to_user_id Target user ID
 * @param {string} text Text content to send
 */
export const sendMessage = async (to_user_id, text) => {
  const endpoint = `${OPENCLAW_API_URL}/sendmessage`;
  
  const payload = {
    msg: {
      to_user_id: to_user_id,
      item_list: [
        {
          type: 1, // Type 1 is text
          text_item: {
            text: text,
          },
        },
      ],
    },
  };

  const headers = {
    'Content-Type': 'application/json',
    ...(OPENCLAW_BOT_TOKEN && { 'Authorization': `Bearer ${OPENCLAW_BOT_TOKEN}` }),
  };

  try {
    const response = await axios.post(endpoint, payload, { headers });
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('OpenClaw API Error:', error.response.status, error.response.data);
      throw new Error(`OpenClaw responded with status ${error.response.status}: ${JSON.stringify(error.response.data)}`);
    } else {
      console.error('OpenClaw request failed:', error.message);
      throw new Error(`Failed to reach OpenClaw: ${error.message}`);
    }
  }
};
