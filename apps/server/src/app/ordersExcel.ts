// SPDX-License-Identifier: GPL-3.0-or-later
// Xuất Excel danh sách đơn hằng ngày, cất cạnh bản sao lưu (tùy chọn trong Cài đặt > Sao lưu, mặc định bật).
// File Excel đọc được bằng Excel/Google Sheets mà không cần phần mềm: phòng khi máy hỏng hoặc cần đối chiếu nhanh.
//
// KHUÔN CHUNG cho các app HOLO: phần riêng của từng ngành chỉ là hàm dailyOrderSheets() bên dưới
// (đơn là gì, cột nào). Phần còn lại (lịch xuất, tên file, giữ 5 bản, tải về) giữ nguyên.
import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { dayOf, dayStartMs } from '@eat/shared';
import type { Actor, AppContext } from '../core/context.ts';
import { backupOptions } from '../core/backup.ts';
import { badRequest, notFound } from '../core/errors.ts';
import type { Row } from '../db/database.ts';
import { requirePerm } from './perm.ts';
import { getShop } from './shop.ts';

/** Số file Excel giữ lại. */
export const ORDERS_EXCEL_KEEP = 5;
/** Khi máy tắt nhiều ngày, lúc bật lại xuất bù tối đa từng này ngày gần nhất. */
const CATCH_UP_DAYS = ORDERS_EXCEL_KEEP;
const SETTING = 'backupOrdersExcel';
const NAME_RE = /^DonHang_\d{4}-\d{2}-\d{2}\.xlsx$/;

type ColType = 'text' | 'money' | 'int' | 'datetime';
export interface Sheet {
  title: string;
  columns: { key: string; header: string; type?: ColType }[];
  rows: Record<string, unknown>[];
}

export function ordersExcelEnabled(ctx: AppContext): boolean {
  return ctx.getSetting<boolean>(SETTING, true);
}

export function setOrdersExcelEnabled(ctx: AppContext, actor: Actor, enabled: boolean): void {
  requirePerm(actor, 'settings.manage');
  ctx.db.tx(() => {
    ctx.setSetting(SETTING, enabled);
    ctx.audit(actor, 'settings.orders_excel', 'settings', SETTING, { enabled });
  });
}

export function ordersExcelDir(ctx: AppContext): string {
  const d = path.join(backupOptions(ctx.opts.dataDir).dir, 'excel');
  fs.mkdirSync(d, { recursive: true });
  return d;
}

const tzOf = (ctx: AppContext) => getShop(ctx).timezone || undefined;

/** Ngày (yyyy-mm-dd) cách hôm nay `back` ngày, theo múi giờ của quán (an toàn với giờ mùa hè). */
function dayBefore(ctx: AppContext, back: number): string {
  const tz = tzOf(ctx);
  const today = dayStartMs(dayOf(ctx.now(), tz), tz);
  return dayOf(today - back * 86400_000 + 12 * 3600_000, tz);
}

/** Khoảng [00:00, 24:00) của một ngày theo giờ quán. */
function dayRange(ctx: AppContext, day: string): [number, number] {
  const tz = tzOf(ctx);
  const start = dayStartMs(day, tz);
  return [start, dayStartMs(dayOf(start + 36 * 3600_000, tz), tz)];
}

const METHOD: Record<string, string> = { cash: 'Tiền mặt', transfer: 'Chuyển khoản', card: 'Thẻ' };
const methods = (s: unknown) =>
  String(s ?? '')
    .split(',')
    .filter(Boolean)
    .map((m) => METHOD[m] ?? m)
    .join(', ');

/**
 * PHẦN RIÊNG TỪNG APP: các trang tính cho đơn của một ngày.
 * HOLO Eat: trang Hóa đơn (mỗi hóa đơn thanh toán trong ngày một dòng) + trang Món (mỗi món gọi của các hóa đơn đó,
 * kèm số suất đã hủy và lý do hủy).
 */
