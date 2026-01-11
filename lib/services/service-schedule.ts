export interface ServiceRecord {
  date: string;
  speaker: string;
  worshipLeader: string;
  communion: string;
  pianist: string;
  choir1: string;
  choir2: string;
  guitar: string;
  slides: string;
  soundControl: string;
  sundaySchool1: string;
  sundaySchool2: string;
  greeter: string;
  prayer: string;
  meal: string;
  dishWashing: string;
  specialDay?: string;
  sermonScope?: string;
}

export const SERVICE_FIELD_NAMES: Record<string, string> = {
  speaker: "講員",
  worshipLeader: "敬拜主領",
  communion: "聖餐同工",
  pianist: "鋼琴",
  choir1: "詩班",
  choir2: "詩班",
  guitar: "吉他",
  slides: "投影",
  soundControl: "音控",
  sundaySchool1: "主日學",
  sundaySchool2: "主日學",
  greeter: "招待",
  prayer: "禱告",
  meal: "備餐",
  dishWashing: "洗碗",
};

const SERVICE_API_URL = "https://service.wlchurch.org.tw/api/google-sheet";

export async function getServiceSchedule(): Promise<ServiceRecord[]> {
  try {
    const response = await fetch(SERVICE_API_URL, {
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error("Failed to fetch service schedule:", error);
    return [];
  }
}

export function findNameInSchedule(
  schedule: ServiceRecord[],
  name: string
): boolean {
  const serviceFields = Object.keys(SERVICE_FIELD_NAMES);

  for (const record of schedule) {
    for (const field of serviceFields) {
      const value = record[field as keyof ServiceRecord];
      if (typeof value === "string") {
        const names = value.split(",").map((n) => n.trim());
        if (names.includes(name)) {
          return true;
        }
      }
    }
  }

  return false;
}

export interface UserService {
  date: Date;
  dateStr: string;
  types: string[];
}

export function findUserServices(
  schedule: ServiceRecord[],
  name: string
): UserService[] {
  const services: UserService[] = [];
  const serviceFields = Object.keys(SERVICE_FIELD_NAMES);

  for (const record of schedule) {
    const types: string[] = [];

    for (const field of serviceFields) {
      const value = record[field as keyof ServiceRecord];
      if (typeof value === "string") {
        const names = value.split(",").map((n) => n.trim());
        if (names.includes(name)) {
          types.push(SERVICE_FIELD_NAMES[field]);
        }
      }
    }

    if (types.length > 0) {
      const date = parseServiceDate(record.date);
      if (date && date >= new Date()) {
        services.push({
          date,
          dateStr: record.date,
          types: [...new Set(types)],
        });
      }
    }
  }

  return services.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function parseServiceDate(dateStr: string): Date | null {
  const parts = dateStr.split("/");
  if (parts.length !== 3) return null;

  const [month, day, year] = parts.map(Number);
  if (isNaN(month) || isNaN(day) || isNaN(year)) return null;

  return new Date(year, month - 1, day);
}

export function formatDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

export function getDayOfWeek(date: Date): string {
  const days = ["日", "一", "二", "三", "四", "五", "六"];
  return days[date.getDay()];
}
