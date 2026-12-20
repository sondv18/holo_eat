# 02 · Đặc tả nghiệp vụ và kỹ thuật — HOLO Eat

Tiền lưu **số nguyên đồng**. Thời gian lưu **mili-giây UTC**. "Ngày làm việc" theo múi giờ của quán.

## 1. Khu vực & bàn
- Khu vực: `name`, `sort`, `active`. Bàn: `area_id`, `name`, `capacity`, `sort`, `active`,
  `locked` (tạm khóa), `needs_cleaning` (chờ dọn).
- Trạng thái bàn suy ra: có phiên đang mở → *Đang phục vụ* (phiên `open`) / *Chờ thanh toán*
  (phiên `paying`); ngược lại `needs_cleaning` → *Chờ dọn*; `locked` → *Tạm khóa*; còn lại *Trống*.
- *Chờ thanh toán*: khách gọi tính tiền (`POST /sessions/:id/bill-request {requested: true}`, quyền
  `table.manage`, đơn phải có món) → phiên `paying`. Bỏ yêu cầu (`requested: false`) hoặc gọi thêm món → về `open`;
  thanh toán xong → `closed` (bàn *Chờ dọn*). Mỗi lần đổi ghi nhật ký `session.bill_request` / `session.bill_cancel`.

## 2. Thực đơn
- Nhóm món (`menu_categories`) và món (`menu_items`): giá, đơn vị, trạm chế biến (`station`:
  bep/bar/lanh…), `no_cook` (món không cần chế biến: bia lon, nước chai), `available` (còn/hết),
  thời gian làm, tùy chọn (`menu_item_options`: topping/size/mức cay với `price_delta`).
- Giá và tùy chọn khi lưu vào đơn được **chốt (snapshot)**, đổi bảng giá sau không ảnh hưởng đơn cũ.
- Món hết (`available=0`) không gọi thêm được. Giá tùy chọn luôn tính lại từ thực đơn (không tin
  giá do giao diện gửi lên).

## 3. Phiên phục vụ & gọi món
- Một phiên (`dining_sessions`) chiếm 1..n bàn (`session_tables`, ghép bàn). Mã `DSyyMMddNNNN`.
- Mỗi lần gửi bếp = một **đợt** (`order_rounds`) với `client_key` duy nhất.
- Món (`order_items`) theo dõi: `qty` (đặt), `done_qty` (đã làm), `served_qty` (đã ra),
  `void_qty` (đã hủy). Món `no_cook`: `done_qty = qty` ngay khi tạo (bỏ qua bếp).
- Trạng thái dòng món (suy ra): `queued` chờ bếp · `cooking` đang làm · `ready` chờ ra ·
  `served` đã ra · `void` đã hủy.

## 4. Bếp (KDS)
Cùng một nguồn dữ liệu, hai chế độ xem:
- **Theo món:** gộp số lượng cần làm theo (tên + trạm + tùy chọn), vẫn giữ breakdown từng bàn.
- **Theo bàn:** từng bàn đang chờ món gì.

Mỗi thay đổi số lượng trạng thái ghi `kitchen_item_events` (done/serve/void) kèm người, giờ, số lượng, lý do.

## 5. Nghiệp vụ ra đồ
Bếp làm xong (`done_qty`) ≠ khách đã nhận. Nhân viên xác nhận đã phục vụ (`served_qty`). Món đã làm
xong chờ mang ra = `done_qty − served_qty`.

## 6. Thanh toán
Hóa đơn (`invoices`) gộp các món `qty − void_qty > 0` thành dòng. `total = subtotal − discount`.
Thu tiền nhiều hình thức (`invoice_payments`: cash/transfer/card). Thanh toán xong: phiên `closed`,
mọi bàn của phiên `needs_cleaning = 1`. Mã `HDyyMMddNNNN`.

In (máy in nhiệt 80 / 58 mm theo Cài đặt > In hóa đơn), mở trang `/print/...` trong iframe ẩn rồi `window.print()`:
hóa đơn đã thanh toán (`/print/invoice/:id`, tự in sau khi thu nếu bật *Tự in hóa đơn*) và phiếu tạm tính
(`/print/bill/:sessionId`, nút *In tạm tính* ở màn thanh toán; in tạm tính cũng chuyển bàn sang *Chờ thanh toán*).
Phần chuyển khoản và phiếu tạm tính hiện mã **VietQR** (chuẩn EMVCo/NAPAS, tạo trên máy, `packages/shared/src/vietqr.ts`)
đúng số tiền khi quán đã khai báo BIN ngân hàng + số tài khoản. Kiểm thử trên trình duyệt: `scripts/print-e2e.ts`
(ghi dữ liệu, chỉ chạy trên máy chủ thử).

