import ScreenForm from "@/components/admin/ScreenForm";

export default function NewScreenPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">新規スクリーン追加</h1>
      <ScreenForm />
    </div>
  );
}

