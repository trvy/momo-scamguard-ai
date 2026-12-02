SCAMGUARD AI - PINK / BLACK UI UPDATE
====================================

DAY LA GOI CAP NHAT GIAO DIEN, KHONG PHAI FULL PROJECT.

CAC FILE CAN CHAP DE LEN PROJECT FRONTEND HIEN TAI:
1. app/page.tsx
2. app/layout.tsx
3. app/globals.css
4. components/layout/AppNavigation.tsx
5. components/NetworkGraph.tsx
6. components/RiskBadge.tsx

HUONG DAN:
1. Sao luu thu muc Frontend hien tai truoc khi thay file.
2. Giai nen ZIP nay.
3. Copy hai thu muc app va components vao thu muc goc cua Frontend.
4. Cho phep Replace/ghi de 6 file co cung duong dan neu Windows hoi.
5. KHONG xoa hoac thay the cac file khac.
6. Giu nguyen services/api.ts, services/uploadStorage.ts, types/, data/, package.json,
   package-lock.json, next.config.ts va .env.local hien co trong project.
7. Chay npm run dev de kiem tra giao dien.

THAY DOI GIAO DIEN:
- Chuyen giao dien sang nen than den, be mat tim than va diem nhan hong mam xoi.
- Bo dong phu "Fraud Detection & Payment Intelligence" duoi logo.
- Dieu chinh font theo he thong San Francisco / Segoe UI / system-ui de phu hop macOS va Windows.
- Thiet ke lai trang tong quan; tieu de khong bi cat/ngat giua mot tu. Tren man hinh desktop rong, tieu de hien mot dong.
- Dong bo mau cua thanh dieu huong, the, nut, truong nhap va Network Graph.
- Viet hoa nhan RiskBadge.
- Cap nhat metadata title va html lang="vi".

BAO TOAN BACKEND:
Goi nay KHONG chua va KHONG thay doi services/api.ts, endpoint, API URL,
request/response schema, upload flow, IndexedDB, hoac ma Backend/Kaggle.

LUU Y:
- Giao dien chi duoc doi mau va bo cuc. Trang thai REAL/DEMO, thong bao loi,
  canh bao va noi dung xac minh trong cac module van duoc giu lai neu co.
- File .env.local khong nam trong ZIP. Khong ghi de file .env.local cua ban.
- ZIP nay khong phai project Next.js doc lap; dung de chay trong project Frontend hien co.
- Can kiem tra lai tren project cua ban bang npm run dev va npm run build truoc khi dua len GitHub.
