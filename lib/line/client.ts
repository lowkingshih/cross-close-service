import { Client, TextMessage } from "@line/bot-sdk";

let _client: Client | null = null;

function getClient(): Client {
  if (!_client) {
    _client = new Client({
      channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN!,
      channelSecret: process.env.LINE_CHANNEL_SECRET!,
    });
  }
  return _client;
}

export async function replyText(replyToken: string, text: string) {
  const message: TextMessage = { type: "text", text };
  return getClient().replyMessage(replyToken, message);
}

export async function pushText(userId: string, text: string) {
  const message: TextMessage = { type: "text", text };
  return getClient().pushMessage(userId, message);
}
