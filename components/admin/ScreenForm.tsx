"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

interface ScreenFormProps {
  screen?: any;
}

export default function ScreenForm({ screen }: ScreenFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const layout = screen?.seat_layout || { rows: 10, cols: 10 };
  
  const [formData, setFormData] = useState({
    name: screen?.name || "",
    rows: layout.rows || 10,
    cols: layout.cols || 10,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const totalSeats = formData.rows * formData.cols;
      const data = {
        name: formData.name,
        total_seats: totalSeats,
        seat_layout: {
          rows: formData.rows,
          cols: formData.cols,
        },
      };

      if (screen) {
        const { error } = await supabase
          .from("screens")
          .update(data)
          .eq("id", screen.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("screens").insert(data);

        if (error) throw error;
      }

      router.push("/admin/screens");
      router.refresh();
    } catch (err: any) {
      console.error("Submit error:", err);
      setError(err.message || "保存に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalSeats = formData.rows * formData.cols;

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          スクリーン名 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            行数 <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            required
            min="1"
            max="30"
            value={formData.rows}
            onChange={(e) =>
              setFormData({ ...formData, rows: parseInt(e.target.value) || 0 })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            列数 <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            required
            min="1"
            max="30"
            value={formData.cols}
            onChange={(e) =>
              setFormData({ ...formData, cols: parseInt(e.target.value) || 0 })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>総座席数:</strong> {totalSeats}席 ({formData.rows}行 × {formData.cols}列)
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
          href="/admin/screens"
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          キャンセル
        </Link>
      </div>
    </form>
  );
}

