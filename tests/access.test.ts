// SPDX-License-Identifier: GPL-3.0-or-later
// Menu / route web (PAGE_NEED) và máy chủ dùng cùng quyền: với mỗi vai trò, API chính của từng màn
// trả 403 đúng khi vai trò đó không được thấy màn ấy trên menu, và ngược lại.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PAGE_NEED, pageNeed, roleCan, SYSTEM_ROLES, type SystemRole } from '@eat/shared';
import { Client, makeApp, setupOwner, type TestApp } from './helpers.ts';

let t: TestApp;
const clients = {} as Record<SystemRole, Client>;
let sessionId = '';

beforeAll(async () => {
  t = await makeApp();
  const owner = await setupOwner(t.app);
  clients.owner = owner;
  const area = await owner.ok<{ id: string }>('POST', '/areas', { name: 'Tầng 1' });
  const table = await owner.ok<{ id: string }>('POST', '/tables', { areaId: area.id, name: 'Bàn 01', capacity: 4 });
  const cat = await owner.ok<{ id: string }>('POST', '/menu/categories', { name: 'Món chính' });
  const item = await owner.ok<{ id: string }>('POST', '/menu/items', { categoryId: cat.id, name: 'Cơm rang', price: 65000, station: 'bep' });
  sessionId = (await owner.ok<{ sessionId: string }>('POST', '/sessions', { tableId: table.id, guests: 2 })).sessionId;
  await owner.ok('POST', '/orders/items', { sessionId, clientKey: 'k1', items: [{ itemId: item.id, qty: 1, options: [] }] });
  for (const role of SYSTEM_ROLES.filter((r) => r !== 'owner')) {
    await owner.ok('POST', '/users', { username: `u_${role}`, fullName: role, role, password: 'matkhau123' });
    const c = new Client(t.app);
    await c.login(`u_${role}`, 'matkhau123');
    clients[role] = c;
  }
});
afterAll(async () => {
  await t?.app.close();
});

// API đầu tiên mỗi màn gọi (màn Thực đơn / Khu vực đọc danh mục chung nên kiểm bằng thao tác ghi)
const PAGE_API: Record<string, () => [string, string, unknown?]> = {
  '/map': () => ['GET', '/map'],
  '/order/': () => ['GET', `/sessions/${sessionId}`],
  '/kitchen': () => ['GET', '/kitchen'],
  '/serving': () => ['GET', '/serving'],
  '/pay/': () => ['GET', `/sessions/${sessionId}/bill`],
  '/menu': () => ['POST', '/menu/categories', { name: 'Nhóm thử' }],
  '/venue': () => ['POST', '/areas', { name: 'Khu thử' }],
  '/dashboard': () => ['GET', '/dashboard'],
  '/users': () => ['GET', '/users'],
};

describe('quyền theo màn hình', () => {
  it('mọi màn trong PAGE_NEED đều có API để đối chiếu', () => {
    expect(Object.keys(PAGE_API).sort()).toEqual(Object.keys(PAGE_NEED).sort());
  });
  it('pageNeed nhận ra màn chi tiết', () => {
    expect(pageNeed('/order/abc')).toBe('table.view');
    expect(pageNeed('/pay/abc')).toBe('payment.process');
    expect(pageNeed('/settings')).toBeUndefined();
  });
  for (const role of SYSTEM_ROLES)
    it(`${role}: API của màn bị chặn đúng khi menu ẩn màn đó`, async () => {
      const got: Record<string, boolean> = {};
      const want: Record<string, boolean> = {};
      for (const [page, need] of Object.entries(PAGE_NEED)) {
        const [m, url, body] = PAGE_API[page]!();
        const r = await clients[role].req(m, url, body);
        got[page] = r.statusCode !== 403;
        want[page] = roleCan(role, need);
        if (want[page]) expect(r.statusCode, `${role} ${m} ${url}: ${r.body}`).toBeLessThan(300);
      }
      expect(got).toEqual(want);
    });
});
