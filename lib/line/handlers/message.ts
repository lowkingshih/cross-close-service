import { WebhookEvent, MessageEvent, TextEventMessage } from "@line/bot-sdk";
import { handleBibleQuery, isBibleQuery } from "./bible";
import { handleServiceQuery, isServiceQuery } from "./service";
import { handleBindCommand, isBindCommand } from "./binding";
import { handleHelpCommand, isHelpCommand } from "./help";
import { replyText } from "../client";

export async function handleEvent(event: WebhookEvent): Promise<void> {
  if (event.type !== "message" || event.message.type !== "text") {
    return;
  }

  const messageEvent = event as MessageEvent;
  const textMessage = event.message as TextEventMessage;
  const text = textMessage.text.trim();
  const userId = event.source.userId;
  const replyToken = messageEvent.replyToken;

  if (!userId || !replyToken) {
    return;
  }

  try {
    if (isHelpCommand(text)) {
      await handleHelpCommand(replyToken);
    } else if (isBindCommand(text)) {
      await handleBindCommand(replyToken, userId, text);
    } else if (isServiceQuery(text)) {
      await handleServiceQuery(replyToken, userId);
    } else if (isBibleQuery(text)) {
      await handleBibleQuery(replyToken, text);
    }
  } catch (error) {
    console.error("Error handling message:", error);
    await replyText(replyToken, "處理訊息時發生錯誤，請稍後再試。");
  }
}
