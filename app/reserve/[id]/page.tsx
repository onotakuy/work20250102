import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import SeatSelection from "@/components/SeatSelection";
import { format, addDays } from "date-fns";
import { ja } from "date-fns/locale";
import Link from "next/link";

export default async function ReservePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  // 上映情報を取得
  const { data: showing, error } = await supabase
    .from("showings")
    .select(`
      *,
      movie:movies(*),
      screen:screens(*)
    `)
    .eq("id", id)
    .single();

  if (error || !showing) {
    notFound();
  }

  // 予約可能期間のチェック（1週間前まで）
  const showingDate = new Date(`${showing.showing_date} ${showing.showing_time}`);
  const oneWeekBefore = addDays(new Date(), 7);
  oneWeekBefore.setHours(23, 59, 59, 999);

  if (showingDate > oneWeekBefore) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-yellow-900 mb-2">
            予約可能期間外です
          </h2>
          <p className="text-yellow-700 mb-4">
            この上映は1週間前まで予約可能です。
            <br />
            上映日: {format(showingDate, "yyyy年MM月dd日 (E) HH:mm", { locale: ja })}
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            上映一覧に戻る
          </Link>
        </div>
      </div>
    );
  }

  // 予約済み座席を取得（confirmed状態のみ）
  const { data: reservedSeats } = await supabase
    .from("reservations")
    .select(`
      seat_numbers,
      reservation_seats(seat_number)
    `)
    .eq("showing_id", id)
    .eq("status", "confirmed");

  // 予約保持中の座席を取得（pending状態、期限切れでないもの）
  const { data: pendingReservations } = await supabase
    .from("reservations")
    .select("seat_numbers")
    .eq("showing_id", id)
    .eq("status", "pending")
    .gt("expires_at", new Date().toISOString());

  const reservedSeatNumbers = new Set<string>();
  reservedSeats?.forEach((reservation) => {
    reservation.seat_numbers?.forEach((seat: string) => {
      reservedSeatNumbers.add(seat);
    });
  });

  const pendingSeatNumbers = new Set<string>();
  pendingReservations?.forEach((reservation) => {
    reservation.seat_numbers?.forEach((seat: string) => {
      pendingSeatNumbers.add(seat);
    });
  });

  const screen = showing.screen as any;
  const movie = showing.movie as any;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{movie.title}</h1>
        <div className="text-gray-600 space-y-1">
          <p>
            上映日時:{" "}
            {format(
              new Date(`${showing.showing_date} ${showing.showing_time}`),
              "yyyy年MM月dd日 (E) HH:mm",
              { locale: ja }
            )}
          </p>
          <p>スクリーン: {screen.name}</p>
          <p className="text-lg font-semibold text-blue-600">
            料金: ¥{Number(showing.price).toLocaleString()} / 席
          </p>
        </div>
      </div>

      <SeatSelection
        showing={showing}
        screen={screen}
        reservedSeats={Array.from(reservedSeatNumbers)}
        pendingSeats={Array.from(pendingSeatNumbers)}
      />
    </div>
  );
}

