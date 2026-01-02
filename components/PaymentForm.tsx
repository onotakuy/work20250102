"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

interface PaymentFormProps {
  reservation: any;
}

export default function PaymentForm({ reservation }: PaymentFormProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const showing = reservation.showing;
  const movie = showing.movie;
  const screen = showing.screen;

  useEffect(() => {
    if (!reservation.expires_at) return;

    const updateTimer = () => {
      const now = new Date();
      const expires = new Date(reservation.expires_at);
      const diff = Math.max(0, Math.floor((expires.getTime() - now.getTime()) / 1000));
      setTimeLeft(diff);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [reservation.expires_at]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      // TODO: Polar決済統合（後で実装）
      // 今は仮で予約を確定状態にする
      const { error: updateError } = await supabase
        .from("reservations")
        .update({
          status: "confirmed",
          expires_at: null,
        })
        .eq("id", reservation.id);

      if (updateError) {
        throw updateError;
      }

      // 予約完了ページへリダイレクト
      router.push(`/reservation/complete/${reservation.id}`);
    } catch (err: any) {
      console.error("Payment error:", err);
      setError(err.message || "決済処理に失敗しました");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">決済情報</h1>

        {/* タイマー */}
        {timeLeft > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800 mb-1">予約保持期限</p>
            <p className="text-2xl font-bold text-yellow-900">
              {formatTime(timeLeft)}
            </p>
          </div>
        )}

        {/* 予約情報 */}
        <div className="border-t pt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            予約内容
          </h2>
          <div className="space-y-2 text-gray-700">
            <p>
              <span className="font-medium">映画:</span> {movie.title}
            </p>
            <p>
              <span className="font-medium">上映日時:</span>{" "}
              {format(
                new Date(`${showing.showing_date} ${showing.showing_time}`),
                "yyyy年MM月dd日 (E) HH:mm",
                { locale: ja }
              )}
            </p>
            <p>
              <span className="font-medium">スクリーン:</span> {screen.name}
            </p>
            <p>
              <span className="font-medium">座席:</span>{" "}
              {reservation.seat_numbers.join(", ")}
            </p>
            <p>
              <span className="font-medium">座席数:</span>{" "}
              {reservation.seat_numbers.length}席
            </p>
          </div>
        </div>

        {/* 料金情報 */}
        <div className="border-t pt-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-700">座席料金</span>
            <span className="text-gray-900">
              ¥{Number(showing.price).toLocaleString()} ×{" "}
              {reservation.seat_numbers.length}席
            </span>
          </div>
          <div className="flex justify-between items-center text-lg font-bold text-gray-900 pt-2 border-t">
            <span>合計金額</span>
            <span>¥{Number(reservation.total_price).toLocaleString()}</span>
          </div>
        </div>

        {/* エラーメッセージ */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>
        )}

        {/* 決済ボタン */}
        <div className="border-t pt-6">
          <button
            onClick={handlePayment}
            disabled={isProcessing || timeLeft === 0}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isProcessing ? "処理中..." : "決済を完了する"}
          </button>
          <p className="text-sm text-gray-500 mt-2 text-center">
            ※ 決済完了後、予約が確定します
          </p>
        </div>
      </div>
    </div>
  );
}

