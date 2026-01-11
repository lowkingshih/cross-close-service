import { replyText } from "../client";
import { prisma } from "@/lib/db";
import {
  getServiceSchedule,
  findUserServices,
  formatDate,
  getDayOfWeek,
} from "@/lib/services/service-schedule";

const SERVICE_KEYWORDS = ["我的服事", "查詢服事", "/service"];

export function isServiceQuery(text: string): boolean {
  return SERVICE_KEYWORDS.some((kw) => text.includes(kw));
}

export async function handleServiceQuery(
  replyToken: string,
  userId: string
): Promise<void> {
  const binding = await prisma.userBinding.findUnique({
    where: { lineUserId: userId },
  });

  if (!binding) {
    await replyText(
      replyToken,
      "❌ 你還沒有綁定名字\n\n請使用 /綁定 <你的名字> 來綁定\n例如：/綁定 王小明"
    );
    return;
  }

  const schedule = await getServiceSchedule();
  const myServices = findUserServices(schedule, binding.name);

  if (myServices.length === 0) {
    await replyText(
      replyToken,
      `📋 ${binding.name} 近期沒有服事排程`
    );
    return;
  }

  const serviceList = myServices
    .slice(0, 5)
    .map((s) => {
      const dateStr = formatDate(s.date);
      const dayOfWeek = getDayOfWeek(s.date);
      const types = s.types.join("、");
      return `• ${dateStr}（${dayOfWeek}）${types}`;
    })
    .join("\n");

  await replyText(
    replyToken,
    `📋 ${binding.name} 近期的服事：\n\n${serviceList}\n\n💡 提醒會在 7天、3天、1天前發送`
  );
}
