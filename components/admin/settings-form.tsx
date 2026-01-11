"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface SettingsFormProps {
  defaultValues: Record<string, string>;
}

export default function SettingsForm({ defaultValues }: SettingsFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState({
    enabled: defaultValues.enabled === "true",
    reminder_days: defaultValues.reminder_days || "7,3,1",
    reminder_time: defaultValues.reminder_time || "08:00",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: values.enabled.toString(),
          reminder_days: values.reminder_days,
          reminder_time: values.reminder_time,
        }),
      });

      if (res.ok) {
        router.refresh();
        alert("設定已儲存");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.enabled}
            onChange={(e) =>
              setValues({ ...values, enabled: e.target.checked })
            }
            className="rounded"
          />
          <span className="text-sm font-medium text-gray-700">
            啟用自動提醒
          </span>
        </label>
        <p className="mt-1 text-sm text-gray-500">
          關閉後將停止發送所有提醒
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          提醒天數
        </label>
        <input
          type="text"
          value={values.reminder_days}
          onChange={(e) =>
            setValues({ ...values, reminder_days: e.target.value })
          }
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
          placeholder="7,3,1"
        />
        <p className="mt-1 text-sm text-gray-500">
          服事前幾天發送提醒，用逗號分隔（例如：7,3,1）
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          提醒時間
        </label>
        <input
          type="time"
          value={values.reminder_time}
          onChange={(e) =>
            setValues({ ...values, reminder_time: e.target.value })
          }
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
        />
        <p className="mt-1 text-sm text-gray-500">每日發送提醒的時間</p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? "儲存中..." : "儲存設定"}
      </button>
    </form>
  );
}