export function dailyOrderSheets(ctx: AppContext, day: string): Sheet[] {
  const [from, to] = dayRange(ctx, day);
  const invoices = ctx.db.all<Row>(
    `SELECT i.id, i.code, i.status, i.subtotal, i.discount, i.total, i.note, i.created_at, i.paid_at, i.session_id,
            s.code AS session_code, s.guests, u.full_name AS cashier,
            (SELECT GROUP_CONCAT(t.name, ', ') FROM session_tables st JOIN dining_tables t ON t.id = st.table_id WHERE st.session_id = i.session_id) AS tables,
            (SELECT GROUP_CONCAT(p.method) FROM invoice_payments p WHERE p.invoice_id = i.id) AS methods,
            (SELECT COALESCE(SUM(p.amount), 0) FROM invoice_payments p WHERE p.invoice_id = i.id) AS paid
     FROM invoices i JOIN dining_sessions s ON s.id = i.session_id LEFT JOIN users u ON u.id = COALESCE(i.paid_by, i.created_by)
     WHERE COALESCE(i.paid_at, i.created_at) >= ? AND COALESCE(i.paid_at, i.created_at) < ? ORDER BY COALESCE(i.paid_at, i.created_at)`,
    from,
    to,
  );
  const items = ctx.db.all<Row>(
    `SELECT i.code, i.status, oi.name, oi.options_json, oi.unit_price, oi.options_price, oi.qty, oi.void_qty, oi.note, oi.created_at,
            (SELECT GROUP_CONCAT(e.reason, '; ') FROM kitchen_item_events e WHERE e.order_item_id = oi.id AND e.kind = 'void' AND e.reason <> '') AS void_reason
     FROM invoices i JOIN order_items oi ON oi.session_id = i.session_id
     WHERE COALESCE(i.paid_at, i.created_at) >= ? AND COALESCE(i.paid_at, i.created_at) < ? ORDER BY COALESCE(i.paid_at, i.created_at), oi.created_at`,
    from,
    to,
  );
  const status = (s: string) => (s === 'void' ? 'Đã hủy' : s === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán');
  const options = (j: string) => {
    try {
      return (JSON.parse(j) as { name?: string }[]).map((o) => o.name ?? '').filter(Boolean).join(', ');
    } catch {
      return '';
    }
  };
  return [
    {
      title: 'Hóa đơn',
      columns: [
        { key: 'code', header: 'Số hóa đơn' },
        { key: 'at', header: 'Giờ thanh toán', type: 'datetime' },
        { key: 'status', header: 'Trạng thái' },
        { key: 'tables', header: 'Bàn' },
        { key: 'guests', header: 'Số khách', type: 'int' },
        { key: 'cashier', header: 'Thu ngân' },
        { key: 'subtotal', header: 'Tiền món', type: 'money' },
        { key: 'discount', header: 'Giảm giá', type: 'money' },
        { key: 'total', header: 'Tổng tiền', type: 'money' },
        { key: 'paid', header: 'Khách trả', type: 'money' },
        { key: 'methods', header: 'Hình thức' },
        { key: 'note', header: 'Ghi chú' },
      ],
      rows: invoices.map((r) => ({
        code: r.code,
        at: r.paid_at ?? r.created_at,
        status: status(r.status),
        tables: r.tables ?? '',
        guests: r.guests,
        cashier: r.cashier ?? '',
        subtotal: r.subtotal,
        discount: r.discount,
        total: r.total,
        paid: r.paid,
        methods: methods(r.methods),
        note: r.note ?? '',
      })),
    },
    {
      title: 'Món',
      columns: [
        { key: 'code', header: 'Số hóa đơn' },
        { key: 'at', header: 'Giờ gọi', type: 'datetime' },
        { key: 'name', header: 'Tên món' },
        { key: 'options', header: 'Tùy chọn' },
        { key: 'qty', header: 'Số lượng', type: 'int' },
        { key: 'voidQty', header: 'Đã hủy', type: 'int' },
        { key: 'price', header: 'Đơn giá', type: 'money' },
        { key: 'amount', header: 'Thành tiền', type: 'money' },
        { key: 'note', header: 'Ghi chú' },
        { key: 'status', header: 'Trạng thái' },
      ],
      rows: items.map((r) => {
        const eff = Math.max(0, r.qty - r.void_qty);
        const price = r.unit_price + r.options_price;
        return {
          code: r.code,
          at: r.created_at,
          name: r.name,
          options: options(r.options_json),
          qty: r.qty,
          voidQty: r.void_qty,
          price,
          amount: price * eff,
          note: [r.note, r.void_reason ? `Lý do hủy: ${r.void_reason}` : ''].filter(Boolean).join(' · '),
          status: eff <= 0 ? 'Đã hủy' : status(r.status),
        };
      }),
    },
  ];
}

/** Ngày giờ theo múi giờ quán, dạng Date có các thành phần UTC = giờ đồng hồ của quán (Excel không có múi giờ). */
function wallDate(ms: number, tz?: string): Date {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms));
  const n = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return new Date(Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')));
}

