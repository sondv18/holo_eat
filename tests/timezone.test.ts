// SPDX-License-Identifier: GPL-3.0-or-later
// Tổng quan tính ngày / nửa đêm / giờ theo múi giờ của quán, không theo múi giờ máy chủ
// (VPS, Docker thường chạy UTC; quán ở Việt Nam UTC+7).
import { randomBytes } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DashboardDto, ShopDto } from '@eat/shared';
import { dayStartMs, hourOf } from '@eat/shared';
import { Db } from '../apps/server/src/db/database.ts';
import { AppContext } from '../apps/server/src/core/context.ts';
import { buildApp } from '../apps/server/src/http/app.ts';
import { setupOwner } from './helpers.ts';

const oldTz = process.env.TZ;
beforeAll(() => {
  process.env.TZ = 'UTC'; // máy chủ chạy UTC
});
afterAll(() => {
  process.env.TZ = oldTz;
});

describe('múi giờ của quán', () => {
  it('dayStartMs / hourOf theo múi giờ cho trước', () => {
    expect(new Date(dayStartMs('2026-12-20', 'Asia/Ho_Chi_Minh')).toISOString()).toBe('2026-12-19T17:00:00.000Z');
    expect(new Date(dayStartMs('2026-12-20', 'UTC')).toISOString()).toBe('2026-12-20T00:00:00.000Z');
    // giờ mùa hè: New York 08/03/2026 lùi giờ lúc 2h, nửa đêm vẫn là UTC-5
    expect(new Date(dayStartMs('2026-03-08', 'America/New_York')).toISOString()).toBe('2026-03-08T05:00:00.000Z');
    expect(new Date(dayStartMs('2026-03-09', 'America/New_York')).toISOString()).toBe('2026-03-09T04:00:00.000Z');
    expect(hourOf(Date.parse('2026-12-19T18:30:00Z'), 'Asia/Ho_Chi_Minh')).toBe(1);
    expect(hourOf(Date.parse('2026-12-19T18:30:00Z'), 'UTC')).toBe(18);
  });

  it('hóa đơn lúc 01:30 sáng (giờ VN) tính vào doanh thu hôm nay, cột 1 giờ', async () => {
    let now = Date.parse('2026-12-19T18:30:00Z'); // 01:30 ngày 20/12 giờ VN
    const db = new Db(':memory:');
    db.migrate();
    const ctx = new AppContext(db, { dataDir: '.', version: 'test', masterKey: randomBytes(32), now: () => now });
    const app = await buildApp(ctx);
    try {
      const c = await setupOwner(app);
      const shop = await c.ok<ShopDto>('GET', '/shop');
      await c.ok('PUT', '/shop', { ...shop, timezone: 'Asia/Ho_Chi_Minh' });
      const area = await c.ok<{ id: string }>('POST', '/areas', { name: 'Tầng 1' });
      const table = await c.ok<{ id: string }>('POST', '/tables', { areaId: area.id, name: 'Bàn 01', capacity: 4 });
      const cat = await c.ok<{ id: string }>('POST', '/menu/categories', { name: 'Món chính' });
      const item = await c.ok<{ id: string }>('POST', '/menu/items', { categoryId: cat.id, name: 'Phở', price: 50000, noCook: true });
      const { sessionId } = await c.ok<{ sessionId: string }>('POST', '/sessions', { tableId: table.id, guests: 2 });
      await c.ok('POST', '/orders/items', { sessionId, clientKey: 'k1', items: [{ itemId: item.id, qty: 2, options: [] }] });
      await c.ok('POST', '/pay', { sessionId, clientKey: 'p1', payments: [{ method: 'cash', amount: 100000 }] });

      now = Date.parse('2026-12-20T03:00:00Z'); // 10:00 cùng ngày giờ VN
      const d = await c.ok<DashboardDto>('GET', '/dashboard');
      expect(d.revenueToday).toBe(100000);
      expect(d.tableTurns).toBe(1);
      expect(d.byHour).toEqual([{ hour: 1, revenue: 100000 }]);

      now = Date.parse('2026-12-20T17:30:00Z'); // 00:30 ngày 21/12 giờ VN: sang ngày mới
      expect((await c.ok<DashboardDto>('GET', '/dashboard')).revenueToday).toBe(0);
    } finally {
      await app.close();
    }
  });
});
