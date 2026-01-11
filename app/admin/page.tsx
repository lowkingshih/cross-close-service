import { prisma } from "@/lib/db";
import {
  getServiceSchedule,
  findUserServices,
  formatDate,
  getDayOfWeek,
} from "@/lib/services/service-schedule";

export default async function DashboardPage() {
  const [userCount, todaySuccess, todayFailed, recentLogs] = await Promise.all([
    prisma.userBinding.count(),
    prisma.reminderLog.count({
      where: {
        status: "success",
        sentAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.reminderLog.count({
      where: {
        status: "failed",
        sentAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.reminderLog.findMany({
      take: 5,
      orderBy: { sentAt: "desc" },
      include: { user: true },
    }),
  ]);

  const schedule = await getServiceSchedule();
  const bindings = await prisma.userBinding.findMany();

  const upcomingServices: { date: Date; dateStr: string; services: { name: string; types: string[] }[] }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const twoWeeksLater = new Date(today);
  twoWeeksLater.setDate(twoWeeksLater.getDate() + 14);

  for (const binding of bindings) {
    const services = findUserServices(schedule, binding.name);
    for (const service of services) {
      if (service.date >= today && service.date <= twoWeeksLater) {
        const existing = upcomingServices.find(
          (s) => s.dateStr === service.dateStr
        );
        if (existing) {
          existing.services.push({ name: binding.name, types: service.types });
        } else {
          upcomingServices.push({
            date: service.date,
            dateStr: service.dateStr,
            services: [{ name: binding.name, types: service.types }],
          });
        }
      }
    }
  }

  upcomingServices.sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="已綁定用戶" value={userCount} />
        <StatCard title="今日成功發送" value={todaySuccess} color="green" />
        <StatCard title="今日失敗" value={todayFailed} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">近期服事（未來 2 週）</h2>
          {upcomingServices.length === 0 ? (
            <p className="text-gray-500">沒有已綁定用戶的近期服事</p>
          ) : (
            <div className="space-y-3">
              {upcomingServices.slice(0, 5).map((item) => (
                <div key={item.dateStr} className="border-b pb-2">
                  <div className="font-medium">
                    {formatDate(item.date)}（{getDayOfWeek(item.date)}）
                  </div>
                  <div className="text-sm text-gray-600">
                    {item.services.map((s) => (
                      <div key={s.name}>
                        {s.name}：{s.types.join("、")}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">最近發送紀錄</h2>
          {recentLogs.length === 0 ? (
            <p className="text-gray-500">尚無發送紀錄</p>
          ) : (
            <div className="space-y-2">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span>
                    {log.user.name} - {log.serviceType}
                  </span>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      log.status === "success"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {log.status === "success" ? "成功" : "失敗"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  color = "blue",
}: {
  title: string;
  value: number;
  color?: "blue" | "green" | "red";
}) {
  const colorClasses = {
    blue: "text-blue-600",
    green: "text-green-600",
    red: "text-red-600",
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`text-3xl font-bold ${colorClasses[color]}`}>{value}</p>
    </div>
  );
}
