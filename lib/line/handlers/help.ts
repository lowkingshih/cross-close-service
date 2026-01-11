import { replyText } from "../client";

const HELP_KEYWORDS = ["/help", "幫助", "?", "？"];

export function isHelpCommand(text: string): boolean {
  return HELP_KEYWORDS.includes(text);
}

export async function handleHelpCommand(replyToken: string): Promise<void> {
  const helpText = `📚 指令說明

📖 經文查詢
• 直接輸入經文，如：創世記1:1
• 或使用 /bible 創1:1
• 支援範圍查詢，如：詩篇23:1-6

📋 服事相關
• 我的服事 - 查詢你的服事排程
• /綁定 <名字> - 綁定你的名字

💡 提示
• 經文支援簡寫，如「創」代表「創世記」
• 服事提醒會在 7天、3天、1天前自動發送`;

  await replyText(replyToken, helpText);
}
