import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

export default async function Home() {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/cb689409-8f9d-4c47-a128-603419d86fbf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/page.tsx:6',message:'Home component entry',data:{hasUrl:!!process.env.NEXT_PUBLIC_SUPABASE_URL,hasKey:!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
  // #endregion
  const supabase = await createClient();
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/cb689409-8f9d-4c47-a128-603419d86fbf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/page.tsx:10',message:'after createClient success',data:{clientCreated:!!supabase},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  // #endregion
  
  // 予約可能期間: 今日から1週間後まで（1週間前まで予約可能）
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const oneWeekLater = new Date();
  oneWeekLater.setDate(today.getDate() + 7);
  oneWeekLater.setHours(23, 59, 59, 999);
  
  const { data: showings, error } = await supabase
    .from("showings")
    .select(`
      *,
      movie:movies(*),
      screen:screens(*)
    `)
    .gte("showing_date", format(today, "yyyy-MM-dd"))
    .lte("showing_date", format(oneWeekLater, "yyyy-MM-dd"))
    .order("showing_date", { ascending: true })
    .order("showing_time", { ascending: true });

  if (error) {
    console.error("Error fetching showings:", error);
  }

  // 日付ごとにグループ化
  const showingsByDate = showings?.reduce((acc, showing) => {
    const date = showing.showing_date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(showing);
    return acc;
  }, {} as Record<string, typeof showings>);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          上映スケジュール
        </h2>
        <p className="text-gray-600">
          1週間先までの上映スケジュールを表示しています
        </p>
      </div>

      {!showings || showings.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            現在、上映スケジュールがありません
          </p>
          <Link
            href="/admin"
            className="mt-4 inline-block text-blue-600 hover:text-blue-800"
          >
            管理者ページで上映を追加する
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(showingsByDate || {}).map(([date, dateShowings]) => (
            <div key={date} className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                {format(new Date(date), "yyyy年MM月dd日 (E)", { locale: ja })}
              </h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {dateShowings.map((showing: any) => (
                  <Link
                    key={showing.id}
                    href={`/reserve/${showing.id}`}
                    className="block p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">
                        {showing.movie?.title || "タイトル不明"}
                      </h4>
                      <span className="text-sm text-gray-500">
                        {showing.showing_time}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>スクリーン: {showing.screen?.name || "不明"}</p>
                      <p>
                        残席: {showing.available_seats} / {showing.screen?.total_seats || 0}
                      </p>
                      <p className="text-lg font-semibold text-blue-600 mt-2">
                        ¥{Number(showing.price).toLocaleString()}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
