SCAMGUARD AI - DEMO FRONTEND PATCH
==================================

Mục tiêu
--------
Bộ mã nguồn này cung cấp các trang Demo Mode đồng bộ theo một Case ID:
- Trang Tổng quan: app/page.tsx
- Upload nhiều ảnh: app/upload/page.tsx + components/UploadPanel.tsx
- Scam Context AI: app/context/page.tsx
- Payment Consistency: app/payment/page.tsx
- Scam Network Intelligence: app/network/page.tsx
- Unified Risk Report: app/report/page.tsx
- Điều hướng: components/layout/AppNavigation.tsx
- Đồ thị Cytoscape đã Việt hóa: components/NetworkGraph.tsx
- Lưu hồ sơ trong IndexedDB: services/uploadStorage.ts
- Kiểu dữ liệu dùng chung: types/scamguard.ts

Yêu cầu hiện tại
----------------
- Next.js App Router
- React
- TypeScript
- Tailwind CSS đã được cấu hình trong project
- lucide-react
- Alias @ trỏ tới thư mục frontend (thường đã có trong tsconfig.json)

Nếu lucide-react hoặc cytoscape chưa có:
  npm install lucide-react cytoscape

Nếu project thiếu kiểu khai báo cho Cytoscape, cài thêm:
  npm install -D @types/cytoscape

Cách cài đặt vào D:\MOMO\frontend
---------------------------------
1. Sao lưu project trước khi thay file.
2. Giải nén thư mục scamguard_frontend_demo.
3. Chép các thư mục app, components, services, types vào D:\MOMO\frontend.
4. Cho phép ghi đè các file cùng tên trong bộ patch:
   - app/page.tsx
   - app/upload/page.tsx
   - app/context/page.tsx
   - app/payment/page.tsx
   - app/network/page.tsx
   - app/report/page.tsx
   - components/UploadPanel.tsx
   - components/NetworkGraph.tsx
5. Nếu app/layout.tsx hoặc app/globals.css hiện có thì GIỮ NGUYÊN. Bộ patch không thay hai file này.
6. Trang Network trong patch được viết để tiếp tục sử dụng hai file bạn đã có: components/NetworkGraph.tsx và components/networkData.ts. Hãy GIỮ NGUYÊN hai file này; không thay bằng bản đồ thị SVG rút gọn. Trang Network patch sẽ kết nối lại với Cytoscape hiện có.
7. Mở Terminal tại D:\MOMO\frontend và chạy:

   npx tsc --noEmit
   npm run dev

8. Kiểm tra:
   http://localhost:3000/
   http://localhost:3000/upload
   http://localhost:3000/context
   http://localhost:3000/payment
   http://localhost:3000/network
   http://localhost:3000/report

Lưu ý dữ liệu và giới hạn
------------------------
- Ảnh và hồ sơ được lưu cục bộ trong IndexedDB của trình duyệt.
- Case ID được lưu trong sessionStorage để chọn hồ sơ đang hoạt động.
- Không có ảnh nào được gửi lên Backend trong Demo Mode.
- Context hiển thị trạng thái chờ OCR/AI; không bịa kết quả phân tích.
- Payment chỉ so sánh các trường người dùng tự nhập; không xác minh ngân hàng.
- Network hiển thị dữ liệu minh họa; không phải dữ liệu lừa đảo đã xác minh.
- Report không gán điểm HIGH/MEDIUM/LOW khi chưa có kết quả thực tế.
- IndexedDB có thể bị xóa khi người dùng xóa dữ liệu website/trình duyệt.

Tích hợp Backend sau này
------------------------
Giữ nguyên UI và thay lớp service Demo bằng API service khi Backend có contract chính thức.
Không đổi tên field API tùy tiện. Đặc biệt, API cũ analyzeContext(text, file) trong project trước đây mới thể hiện luồng một ảnh; cần thống nhất contract nhiều ảnh với Backend trước khi bật tích hợp.
