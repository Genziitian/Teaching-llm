import { Download } from 'lucide-react';
import d from '../dashboard-v2.module.css';
import u from '../ui.module.css';
import { ORDERS } from '../data';
import { PageHead, Status, cx, inr } from '../ui';

const TONE = { Paid: 'lime', Refunded: 'cobalt', Failed: 'red' } as const;

export default function TransactionsPage() {
  const paid = ORDERS.filter((o) => o.status === 'Paid');
  const spent = paid.reduce((n, o) => n + o.amount, 0);
  const refunded = ORDERS.filter((o) => o.status === 'Refunded').reduce((n, o) => n + o.amount, 0);

  return (
    <div className={u.wrap}>
      <PageHead title="Transactions" sub="Every order, refund and invoice on your account." />

      <div className={u.tiles}>
        <div className={cx(d.card, d.statLime)}>
          <b>{inr(spent)}</b>
          <span>Total paid</span>
        </div>
        <div className={cx(d.card, d.stat)}>
          <b>{paid.length}</b>
          <span>Successful orders</span>
        </div>
        <div className={cx(d.card, d.stat)}>
          <b>{inr(refunded)}</b>
          <span>Refunded</span>
        </div>
      </div>

      <section className={cx(d.card, u.tableCard)}>
        <table className={u.table}>
          <thead>
            <tr>
              <th>Order</th>
              <th>Item</th>
              <th>Date</th>
              <th>Method</th>
              <th className={u.num}>Amount</th>
              <th>Status</th>
              <th>
                <span className={u.srOnly}>Invoice</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {ORDERS.map((o) => (
              <tr key={o.id}>
                <td className={u.mono}>{o.id}</td>
                <td>
                  <strong>{o.item}</strong>
                </td>
                <td>{o.date}</td>
                <td>{o.method}</td>
                <td className={u.num}>{inr(o.amount)}</td>
                <td>
                  <Status tone={TONE[o.status as keyof typeof TONE]}>{o.status}</Status>
                </td>
                <td>
                  {o.status === 'Paid' && (
                    <a href="#" className={u.iconSoft} aria-label={`Download invoice ${o.id}`}>
                      <Download size={15} />
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
