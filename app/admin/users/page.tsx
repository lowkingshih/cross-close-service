import { prisma } from "@/lib/db";
import UserTable from "@/components/admin/user-table";

export default async function UsersPage() {
  const users = await prisma.userBinding.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { reminderLogs: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">用戶管理</h1>
      </div>

      <div className="bg-white rounded-lg shadow">
        <UserTable users={users} />
      </div>
    </div>
  );
}
