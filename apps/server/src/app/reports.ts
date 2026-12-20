// SPDX-License-Identifier: GPL-3.0-or-later
// Báo cáo tổng quan trong ngày: doanh thu, lượt bàn, đơn đang mở, món chờ bếp, doanh thu theo giờ, món bán chạy.
import { dayStartMs, hourOf, type DashboardDto } from '@eat/shared';
import type { Actor, AppContext } from '../core/context.ts';
import type { Row } from '../db/database.ts';
import { effectiveQty, pendingQty } from './common.ts';
import { requirePerm } from './perm.ts';
import { getShop, shopDay } from './shop.ts';

export function dashboard(ctx: AppContext, actor: Actor): DashboardDto {
  requirePerm(actor, 'report.view');
  // Ngày, nửa đêm và giờ đều theo múi giờ của quán (máy chủ VPS / Docker thường chạy UTC)
  const tz = getShop(ctx).timezone || undefined;
  const day = shopDay(ctx);
  const start = dayStartMs(day, tz);
  const end = dayStartMs(dayOfNext(day), tz);

  const invoices = ctx.db.all<Row>("SELECT id, total, paid_at FROM invoices WHERE status = 'paid' AND paid_at >= ? AND paid_at < ?", start, end);
  const revenueToday = invoices.reduce((n, r) => n + r.total, 0);

  const tableTurns = ctx.db.get<Row>('SELECT COUNT(*) AS n FROM dining_sessions WHERE opened_at >= ? AND opened_at < ?', start, end)!.n as number;
  const openSessions = ctx.db.get<Row>("SELECT COUNT(*) AS n FROM dining_sessions WHERE status IN ('open','paying')")!.n as number;

  const pendingItems = ctx.db.all<Row>(
    "SELECT oi.qty, oi.void_qty, oi.done_qty FROM order_items oi JOIN dining_sessions s ON s.id = oi.session_id WHERE s.status IN ('open','paying') AND oi.no_cook = 0",
  );
  const pendingKitchen = pendingItems.reduce((n, it) => n + pendingQty(it), 0);

  // doanh thu theo giờ
  const byHourMap = new Map<number, number>();
  for (const r of invoices) {
    const h = hourOf(r.paid_at, tz);
    byHourMap.set(h, (byHourMap.get(h) ?? 0) + r.total);
  }
  const byHour = [...byHourMap.entries()].sort((a, b) => a[0] - b[0]).map(([hour, revenue]) => ({ hour, revenue }));

  // món bán chạy (theo số suất đã bán trong các hóa đơn đã thanh toán hôm nay)
  const ids = invoices.map((r) => r.id);
  let topItems: DashboardDto['topItems'] = [];
  if (ids.length) {
    const placeholders = ids.map(() => '?').join(',');
    const rows = ctx.db.all<Row>(
      `SELECT oi.name, oi.qty, oi.void_qty, oi.unit_price, oi.options_price FROM order_items oi
       WHERE oi.session_id IN (SELECT session_id FROM invoices WHERE id IN (${placeholders}))`,
      ...ids,
    );
    const agg = new Map<string, { qty: number; amount: number }>();
    for (const r of rows) {
      const eff = effectiveQty(r);
      if (eff <= 0) continue;
      const a = agg.get(r.name) ?? { qty: 0, amount: 0 };
      a.qty += eff;
      a.amount += (r.unit_price + r.options_price) * eff;
      agg.set(r.name, a);
    }
    topItems = [...agg.entries()]
      .map(([name, v]) => ({ name, qty: v.qty, amount: v.amount }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);
  }

  return { revenueToday, tableTurns, openSessions, pendingKitchen, byHour, topItems };
}

/** Ngày kế tiếp dạng yyyy-mm-dd. */
function dayOfNext(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y!, (m ?? 1) - 1, (d ?? 1) + 1)).toISOString().slice(0, 10);
}
