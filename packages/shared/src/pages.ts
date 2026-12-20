// SPDX-License-Identifier: GPL-3.0-or-later
// Quyền cần để mở từng màn hình. Menu, route web và hướng dẫn dùng chung bảng này;
// máy chủ kiểm cùng quyền ở API chính của màn đó (tests/access.test.ts đối chiếu hai phía).
import type { Permission } from './roles.ts';

/** Đường dẫn màn hình (màn chi tiết kết thúc bằng '/') → quyền cần; không có = ai đăng nhập cũng mở được. */
export const PAGE_NEED: Record<string, Permission> = {
  '/map': 'table.view',
  '/order/': 'table.view',
  '/kitchen': 'kitchen.view',
  '/serving': 'serve.confirm',
  '/pay/': 'payment.process',
  '/menu': 'menu.manage',
  '/venue': 'venue.manage',
  '/dashboard': 'report.view',
  '/users': 'users.manage',
};

/** Quyền cần cho một đường dẫn cụ thể (vd. /order/abc → table.view). */
export function pageNeed(pathname: string): Permission | undefined {
  if (PAGE_NEED[pathname]) return PAGE_NEED[pathname];
  const detail = Object.keys(PAGE_NEED).find((k) => k.endsWith('/') && pathname.startsWith(k));
  return detail ? PAGE_NEED[detail] : undefined;
}
