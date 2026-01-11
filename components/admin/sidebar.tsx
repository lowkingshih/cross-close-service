"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const navigation = [
  { name: "Dashboard", href: "/admin" },
  { name: "用戶管理", href: "/admin/users" },
  { name: "系統設定", href: "/admin/settings" },
  { name: "發送紀錄", href: "/admin/logs" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-4">
      <div className="text-xl font-bold mb-8">服事提醒系統</div>

      <nav className="space-y-2">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`block px-4 py-2 rounded transition-colors ${
              pathname === item.href
                ? "bg-gray-700"
                : "hover:bg-gray-700"
            }`}
          >
            {item.name}
          </Link>
        ))}
      </nav>

      <button
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="mt-8 w-full px-4 py-2 text-left hover:bg-gray-700 rounded transition-colors"
      >
        登出
      </button>
    </div>
  );
}
