"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, FileChartColumnIncreasing, ShieldAlert } from "lucide-react";
import AppNavigation from "@/components/layout/AppNavigation";
import { getDemoUploadCase } from "@/services/uploadStorage";
import type { StoredUploadCase } from "@/types/scamguard";

function formatDate(value: string): string { return new Date(value).toLocaleString("vi-VN"); }

export default function ReportPage() {
  const [caseData, setCaseData] = useState<StoredUploadCase | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const caseId = sessionStorage.getItem("scamguard_active_case_id");
        if (!caseId) { setError("Chưa có hồ sơ hoạt động. Hãy bắt đầu tại trang Upload."); return; }
        const data = await getDemoUploadCase(caseId);
        if (!data) { setError("Không tìm thấy hồ sơ trong IndexedDB của trình duyệt này."); return; }
        if (!cancelled) setCaseData(data);
      } catch (err) { setError(err instanceof Error ? err.message : "Không thể tải báo cáo."); }
      finally { if (!cancelled) setLoading(false); }
    }
    void load();
    return () => { cancelled = true; };
  }, []);

  const paymentResults = caseData?.paymentReview?.results ?? [];
  const mismatchCount = paymentResults.filter((item) => item.status === "MISMATCH").length;
  const matchCount = paymentResults.filter((item) => item.status === "MATCH").length;

  return (
    <>
      <AppNavigation />
      <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 flex items-center gap-3"><div className="rounded-xl bg-blue-100 p-3 text-blue-700"><FileChartColumnIncreasing size={25} /></div><div><p className="text-sm font-semibold text-blue-600">SCAMGUARD AI</p><h1 className="text-3xl font-bold text-slate-900">Unified Risk Report</h1></div></div>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-600">Báo cáo tổng hợp trạng thái của các module trên cùng một hồ sơ. Demo Mode không tự tạo điểm rủi ro hoặc kết luận lừa đảo khi chưa có phân tích thực tế.</p>
          {loading && <div className="rounded-xl border bg-white p-5 text-sm text-slate-600">Đang tải hồ sơ...</div>}
          {error && !loading && <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900"><AlertCircle className="shrink-0" /><div><p className="font-semibold">Chưa thể tạo báo cáo</p><p className="mt-1 text-sm">{error}</p><Link href="/upload" className="mt-3 inline-block text-sm font-semibold underline">Đến trang Upload</Link></div></div>}
          {caseData && <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Mã hồ sơ</p><h2 className="mt-2 break-all text-xl font-bold">{caseData.caseId}</h2><p className="mt-2 text-sm text-slate-500">Ngày tạo: {formatDate(caseData.createdAt)}</p></div><span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">CHƯA ĐỦ DỮ LIỆU</span></div><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Bằng chứng hình ảnh</p><p className="mt-1 text-2xl font-bold">{caseData.files.length}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Hội thoại bổ sung</p><p className="mt-1 text-2xl font-bold">{caseData.conversationText.trim() ? "Có" : "Không"}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Đối chiếu thanh toán</p><p className="mt-1 text-2xl font-bold">{paymentResults.length}/3</p></div></div></section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-bold">Tổng hợp các module</h2><div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-4"><div><p className="font-semibold">Scam Context AI</p><p className="mt-1 text-xs text-slate-500">Đã nhận {caseData.files.length} ảnh; OCR và AI chưa thực hiện.</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Chưa phân tích</span></div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-4"><div><p className="font-semibold">Payment Consistency</p><p className="mt-1 text-xs text-slate-500">{matchCount} trường khớp · {mismatchCount} trường không khớp · Ngân hàng chưa xác minh.</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${caseData.paymentReview ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"}`}>{caseData.paymentReview ? "Đã đối chiếu Demo" : "Chưa đối chiếu"}</span></div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-4"><div><p className="font-semibold">Scam Network Intelligence</p><p className="mt-1 text-xs text-slate-500">Đồ thị minh họa; chưa truy vấn dữ liệu mạng lưới thật theo hồ sơ.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Dữ liệu Demo</span></div>
            </div></section>

            {caseData.paymentReview && <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-bold">Chi tiết Payment Consistency</h2><div className="mt-4 space-y-2">{caseData.paymentReview.results.map((item) => <div key={item.field} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3"><div><p className="text-sm font-semibold">{item.label}</p><p className="mt-1 text-xs text-slate-500">Dự kiến: {item.expectedValue || "Chưa nhập"} · Đã nhập: {item.enteredValue || "Chưa nhập"}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.status === "MATCH" ? "bg-emerald-100 text-emerald-800" : item.status === "MISMATCH" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{item.status}</span></div>)}</div><p className="mt-3 text-xs text-slate-500">Xác minh ngân hàng: {caseData.paymentReview.bankVerification}</p></section>}

            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6"><div className="flex items-start gap-3"><ShieldAlert className="mt-0.5 shrink-0 text-amber-700" /><div><h2 className="font-bold text-amber-900">Chưa thể đưa ra kết luận rủi ro</h2><p className="mt-2 text-sm leading-6 text-amber-800">Scam Context AI chưa chạy OCR/AI; dữ liệu Network chỉ là minh họa; Payment mới so sánh thông tin người dùng nhập và chưa xác minh ngân hàng. Vì vậy báo cáo không tự gán HIGH, MEDIUM hoặc LOW.</p><h3 className="mt-4 font-semibold text-amber-900">Khuyến nghị an toàn</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-800"><li>Không chuyển tiền khi thông tin người nhận chưa được xác minh độc lập.</li><li>Không cung cấp mã OTP, mật khẩu hoặc thông tin đăng nhập.</li><li>Đối chiếu thông tin người nhận qua kênh chính thức của ngân hàng hoặc đơn vị cung cấp dịch vụ.</li></ul></div></div></section>

            <div className="flex flex-wrap gap-3"><Link href="/context" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Xem Context</Link><Link href="/payment" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">Mở Payment Consistency <ArrowRight size={16} /></Link></div>
          </div>}
        </div>
      </main>
    </>
  );
}
