import Link from "next/link";

export default function AdminPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">管理者ダッシュボード</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/movies"
          className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">映画管理</h2>
          <p className="text-gray-600">映画情報の追加・編集・削除</p>
        </Link>

        <Link
          href="/admin/screens"
          className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">スクリーン管理</h2>
          <p className="text-gray-600">スクリーン情報の追加・編集・削除</p>
        </Link>

        <Link
          href="/admin/showings"
          className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">上映スケジュール管理</h2>
          <p className="text-gray-600">上映スケジュールの追加・編集・削除</p>
        </Link>

        <Link
          href="/admin/reservations"
          className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">予約管理</h2>
          <p className="text-gray-600">予約の確認・キャンセル</p>
        </Link>

        <Link
          href="/admin/reports"
          className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">レポート</h2>
          <p className="text-gray-600">売上・予約状況の確認</p>
        </Link>
      </div>
    </div>
  );
}

