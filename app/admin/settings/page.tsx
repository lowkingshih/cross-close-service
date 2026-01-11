import { prisma } from "@/lib/db";
import SettingsForm from "@/components/admin/settings-form";

export default async function SettingsPage() {
  const settings = await prisma.setting.findMany();
  const settingsMap = Object.fromEntries(
    settings.map((s) => [s.key, s.value])
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">系統設定</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <SettingsForm defaultValues={settingsMap} />
      </div>
    </div>
  );
}
