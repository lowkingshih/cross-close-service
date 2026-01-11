import { replyText } from "../client";
import { parseBibleReference, queryBible } from "@/lib/bible/api";

const BIBLE_PATTERN = /^(?:\/bible\s+)?[一-龥a-zA-Z]+\s*\d+:\d+(?:-\d+)?$/;

export function isBibleQuery(text: string): boolean {
  return BIBLE_PATTERN.test(text.trim());
}

export async function handleBibleQuery(
  replyToken: string,
  text: string
): Promise<void> {
  const reference = parseBibleReference(text);

  if (!reference) {
    await replyText(
      replyToken,
      "抱歉，無法辨識這個經文格式。\n請使用如「創世記1:1」或「創1:1」的格式。"
    );
    return;
  }

  const result = await queryBible(reference);

  if (!result) {
    await replyText(
      replyToken,
      "找不到這段經文，請確認書卷名稱和章節是否正確。"
    );
    return;
  }

  await replyText(
    replyToken,
    `📖 ${result.bookName} ${result.chapter}:${result.verse}（和合本）\n\n${result.text}`
  );
}
