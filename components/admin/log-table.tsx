"use client";

interface Log {
  id: string;
  serviceDate: Date;
  serviceType: string;
  daysBefore: number;
  status: string;
  errorMessage: string | null;
  sentAt: Date;
  user: {
    name: string;
  };
}

export default function LogTable({ logs }: { logs: Log[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              發送時間
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              用戶
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              服事日期
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              服事項目
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              提前天數
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              狀態
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {logs.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                尚無發送紀錄
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr key={log.id}>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(log.sentAt).toLocaleString("zh-TW")}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {log.user.name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(log.serviceDate).toLocaleDateString("zh-TW")}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {log.serviceType}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {log.daysBefore} 天前
                </td>
                <td className="px-6 py-4 text-sm">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      log.status === "success"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                    title={log.errorMessage || undefined}
                  >
                    {log.status === "success" ? "成功" : "失敗"}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
