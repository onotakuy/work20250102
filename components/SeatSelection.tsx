"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface SeatSelectionProps {
  showing: any;
  screen: any;
  reservedSeats: string[];
  pendingSeats: string[];
}

export default function SeatSelection({
  showing,
  screen,
  reservedSeats,
  pendingSeats: initialPendingSeats,
}: SeatSelectionProps) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [isReserving, setIsReserving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingSeats, setPendingSeats] = useState<string[]>(initialPendingSeats);
  const router = useRouter();
  const supabase = createClient();

  const seatLayout = screen.seat_layout;
  const rows = seatLayout?.rows || 10;
  const cols = seatLayout?.cols || 10;
  const maxSeats = 5;

  // 座席番号を生成（A1, A2, ..., B1, B2, ...）
  const generateSeatNumbers = () => {
    const seats: string[][] = [];
    for (let i = 0; i < rows; i++) {
      const row: string[] = [];
      const rowLetter = String.fromCharCode(65 + i); // A, B, C, ...
      for (let j = 1; j <= cols; j++) {
        row.push(`${rowLetter}${j}`);
      }
      seats.push(row);
    }
    return seats;
  };

  // 予約保持期限を定期的にチェック
  useEffect(() => {
    const checkExpiredReservations = async () => {
      const { data: pendingReservations } = await supabase
        .from("reservations")
        .select("seat_numbers")
        .eq("showing_id", showing.id)
        .eq("status", "pending")
        .gt("expires_at", new Date().toISOString());

      const validPendingSeats = new Set<string>();
      pendingReservations?.forEach((reservation) => {
        reservation.seat_numbers?.forEach((seat: string) => {
          validPendingSeats.add(seat);
        });
      });

      setPendingSeats(Array.from(validPendingSeats));
    };

    // 初回チェック
    checkExpiredReservations();

    // 30秒ごとにチェック
    const interval = setInterval(checkExpiredReservations, 30000);

    return () => clearInterval(interval);
  }, [showing.id, supabase]);

  const seatMap = generateSeatNumbers();
  const reservedSet = new Set(reservedSeats);
  const pendingSet = new Set(pendingSeats);
  const selectedSet = new Set(selectedSeats);

  const getSeatStatus = (seatNumber: string) => {
    if (reservedSet.has(seatNumber)) return "reserved";
    if (pendingSet.has(seatNumber)) return "pending";
    if (selectedSet.has(seatNumber)) return "selected";
    return "available";
  };

  const handleSeatClick = (seatNumber: string) => {
    const status = getSeatStatus(seatNumber);
    
    if (status === "reserved" || status === "pending") {
      return; // 予約済み・保持中は選択不可
    }

    if (status === "selected") {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNumber));
    } else {
      if (selectedSeats.length >= maxSeats) {
        setError(`最大${maxSeats}席まで選択できます`);
        return;
      }
      setSelectedSeats([...selectedSeats, seatNumber]);
      setError(null);
    }
  };

  const handleReserve = async () => {
    if (selectedSeats.length === 0) {
      setError("座席を選択してください");
      return;
    }

    setIsReserving(true);
    setError(null);

    try {
      // 予約保持（30分間）
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 30);

      const totalPrice = Number(showing.price) * selectedSeats.length;

      const { data: reservation, error: reserveError } = await supabase
        .from("reservations")
        .insert({
          showing_id: showing.id,
          seat_numbers: selectedSeats,
          total_price: totalPrice,
          status: "pending",
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (reserveError) {
        throw reserveError;
      }

      // 予約座席詳細を挿入
      const seatDetails = selectedSeats.map((seatNumber) => ({
        reservation_id: reservation.id,
        seat_number: seatNumber,
      }));

      const { error: seatError } = await supabase
        .from("reservation_seats")
        .insert(seatDetails);

      if (seatError) {
        throw seatError;
      }

      // 決済ページへリダイレクト（後で実装）
      router.push(`/payment/${reservation.id}`);
    } catch (err: any) {
      console.error("Reservation error:", err);
      setError(err.message || "予約に失敗しました");
    } finally {
      setIsReserving(false);
    }
  };

  const getSeatClassName = (seatNumber: string) => {
    const status = getSeatStatus(seatNumber);
    const baseClass =
      "w-10 h-10 rounded text-sm font-medium transition-all cursor-pointer flex items-center justify-center";

    switch (status) {
      case "reserved":
        return `${baseClass} bg-gray-400 text-white cursor-not-allowed`;
      case "pending":
        return `${baseClass} bg-yellow-400 text-white cursor-not-allowed`;
      case "selected":
        return `${baseClass} bg-blue-600 text-white hover:bg-blue-700`;
      default:
        return `${baseClass} bg-gray-200 text-gray-700 hover:bg-gray-300`;
    }
  };

  return (
    <div className="space-y-6">
      {/* スクリーン表示 */}
      <div className="text-center">
        <div className="inline-block bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-2 rounded-t-lg">
          SCREEN
        </div>
        <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-blue-500"></div>
      </div>

      {/* 座席表 */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-center mb-4">
          <div className="space-y-2">
            {seatMap.map((row, rowIndex) => (
              <div key={rowIndex} className="flex items-center gap-2">
                <span className="w-6 text-sm font-medium text-gray-600">
                  {String.fromCharCode(65 + rowIndex)}
                </span>
                <div className="flex gap-1">
                  {row.map((seatNumber, colIndex) => (
                    <button
                      key={seatNumber}
                      onClick={() => handleSeatClick(seatNumber)}
                      className={getSeatClassName(seatNumber)}
                      disabled={
                        getSeatStatus(seatNumber) === "reserved" ||
                        getSeatStatus(seatNumber) === "pending"
                      }
                    >
                      {colIndex + 1}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 凡例 */}
        <div className="flex justify-center gap-6 mt-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-200 rounded"></div>
            <span>空席</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-yellow-400 rounded"></div>
            <span>予約保持中</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded"></div>
            <span>選択中</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-400 rounded"></div>
            <span>予約済み</span>
          </div>
        </div>
      </div>

      {/* 選択情報 */}
      {selectedSeats.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">
            選択中の座席 ({selectedSeats.length}席)
          </h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedSeats.map((seat) => (
              <span
                key={seat}
                className="px-3 py-1 bg-blue-600 text-white rounded-full text-sm"
              >
                {seat}
              </span>
            ))}
          </div>
          <div className="text-lg font-semibold text-gray-900">
            合計金額: ¥
            {(Number(showing.price) * selectedSeats.length).toLocaleString()}
          </div>
        </div>
      )}

      {/* エラーメッセージ */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      {/* 予約ボタン */}
      <div className="flex justify-center">
        <button
          onClick={handleReserve}
          disabled={selectedSeats.length === 0 || isReserving}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isReserving ? "予約処理中..." : "予約を確定する"}
        </button>
      </div>

      <p className="text-center text-sm text-gray-500">
        ※ 予約は30分間保持されます。期限内に決済を完了してください。
      </p>
    </div>
  );
}

