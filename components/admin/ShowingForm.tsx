"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

interface ShowingFormProps {
  showing?: any;
  movies: any[];
  screens: any[];
}

export default function ShowingForm({
  showing,
  movies,
  screens,
}: ShowingFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedScreen = screens.find((s) => s.id === showing?.screen_id) || screens[0];
  const totalSeats = selectedScreen?.total_seats || 0;

  const [formData, setFormData] = useState({
    movie_id: showing?.movie_id || "",
    screen_id: showing?.screen_id || "",
    showing_date: showing?.showing_date || "",
    showing_time: showing?.showing_time || "",
    price: showing?.price || "",
    available_seats: showing?.available_seats || totalSeats,
  });

  const handleScreenChange = (screenId: string) => {
    const screen = screens.find((s) => s.id === screenId);
    setFormData({
      ...formData,
      screen_id: screenId,
      available_seats: screen?.total_seats || 0,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const data = {
        movie_id: formData.movie_id,
        screen_id: formData.screen_id,
        showing_date: formData.showing_date,
        showing_time: formData.showing_time,
        price: parseFloat(formData.price),
        available_seats: parseInt(formData.available_seats),
      };

      if (showing) {
        const { error } = await supabase
          .from("showings")
          .update(data)
          .eq("id", showing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("showings").insert(data);

        if (error) throw error;
      }

      router.push("/admin/showings");
      router.refresh();
    } catch (err: any) {
      console.error("Submit error:", err);
      setError(err.message || "保存に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 今日から1週間後の日付を計算
  const today = new Date().toISOString().split("T")[0];
  const oneWeekLater = new Date();
  oneWeekLater.setDate(oneWeekLater.getDate() + 7);
  const maxDate = oneWeekLater.toISOString().split("T")[0];

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          映画 <span className="text-red-500">*</span>
        </label>
        <select
          required
          value={formData.movie_id}
          onChange={(e) => setFormData({ ...formData, movie_id: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">選択してください</option>
          {movies.map((movie) => (
            <option key={movie.id} value={movie.id}>
              {movie.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          スクリーン <span className="text-red-500">*</span>
        </label>
        <select
          required
          value={formData.screen_id}
          onChange={(e) => handleScreenChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">選択してください</option>
          {screens.map((screen) => (
            <option key={screen.id} value={screen.id}>
              {screen.name} ({screen.total_seats}席)
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            上映日 <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            required
            min={today}
            max={maxDate}
            value={formData.showing_date}
            onChange={(e) =>
              setFormData({ ...formData, showing_date: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            上映時間 <span className="text-red-500">*</span>
          </label>
          <input
            type="time"
            required
            value={formData.showing_time}
            onChange={(e) =>
              setFormData({ ...formData, showing_time: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          料金（円） <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          required
          min="0"
          step="100"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          利用可能座席数
        </label>
        <input
          type="number"
          min="0"
          max={totalSeats}
          value={formData.available_seats}
          onChange={(e) =>
            setFormData({ ...formData, available_seats: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        />
        <p className="mt-1 text-sm text-gray-500">
          総座席数: {totalSeats}席
        </p>
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? "保存中..." : "保存"}
        </button>
        <Link
          href="/admin/showings"
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          キャンセル
        </Link>
      </div>
    </form>
  );
}