## 7. Dọn bàn
Sau thanh toán bàn **Chờ dọn**; xác nhận dọn (`clean.confirm`) → `needs_cleaning = 0` → *Trống*.

## 8. Phân quyền (vai trò → quyền)
| Vai trò | Quyền chính |
|---|---|
| Chủ quán (owner) | toàn quyền |
| Quản lý (manager) | như chủ, trừ cài đặt quán & tài khoản |
| Thu ngân (cashier) | mở/gọi/giảm giá, ra đồ, thanh toán, dọn bàn |
| Phục vụ (waiter) | mở bàn, gọi món, chuyển/ghép, ra đồ, dọn bàn |
| Bếp (kitchen) | màn bếp, đánh dấu chế biến, xác nhận ra đồ |
| Dọn bàn (busser) | xem sơ đồ, xác nhận dọn |

Hủy món **đã chế biến** cần `order.void`; món còn chờ bếp chỉ cần `order.edit`. Giảm giá cần `order.price`.
Máy chủ luôn kiểm quyền; giao diện chỉ ẩn/hiện cho gọn.
Quyền mở từng màn nằm ở một bảng chung `PAGE_NEED` (`packages/shared/src/pages.ts`): menu, route web (gõ thẳng địa chỉ
không đủ quyền thì về màn chính) và API chính của màn đó dùng cùng quyền; `tests/access.test.ts` đối chiếu từng vai trò.

## 9. Tình huống thực tế (mã BR — đã xử lý ở MVP)
| Mã | Tình huống | Xử lý |
|---|---|---|
| BR-01 | Hai người cùng mở một bàn | Một bàn chỉ một phiên đang mở (chặn 409) |
| BR-03 | Mất mạng khi gửi bếp | `client_key` của đợt chống gửi trùng |
| BR-05 | Khách đổi bàn | Chuyển phiên, giữ nguyên món & lịch sử |
| BR-06 | Khách ghép bàn | Nhiều bàn chung một phiên |
| BR-08 | Bếp làm thiếu | Theo dõi số còn phải làm (`qty−void−done`) |
| BR-10 | Gọi món nhiều lần | Chỉ gửi phần phát sinh (đợt mới) |
| BR-11 | Thanh toán xong | Bàn Chờ dọn, chưa coi là trống |
| BR-12 | Quên dọn bàn | Quản lý xác nhận dọn thay |
| BR-13 | Hai thu ngân cùng thu | Chặn thanh toán trùng; gửi lại trả hóa đơn đã có |
| BR-17 | Hủy sau khi bếp đã làm | Ghi nhận hao hụt (`done` vượt số còn lại) |
| KDS-04 | Làm từng phần số lượng | `done_qty` tăng dần |
| KDS-05 | Không vượt số đã gọi | Chặn `done` vượt `pending` |

**Giai đoạn 2+:** tách/gộp hóa đơn (BR-07), trả lại món (BR-09), mang về (BR-16), nhiều bếp (BR-14),
đóng ca còn bàn chưa thanh toán (BR-15), kho & giá vốn.

## 10. Nguyên tắc kỹ thuật
Realtime qua SSE (`/api/v1/events`, kinds: tables/menu/orders/kitchen). Ghi dữ liệu trong
transaction (`BEGIN IMMEDIATE`). Idempotency bằng `client_key`. Audit log mọi thao tác hủy/sửa/giảm
giá/thanh toán. Không nhúng khóa/mật khẩu mặc định vào mã (mỗi bản tự sinh secret).

## 11. Bảng dữ liệu (SQLite)
`users`, `sessions`, `audit_log`, `settings`, `app_meta` ·
`areas`, `dining_tables` ·
`menu_categories`, `menu_items`, `menu_item_options` ·
`dining_sessions`, `session_tables`, `order_rounds`, `order_items`, `kitchen_item_events` ·
`invoices`, `invoice_payments`.
Xem `apps/server/src/db/migrations.ts`.
