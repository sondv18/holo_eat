// SPDX-License-Identifier: GPL-3.0-or-later
// Mọi thông báo lỗi máy chủ (badRequest / notFound / conflict / forbidden) phải dịch được sang tiếng Anh,
// kể cả câu có số (mẫu {x} trong en.ts).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { translateMessage } from '../packages/shared/src/i18n/index.ts';
import { makeApp, setupOwner } from './helpers.ts';

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? files(p) : /\.ts$/.test(d.name) && !d.name.endsWith('.test.ts') ? [p] : [];
  });
}

describe('thông báo lỗi máy chủ', () => {
  it('đều có bản tiếng Anh', () => {
    const untranslated = new Set<string>();
    for (const f of files(path.resolve(__dirname, '../apps/server/src'))) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\b(badRequest|notFound|forbidden|unauthorized)\(\s*(['`])((?:(?!\2)[^\\]|\\.)*)\2/g)) {
        const msg = m[3]!.replace(/\$\{[^}]*\}/g, '3');
        check(m[1] === 'notFound' ? `${msg} không tồn tại` : msg); // xem core/errors.ts
      }
      for (const m of src.matchAll(/\bconflict\(\s*'[A-Z_]+',\s*(['`])((?:(?!\1)[^\\]|\\.)*)\1/g)) check(m[2]!.replace(/\$\{[^}]*\}/g, '3'));
    }
    function check(msg: string) {
      if (/[À-ỹđĐ]/.test(msg) && /[À-ỹđĐ]/.test(translateMessage('en', msg))) untranslated.add(msg);
    }
    expect([...untranslated]).toEqual([]);
  });

  it('thu thiếu tiền: báo số tiền đã định dạng, dịch được', async () => {
    const { app } = await makeApp();
    try {
      const c = await setupOwner(app);
      const area = await c.ok<{ id: string }>('POST', '/areas', { name: 'Tầng 1' });
      const table = await c.ok<{ id: string }>('POST', '/tables', { areaId: area.id, name: 'Bàn 01', capacity: 4 });
      const cat = await c.ok<{ id: string }>('POST', '/menu/categories', { name: 'Món chính' });
      const item = await c.ok<{ id: string }>('POST', '/menu/items', { categoryId: cat.id, name: 'Phở', price: 65000, noCook: true });
      const { sessionId } = await c.ok<{ sessionId: string }>('POST', '/sessions', { tableId: table.id, guests: 2 });
      await c.ok('POST', '/orders/items', { sessionId, clientKey: 'k1', items: [{ itemId: item.id, qty: 1, options: [] }] });
      const r = await c.req('POST', '/pay', { sessionId, clientKey: 'p1', payments: [{ method: 'cash', amount: 15000 }] });
      expect(r.statusCode).toBe(422);
      const msg = r.json().error?.message ?? r.json().message;
      expect(msg).toBe('Khách trả thiếu 50.000 ₫');
      expect(translateMessage('en', msg)).toBe('Customer paid 50.000 ₫ short');
    } finally {
      await app.close();
    }
  });
});
