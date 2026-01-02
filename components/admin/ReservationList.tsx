"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

interface ReservationListProps {
  reservations: any[];
}

export default function ReservationList({
  reservations: initialReservations,
}: ReservationListProps) {
  const [reservations, setReservations] = useState(initialReservations);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const supabase = createClient();

  const handleCancel = async (id: string) => {
    if (!confirm("この予約をキャンセルしますか？")) {
      return;
    }

    setProcessingId(id);
    try {
      const { error } = await supabase
        .from("reservations")
        .update({ status: "cancelled" })
        .eq("id", id);

      if (error) {
        throw error;
      }

      setReservations(
        reservations.map((r) =>
          r.id === id ? { ...r, status: "cancelled" } : r
        )
      );
    } catch (err: any) {
      console.error("Cancel error:", err);
      alert("キャンセルに失敗しました: " + err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };

    const labels = {
      pending: "予約保持中",
      confirmed: "確定",
      cancelled: "キャンセル",
    };

    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          styles[status as keyof typeof styles] || "bg-gray-100 text-gray-800"
        }`}
      >
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {reservations.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          予約がありません
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  予約ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  映画
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  上映日時
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  座席
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  金額
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  状態
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  予約日時
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reservations.map((reservation) => {
                const showing = reservation.showing || {};
                const movie = showing.movie || {};
                return (
                  <tr key={reservation.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                      {reservation.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {movie.title || "不明"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {showing.showing_date && showing.showing_time
                        ? format(
                            new Date(
                              `${showing.showing_date} ${showing.showing_time}`
                            ),
                            "yyyy/MM/dd (E) HH:mm",
                            { locale: ja }
                          )
                        : "不明"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {reservation.seat_numbers?.join(", ") || "不明"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ¥{Number(reservation.total_price).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(reservation.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(
                        new Date(reservation.created_at),
                        "yyyy/MM/dd HH:mm",
                        { locale: ja }
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {reservation.status === "confirmed" && (
                        <button
                          onClick={() => handleCancel(reservation.id)}
                          disabled={processingId === reservation.id}
                          className="text-red-600 hover:text-red-900 disabled:opacity-50"
                        >
                          {processingId === reservation.id
                            ? "処理中..."
                            : "キャンセル"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

