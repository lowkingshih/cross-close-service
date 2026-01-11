import { prisma } from "@/lib/db";
import LogTable from "@/components/admin/log-table";

export default async function LogsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const status = params.status;
  const pageSize = 20;

  const where = status ? { status } : {};

  const [logs, total] = await Promise.all([
    prisma.reminderLog.findMany({
      where,
      include: { user: true },
      orderBy: { sentAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.reminderLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">發送紀錄</h1>

      <div className="flex gap-2">
        <FilterButton href="/admin/logs" active={!status}>
          全部
        </FilterButton>
        <FilterButton href="/admin/logs?status=success" active={status === "success"}>
          成功
        </FilterButton>
        <FilterButton href="/admin/logs?status=failed" active={status === "failed"}>
          失敗
        </FilterButton>
      </div>

      <div className="bg-white rounded-lg shadow">
        <LogTable logs={logs} />
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`/admin/logs?page=${p}${status ? `&status=${status}` : ""}`}
              className={`px-3 py-1 rounded ${
                p === page
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterButton({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className={`px-4 py-2 rounded-md text-sm ${
        active
          ? "bg-blue-600 text-white"
          : "bg-gray-200 hover:bg-gray-300 text-gray-700"
      }`}
    >
      {children}
    </a>
  );
}
