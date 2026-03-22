import express from 'express';
import dotenv from 'dotenv';
import { sendMessage } from './openclaw-service.js';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.post('/notify', async (req, res) => {
  const { to_user_id, content } = req.body;

  if (!to_user_id || !content) {
    return res.status(400).json({ error: 'Missing to_user_id or content' });
  }

  try {
    const result = await sendMessage(to_user_id, content);
    return res.status(200).json({ success: true, message: 'Notification sent', data: result });
  } catch (error) {
    console.error('Failed to send message:', error.message);
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`WeChat Notification Service listening on port ${PORT}`);
});
