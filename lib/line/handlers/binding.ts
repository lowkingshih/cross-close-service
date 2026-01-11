import { replyText } from "../client";
import { prisma } from "@/lib/db";
import { getServiceSchedule, findNameInSchedule } from "@/lib/services/service-schedule";

const BIND_PATTERN = /^\/(?:綁定|bind)\s+(.+)$/;

export function isBindCommand(text: string): boolean {
  return text.startsWith("/綁定") || text.startsWith("/bind");
}

export async function handleBindCommand(
  replyToken: string,
  userId: string,
  text: string
): Promise<void> {
  const match = text.match(BIND_PATTERN);

  if (!match) {
    await replyText(
      replyToken,
      "請輸入要綁定的名字\n例如：/綁定 王小明"
    );
    return;
  }

  const name = match[1].trim();

  const schedule = await getServiceSchedule();
  const nameExists = findNameInSchedule(schedule, name);

  if (!nameExists) {
    await replyText(
      replyToken,
      `❌ 找不到「${name}」\n\n請確認名字是否與服事表上的名字完全相同。`
    );
    return;
  }

  const existing = await prisma.userBinding.findUnique({
    where: { lineUserId: userId },
  });

  if (existing) {
    await prisma.userBinding.update({
      where: { lineUserId: userId },
      data: { name },
    });

    await replyText(
      replyToken,
      `✅ 已更新綁定！\n\n你的帳號已更新綁定為「${name}」`
    );
    return;
  }

  await prisma.userBinding.create({
    data: { lineUserId: userId, name },
  });

  await replyText(
    replyToken,
    `✅ 綁定成功！\n\n已將你的帳號綁定為「${name}」\n現在你可以使用「我的服事」查詢你的服事排程了！`
  );
}
