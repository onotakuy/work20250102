import MovieForm from "@/components/admin/MovieForm";

export default function NewMoviePage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">新規映画追加</h1>
      <MovieForm />
    </div>
  );
}

