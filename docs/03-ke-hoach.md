# 03 · Kế hoạch xây dựng — HOLO Eat

Nguyên tắc:
- **Dựng từ khuôn HOLO**: sao chép HOLO Salon, bỏ phần nghiệp vụ salon (xoay tua, phiếu, tiền công),
  giữ đăng nhập, phân quyền, i18n, giao diện sáng/tối và màu, launcher Windows, bộ cài, Docker, CI.
- **Mỗi giai đoạn kết thúc bằng một bản dùng được.**
- Quy tắc nghiệp vụ lấy theo mã trong `02-dac-ta.md`; test đặt tên theo mã (ví dụ `KDS-05 không vượt số đã gọi`).

## Tên

| | Giá trị |
|---|---|
| Tên hiển thị | HOLO Eat |
| Tên kỹ thuật (exe, thư mục dữ liệu, registry, mutex) | `EatHoloAI` |
| Repo | GitHub `sondv18/holo_eat` (thư mục trên máy `D:/ai_code/holo_eat`) |
| Thư mục dữ liệu Windows | `%LOCALAPPDATA%\EatHoloAI\data` |
| Tiền tố biến môi trường | `EAT_` (ví dụ `EAT_DATA_DIR`, `EAT_PORT`, `EAT_MODE`) |
| Cổng mặc định | 47960 |

## Giai đoạn 0 — Dựng khung (xong)

- Sao chép khung HOLO Salon, đổi tên, bỏ bảng và màn hình của salon.
- Menu: Sơ đồ bàn, Bếp, Ra đồ, Thực đơn, Khu vực & bàn, Tổng quan, Nhân viên, Cài đặt.
- Vai trò Chủ quán, Quản lý, Thu ngân, Phục vụ, Bếp, Dọn bàn và bảng quyền mục 8 của `02-dac-ta.md`.

**Xong khi:** typecheck, lint, test, build qua; chạy được bằng exe và Docker; đăng nhập được.

## Giai đoạn 1 — MVP ba lõi (xong) → bản 0.1

1. Khu vực, bàn, sơ đồ bàn với trạng thái suy ra; chuyển / ghép bàn, tạm khóa.
2. Thực đơn: nhóm món, món (trạm chế biến, `no_cook`, còn/hết), tùy chọn.
3. Gọi món theo đợt (`client_key` chống trùng — BR-03/BR-10); theo dõi số lượng theo trạng thái.
4. Bếp (KDS) theo bàn và tổng hợp theo món, làm từng phần (KDS-04/KDS-05); ra đồ (`served_qty`).
5. Gọi thêm, sửa, hủy món theo quyền (BR-08/BR-17).
6. Thanh toán nhiều hình thức, đóng phiên, bàn Chờ dọn → dọn → Trống (BR-11/BR-12/BR-13).
7. Báo cáo tổng quan: doanh thu, lượt bàn, đơn mở, món chờ bếp, doanh thu theo giờ, món bán chạy.
8. Cập nhật tức thời qua SSE.

**Xong khi:** một ca của quán chạy trọn trên phần mềm: mở bàn, gọi món nhiều đợt, bếp làm & ra đồ,
gọi thêm, hủy một món, thanh toán, dọn bàn; số liệu đúng trên cả máy quầy và điện thoại qua Wi-Fi.
(Đã kiểm thử tự động ở `tests/order.test.ts` và chạy thử trên trình duyệt.)

## Giai đoạn 2 — Hóa đơn nâng cao, kho, ca → bản 0.2

1. Tách / gộp hóa đơn theo món, số lượng hoặc số tiền (BR-07).
2. Trả lại món, làm lại, chính sách tiền (BR-09).
3. Ca làm & bàn giao tiền, cảnh báo bàn chưa thanh toán khi đóng ca (BR-15).
4. Kho nguyên liệu, định mức món, giá vốn; thu chi, công nợ nhà cung cấp.
5. In phiếu bếp / hóa đơn K80/K58 (dùng lại phần in của HOLO POS); nhiều trạm bếp (BR-14).

## Giai đoạn 3 — Hoàn thiện và phát hành → bản 1.0

- Khách tự gọi món bằng QR tại bàn; đơn mang về / giao hàng (BR-16); nhiều chi nhánh (bản VPS).
- Hướng dẫn nhanh, trang hướng dẫn sử dụng, video giới thiệu; dữ liệu mẫu + nút xóa.
- Kiểm thử trên quán thật ít nhất một tuần; phát hành `v1.0.0`: Setup.exe, portable.zip, Docker, `install.sh`.

## Để sau 1.0

Khuyến mãi & khách hàng thân thiết, tích điểm, đặt bàn trước, màn hình khách (customer display),
kết nối HOLO POS cho hàng hóa có tồn kho.
