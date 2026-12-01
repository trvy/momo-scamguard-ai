import Link from "next/link";
import { ArrowRight, FileChartColumnIncreasing, MessageSquareText, Network, ShieldCheck, UploadCloud, Wallet } from "lucide-react";
import AppNavigation from "@/components/layout/AppNavigation";

const modules = [
  { href: "/upload", title: "Tải lên bằng chứng", description: "Tạo hồ sơ kiểm tra với nhiều ảnh và nội dung hội thoại.", icon: UploadCloud },
  { href: "/context", title: "Scam Context AI", description: "Xem hồ sơ, bằng chứng và trạng thái xử lý ngữ cảnh.", icon: MessageSquareText },
  { href: "/payment", title: "Payment Consistency", description: "Đối chiếu các thông tin thanh toán đã nhập.", icon: Wallet },
  { href: "/network", title: "Scam Network Intelligence", description: "Khám phá đồ thị thực thể minh họa và quan hệ.", icon: Network },
  { href: "/report", title: "Unified Risk Report", description: "Tổng hợp trạng thái các module theo cùng Case ID.", icon: FileChartColumnIncreasing },
];

export default function HomePage() {
  return (
    <>
      <AppNavigation />
      <main className="min-h-screen bg-slate-50 px-4 py-10 md:px-6 md:py-14">
        <div className="mx-auto max-w-7xl">
          <section className="rounded-3xl bg-slate-900 px-6 py-10 text-white md:px-10 md:py-14">
            <div className="max-w-3xl"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold"><ShieldCheck size={15} /> SCAMGUARD AI · DEMO MODE</div><h1 className="text-3xl font-bold leading-tight md:text-5xl">Hiểu rõ rủi ro trước khi chuyển tiền</h1><p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">Một giao diện thử nghiệm để quản lý bằng chứng, đối chiếu thông tin thanh toán, khám phá quan hệ thực thể và xem báo cáo theo từng hồ sơ.</p><Link href="/upload" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-3 font-semibold text-white hover:bg-blue-400">Bắt đầu kiểm tra <ArrowRight size={17} /></Link></div>
          </section>
          <section className="mt-10"><div className="mb-5"><h2 className="text-2xl font-bold text-slate-900">Các module</h2><p className="mt-2 text-sm text-slate-500">Chọn module để tiếp tục quy trình kiểm tra.</p></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{modules.map(({ href, title, description, icon: Icon }) => <Link key={href} href={href} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Icon size={24} /></div><h3 className="font-bold text-slate-900">{title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{description}</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600">Mở module <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span></Link>)}</div></section>
          <p className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Lưu ý: Đây là phiên bản Frontend Demo. Chưa kết nối Backend, OCR, mô hình AI, hệ thống ngân hàng hoặc nguồn dữ liệu mạng lưới đã xác minh. Không sử dụng dữ liệu Demo để kết luận một cá nhân/tài khoản là lừa đảo.</p>
        </div>
      </main>
    </>
  );
}
