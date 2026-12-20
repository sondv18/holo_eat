// SPDX-License-Identifier: GPL-3.0-or-later
// Kiểm thử in hóa đơn / phiếu tạm tính / VietQR trên app đang chạy (Playwright, Edge/Chrome có sẵn, tiếng Việt).
// GHI DỮ LIỆU: đặt tài khoản ngân hàng giả cho quán, mở một bàn trống, gọi món, thu tiền rồi dọn bàn.
// Chỉ chạy trên máy chủ thử với dữ liệu giả, KHÔNG chạy trên dữ liệu thật.
//   EAT_E2E_URL=http://127.0.0.1:47960 EAT_E2E_USER=<chủ quán> EAT_E2E_PASS=<mk> [EAT_E2E_SHOTS=thu-muc-anh] node scripts/print-e2e.ts
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import crypto from 'node:crypto';
const B = (process.env.EAT_E2E_URL ?? 'http://127.0.0.1:47960').replace(/\/$/, '');
const SHOTS = process.env.EAT_E2E_SHOTS ?? '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const errs: string[] = [];
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--lang=vi-VN'] });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
const r = await ctx.request.post(`${B}/api/v1/auth/login`, { data: { username: process.env.EAT_E2E_USER, password: process.env.EAT_E2E_PASS } });
const me = await r.json();
const H = { 'X-CSRF-Token': me.csrfToken };
await ctx.addInitScript(([k]: string[]) => { const v = JSON.parse(localStorage.getItem(k) ?? '{}'); v.seen = { ...(v.seen ?? {}), welcome: { at: 1, v: 1 }, 'journey-full': { at: 1, v: 1 } }; v.lastVersion = '999.0.0'; localStorage.setItem(k, JSON.stringify(v)); }, [`holo.onb.v1:eat:main:${me.id}`]);
const api = async (m: string, p: string, d?: unknown): Promise<any> => { const x = await ctx.request.fetch(`${B}/api/v1${p}`, { method: m, data: d, headers: H }); if (!x.ok()) throw new Error(`${m} ${p} ${x.status()} ${await x.text()}`); return x.json(); };
const shop = await api('GET', '/shop');
await api('PUT', '/shop', { ...shop, bankBin: '970436', bankAccountNo: '0000000001', bankAccountName: 'QUAN THU NGHIEM' });
const map = await api('GET', '/map');
const free = map.areas.flatMap((a: { tables: { id: string; status: string }[] }) => a.tables).find((t: { status: string }) => t.status === 'free');
if (!free) throw new Error('Cần một bàn trống');
const o = await api('POST', '/sessions', { tableId: free.id, guests: 2 });
const items = await api('GET', '/menu/items');
await api('POST', '/orders/items', { sessionId: o.sessionId, clientKey: crypto.randomUUID(), items: [{ itemId: items[0].id, qty: 2 }] });
const page = await ctx.newPage();
page.on('pageerror', (e: Error) => errs.push('lỗi trang: ' + e.message));
// màn thanh toán: giảm giá không vượt tiền món; chọn chuyển khoản → hiện VietQR
await page.goto(`${B}/pay/${o.sessionId}`);
await page.locator('[data-testid="pay-discount"]').fill('99999999');
const capped = Number(await page.locator('[data-testid="pay-discount"]').inputValue());
if (capped !== (await api('GET', `/sessions/${o.sessionId}/bill`)).subtotal) errs.push('ô giảm giá cho nhập vượt tiền món: ' + capped);
await page.locator('[data-testid="pay-discount"]').fill('0');
await page.locator('select').first().selectOption('transfer');
await page.getByRole('button', { name: 'Điền đủ' }).click();
await page.locator('[data-testid="pay-vietqr"] img').waitFor({ timeout: 8000 }).catch(() => errs.push('màn thanh toán không hiện VietQR'));
if (SHOTS) await page.screenshot({ path: `${SHOTS}/in-01-thanh-toan-vietqr.png` });
// In tạm tính: bàn chuyển Chờ thanh toán
await page.locator('[data-print-action="bill"]').click();
await page.waitForTimeout(1500);
if ((await api('GET', `/sessions/${o.sessionId}`)).status !== 'paying') errs.push('In tạm tính không chuyển bàn sang chờ thanh toán');
if (!(await page.locator('#print-frame').count())) errs.push('In tạm tính không tạo iframe in');
// trang phiếu tạm tính
const pb = await ctx.newPage();
await pb.goto(`${B}/print/bill/${o.sessionId}`);
await pb.locator('[data-print="vietqr"]').waitFor({ timeout: 8000 }).catch(() => errs.push('phiếu tạm tính không có VietQR'));
const billText = await pb.locator('[data-print="receipt"]').innerText();
if (!billText.includes('PHIẾU TẠM TÍNH') || !billText.includes('QUAN THU NGHIEM')) errs.push('phiếu tạm tính thiếu tiêu đề / tài khoản');
if (SHOTS) await pb.screenshot({ path: `${SHOTS}/in-02-phieu-tam-tinh.png` });
// thu tiền → hóa đơn
if (SHOTS) await page.screenshot({ path: `${SHOTS}/in-02b-truoc-thu.png` });
await page.locator('[data-tour="pay-confirm"]').click({ timeout: 8000 });
await page.locator('[data-print-action="invoice"]').waitFor({ timeout: 8000 });
if (SHOTS) await page.screenshot({ path: `${SHOTS}/in-03-da-thanh-toan.png` });
const inv = await api('GET', `/sessions/${o.sessionId}/bill`);
const pi = await ctx.newPage();
// lấy id hóa đơn từ màn đã thanh toán: bấm In hóa đơn tạo iframe /print/invoice/<id>
await page.locator('[data-print-action="invoice"]').click();
await page.waitForTimeout(800);
const src = await page.locator('#print-frame').getAttribute('src');
if (!src?.startsWith('/print/invoice/')) errs.push('In hóa đơn không mở /print/invoice: ' + src);
await pi.goto(B + src!.replace(/[?&]auto=1/, ''));
await pi.locator('[data-print="receipt"]').waitFor({ timeout: 8000 });
const invText = await pi.locator('[data-print="receipt"]').innerText();
if (!invText.includes('HÓA ĐƠN THANH TOÁN') || !invText.includes('Chuyển khoản')) errs.push('hóa đơn thiếu tiêu đề / hình thức thu');
if (!/\d{2}\/\d{2}\/\d{4}/.test(invText)) errs.push('hóa đơn không có ngày dd/mm/yyyy');
if (SHOTS) await pi.screenshot({ path: `${SHOTS}/in-04-hoa-don.png` });
console.log('tạm tính:', inv.subtotal, '| hóa đơn:\n' + invText);
await api('POST', `/tables/${free.id}/clean`);
await browser.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('OK in hóa đơn / tạm tính / VietQR');
