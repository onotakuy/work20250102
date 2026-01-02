"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";

interface MovieListProps {
  movies: any[];
}

export default function MovieList({ movies: initialMovies }: MovieListProps) {
  const [movies, setMovies] = useState(initialMovies);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const supabase = createClient();

  const handleDelete = async (id: string) => {
    if (!confirm("この映画を削除しますか？")) {
      return;
    }

    setDeletingId(id);
    try {
      const { error } = await supabase.from("movies").delete().eq("id", id);

      if (error) {
        throw error;
      }

      setMovies(movies.filter((m) => m.id !== id));
    } catch (err: any) {
      console.error("Delete error:", err);
      alert("削除に失敗しました: " + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {movies.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          映画が登録されていません
        </div>
      ) : (
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                画像
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                タイトル
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                上映時間
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {movies.map((movie) => (
              <tr key={movie.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  {movie.image_url ? (
                    <Image
                      src={movie.image_url}
                      alt={movie.title}
                      width={80}
                      height={120}
                      className="object-cover rounded"
                    />
                  ) : (
                    <div className="w-20 h-28 bg-gray-200 rounded flex items-center justify-center text-gray-400 text-xs">
                      画像なし
                    </div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">
                    {movie.title}
                  </div>
                  {movie.description && (
                    <div className="text-sm text-gray-500 line-clamp-2">
                      {movie.description}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {movie.duration}分
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <Link
                    href={`/admin/movies/${movie.id}/edit`}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    編集
                  </Link>
                  <button
                    onClick={() => handleDelete(movie.id)}
                    disabled={deletingId === movie.id}
                    className="text-red-600 hover:text-red-900 disabled:opacity-50"
                  >
                    {deletingId === movie.id ? "削除中..." : "削除"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

