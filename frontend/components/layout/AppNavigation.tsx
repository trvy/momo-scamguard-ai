"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  UploadCloud,
  MessageSquareText,
  Wallet,
  Network,
  FileChartColumnIncreasing,
} from "lucide-react";

const links = [
  { href: "/", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/upload", label: "Tải bằng chứng", icon: UploadCloud },
  { href: "/context", label: "Scam Context AI", icon: MessageSquareText },
  { href: "/payment", label: "Payment Consistency", icon: Wallet },
  { href: "/network", label: "Scam Network", icon: Network },
  { href: "/report", label: "Báo cáo rủi ro", icon: FileChartColumnIncreasing },
];

export default function AppNavigation() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-slate-900">
          <span className="rounded-xl bg-blue-100 p-2 text-blue-700"><ShieldCheck size={22} /></span>
          <span>
            <span className="block font-bold tracking-wide">SCAMGUARD AI</span>
            <span className="block text-[11px] text-slate-500">Fraud Detection & Payment Intelligence</span>
          </span>
        </Link>
        <nav className="flex gap-1 overflow-x-auto pb-1 md:flex-wrap md:justify-end md:pb-0">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition md:text-sm ${active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
