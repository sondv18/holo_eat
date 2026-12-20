// SPDX-License-Identifier: GPL-3.0-or-later
// Nội dung các tour của HOLO Eat. Chỉ là dữ liệu: câu tiếng Việt gốc (dịch ở ../i18n.ts) + tên data-tour.
// Thêm tour mới: viết một TourDef, thêm vào TOURS, gắn data-tour="..." vào JSX của màn tương ứng,
// thêm bản dịch tiếng Anh vào ../i18n.en.ts. onboarding.test.ts tự kiểm tra selector có trong mã nguồn.
//
// Màn Gọi món (/order/<phiên>) và Thanh toán (/pay/<phiên>) chỉ mở được từ một bàn cụ thể: bước của hai màn này
// khai báo route kết thúc bằng '/' ('/order/', '/pay/'). Bước trước chỉ vào sơ đồ bàn và chờ người dùng bấm bàn
// (advanceWhen.appear). Người dùng bấm "Tiếp" mà chưa mở bàn thì engine bỏ qua các bước đó, không chuyển trang.
import type { ChecklistItemDef, JourneyDef, TourDef } from '../types.ts';

const welcome: TourDef = {
  id: 'welcome',
  title: 'Chào mừng đến HOLO Eat',
  screen: 'Bắt đầu',
  summary: 'Làm quen menu, nút trợ giúp và cách xem lại hướng dẫn.',
  // Trang Hướng dẫn: vai trò nào cũng vào được (bếp, dọn bàn không có Tổng quan)
  routes: ['/guide'],
  steps: [
    {
      title: 'Chào mừng đến HOLO Eat',
      body: 'Hướng dẫn sẽ đi lần lượt qua các màn bạn được dùng, theo thứ tự công việc trong quán. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.',
    },
    {
      target: ['nav-main', 'nav-mobile-menu'],
      title: 'Menu chính',
      body: 'Các màn của quán: sơ đồ bàn, bếp, ra đồ, thực đơn, khu vực và bàn, tổng quan... Bạn chỉ thấy các màn mà tài khoản được phép dùng.',
      side: 'right',
    },
    {
      target: 'onb-help',
      title: 'Cần trợ giúp?',
      body: 'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.',
      side: 'left',
    },
  ],
};

const shop: TourDef = {
  id: 'shop',
  title: 'Thông tin quán',
  screen: 'Cài đặt quán',
  summary: 'Tên, địa chỉ, số điện thoại, múi giờ và tài khoản nhận chuyển khoản.',
  routes: ['/settings'],
  perms: ['settings.manage'],
  steps: [
    {
      target: 'settings-shop',
      route: '/settings',
      title: 'Thông tin quán',
      body: 'Điền tên quán, địa chỉ, số điện thoại. Múi giờ dùng để tính ngày của đơn; để trống thì theo giờ của máy chạy phần mềm.',
      side: 'bottom',
    },
    {
      target: 'settings-bank',
      title: 'Tài khoản nhận chuyển khoản',
      body: 'Nhập mã BIN ngân hàng (6 số theo chuẩn VietQR), số tài khoản và tên chủ tài khoản của quán.',
      side: 'bottom',
    },
    {
      target: 'settings-save',
      title: 'Lưu thay đổi',
      body: 'Bấm "Lưu thay đổi" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi quán đã có số điện thoại hoặc địa chỉ.',
      side: 'bottom',
    },
  ],
};

const menu: TourDef = {
  id: 'menu',
  title: 'Thực đơn',
  screen: 'Thực đơn',
  summary: 'Nhóm món, món ăn, giá, tùy chọn (cỡ, độ cay, thêm topping), còn / hết món.',
  routes: ['/menu'],
  perms: ['menu.manage'],
  steps: [
    {
      target: 'menu-tabs',
      route: '/menu',
      title: 'Món ăn và nhóm món',
      body: 'Tạo nhóm món trước (Khai vị, Món chính, Đồ uống...), rồi thêm món vào từng nhóm.',
      side: 'bottom',
    },
    {
      target: 'menu-add',
      route: '/menu',
      title: 'Thêm món',
      body: 'Mỗi món có giá, nhóm món và các tùy chọn có cộng thêm tiền (cỡ lớn, thêm trứng...). Trạm chế biến (Bếp, Bếp lạnh, Quầy bar) hiện trên màn bếp để biết ai làm món nào. Món hết nguyên liệu thì tắt "Còn hàng" để phục vụ không gọi được.',
      side: 'left',
    },
  ],
};

