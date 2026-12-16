# HOLO Eat

Phần mềm quản lý **quán ăn / nhà hàng**: sơ đồ bàn, gọi món theo bàn, màn hình bếp (KDS) theo bàn hoặc tổng hợp theo món, ra đồ, thanh toán, dọn bàn, báo cáo. Nhiều khu vực, nhiều bàn, phục vụ và bếp cùng lúc. Chạy trên máy Windows không cần mạng (điện thoại, máy tính bảng trong quán vào qua Wi-Fi) hoặc trên VPS gắn tên miền.

Giấy phép: GPL-3.0-or-later. Cùng khuôn với HOLO POS, HOLO Salon và HOLO Content.

## Cách quán dùng

```
Mở bàn → gọi món → gửi bếp → bếp làm & ra đồ → gọi thêm → thanh toán → dọn bàn
```

Ba lõi: quản lý bàn — đơn/món — bếp. Mỗi món truy xuất được bàn, đợt gọi, trạm chế biến, số lượng đã làm / đã ra / đã hủy và trạng thái thanh toán. Đặc tả: [docs/02-dac-ta.md](docs/02-dac-ta.md). Kế hoạch: [docs/03-ke-hoach.md](docs/03-ke-hoach.md).

## Trạng thái

MVP: sơ đồ bàn, gọi món, bếp (KDS) theo bàn/theo món, ra đồ, gọi thêm & hủy món, thanh toán, dọn bàn, chuyển/ghép bàn, nhân viên & phân quyền (Chủ quán / Quản lý / Thu ngân / Phục vụ / Bếp / Dọn bàn), báo cáo tổng quan; giao diện sáng/tối, đổi màu, menu ngang/dọc, tiếng Việt/English; bản Windows (launcher, bộ cài), bản VPS (Docker + Caddy). Tách/gộp hóa đơn, kho nguyên liệu, QR tại bàn, mang về: giai đoạn 2–3.

## Chạy khi phát triển

Cần Node 26 và pnpm 10.

```bash
pnpm install
pnpm dev          # máy chủ :47960 (tsx watch) + giao diện Vite :5180
pnpm typecheck && pnpm lint && pnpm test
pnpm build        # apps/web/dist + apps/server/dist/main.cjs
```

Chạy bản đã build:

```bash
EAT_WEB_DIR=apps/web/dist node apps/server/dist/main.cjs
```

Mở trình duyệt tại địa chỉ máy chủ in ra, tạo tài khoản chủ quán.

## Cài trên VPS

```bash
curl -fsSL https://raw.githubusercontent.com/sondv18/holo_eat/main/deploy/install.sh -o install.sh
sudo bash install.sh
```

Docker + Caddy (HTTPS tự động), sao lưu hằng ngày. Chi tiết: [docs/04-cai-dat-vps.md](docs/04-cai-dat-vps.md).

## Biến môi trường

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `EAT_DATA_DIR` | Thư mục dữ liệu (`eat.db`, `secret.key`, log) | `%LOCALAPPDATA%\EatHoloAI\data` hoặc `~/.local/share/EatHoloAI/data` |
| `EAT_PORT` | Cổng | 47960 (chế độ máy tự tìm cổng trống) |
| `EAT_WEB_DIR` | Thư mục giao diện đã build | — |
| `EAT_SECRET` | Chuỗi bí mật để mã hóa thông tin nhạy cảm (nên đặt trên VPS); nếu trống tự sinh `secret.key` | — |
| `EAT_MODE` | `desktop` hoặc `server` (VPS) | desktop |
| `EAT_PUBLIC_HOSTS` | Tên miền được phép (chế độ server) | — |
| `EAT_SETUP_TOKEN` | Mã bắt buộc khi tạo tài khoản chủ trên VPS | sinh ngẫu nhiên, in ra log và file `setup-token.txt` |
| `EAT_HOST`, `EAT_ALLOW_LAN` | Địa chỉ lắng nghe (server); cho máy khác trong LAN truy cập (desktop) | 127.0.0.1 ở desktop, 0.0.0.0 ở server |
| `EAT_SECURE_COOKIE`, `EAT_TRUST_PROXY` | Cookie chỉ qua HTTPS; IP proxy tin cậy (sau Caddy/Nginx) | 1; loopback,uniquelocal |
| `EAT_BACKUP_DIR`, `EAT_BACKUP_KEEP` | Thư mục sao lưu hằng ngày; số bản giữ lại | `<dữ liệu>/backups`; 14 |

## Cấu trúc

```
apps/server     Fastify 5 + node:sqlite, API /api/v1
apps/web        React 19 + Vite + Tailwind 4 + TanStack Query
packages/shared Kiểu dữ liệu, Zod, vai trò/quyền, bản dịch
tests           Test API bằng vitest
docs            Mô tả, đặc tả, kế hoạch
```

Tài liệu chi tiết: [docs/README.md](docs/README.md).

## Miễn trừ trách nhiệm, điều khoản bổ sung, bảo mật

HOLO Eat được cung cấp **nguyên trạng, không có bảo hành**. Tác giả chỉ chịu trách nhiệm về bản phát hành chính thức tại kho mã này; **bản do người khác sửa đổi, đóng gói lại hoặc tải từ nguồn khác thuộc trách nhiệm của người sửa đổi, phân phối**, kể cả lỗi bảo mật do họ gây ra.

- [MIEN-TRU-TRACH-NHIEM.md](MIEN-TRU-TRACH-NHIEM.md): miễn trừ trách nhiệm (tiếng Việt, có tóm tắt tiếng Anh).
- [DIEU-KHOAN-BO-SUNG.md](DIEU-KHOAN-BO-SUNG.md): điều khoản bổ sung theo Điều 7 GPL-3 (bản sửa đổi phải ghi rõ, không dùng tên và thương hiệu HOLO, bồi hoàn).
- [SECURITY.md](SECURITY.md): cơ chế bảo mật và cách báo lỗ hổng (báo riêng, không mở issue công khai).

The additional terms under GPLv3 section 7 in `DIEU-KHOAN-BO-SUNG.md` apply to this program and all modified versions.
