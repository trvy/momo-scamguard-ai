"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, FileImage, MessageSquareText, ShieldCheck } from "lucide-react";
import AppNavigation from "@/components/layout/AppNavigation";
import { getDemoUploadCase } from "@/services/uploadStorage";
import type { StoredUploadCase } from "@/types/scamguard";

interface PreviewFile { id: string; name: string; size: number; url: string; }

function formatDate(value: string): string {
  return new Date(value).toLocaleString("vi-VN");
}

export default function ContextPage() {
  const [uploadCase, setUploadCase] = useState<StoredUploadCase | null>(null);
  const [previews, setPreviews] = useState<PreviewFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let urls: string[] = [];

    async function loadCase() {
      try {
        const caseId = sessionStorage.getItem("scamguard_active_case_id");
        if (!caseId) {
          setError("Chưa có hồ sơ đang hoạt động. Hãy tải bằng chứng trước.");
          return;
        }
        const result = await getDemoUploadCase(caseId);
        if (!result) {
          setError("Không tìm thấy hồ sơ trong IndexedDB của trình duyệt này.");
          return;
        }
        const previewItems = result.files.map((item) => {
          const url = URL.createObjectURL(item.file);
          urls.push(url);
          return { id: item.id, name: item.name, size: item.size, url };
        });
        if (!cancelled) {
          setUploadCase(result);
          setPreviews(previewItems);
        } else {
          urls.forEach(URL.revokeObjectURL);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Không thể đọc hồ sơ.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCase();
    return () => {
      cancelled = true;
      urls.forEach(URL.revokeObjectURL);
    };
  }, []);

  return (
    <>
      <AppNavigation />
      <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6">
        <div className="mx-auto max-w-7xl">
          <Link href="/upload" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"><ArrowLeft size={17} /> Quay lại tải bằng chứng</Link>
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700"><MessageSquareText size={25} /></div>
            <div><p className="text-sm font-semibold text-blue-600">SCAMGUARD AI</p><h1 className="text-3xl font-bold text-slate-900">Scam Context AI</h1></div>
          </div>

          {loading && <div className="rounded-xl border bg-white p-6 text-slate-600">Đang tải hồ sơ...</div>}
          {error && !loading && <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900"><AlertCircle className="shrink-0" /><div><p className="font-semibold">Chưa có dữ liệu hồ sơ</p><p className="mt-1 text-sm">{error}</p><Link href="/upload" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold underline">Đến trang Upload <ArrowRight size={15} /></Link></div></div>}

          {uploadCase && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Hồ sơ đang kiểm tra</p><h2 className="mt-2 break-all text-xl font-bold text-slate-900">{uploadCase.caseId}</h2><p className="mt-2 text-sm text-slate-500">Tạo lúc {formatDate(uploadCase.createdAt)}</p></div>
                  <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">DEMO MODE</span>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Số ảnh</p><p className="mt-1 text-2xl font-bold">{uploadCase.files.length}</p></div>
                  <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Hội thoại bổ sung</p><p className="mt-1 text-2xl font-bold">{uploadCase.conversationText.trim() ? "Có" : "Không"}</p></div>
                  <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Trạng thái AI</p><p className="mt-1 text-sm font-bold text-amber-700">Chưa phân tích</p></div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2"><FileImage className="text-blue-600" /><h2 className="text-lg font-bold">Bằng chứng đã tải lên</h2></div>
                {previews.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">{previews.map((item) => <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200"><img src={item.url} alt={item.name} className="aspect-square w-full bg-slate-100 object-cover" /><div className="p-3"><p className="truncate text-xs font-semibold" title={item.name}>{item.name}</p><p className="mt-1 text-xs text-slate-500">{(item.size / (1024 * 1024)).toFixed(2)} MB</p></div></div>)}</div> : <p className="text-sm text-slate-500">Hồ sơ không có ảnh đính kèm.</p>}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold">Nội dung hội thoại</h2>
                {uploadCase.conversationText.trim() ? <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">{uploadCase.conversationText}</p> : <p className="mt-3 text-sm text-slate-500">Chưa có nội dung hội thoại bổ sung.</p>}
              </section>

              <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
                <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-amber-700" /><div><h2 className="font-bold text-amber-900">Trạng thái phân tích: Chưa thực hiện</h2><p className="mt-1 text-sm leading-6 text-amber-800">Các khu vực OCR, Semantic Primitives và Entity Extraction hiện là giao diện chờ tích hợp Backend. Hệ thống chưa trích xuất nội dung ảnh, chưa phân loại dấu hiệu và chưa đưa ra kết luận lừa đảo.</p></div></div>
                <div className="mt-5 grid gap-3 md:grid-cols-3">{["OCR – Chưa xử lý", "Semantic Primitives – Chưa phân tích", "Entity Extraction – Chưa trích xuất"].map((label) => <div key={label} className="rounded-lg border border-amber-200 bg-white/70 p-3 text-sm font-medium text-amber-900">{label}</div>)}</div>
              </section>

              <div className="flex flex-wrap gap-3"><Link href="/payment" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">Tiếp tục Payment Consistency <ArrowRight size={16} /></Link><Link href="/report" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Xem báo cáo hiện tại</Link></div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
