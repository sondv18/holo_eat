# 01 · Mô tả sản phẩm — HOLO Eat

**HOLO Eat** — phần mềm quản lý quán ăn / nhà hàng: từ khách vào bàn, gọi món, chuyển yêu cầu
xuống bếp, chế biến, ra đồ, gọi thêm, thanh toán, dọn bàn đến báo cáo doanh thu.

Thuộc bộ sản phẩm HOLO (cùng khuôn với HOLO POS, HOLO Salon, HOLO Content): chạy **offline trên
một máy Windows** hoặc **trên VPS** (nhiều máy/điện thoại qua mạng), giao diện Việt/Anh, sáng/tối,
mã nguồn mở GPL-3.0-or-later.

## Mục tiêu
Quản lý toàn bộ hoạt động của quán ăn theo mô hình thực tế: nhiều khu vực, nhiều bàn, nhiều nhân
viên phục vụ và bếp hoạt động đồng thời. Mở rộng được cho quán nhậu, lẩu nướng, quán cơm, nhà hàng.

## Ba lõi nghiệp vụ độc lập nhưng liên thông
1. **Quản lý bàn** — khu vực, bàn, sơ đồ bàn, vòng đời phiên phục vụ (mở / chuyển / ghép / dọn bàn).
2. **Đơn & món** — gọi món theo đợt, mỗi món truy xuất được bàn, đợt gọi, trạm chế biến, số lượng
   đã làm / đã ra / đã hủy và trạng thái thanh toán.
3. **Bếp (KDS)** — xem món cần làm theo bàn hoặc tổng hợp theo món, đánh dấu làm xong từng phần.

Mỗi **món** trong đơn theo dõi SỐ LƯỢNG theo trạng thái (đặt / đã làm / đã ra / đã hủy), không dùng
một trạng thái chung cho cả dòng — vì một bàn có thể có món đã ra, món đang nấu và món vừa gọi thêm.

## Quy trình tổng thể
1. Khách vào quán → chọn bàn trống, số khách (mở phiên phục vụ).
2. Nhân viên gọi món → chọn món, số lượng, ghi chú → gửi bếp (một đợt).
3. Bếp nhận món → xem theo bàn hoặc tổng hợp theo món.
4. Chế biến và ra đồ → bếp đánh dấu xong, nhân viên mang ra bàn và xác nhận đã phục vụ.
5. Khách gọi thêm / đổi món → tạo đợt mới, chỉ gửi phần phát sinh xuống bếp.
6. Thanh toán → kiểm hóa đơn, giảm giá, thu tiền (nhiều hình thức).
7. Dọn bàn → sau thanh toán bàn chuyển **Chờ dọn**; xác nhận dọn xong thì bàn mới **Trống**.

## Trạng thái bàn
Trống · Đang phục vụ · Chờ thanh toán · Chờ dọn · Tạm khóa.

## Phạm vi theo giai đoạn
- **MVP (đã dựng):** sơ đồ bàn, gọi món theo bàn, bếp theo bàn / theo món, ra đồ, gọi thêm & hủy
  món, thanh toán, dọn bàn, chuyển/ghép bàn, nhân viên & phân quyền, báo cáo tổng quan.
- **Giai đoạn 2:** tách/gộp hóa đơn, ca làm & bàn giao tiền, kho nguyên liệu & định mức, khuyến mãi.
- **Giai đoạn 3:** khách tự gọi món bằng QR tại bàn, đơn mang về / giao hàng, nhiều chi nhánh.

Xem chi tiết đặc tả ở [02-dac-ta.md](02-dac-ta.md) và kế hoạch màn hình ở [03-ke-hoach.md](03-ke-hoach.md).
