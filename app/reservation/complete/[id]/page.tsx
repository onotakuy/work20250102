import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

export default async function CompletePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: reservation, error } = await supabase
    .from("reservations")
    .select(`
      *,
      showing:showings(
        *,
        movie:movies(*),
        screen:screens(*)
      )
    `)
    .eq("id", id)
    .single();

  if (error || !reservation) {
    notFound();
  }

  const showing = reservation.showing;
  const movie = showing.movie;
  const screen = showing.screen;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            予約が完了しました
          </h1>
          <p className="text-gray-600">
            予約ID: {reservation.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        <div className="border-t border-b py-6 my-6 text-left space-y-3">
          <div>
            <span className="font-medium text-gray-700">映画:</span>{" "}
            <span className="text-gray-900">{movie.title}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">上映日時:</span>{" "}
            <span className="text-gray-900">
              {format(
                new Date(`${showing.showing_date} ${showing.showing_time}`),
                "yyyy年MM月dd日 (E) HH:mm",
                { locale: ja }
              )}
            </span>
          </div>
          <div>
            <span className="font-medium text-gray-700">スクリーン:</span>{" "}
            <span className="text-gray-900">{screen.name}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">座席:</span>{" "}
            <span className="text-gray-900">
              {reservation.seat_numbers.join(", ")}
            </span>
          </div>
          <div>
            <span className="font-medium text-gray-700">合計金額:</span>{" "}
            <span className="text-gray-900">
              ¥{Number(reservation.total_price).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-left">
          <p className="text-sm text-yellow-800">
            <strong>キャンセルについて:</strong>
            <br />
            上映日の1日前までキャンセル可能です。キャンセルする場合は、予約IDをお持ちの上、お問い合わせください。
            <br />
            キャンセル時の返金は30%となります。
          </p>
        </div>

        <Link
          href="/"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          上映一覧に戻る
        </Link>
      </div>
    </div>
  );
}

