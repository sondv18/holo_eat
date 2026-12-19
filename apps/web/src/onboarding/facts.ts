// SPDX-License-Identifier: GPL-3.0-or-later
// Dữ kiện cho checklist người mới, đọc từ API có sẵn của HOLO Eat (chỉ GET, không sửa server).
// Mỗi dữ kiện đọc riêng: lỗi/thiếu quyền => undefined (coi như chưa biết, việc đó chưa đánh dấu).
import { apiGet } from './adapter.ts';
import type { Facts, Viewer } from './types.ts';

async function safe<T>(fn: () => Promise<T>): Promise<T | undefined> {
  try {
    return await fn();
  } catch {
    return undefined;
  }
}

/** true khi đúng, undefined khi chưa thấy (để việc còn có thể xong nhờ sự kiện đã mở màn đó). */
const yes = (v: boolean | undefined) => (v ? true : undefined);

export async function loadFacts(v: Viewer): Promise<Facts> {
  const has = (p: string) => v.permissions.includes(p);
  const [shop, items, map, users, dash] = await Promise.all([
    safe(() => apiGet<{ phone?: string | null; address?: string | null }>('/shop')),
    has('menu.manage') ? safe(() => apiGet<unknown[]>('/menu/items')) : undefined,
    has('table.view') ? safe(() => apiGet<{ areas: { tables: { sessionId?: string | null }[] }[] }>('/map')) : undefined,
    has('users.manage') ? safe(() => apiGet<unknown[]>('/users')) : undefined,
    has('report.view') ? safe(() => apiGet<{ revenueToday: number; tableTurns: number; openSessions: number }>('/dashboard')) : undefined,
  ]);
  const tables = map && Array.isArray(map.areas) ? map.areas.flatMap((a) => a.tables ?? []) : undefined;
  // Không có API lịch sử đơn: đơn / thanh toán đầu tiên suy từ số liệu hôm nay hoặc bàn đang mở,
  // cộng thêm sự kiện đã mở màn gọi món / thanh toán (tours/index.ts › CHECKLIST.events) để không mất dấu qua ngày.
  return {
    shopInfo: shop ? !!(shop.phone?.trim() || shop.address?.trim()) : undefined,
    hasMenuItem: Array.isArray(items) ? items.length > 0 : undefined,
    hasTable: tables ? tables.length > 0 : undefined,
    hasStaff: Array.isArray(users) ? users.length > 1 : undefined,
    hasOrder: yes(!!dash && (dash.tableTurns > 0 || dash.openSessions > 0)) ?? yes(!!tables?.some((t) => !!t.sessionId)),
    hasPaid: yes(!!dash && dash.revenueToday > 0),
  };
}
