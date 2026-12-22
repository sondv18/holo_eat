// SPDX-License-Identifier: GPL-3.0-or-later
// Excel đơn hàng hằng ngày: tùy chọn trong Cài đặt > Sao lưu, mặc định bật, giữ 5 bản gần nhất.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import type { FastifyInstance } from 'fastify';
import { Db } from '../apps/server/src/db/database.ts';
import { AppContext } from '../apps/server/src/core/context.ts';
import { buildApp } from '../apps/server/src/http/app.ts';
import { exportOrdersExcel, ordersExcelDir, runDailyOrdersExcel } from '../apps/server/src/app/ordersExcel.ts';
import { Client, setupOwner } from './helpers.ts';

// exceljs là phụ thuộc của apps/server, nạp từ đó để đọc lại file đã xuất.
const ExcelJS = createRequire(new URL('../apps/server/package.json', import.meta.url))('exceljs') as typeof import('exceljs');
const DAY = 86400_000;
const clock = { now: 0 };
let dir: string;
let app: FastifyInstance;
let ctx: AppContext;
let c: Client;

beforeEach(async () => {
  clock.now = Date.UTC(2026, 11, 14, 3, 30); // 10:30 ngày 14/12/2026 giờ Việt Nam
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eat-xl-'));
  const db = new Db(':memory:');
  db.migrate();
  ctx = new AppContext(db, { dataDir: dir, version: 'test', masterKey: randomBytes(32), now: () => clock.now });
  app = await buildApp(ctx);
  c = await setupOwner(app);
  const shop = await c.ok('GET', '/shop');
  await c.ok('PUT', '/shop', { ...shop, timezone: 'Asia/Ho_Chi_Minh' });
});
afterEach(async () => {
  await app.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

/** Một bàn: 2 cơm rang (hủy 1 suất, có lý do) + 1 bia, thanh toán tiền mặt. Tổng 85.000. */
async function sellOne(key = 'a') {
  const area = await c.ok<{ id: string }>('POST', '/areas', { name: `Tầng ${key}` });
  const table = await c.ok<{ id: string }>('POST', '/tables', { areaId: area.id, name: `Bàn ${key}`, capacity: 4 });
  const cat = await c.ok<{ id: string }>('POST', '/menu/categories', { name: `Món ${key}` });
  const com = await c.ok<{ id: string }>('POST', '/menu/items', { categoryId: cat.id, name: 'Cơm rang', price: 65000, station: 'bep' });
  const beer = await c.ok<{ id: string }>('POST', '/menu/items', { categoryId: cat.id, name: 'Bia lon', price: 20000, noCook: true });
  const o = await c.ok<{ sessionId: string }>('POST', '/sessions', { tableId: table.id, guests: 3 });
  const added = await c.ok<{ items: { id: string; name: string }[] }>('POST', '/orders/items', {
    sessionId: o.sessionId,
    clientKey: `k${key}`,
    items: [
      { itemId: com.id, qty: 2, options: [] },
      { itemId: beer.id, qty: 1, options: [] },
    ],
  });
  const comLine = added.items.find((i) => i.name === 'Cơm rang')!;
  await c.ok('POST', `/orders/items/${comLine.id}/void`, { qty: 1, reason: 'Khách đổi ý' });
  return c.ok<{ total: number }>('POST', '/pay', { sessionId: o.sessionId, clientKey: `p${key}`, discount: 0, payments: [{ method: 'cash', amount: 100000 }] });
}

describe('Excel đơn hàng hằng ngày', () => {
  it('mặc định bật; hôm nay chưa xuất, qua ngày thì xuất đúng 1 file có hóa đơn và món; chạy lại không xuất trùng', async () => {
    expect((await c.ok('GET', '/admin/orders-excel')).enabled).toBe(true);
    expect((await sellOne()).total).toBe(85000);
    expect(await runDailyOrdersExcel(ctx)).toEqual([]); // ngày đang bán chưa xuất
    clock.now += DAY;
    expect(await runDailyOrdersExcel(ctx)).toEqual(['DonHang_2026-12-14.xlsx']);
    expect(await runDailyOrdersExcel(ctx)).toEqual([]);

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path.join(ordersExcelDir(ctx), 'DonHang_2026-12-14.xlsx'));
    const inv = wb.getWorksheet('Hóa đơn')!;
    expect(inv.rowCount).toBe(2);
    expect(inv.getRow(1).getCell(9).value).toBe('Tổng tiền');
    expect(inv.getRow(2).getCell(9).value).toBe(85000);
    expect(inv.getRow(2).getCell(10).value).toBe(100000);
    expect(inv.getRow(2).getCell(11).value).toBe('Tiền mặt');
    expect(inv.getRow(2).getCell(4).value).toBe('Bàn a');
    const at = inv.getRow(2).getCell(2).value as Date; // giờ quán (10:30), không theo giờ máy chủ
    expect([at.getUTCHours(), at.getUTCMinutes(), at.getUTCDate()]).toEqual([10, 30, 14]);
    expect(inv.getColumn(9).numFmt).toBe('#,##0');
    const dishes = wb.getWorksheet('Món')!;
    expect(dishes.rowCount).toBe(3);
    const com = [2, 3].map((r) => dishes.getRow(r)).find((r) => r.getCell(3).value === 'Cơm rang')!;
    expect(com.getCell(5).value).toBe(2);
    expect(com.getCell(6).value).toBe(1);
    expect(com.getCell(8).value).toBe(65000);
    expect(String(com.getCell(9).value)).toContain('Khách đổi ý');
  });

  it('máy tắt nhiều ngày: xuất bù các ngày có đơn (tối đa 5 ngày gần nhất), không xuất ngày hôm nay', async () => {
    await sellOne('a');
    clock.now += 2 * DAY; // 16/12
    await sellOne('b');
    clock.now += 3 * DAY; // 19/12
    expect(await runDailyOrdersExcel(ctx)).toEqual(['DonHang_2026-12-14.xlsx', 'DonHang_2026-12-16.xlsx']);
    expect(ctx.getMeta('orders_excel_last_day')).toBe('2026-12-18');
  });

  it('API liệt kê và tải về; người không có quyền cài đặt bị chặn; tên file lạ bị chặn', async () => {
    await sellOne();
    clock.now += DAY;
    await runDailyOrdersExcel(ctx);
    const list = await c.ok('GET', '/admin/orders-excel');
    expect(list.keep).toBe(5);
    expect(list.items.map((f: { name: string }) => f.name)).toEqual(['DonHang_2026-12-14.xlsx']);
    const dl = await c.req('GET', '/admin/orders-excel/DonHang_2026-12-14.xlsx/download');
    expect(dl.statusCode).toBe(200);
    expect(dl.headers['content-type']).toContain('spreadsheetml');
    expect(dl.rawPayload.subarray(0, 2).toString()).toBe('PK');
    expect((await c.req('GET', '/admin/orders-excel/..%2Feat.db/download')).statusCode).toBe(422);
    expect((await c.req('GET', '/admin/orders-excel/DonHang_2020-01-01.xlsx/download')).statusCode).toBe(404);
    for (const role of ['manager', 'cashier']) {
      await c.ok('POST', '/users', { username: `u_${role}`, fullName: role, role, password: 'matkhau123' });
      const u = new Client(app);
      await u.login(`u_${role}`, 'matkhau123');
      expect((await u.req('GET', '/admin/orders-excel')).statusCode).toBe(403);
      expect((await u.req('GET', '/admin/orders-excel/DonHang_2026-12-14.xlsx/download')).statusCode).toBe(403);
      expect((await u.req('PUT', '/admin/orders-excel', { enabled: false })).statusCode).toBe(403);
    }
  });

  it('giữ 5 bản gần nhất, không xóa file khác', async () => {
    await sellOne();
    const xl = ordersExcelDir(ctx);
    for (let d = 1; d <= 6; d++) fs.writeFileSync(path.join(xl, `DonHang_2026-12-0${d}.xlsx`), 'x');
    fs.writeFileSync(path.join(xl, 'ghi-chu.txt'), 'không phải file Excel đơn, không được xóa');
    expect(await exportOrdersExcel(ctx, '2026-12-14')).toBe('DonHang_2026-12-14.xlsx');
    const kept = fs.readdirSync(xl).filter((f) => f.startsWith('DonHang_')).sort();
    expect(kept).toEqual(['DonHang_2026-12-03.xlsx', 'DonHang_2026-12-04.xlsx', 'DonHang_2026-12-05.xlsx', 'DonHang_2026-12-06.xlsx', 'DonHang_2026-12-14.xlsx']);
    expect(fs.existsSync(path.join(xl, 'ghi-chu.txt'))).toBe(true);
  });

  it('ngày không có đơn không tạo file; tắt tùy chọn thì không xuất', async () => {
    expect(await exportOrdersExcel(ctx, '2026-12-14')).toBeNull();
    expect((await c.ok('PUT', '/admin/orders-excel', { enabled: false })).enabled).toBe(false);
    expect((await c.ok('GET', '/admin/orders-excel')).enabled).toBe(false);
    await sellOne();
    clock.now += DAY;
    expect(await runDailyOrdersExcel(ctx)).toEqual([]);
    expect(fs.readdirSync(ordersExcelDir(ctx))).toEqual([]);
  });
});
