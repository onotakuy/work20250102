import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import PaymentForm from "@/components/PaymentForm";

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  // 予約情報を取得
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

  // 期限切れチェック
  if (reservation.status !== "pending") {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-yellow-900 mb-2">
            この予約は既に処理済みです
          </h2>
          <p className="text-yellow-700">
            {reservation.status === "confirmed"
              ? "予約は確定済みです"
              : "予約はキャンセルされました"}
          </p>
        </div>
      </div>
    );
  }

  if (reservation.expires_at && new Date(reservation.expires_at) < new Date()) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-red-900 mb-2">
            予約保持期限が切れました
          </h2>
          <p className="text-red-700">
            予約は自動的にキャンセルされました。再度予約を行ってください。
          </p>
        </div>
      </div>
    );
  }

  return <PaymentForm reservation={reservation} />;
}

