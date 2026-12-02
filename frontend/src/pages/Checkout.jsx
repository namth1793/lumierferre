import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useUser } from '../context/UserContext';

const fmt = (n) => new Intl.NumberFormat('vi-VN').format(n) + '₫';
const inputCls = 'w-full border border-gray-200 px-4 py-3 text-sm font-inter outline-none focus:border-black transition-colors bg-white';
const labelCls = 'block text-[10px] tracking-[0.2em] uppercase font-inter text-warm-gray mb-2';

function CopyRow({ label, value, t }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(String(value)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {});
  };
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-gray-100 last:border-0">
      <div className="min-w-0">
        <p className="text-[10px] tracking-[0.15em] uppercase font-inter text-warm-gray">{label}</p>
        <p className="text-sm font-inter font-medium break-words">{value}</p>
      </div>
      <button type="button" onClick={copy} className="flex-shrink-0 text-[10px] tracking-[0.15em] uppercase font-inter underline underline-offset-2 hover:opacity-50">
        {copied ? t('checkout.copied') : t('checkout.copy')}
      </button>
    </div>
  );
}

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const { user } = useUser();
  const pay = settings.payment;

  const [form, setForm] = useState({
    customer_name: user?.name || '', customer_phone: user?.phone || '', customer_email: user?.email || '',
    customer_address: '', notes: '',
  });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPlacing(true); setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: cart.map(i => ({ product_id: i.product.id, size: i.size, color: i.color, qty: i.qty })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || t('checkout.error')); return; }
      setOrder(data);
      clearCart();
      window.scrollTo(0, 0);
    } catch { setError(t('checkout.error')); }
    finally { setPlacing(false); }
  };

  // ── Đặt hàng xong: hiện thông tin chuyển khoản ──
  if (order) {
    const hasBank = pay.account_number && pay.bank_name;
    const qr = pay.bank_code && pay.account_number
      ? `https://img.vietqr.io/image/${encodeURIComponent(pay.bank_code)}-${encodeURIComponent(pay.account_number)}-compact2.png?amount=${order.total}&addInfo=${encodeURIComponent(order.order_number)}&accountName=${encodeURIComponent(pay.account_name || '')}`
      : '';
    return (
      <div className="max-w-[720px] mx-auto px-6 py-16 md:py-24">
        <div className="text-center mb-10">
          <p className="text-[10px] tracking-[0.3em] uppercase font-inter text-warm-gray mb-3">{t('checkout.successLabel')}</p>
          <h1 className="font-cormorant text-4xl md:text-5xl font-light leading-tight">{t('checkout.successTitle')}</h1>
          {pay.instructions && <p className="mt-5 text-sm text-gray-600 font-inter leading-relaxed whitespace-pre-line">{pay.instructions}</p>}
        </div>

        <div className="border border-gray-200 p-6 md:p-8">
          <CopyRow label={t('checkout.orderCode')} value={order.order_number} t={t} />
          <CopyRow label={t('checkout.amount')} value={fmt(order.total)} t={t} />
          {hasBank ? (
            <>
              <CopyRow label={t('checkout.bank')} value={pay.bank_name} t={t} />
              <CopyRow label={t('checkout.accountNumber')} value={pay.account_number} t={t} />
              {pay.account_name && <CopyRow label={t('checkout.accountName')} value={pay.account_name} t={t} />}
              <CopyRow label={t('checkout.transferNote')} value={order.order_number} t={t} />
            </>
          ) : (
            <p className="pt-4 text-sm font-inter text-gray-600">{t('checkout.bankPending')}</p>
          )}
          {qr && (
            <div className="pt-6 text-center">
              <img src={qr} alt="VietQR" className="w-60 max-w-full mx-auto" />
              <p className="mt-2 text-xs text-warm-gray font-inter">{t('checkout.scanQr')}</p>
            </div>
          )}
        </div>

        <div className="mt-8 border border-gray-100 divide-y divide-gray-100">
          {order.items.map((i, idx) => (
            <div key={idx} className="flex justify-between gap-4 px-5 py-3 text-sm font-inter">
              <span className="min-w-0">
                {i.name} · {i.size} · {i.color} × {i.qty}
                {i.preorder && <span className="ml-2 text-[9px] tracking-[0.12em] uppercase border border-black px-1.5 py-0.5 align-middle">{t('cart.preorder')}</span>}
              </span>
              <span className="flex-shrink-0">{fmt(i.price * i.qty)}</span>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link to="/san-pham" className="btn-dark">{t('checkout.backHome')}</Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 px-6 text-center">
        <p className="font-cormorant text-3xl font-light text-warm-gray">{t('checkout.empty')}</p>
        <Link to="/san-pham" className="btn-dark">{t('checkout.backHome')}</Link>
      </div>
    );
  }

  const hasPreorder = cart.some(i => i.preorder);

  return (
    <div>
      <div className="border-b border-gray-100 py-10 text-center px-6">
        <p className="text-[10px] tracking-[0.3em] uppercase font-inter text-warm-gray mb-2">{t('checkout.label')}</p>
        <h1 className="font-cormorant text-4xl md:text-5xl font-light leading-tight tracking-[0.06em] uppercase">{t('checkout.title')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="max-w-[1200px] mx-auto px-6 py-12 md:py-16 grid lg:grid-cols-[minmax(0,1fr)_400px] gap-12">
        <div className="space-y-10">
          <section className="space-y-5">
            <h2 className="text-xs tracking-[0.2em] uppercase font-inter">{t('checkout.contactInfo')}</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>{t('checkout.name')} <span className="text-red-500">*</span></label>
                <input name="customer_name" required value={form.customer_name} onChange={set} className={inputCls} autoComplete="name" />
              </div>
              <div>
                <label className={labelCls}>{t('checkout.phone')} <span className="text-red-500">*</span></label>
                <input name="customer_phone" type="tel" required value={form.customer_phone} onChange={set} className={inputCls} autoComplete="tel" />
              </div>
            </div>
            <div>
              <label className={labelCls}>{t('checkout.email')}</label>
              <input name="customer_email" type="email" value={form.customer_email} onChange={set} className={inputCls} autoComplete="email" />
            </div>
            <div>
              <label className={labelCls}>{t('checkout.address')} <span className="text-red-500">*</span></label>
              <input name="customer_address" required value={form.customer_address} onChange={set} className={inputCls}
                placeholder={t('checkout.addressPlaceholder')} autoComplete="street-address" />
            </div>
            <div>
              <label className={labelCls}>{t('checkout.notes')}</label>
              <textarea name="notes" rows={3} value={form.notes} onChange={set} className={inputCls + ' resize-none'}
                placeholder={t('checkout.notesPlaceholder')} />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xs tracking-[0.2em] uppercase font-inter">{t('checkout.payment')}</h2>
            <label className="flex gap-4 items-start border border-black p-5 cursor-default">
              <input type="radio" checked readOnly className="mt-1 accent-black" />
              <span>
                <span className="block text-sm font-inter font-medium">{t('checkout.bankTransfer')}</span>
                <span className="block text-xs text-warm-gray font-inter mt-1">{t('checkout.bankTransferDesc')}</span>
              </span>
            </label>
          </section>
        </div>

        <aside className="bg-cream p-6 md:p-8 h-fit lg:sticky lg:top-24">
          <h2 className="text-xs tracking-[0.2em] uppercase font-inter mb-6">{t('checkout.summary')}</h2>
          <div className="space-y-4 mb-6">
            {cart.map(item => (
              <div key={item.key} className="flex gap-4">
                <div className="w-16 h-20 bg-white flex-shrink-0 overflow-hidden">
                  {item.product.images?.[0] && <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-cormorant text-base font-medium leading-tight">{item.product.name}</p>
                  <p className="text-xs text-warm-gray font-inter mt-0.5">{item.size} · {item.color} × {item.qty}</p>
                  {item.preorder && <span className="inline-block mt-1 text-[9px] tracking-[0.12em] uppercase font-inter border border-black px-1.5 py-0.5">{t('cart.preorder')}</span>}
                </div>
                <p className="text-sm font-inter flex-shrink-0">{fmt(item.product.price * item.qty)}</p>
              </div>
            ))}
          </div>
          {hasPreorder && (
            <p className="text-xs font-inter text-black mb-5">{settings.payment.preorder_note || t('detail.preorderNote')}</p>
          )}
          <div className="border-t border-black/10 pt-4 space-y-2 text-sm font-inter">
            <div className="flex justify-between"><span className="text-warm-gray">{t('checkout.subtotal')}</span><span>{fmt(total)}</span></div>
            <div className="flex justify-between"><span className="text-warm-gray">{t('checkout.shipping')}</span><span className="text-right">{t('checkout.shippingValue')}</span></div>
            <div className="flex justify-between items-baseline pt-3 border-t border-black/10">
              <span className="text-xs tracking-[0.15em] uppercase">{t('checkout.total')}</span>
              <span className="font-cormorant text-2xl font-medium">{fmt(total)}</span>
            </div>
          </div>
          {error && <p className="text-red-500 text-sm font-inter mt-4">{error}</p>}
          <button type="submit" disabled={placing} className="btn-dark w-full text-center mt-6 disabled:opacity-60">
            {placing ? t('checkout.placing') : t('checkout.placeOrder')}
          </button>
        </aside>
      </form>
    </div>
  );
}
