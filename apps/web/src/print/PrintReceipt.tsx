// SPDX-License-Identifier: GPL-3.0-or-later
// Trang in khổ máy in nhiệt 80 / 58 mm (Cài đặt > In hóa đơn):
//  - /print/invoice/:id  hóa đơn đã thanh toán;
//  - /print/bill/:sessionId  phiếu tạm tính khi khách gọi tính tiền, kèm mã VietQR đúng số tiền nếu quán có tài khoản.
import { useEffect } from 'react';
import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { hasBankAccount, type BillDto, type BillLineDto, type InvoiceDto, type ShopDto } from '@eat/shared';
import { api } from '../lib/api.ts';
import { t } from '../lib/i18n.ts';
import { fmtDateTime, fmtVnd } from '../lib/format.ts';
import { autoPrint } from '../lib/print.ts';
import { useVietQr } from '../lib/vietqr.ts';

const METHOD_LABEL: Record<string, string> = { cash: 'Tiền mặt', transfer: 'Chuyển khoản', card: 'Thẻ' };

export function PrintInvoice() {
  const { id = '' } = useParams();
  const q = useQuery({ queryKey: ['invoice', id], queryFn: () => api.get<InvoiceDto>(`/invoices/${id}`) });
  const inv = q.data;
  return (
    <Receipt
      title={t('HÓA ĐƠN THANH TOÁN')}
      code={inv?.code}
      at={inv?.paidAt ?? inv?.createdAt}
      tables={inv?.tableNames}
      lines={inv?.lines}
      subtotal={inv?.subtotal ?? 0}
      discount={inv?.discount ?? 0}
      total={inv?.total ?? 0}
      payments={inv?.payments}
      change={inv?.change ?? 0}
      ready={!!inv}
    />
  );
}

export function PrintBill() {
  const { sessionId = '' } = useParams();
  const q = useQuery({ queryKey: ['bill', sessionId], queryFn: () => api.get<BillDto>(`/sessions/${sessionId}/bill`) });
  const b = q.data;
  return <Receipt title={t('PHIẾU TẠM TÍNH')} code={b?.code} at={Date.now()} tables={b?.tableNames} lines={b?.lines} subtotal={b?.subtotal ?? 0} discount={0} total={b?.subtotal ?? 0} qr ready={!!b} />;
}

function Receipt(p: {
  title: string;
  code?: string;
  at?: number | null;
  tables?: string[];
  lines?: BillLineDto[];
  subtotal: number;
  discount: number;
  total: number;
  payments?: InvoiceDto['payments'];
  change?: number;
  qr?: boolean;
  ready: boolean;
}) {
  const shop = useQuery({ queryKey: ['shop'], queryFn: () => api.get<ShopDto>('/shop') });
  const s = shop.data;
  const qr = useVietQr(s?.bankBin, s?.bankAccountNo, p.qr ? p.total : 0, p.code ?? '');
  const waitQr = !!p.qr && p.total > 0 && hasBankAccount(s?.bankBin, s?.bankAccountNo) && !qr;
  useEffect(() => {
    if (p.ready && s && !waitQr) autoPrint();
  }, [p.ready, s, waitQr]);
  if (!p.ready || !s) return null;
  const w = s.paperWidth === '58' ? 58 : 80;
  const row = (a: string, b: string, bold?: boolean) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '2mm', fontWeight: bold ? 700 : 400 }}>
      <span>{a}</span>
      <span>{b}</span>
    </div>
  );
  return (
    <div data-print="receipt" style={{ width: `${w - 6}mm`, padding: '2mm 3mm', fontFamily: 'Arial, sans-serif', fontSize: w === 58 ? '8.5pt' : '9.5pt', color: '#000', background: '#fff' }}>
      <style>{`@page { size: ${w}mm auto; margin: 0 } body { margin: 0; background: #fff }`}</style>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: '12pt' }}>{s.name}</div>
        {s.address && <div>{s.address}</div>}
        {s.phone && <div>{s.phone}</div>}
        <div style={{ fontWeight: 700, marginTop: '2mm' }}>{p.title}</div>
        <div>
          {p.code} · {fmtDateTime(p.at)}
        </div>
        {!!p.tables?.length && <div>{p.tables.join(' + ')}</div>}
      </div>
      <hr style={{ borderTop: '1px dashed #000', margin: '2mm 0' }} />
      {(p.lines ?? []).map((l, i) => (
        <div key={i} style={{ marginBottom: '1mm' }}>
          <div style={{ fontWeight: 700 }}>{l.name}</div>
          {l.options.length > 0 && <div style={{ fontSize: '8pt' }}>{l.options.map((o) => o.name).join(', ')}</div>}
          {row(`${l.qty} × ${fmtVnd(l.unitPrice)}`, fmtVnd(l.amount))}
        </div>
      ))}
      <hr style={{ borderTop: '1px dashed #000', margin: '2mm 0' }} />
      {row(t('Tiền món'), fmtVnd(p.subtotal))}
      {p.discount > 0 && row(t('Giảm giá'), `-${fmtVnd(p.discount)}`)}
      {row(t('Tổng thanh toán'), fmtVnd(p.total), true)}
      {(p.payments ?? []).map((x, i) => (
        <div key={i}>{row(t(METHOD_LABEL[x.method] ?? x.method), fmtVnd(x.amount))}</div>
      ))}
      {!!p.change && p.change > 0 && row(t('Tiền thừa'), fmtVnd(p.change))}
      {qr && (
        <div style={{ textAlign: 'center', marginTop: '2mm' }}>
          <img src={qr} alt="VietQR" data-print="vietqr" style={{ display: 'block', margin: '0 auto', width: '38mm', height: '38mm' }} />
          <div>{t('Quét mã để chuyển khoản')}</div>
          <div>
            {s.bankAccountName} · {s.bankAccountNo}
          </div>
        </div>
      )}
      {s.receiptFooter && <div style={{ textAlign: 'center', marginTop: '3mm' }}>{s.receiptFooter}</div>}
    </div>
  );
}
