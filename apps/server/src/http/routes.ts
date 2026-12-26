// SPDX-License-Identifier: GPL-3.0-or-later
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { z } from 'zod';
import {
  AddItemsInput,
  AreaInput,
  AvailabilityInput,
  CategoryInput,
  ChangePasswordInput,
  EditItemInput,
  LoginInput,
  MarkDoneInput,
  MenuItemInput,
  MergeTableInput,
  MoveSessionInput,
  BillRequestInput,
  OpenSessionInput,
  PayInput,
  ServeInput,
  SetupInput,
  ShopInput,
  TableInput,
  TableLockInput,
  UserInput,
  VoidItemInput,
  permissionsOf,
  type MeDto,
} from '@eat/shared';
import type { Actor, AppContext } from '../core/context.ts';
import { forbidden, unauthorized } from '../core/errors.ts';
import * as auth from '../app/auth.ts';
import { resetTopPassword, topAccounts } from '../app/recovery.ts';
import * as users from '../app/users.ts';
import * as shop from '../app/shop.ts';
import * as venue from '../app/venue.ts';
import * as menu from '../app/menu.ts';
import * as orders from '../app/orders.ts';
import * as kitchen from '../app/kitchen.ts';
import * as billing from '../app/billing.ts';
import * as reports from '../app/reports.ts';
import * as ordersExcel from '../app/ordersExcel.ts';
import { checkForUpdate } from '../app/updateCheck.ts';
import { EXIT_INSTALL_UPDATE, prepareInstall, startUpdate, updateState } from '../app/selfUpdate.ts';
import { requirePerm } from '../app/perm.ts';
import { SESSION_COOKIE } from './app.ts';
import { backupOptions, createBackup } from '../core/backup.ts';

const actorOf = (req: FastifyRequest): Actor => {
  if (!req.actor) throw unauthorized();
  return req.actor;
};
const Id = z.object({ id: z.string().min(1).max(64) });

