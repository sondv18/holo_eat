// SPDX-License-Identifier: GPL-3.0-or-later
// Vai trò và quyền trong quán ăn (docs/02-dac-ta.md mục Phân quyền).

export type SystemRole = 'owner' | 'manager' | 'cashier' | 'waiter' | 'kitchen' | 'busser';
export const SYSTEM_ROLES: SystemRole[] = ['owner', 'manager', 'cashier', 'waiter', 'kitchen', 'busser'];

export const ROLE_LABELS: Record<SystemRole, string> = {
  owner: 'Chủ quán',
  manager: 'Quản lý',
  cashier: 'Thu ngân',
  waiter: 'Phục vụ',
  kitchen: 'Bếp',
  busser: 'Dọn bàn',
};

/** Quyền trong quán ăn. Giao diện ẩn/hiện theo quyền; máy chủ luôn kiểm lại. */
export type Permission =
  | 'table.view' // xem sơ đồ bàn
  | 'table.manage' // mở bàn, chuyển/ghép bàn, khóa bàn
  | 'order.create' // gọi món, gửi bếp
  | 'order.edit' // sửa số lượng, gọi thêm, hủy món chưa chế biến
  | 'order.void' // hủy món đã/đang chế biến (cần quyền)
  | 'order.price' // giảm giá, sửa giá trên hóa đơn
  | 'kitchen.view' // màn hình bếp (KDS)
  | 'kitchen.update' // đánh dấu chế biến / hoàn thành
  | 'serve.confirm' // xác nhận đã mang món ra bàn
  | 'payment.process' // thanh toán, in hóa đơn
  | 'clean.confirm' // xác nhận dọn bàn xong
  | 'report.view' // báo cáo
  | 'menu.manage' // thực đơn, nhóm món, giá, còn/hết
  | 'venue.manage' // khu vực, bàn
  | 'settings.manage' // cài đặt quán
  | 'users.manage'; // tài khoản đăng nhập

const MATRIX: Record<SystemRole, Permission[]> = {
  owner: [
    'table.view',
    'table.manage',
    'order.create',
    'order.edit',
    'order.void',
    'order.price',
    'kitchen.view',
    'kitchen.update',
    'serve.confirm',
    'payment.process',
    'clean.confirm',
    'report.view',
    'menu.manage',
    'venue.manage',
    'settings.manage',
    'users.manage',
  ],
  manager: [
    'table.view',
    'table.manage',
    'order.create',
    'order.edit',
    'order.void',
    'order.price',
    'kitchen.view',
    'kitchen.update',
    'serve.confirm',
    'payment.process',
    'clean.confirm',
    'report.view',
    'menu.manage',
    'venue.manage',
  ],
  cashier: ['table.view', 'table.manage', 'order.create', 'order.edit', 'order.price', 'serve.confirm', 'payment.process', 'clean.confirm'],
  waiter: ['table.view', 'table.manage', 'order.create', 'order.edit', 'serve.confirm', 'clean.confirm'],
  kitchen: ['kitchen.view', 'kitchen.update', 'serve.confirm'],
  busser: ['table.view', 'clean.confirm'],
};

export function roleCan(role: SystemRole, p: Permission): boolean {
  return MATRIX[role]?.includes(p) ?? false;
}

export function permissionsOf(role: SystemRole): Permission[] {
  return [...(MATRIX[role] ?? [])];
}

export const isOwner = (r: SystemRole) => r === 'owner';