const venue: TourDef = {
  id: 'venue',
  title: 'Khu vực và bàn',
  screen: 'Khu vực & bàn',
  summary: 'Khai báo khu vực (tầng, sân vườn, phòng riêng) và bàn của quán.',
  routes: ['/venue'],
  perms: ['venue.manage'],
  steps: [
    {
      target: 'venue-tabs',
      route: '/venue',
      title: 'Khu vực và bàn',
      body: 'Thêm khu vực trước (Tầng 1, Sân vườn, Phòng VIP...), rồi thêm bàn vào từng khu vực kèm số chỗ ngồi.',
      side: 'bottom',
    },
    {
      target: 'venue-add',
      optional: true,
      title: 'Thêm mới',
      body: 'Bấm để thêm khu vực hoặc bàn. Bàn tạm không dùng thì khóa lại thay vì xóa; bàn khóa không mở được trên sơ đồ.',
      side: 'left',
    },
  ],
};

const users: TourDef = {
  id: 'users',
  title: 'Nhân viên',
  screen: 'Nhân viên',
  summary: 'Tạo tài khoản cho quản lý, thu ngân, phục vụ, bếp, dọn bàn.',
  routes: ['/users'],
  perms: ['users.manage'],
  steps: [
    {
      target: 'users-add',
      route: '/users',
      title: 'Thêm tài khoản',
      body: 'Mỗi người một tài khoản đăng nhập. Chọn vai trò: quản lý, thu ngân, phục vụ, bếp hay dọn bàn; mỗi vai trò chỉ thấy các màn của mình.',
      side: 'left',
    },
    {
      target: 'users-list',
      optional: true,
      title: 'Danh sách nhân viên',
      body: 'Xem ai đăng nhập gần nhất. Người nghỉ việc thì bấm "Sửa", bỏ chọn "Đang hoạt động" để khóa tài khoản, lịch sử vẫn giữ nguyên.',
      side: 'top',
    },
  ],
};

const tableMap: TourDef = {
  id: 'table-map',
  title: 'Sơ đồ bàn',
  screen: 'Sơ đồ bàn',
  summary: 'Xem bàn trống, đang phục vụ, chờ dọn; mở bàn, vào đơn, xác nhận dọn xong.',
  routes: ['/map'],
  perms: ['table.view'],
  steps: [
    {
      target: 'map-legend',
      route: '/map',
      title: 'Trạng thái bàn',
      body: 'Màu cho biết bàn trống, đang phục vụ, chờ thanh toán (khách đã gọi tính tiền), chờ dọn hay tạm khóa. Sơ đồ tự cập nhật khi nhân viên khác thao tác.',
      side: 'bottom',
    },
    {
      target: 'map-tables',
      optional: true,
      title: 'Các bàn',
      body: 'Bàn đang phục vụ hiện tạm tính, số khách và số món còn chờ bếp. Bàn khách vừa trả tiền chuyển sang chờ dọn: dọn xong bấm "Đã dọn xong" để mở lại cho khách mới.',
      side: 'top',
    },
  ],
};

