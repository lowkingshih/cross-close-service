import { prisma } from "@/lib/db";
import { pushText } from "@/lib/line/client";
import {
  getServiceSchedule,
  SERVICE_FIELD_NAMES,
  parseServiceDate,
  formatDate,
  getDayOfWeek,
  ServiceRecord,
} from "@/lib/services/service-schedule";

export interface ReminderResult {
  success: number;
  failed: number;
  skipped: number;
}

export async function processReminders(): Promise<ReminderResult> {
  const result: ReminderResult = { success: 0, failed: 0, skipped: 0 };

  const enabledSetting = await prisma.setting.findUnique({
    where: { key: "enabled" },
  });

  if (enabledSetting?.value !== "true") {
    console.log("Reminders disabled");
    return result;
  }

  const daysSetting = await prisma.setting.findUnique({
    where: { key: "reminder_days" },
  });
  const reminderDays = daysSetting?.value.split(",").map(Number) || [7, 3, 1];

  const schedule = await getServiceSchedule();
  const bindings = await prisma.userBinding.findMany();
  const bindingMap = new Map(bindings.map((b) => [b.name, b]));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const serviceFields = Object.keys(SERVICE_FIELD_NAMES);

  for (const record of schedule) {
    const serviceDate = parseServiceDate(record.date);
    if (!serviceDate) continue;

    const daysUntil = Math.ceil(
      (serviceDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (!reminderDays.includes(daysUntil)) {
      continue;
    }

    for (const field of serviceFields) {
      const value = record[field as keyof ServiceRecord];
      if (typeof value !== "string" || !value) continue;

      const names = value.split(",").map((n) => n.trim()).filter(Boolean);
      const displayName = SERVICE_FIELD_NAMES[field];

      for (const name of names) {
        const binding = bindingMap.get(name);
        if (!binding) continue;

        const existing = await prisma.reminderLog.findFirst({
          where: {
            userId: binding.id,
            serviceDate,
            serviceType: displayName,
            daysBefore: daysUntil,
            status: "success",
          },
        });

        if (existing) {
          result.skipped++;
          continue;
        }

        try {
          await sendReminder(
            binding.lineUserId,
            binding.name,
            serviceDate,
            displayName,
            daysUntil
          );

          await prisma.reminderLog.create({
            data: {
              userId: binding.id,
              serviceDate,
              serviceType: displayName,
              daysBefore: daysUntil,
              status: "success",
            },
          });
          result.success++;
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";

          await prisma.reminderLog.create({
            data: {
              userId: binding.id,
              serviceDate,
              serviceType: displayName,
              daysBefore: daysUntil,
              status: "failed",
              errorMessage,
            },
          });
          result.failed++;
        }
      }
    }
  }

  return result;
}

async function sendReminder(
  lineUserId: string,
  name: string,
  serviceDate: Date,
  serviceType: string,
  daysBefore: number
): Promise<void> {
  const dateStr = formatDate(serviceDate);
  const dayOfWeek = getDayOfWeek(serviceDate);

  const message = `🔔 服事提醒

Hi ${name}，

你在 ${dateStr}（${dayOfWeek}）有服事：
• ${serviceType}

📍 還有 ${daysBefore} 天，請提前預備！`;

  await pushText(lineUserId, message);
}
