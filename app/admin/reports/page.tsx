import { createClient } from "@/lib/supabase/server";
import { format, subDays } from "date-fns";
import { ja } from "date-fns/locale";

export default async function ReportsPage() {
  const supabase = await createClient();

  // 今日から30日間のデータを取得
  const thirtyDaysAgo = format(subDays(new Date(), 30), "yyyy-MM-dd");

  // 確定済み予約の統計
  const { data: confirmedReservations } = await supabase
    .from("reservations")
    .select("*")
    .eq("status", "confirmed")
    .gte("created_at", thirtyDaysAgo);

  // キャンセル済み予約の統計
  const { data: cancelledReservations } = await supabase
    .from("reservations")
    .select("*")
    .eq("status", "cancelled")
    .gte("created_at", thirtyDaysAgo);

  // 売上計算
  const totalRevenue =
    confirmedReservations?.reduce(
      (sum, r) => sum + Number(r.total_price),
      0
    ) || 0;

  const cancelledRevenue =
    cancelledReservations?.reduce(
      (sum, r) => sum + Number(r.total_price) * 0.3, // 30%返金
      0
    ) || 0;

  const netRevenue = totalRevenue - cancelledRevenue;

  // 予約数統計
  const totalReservations = confirmedReservations?.length || 0;
  const totalCancellations = cancelledReservations?.length || 0;
  const totalSeatsReserved =
    confirmedReservations?.reduce(
      (sum, r) => sum + (r.seat_numbers?.length || 0),
      0
    ) || 0;

  // 上映別の統計
  const { data: allShowings } = await supabase
    .from("showings")
    .select(`
      *,
      movie:movies(*),
      reservations(*)
    `)
    .gte("showing_date", thirtyDaysAgo);

  const showingStats =
    allShowings?.map((showing) => {
      const confirmed = showing.reservations?.filter(
        (r: any) => r.status === "confirmed"
      ) || [];
      const revenue = confirmed.reduce(
        (sum: number, r: any) => sum + Number(r.total_price),
        0
      );
      return {
        showing,
        revenue,
        reservationCount: confirmed.length,
      };
    }) || [];

  // 上位5つの上映を取得
  const topShowings = [...showingStats]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">レポート</h1>

      {/* サマリーカード */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">総売上</h3>
          <p className="text-2xl font-bold text-gray-900">
            ¥{totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">純売上</h3>
          <p className="text-2xl font-bold text-gray-900">
            ¥{netRevenue.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            返金額: ¥{cancelledRevenue.toLocaleString()}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            確定予約数
          </h3>
          <p className="text-2xl font-bold text-gray-900">
            {totalReservations}件
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            予約座席数
          </h3>
          <p className="text-2xl font-bold text-gray-900">
            {totalSeatsReserved}席
          </p>
        </div>
      </div>

      {/* キャンセル統計 */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          キャンセル統計（過去30日間）
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">キャンセル件数</p>
            <p className="text-2xl font-bold text-gray-900">
              {totalCancellations}件
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">返金額合計</p>
            <p className="text-2xl font-bold text-gray-900">
              ¥{cancelledRevenue.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* 上位上映 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          売上上位の上映（過去30日間）
        </h2>
        {topShowings.length === 0 ? (
          <p className="text-gray-500">データがありません</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  映画
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  上映日時
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  予約数
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  売上
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {topShowings.map((stat, index) => {
                const showing = stat.showing;
                const movie = showing.movie || {};
                return (
                  <tr key={showing.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {stat.reservationCount}件
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      ¥{stat.revenue.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