const order: TourDef = {
  id: 'order',
  title: 'Mở bàn và gọi món',
  screen: 'Gọi món',
  summary: 'Mở bàn, chọn món theo từng đợt, gửi bếp, theo dõi món xong và đã ra, chuyển hoặc ghép bàn.',
  routes: ['/order/'],
  perms: ['order.create'],
  steps: [
    {
      target: 'map-tables',
      route: '/map',
      optional: true,
      title: 'Mở bàn để gọi món',
      body: 'Bấm một bàn trống, nhập số khách rồi "Mở bàn & gọi món"; bàn đang có khách thì bấm để vào đơn. Hướng dẫn tự đi tiếp khi màn gọi món mở ra.',
      side: 'top',
      // Đi tiếp khi màn gọi món đã vẽ xong (không dùng advanceWhen.route: đổi đường dẫn xảy ra trước khi dữ liệu tải xong)
      advanceWhen: { appear: 'order-menu' },
    },
    {
      target: 'order-menu',
      route: '/order/',
      optional: true,
      title: 'Chọn món',
      body: 'Lọc theo nhóm món hoặc gõ tên để tìm, bấm món để thêm vào đợt mới. Món có tùy chọn sẽ hỏi thêm tùy chọn, số lượng và ghi chú (ít cay, không hành...).',
      side: 'right',
    },
    {
      target: 'order-items',
      optional: true,
      title: 'Gửi bếp theo từng đợt',
      body: 'Món vừa chọn nằm ở "Đợt mới (chưa gửi)"; bấm "Gửi bếp" để bếp nhận. Mỗi đợt đánh số #1, #2... Món đã gọi hiện số suất xong và đã ra bàn; hủy món phải ghi lý do.',
      side: 'left',
    },
    {
      target: 'order-move',
      optional: true,
      title: 'Chuyển bàn, ghép bàn',
      body: 'Khách đổi chỗ thì chuyển sang bàn trống; đoàn đông thì ghép thêm bàn trống vào cùng một đơn.',
      side: 'bottom',
    },
    {
      target: 'order-bill',
      optional: true,
      title: 'Khách gọi tính tiền',
      body: 'Bấm khi khách xin thanh toán: bàn hiện chờ thanh toán trên sơ đồ để thu ngân biết. Khách gọi thêm món thì bàn tự về đang phục vụ.',
      side: 'bottom',
    },
  ],
};

const kitchen: TourDef = {
  id: 'kitchen',
  title: 'Màn hình bếp',
  screen: 'Bếp',
  summary: 'Xem món cần làm theo món hoặc theo bàn; báo xong từng suất.',
  routes: ['/kitchen'],
  perms: ['kitchen.view'],
  steps: [
    {
      target: 'kitchen-views',
      route: '/kitchen',
      title: 'Theo món hoặc theo bàn',
      body: 'Theo món: gộp số suất cùng món của mọi bàn để nấu một lượt. Theo bàn: xem từng bàn còn món gì. Màn hình tự cập nhật khi phục vụ gửi món mới.',
      side: 'bottom',
    },
    {
      title: 'Báo món xong',
      body: '"Ra 1" báo xong một suất, "Xong" báo xong cả dòng, "Ra hết" báo xong cả món hoặc cả bàn. Món xong chuyển sang màn Ra đồ để phục vụ mang ra bàn.',
    },
  ],
};

const serving: TourDef = {
  id: 'serving',
  title: 'Ra đồ',
  screen: 'Ra đồ',
  summary: 'Món bếp đã làm xong, chờ mang ra bàn.',
  routes: ['/serving'],
  perms: ['serve.confirm'],
  steps: [
    {
      target: 'serving-head',
      route: '/serving',
      title: 'Món sẵn sàng mang ra',
      body: 'Món bếp báo xong hiện ở đây kèm tên bàn. Mang ra rồi bấm "Đã mang ra"; đơn của bàn cập nhật số suất đã ra.',
      side: 'bottom',
    },
  ],
};

const payment: TourDef = {
  id: 'payment',
  title: 'Thanh toán',
  screen: 'Thanh toán',
  summary: 'Tính tiền bàn, giảm giá, thu nhiều hình thức, tiền thừa; bàn chuyển sang chờ dọn.',
  routes: ['/pay/'],
  perms: ['payment.process'],
  steps: [
    {
      target: 'map-tables',
      route: '/map',
      optional: true,
      title: 'Chọn bàn cần tính tiền',
      body: 'Khách xin thanh toán: bấm vào bàn để mở đơn (phục vụ có thể bấm "Khách gọi tính tiền" trước để bàn hiện chờ thanh toán). Hướng dẫn tự đi tiếp khi đơn mở ra.',
      side: 'top',
      advanceWhen: { appear: 'order-pay' },
    },
    {
      target: 'order-pay',
      route: '/order/',
      optional: true,
      title: 'Bấm Thanh toán',
      body: 'Nút "Thanh toán" mở hóa đơn của bàn. Hướng dẫn tự đi tiếp khi hóa đơn hiện ra.',
      side: 'bottom',
      advanceWhen: { appear: 'pay-methods' },
    },
    {
      target: 'pay-total',
      route: '/pay/',
      optional: true,
      title: 'Giảm giá và tổng tiền',
      body: 'Kiểm tra chi tiết món. Giảm giá chỉ người có quyền mới sửa được; tổng thanh toán tự tính lại. Còn món chưa mang ra thì có cảnh báo, vẫn thu được nếu khách yêu cầu.',
      side: 'top',
    },
    {
      target: 'pay-methods',
      optional: true,
      title: 'Hình thức thu',
      body: 'Chọn tiền mặt, chuyển khoản hoặc thẻ; bấm + để tách nhiều hình thức trong một lần thu, "Điền đủ" để điền số còn thiếu. Khách đưa dư thì phần mềm tính tiền thừa.',
      side: 'top',
    },
    {
      target: 'pay-confirm',
      optional: true,
      title: 'Xác nhận thu',
      body: 'Bấm khi đã nhận đủ tiền. Đơn đóng lại, bàn chuyển sang chờ dọn trên sơ đồ.',
      side: 'top',
    },
  ],
};

