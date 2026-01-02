"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface ScreenListProps {
  screens: any[];
}

export default function ScreenList({ screens: initialScreens }: ScreenListProps) {
  const [screens, setScreens] = useState(initialScreens);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const supabase = createClient();

  const handleDelete = async (id: string) => {
    if (!confirm("このスクリーンを削除しますか？")) {
      return;
    }

    setDeletingId(id);
    try {
      const { error } = await supabase.from("screens").delete().eq("id", id);

      if (error) {
        throw error;
      }

      setScreens(screens.filter((s) => s.id !== id));
    } catch (err: any) {
      console.error("Delete error:", err);
      alert("削除に失敗しました: " + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {screens.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          スクリーンが登録されていません
        </div>
      ) : (
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                名前
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                総座席数
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                レイアウト
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {screens.map((screen) => {
              const layout = screen.seat_layout || {};
              return (
                <tr key={screen.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {screen.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {screen.total_seats}席
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {layout.rows || 0}行 × {layout.cols || 0}列
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <Link
                      href={`/admin/screens/${screen.id}/edit`}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      編集
                    </Link>
                    <button
                      onClick={() => handleDelete(screen.id)}
                      disabled={deletingId === screen.id}
                      className="text-red-600 hover:text-red-900 disabled:opacity-50"
                    >
                      {deletingId === screen.id ? "削除中..." : "削除"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