async function sheetsToXlsx(sheets: Sheet[], tz?: string): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'HOLO Eat';
  for (const s of sheets) {
    const ws = wb.addWorksheet(s.title.slice(0, 31));
    ws.addRow(s.columns.map((c) => c.header));
    ws.getRow(1).font = { bold: true };
    for (const r of s.rows)
      ws.addRow(
        s.columns.map((c) => {
          const v = r[c.key];
          if (v === null || v === undefined) return '';
          if (c.type === 'datetime') return typeof v === 'number' ? wallDate(v, tz) : '';
          return v;
        }),
      );
    s.columns.forEach((c, i) => {
      const col = ws.getColumn(i + 1);
      col.width = c.type === 'money' ? 14 : c.type === 'datetime' ? 18 : Math.max(10, c.header.length + 2);
      if (c.type === 'money' || c.type === 'int') col.numFmt = '#,##0';
      if (c.type === 'datetime') col.numFmt = 'hh:mm dd/mm/yyyy';
    });
    ws.views = [{ state: 'frozen', ySplit: 1 }];
  }
  return Buffer.from(await wb.xlsx.writeBuffer());
}

function prune(dir: string): void {
  const files = fs
    .readdirSync(dir)
    .filter((f) => NAME_RE.test(f))
    .sort()
    .reverse();
  for (const f of files.slice(ORDERS_EXCEL_KEEP)) fs.rmSync(path.join(dir, f), { force: true });
}

/** Ghi file Excel của một ngày yyyy-mm-dd (ghi đè nếu đã có). Ngày không có đơn thì không tạo file. Trả tên file hoặc null. */
export async function exportOrdersExcel(ctx: AppContext, day: string): Promise<string | null> {
  const sheets = dailyOrderSheets(ctx, day);
  if (sheets.every((s) => s.rows.length === 0)) return null;
  const name = `DonHang_${day}.xlsx`;
  const buf = await sheetsToXlsx(sheets, tzOf(ctx));
  const dir = ordersExcelDir(ctx);
  const tmp = path.join(dir, `${name}.tmp`);
  fs.writeFileSync(tmp, buf);
  fs.renameSync(tmp, path.join(dir, name));
  prune(dir);
  return name;
}

/**
 * Gọi định kỳ (cùng nhịp sao lưu hằng ngày). Xuất các ngày đã kết thúc chưa xuất, tối đa CATCH_UP_DAYS ngày gần nhất.
 * Ngày hôm nay chưa xuất vì quán còn đang bán.
 */
export async function runDailyOrdersExcel(ctx: AppContext): Promise<string[]> {
  if (!ordersExcelEnabled(ctx)) return [];
  const yesterday = dayBefore(ctx, 1);
  const last = ctx.getMeta('orders_excel_last_day') ?? '';
  if (last >= yesterday) return [];
  const done: string[] = [];
  for (let back = CATCH_UP_DAYS; back >= 1; back--) {
    const day = dayBefore(ctx, back);
    if (day <= last) continue;
    const name = await exportOrdersExcel(ctx, day);
    if (name) done.push(name);
  }
  ctx.setMeta('orders_excel_last_day', yesterday);
  return done;
}

/** Kiểm tra mỗi giờ (lần đầu sau 1 phút). */
export function scheduleDailyOrdersExcel(ctx: AppContext, log: (msg: string, err?: unknown) => void): NodeJS.Timeout {
  const tick = () => {
    runDailyOrdersExcel(ctx).then(
      (files) => files.length && log(`orders excel ok: ${files.join(', ')}`),
      (e) => log('daily orders excel failed', e),
    );
  };
  setTimeout(tick, 60_000).unref();
  const t = setInterval(tick, 3600_000);
  t.unref();
  return t;
}

export function listOrdersExcel(ctx: AppContext, actor: Actor) {
  requirePerm(actor, 'settings.manage');
  const dir = ordersExcelDir(ctx);
  const items = fs
    .readdirSync(dir)
    .filter((f) => NAME_RE.test(f))
    .sort()
    .reverse()
    .map((f) => {
      const st = fs.statSync(path.join(dir, f));
      return { name: f, size: st.size, createdAt: st.mtimeMs };
    });
  return { enabled: ordersExcelEnabled(ctx), keep: ORDERS_EXCEL_KEEP, items };
}

export function readOrdersExcel(ctx: AppContext, actor: Actor, name: string): Buffer {
  requirePerm(actor, 'settings.manage');
  if (!NAME_RE.test(name)) throw badRequest('Tên file không hợp lệ');
  const f = path.join(ordersExcelDir(ctx), name);
  if (!fs.existsSync(f)) throw notFound('File');
  return fs.readFileSync(f);
}