export async function registerRoutes(app: FastifyInstance, ctx: AppContext): Promise<void> {
  /** Đóng máy chủ sau khi trả lời xong; launcher đọc mã thoát để biết việc tiếp theo. */
  const exitSoon = (code: number) => {
    if (ctx.opts.exit) return ctx.opts.exit(code);
    setTimeout(() => {
      app.close().finally(() => {
        ctx.db.close();
        process.exit(code);
      });
    }, 100);
  };
  /** Máy khác trong mạng LAN không được đóng phần mềm và mở bộ cài trên máy này. */
  const onThisPc = (req: FastifyRequest) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip);
  const ownerHere = (req: FastifyRequest) => {
    if (actorOf(req).role !== 'owner') throw forbidden();
    if (!onThisPc(req)) throw forbidden('Chỉ cập nhật được trên chính máy cài phần mềm');
  };
  const P = '/api/v1';

  // ---------- hệ thống / xác thực
  app.get(`${P}/health`, async () => ({ ok: true, version: ctx.opts.version }));

  // ---------- launcher bản Windows (xác thực bằng token trong file cục bộ, xem app.ts)
  app.post(`${P}/launcher/backup`, async () => {
    if (!auth.isSetupDone(ctx)) return { ok: false };
    return { ok: true, file: path.basename(createBackup(ctx.db, backupOptions(ctx.opts.dataDir), 'thu-cong')) };
  });
  // Đặt lại mật khẩu khi chủ quên (biểu tượng cạnh đồng hồ). Danh sách dạng văn bản: mỗi dòng tên đăng nhập<TAB>họ tên.
  app.get(`${P}/launcher/accounts`, async (_req, reply) => {
    const list = auth.isSetupDone(ctx) ? topAccounts(ctx) : [];
    return reply.type('text/plain; charset=utf-8').send(list.map((a) => `${a.username}\t${a.fullName.replace(/\s+/g, ' ')}\n`).join(''));
  });
  app.post(`${P}/launcher/reset-password`, async (req) => {
    const b = (req.body ?? {}) as { username?: unknown; password?: unknown };
    resetTopPassword(ctx, String(b.username ?? ''), String(b.password ?? ''), 'launcher');
    return { ok: true };
  });
  app.post(`${P}/launcher/shutdown`, async (_req, reply) => {
    if (auth.isSetupDone(ctx)) {
      try {
        createBackup(ctx.db, backupOptions(ctx.opts.dataDir), 'thoat');
      } catch (e) {
        app.log.error(e);
      }
    }
    reply.send({ ok: true });
    exitSoon(0);
    return reply;
  });
  // Có bản phát hành mới hơn không (chỉ báo, không tự tải).
  // Cập nhật ngay (bản cài Windows): tải, sao lưu, rồi thoát để launcher mở bộ cài
  app.post(`${P}/system/update/start`, async (req) => {
    ownerHere(req);
    return startUpdate(ctx);
  });
  app.get(`${P}/system/update/status`, async (req) => {
    ownerHere(req);
    return updateState(ctx);
  });
  app.post(`${P}/system/update/install`, async (req, reply) => {
    ownerHere(req);
    const r = await prepareInstall(ctx, actorOf(req));
    reply.send({ ok: true, ...r });
    exitSoon(EXIT_INSTALL_UPDATE);
    return reply;
  });
  app.get(`${P}/system/update-check`, async (req) => {
    actorOf(req);
    const u = await checkForUpdate(ctx);
    return onThisPc(req) ? u : { ...u, canInstall: false };
  });
  // Mở trang hiện tại trong trình duyệt mặc định (chỉ bản chạy trên máy, chỉ từ chính máy đó).
  app.post(`${P}/system/open-browser`, async (req) => {
    if (ctx.isServer) throw forbidden('Chức năng này chỉ dùng khi chạy trên một máy');
    if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip)) throw forbidden('Chỉ mở được trình duyệt trên chính máy chạy HOLO Eat');
    const b = z.object({ path: z.string().max(500).regex(/^\/[\w\-/?=&.%]*$/) }).parse(req.body);
    const url = `http://${req.headers.host ?? '127.0.0.1'}${b.path}`;
    if (process.env.EAT_NO_OPEN !== '1') {
      if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
    return { ok: true, url };
  });

  app.get(`${P}/setup/status`, async () => ({
    setup: auth.isSetupDone(ctx),
    mode: ctx.isServer ? 'server' : 'desktop',
    needsToken: !!ctx.opts.server?.setupToken,
    version: ctx.opts.version,
  }));
  app.post(`${P}/setup`, async (req) => {
    auth.setup(ctx, SetupInput.parse(req.body));
    return { ok: true };
  });
  app.post(`${P}/auth/login`, async (req, reply) => {
    const r = auth.login(ctx, LoginInput.parse(req.body), req.ip, String(req.headers['user-agent'] ?? ''));
    reply.setCookie(SESSION_COOKIE, r.token, { path: '/', httpOnly: true, sameSite: 'lax', secure: !!ctx.opts.server?.secureCookie, maxAge: 30 * 24 * 3600 });
    return r.me;
  });
  app.post(`${P}/auth/logout`, async (req, reply) => {
    auth.logout(ctx, actorOf(req));
    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    return { ok: true };
  });
  app.get(`${P}/auth/me`, async (req) => {
    const a = actorOf(req);
    const me: MeDto = { id: a.userId, username: a.username, fullName: a.fullName, role: a.role, permissions: permissionsOf(a.role), csrfToken: req.csrf ?? '' };
    return me;
  });
  app.post(`${P}/auth/password`, async (req) => {
    auth.changePassword(ctx, actorOf(req), ChangePasswordInput.parse(req.body));
    return { ok: true };
  });

  // ---------- thông tin quán
  app.get(`${P}/shop`, async (req) => {
    actorOf(req);
    return shop.getShop(ctx);
  });
  app.put(`${P}/shop`, async (req) => shop.saveShop(ctx, actorOf(req), ShopInput.parse(req.body)));

  // ---------- tài khoản
  app.get(`${P}/users`, async (req) => users.listUsers(ctx, actorOf(req)));
  app.post(`${P}/users`, async (req) => users.saveUser(ctx, actorOf(req), null, UserInput.parse(req.body)));
  app.put(`${P}/users/:id`, async (req) => users.saveUser(ctx, actorOf(req), Id.parse(req.params).id, UserInput.parse(req.body)));

  // ---------- khu vực & bàn
  app.get(`${P}/areas`, async (req) => {
    actorOf(req);
    return venue.listAreas(ctx);
  });
  app.post(`${P}/areas`, async (req) => venue.saveArea(ctx, actorOf(req), null, AreaInput.parse(req.body)));
  app.put(`${P}/areas/:id`, async (req) => venue.saveArea(ctx, actorOf(req), Id.parse(req.params).id, AreaInput.parse(req.body)));
  app.get(`${P}/tables`, async (req) => {
    actorOf(req);
    return venue.listTables(ctx);
  });
  app.post(`${P}/tables`, async (req) => venue.saveTable(ctx, actorOf(req), null, TableInput.parse(req.body)));
  app.put(`${P}/tables/:id`, async (req) => venue.saveTable(ctx, actorOf(req), Id.parse(req.params).id, TableInput.parse(req.body)));
  app.post(`${P}/tables/:id/lock`, async (req) => venue.setLock(ctx, actorOf(req), Id.parse(req.params).id, TableLockInput.parse(req.body)));
  app.post(`${P}/tables/:id/clean`, async (req) => venue.cleanTable(ctx, actorOf(req), Id.parse(req.params).id));

  // ---------- sơ đồ bàn
  app.get(`${P}/map`, async (req) => {
    requirePerm(actorOf(req), 'table.view');
    return venue.tableMap(ctx);
  });

  // ---------- thực đơn
  app.get(`${P}/menu/categories`, async (req) => {
    actorOf(req);
    return menu.listCategories(ctx);
  });
  app.post(`${P}/menu/categories`, async (req) => menu.saveCategory(ctx, actorOf(req), null, CategoryInput.parse(req.body)));
  app.put(`${P}/menu/categories/:id`, async (req) => menu.saveCategory(ctx, actorOf(req), Id.parse(req.params).id, CategoryInput.parse(req.body)));
  app.get(`${P}/menu/items`, async (req) => {
    actorOf(req);
    return menu.listItems(ctx);
  });
  app.post(`${P}/menu/items`, async (req) => menu.saveItem(ctx, actorOf(req), null, MenuItemInput.parse(req.body)));
  app.put(`${P}/menu/items/:id`, async (req) => menu.saveItem(ctx, actorOf(req), Id.parse(req.params).id, MenuItemInput.parse(req.body)));
  app.post(`${P}/menu/items/:id/availability`, async (req) => menu.setAvailability(ctx, actorOf(req), Id.parse(req.params).id, AvailabilityInput.parse(req.body)));

  // ---------- phiên phục vụ & gọi món
  app.post(`${P}/sessions`, async (req) => {
    const i = OpenSessionInput.parse(req.body);
    return venue.openSession(ctx, actorOf(req), i.tableId, i.guests);
  });
  app.get(`${P}/sessions/:id`, async (req) => {
    requirePerm(actorOf(req), 'table.view');
    return orders.getOrder(ctx, Id.parse(req.params).id);
  });
  app.post(`${P}/sessions/:id/move`, async (req) => venue.moveSession(ctx, actorOf(req), Id.parse(req.params).id, MoveSessionInput.parse(req.body).tableId));
  app.post(`${P}/sessions/:id/bill-request`, async (req) => venue.setBillRequest(ctx, actorOf(req), Id.parse(req.params).id, BillRequestInput.parse(req.body).requested));
  app.post(`${P}/sessions/:id/merge`, async (req) => venue.mergeTable(ctx, actorOf(req), Id.parse(req.params).id, MergeTableInput.parse(req.body).tableId));
  app.post(`${P}/orders/items`, async (req) => orders.addItems(ctx, actorOf(req), AddItemsInput.parse(req.body)));
  app.put(`${P}/orders/items/:id`, async (req) => orders.editItem(ctx, actorOf(req), Id.parse(req.params).id, EditItemInput.parse(req.body)));
  app.post(`${P}/orders/items/:id/void`, async (req) => orders.voidItem(ctx, actorOf(req), Id.parse(req.params).id, VoidItemInput.parse(req.body)));

  // ---------- bếp (KDS) & ra đồ
  app.get(`${P}/kitchen`, async (req) => {
    requirePerm(actorOf(req), 'kitchen.view');
    const q = z.object({ station: z.string().max(20).optional() }).parse(req.query);
    return kitchen.kds(ctx, q.station);
  });
  app.post(`${P}/kitchen/done`, async (req) => kitchen.markDone(ctx, actorOf(req), MarkDoneInput.parse(req.body)));
  app.get(`${P}/serving`, async (req) => {
    requirePerm(actorOf(req), 'serve.confirm');
    return kitchen.readyList(ctx);
  });
  app.post(`${P}/serving/serve`, async (req) => kitchen.serve(ctx, actorOf(req), ServeInput.parse(req.body)));

  // ---------- thanh toán
  app.get(`${P}/sessions/:id/bill`, async (req) => billing.billPreview(ctx, actorOf(req), Id.parse(req.params).id));
  app.post(`${P}/pay`, async (req) => billing.pay(ctx, actorOf(req), PayInput.parse(req.body)));
  app.get(`${P}/invoices/:id`, async (req) => {
    actorOf(req);
    return billing.getInvoice(ctx, Id.parse(req.params).id);
  });

  // ---------- báo cáo
  app.get(`${P}/dashboard`, async (req) => reports.dashboard(ctx, actorOf(req)));

  // ---------- sao lưu: Excel đơn hàng hằng ngày (chỉ chủ quán, cùng quyền cài đặt)
  app.get(`${P}/admin/orders-excel`, async (req) => ordersExcel.listOrdersExcel(ctx, actorOf(req)));
  app.put(`${P}/admin/orders-excel`, async (req) => {
    const a = actorOf(req);
    ordersExcel.setOrdersExcelEnabled(ctx, a, z.object({ enabled: z.boolean() }).parse(req.body).enabled);
    return ordersExcel.listOrdersExcel(ctx, a);
  });
  app.get(`${P}/admin/orders-excel/:name/download`, async (req, reply) => {
    const name = z.object({ name: z.string().max(100) }).parse(req.params).name;
    const buf = ordersExcel.readOrdersExcel(ctx, actorOf(req), name);
    reply
      .header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      .header('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(name)}`)
      .header('Cache-Control', 'no-store');
    return buf;
  });

  // ---------- cập nhật tức thời cho các màn hình đang mở (sơ đồ bàn, màn bếp, màn gọi món)
  const streams = new Set<() => void>();
  app.addHook('onClose', async () => {
    for (const end of [...streams]) end();
  });
  app.get(`${P}/events`, async (req, reply) => {
    actorOf(req);
    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('event: hello\ndata: {}\n\n');
    const onChange = (kind: string) => res.write(`event: change\ndata: ${JSON.stringify({ kind })}\n\n`);
    ctx.events.on('change', onChange);
    const ping = setInterval(() => res.write(': ping\n\n'), 25_000);
    const stop = () => {
      clearInterval(ping);
      ctx.events.off('change', onChange);
      streams.delete(end);
    };
    const end = () => {
      stop();
      res.end();
    };
    streams.add(end);
    req.raw.on('close', stop);
  });
}