const dashboard: TourDef = {
  id: 'dashboard',
  title: 'Tổng quan',
  screen: 'Tổng quan',
  summary: 'Việc cần làm để bắt đầu, doanh thu, lượt bàn, món bán chạy trong ngày.',
  routes: ['/dashboard'],
  perms: ['report.view'],
  steps: [
    {
      target: 'onb-checklist',
      route: '/dashboard',
      optional: true,
      title: 'Việc cần làm để bắt đầu',
      body: 'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu của quán). Bấm một việc để được hướng dẫn từng bước.',
      side: 'bottom',
    },
    {
      target: 'dash-stats',
      route: '/dashboard',
      title: 'Số liệu hôm nay',
      body: 'Doanh thu đã thu, số lượt bàn, số đơn đang mở và số món còn chờ bếp.',
      side: 'bottom',
    },
    {
      target: 'dash-charts',
      optional: true,
      title: 'Theo giờ và món bán chạy',
      body: 'Biết giờ nào đông khách và món nào bán chạy để chuẩn bị nguyên liệu, xếp người phục vụ.',
      side: 'top',
    },
  ],
};

export const TOURS: TourDef[] = [welcome, shop, menu, venue, users, tableMap, order, kitchen, serving, payment, dashboard];

/**
 * Hành trình đầy đủ theo thứ tự công việc của quán: chuẩn bị quán (thông tin, thực đơn, bàn, nhân viên) →
 * sơ đồ bàn → gọi món → bếp → ra đồ → thanh toán → tổng quan. Màn người dùng không có quyền thì tự bỏ qua
 * (vd. bếp: Bắt đầu → Bếp → Ra đồ).
 */
export const FULL_JOURNEY: JourneyDef = {
  id: 'journey-full',
  title: 'Hướng dẫn đầy đủ',
  summary: 'Đi lần lượt qua các màn của quán, từ cài đặt, thực đơn, bàn tới gọi món, bếp, ra đồ, thanh toán và xem tổng quan.',
  tourIds: ['welcome', 'shop', 'menu', 'venue', 'users', 'table-map', 'order', 'kitchen', 'serving', 'payment', 'dashboard'],
  autoStartRoles: ['owner'],
};
export const JOURNEYS: JourneyDef[] = [FULL_JOURNEY];

/** Checklist người mới (chỉ hiện cho chủ quán, xem CHECKLIST_PERM). */
export const CHECKLIST: ChecklistItemDef[] = [
  { id: 'shop-info', title: 'Điền thông tin quán', tourId: 'shop', fact: 'shopInfo' },
  { id: 'menu', title: 'Tạo thực đơn', tourId: 'menu', fact: 'hasMenuItem' },
  { id: 'tables', title: 'Khai báo khu vực và bàn', tourId: 'venue', fact: 'hasTable' },
  { id: 'staff', title: 'Tạo tài khoản nhân viên', tourId: 'users', fact: 'hasStaff' },
  { id: 'first-order', title: 'Mở bàn và gọi món đầu tiên', tourId: 'order', fact: 'hasOrder', events: ['visit:/order'] },
  { id: 'first-pay', title: 'Thanh toán bàn đầu tiên', tourId: 'payment', fact: 'hasPaid', events: ['visit:/pay'] },
];

/** Quyền cần có để thấy checklist người mới (chủ quán). */
export const CHECKLIST_PERM = 'settings.manage';
