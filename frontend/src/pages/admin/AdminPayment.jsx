import { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { EditLangBar, ViHint, useEditLang } from '../../components/admin/Bilingual';

// Thông tin chuyển khoản (phương thức thanh toán duy nhất) + nội dung 2 trang chính sách ở footer
export default function AdminPayment() {
  const { authFetch } = useAdmin();
  const { refetch } = useSiteSettings();
  const [payment, setPayment] = useState(null);
  const [policies, setPolicies] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const { k } = useEditLang();

  useEffect(() => {
    authFetch('/api/admin/settings/payment').then(r => r.json()).then(setPayment).catch(() => setPayment({}));
    authFetch('/api/admin/settings/policies').then(r => r.json()).then(setPolicies).catch(() => setPolicies({}));
  }, []);

  const setP = (key, value) => setPayment(f => ({ ...f, [key]: value }));
  const setPol = (key, value) => setPolicies(f => ({ ...f, [key]: value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setError(''); setSaved(false);
    try {
      const [r1, r2] = await Promise.all([
        authFetch('/api/admin/settings/payment', { method: 'PUT', body: JSON.stringify(payment) }),
        authFetch('/api/admin/settings/policies', { method: 'PUT', body: JSON.stringify(policies) }),
      ]);
      if (r1.ok && r2.ok) { await refetch(); setSaved(true); setTimeout(() => setSaved(false), 2500); }
      else setError('Lỗi khi lưu. Vui lòng thử lại.');
    } catch { setError('Không thể kết nối máy chủ'); }
    finally { setSaving(false); }
  };

  if (!payment || !policies) return <div className="p-8 text-center font-inter text-sm text-warm-gray">Đang tải...</div>;

  const inputCls = 'w-full border border-gray-200 px-4 py-3 text-sm font-inter outline-none focus:border-black transition-colors';
  const labelCls = 'block text-[10px] tracking-[0.2em] uppercase font-inter text-warm-gray mb-2';

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.3em] uppercase text-warm-gray mb-1">Cấu Hình</p>
        <h1 className="font-cormorant text-3xl font-light tracking-[0.08em]">Thanh Toán & Chính Sách</h1>
      </div>

      <EditLangBar />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-gray-100 p-6 space-y-5">
          <div>
            <h2 className="text-[10px] tracking-[0.25em] uppercase text-warm-gray">Chuyển Khoản Ngân Hàng (100%)</h2>
            <p className="text-xs text-warm-gray font-inter mt-1">Đây là phương thức thanh toán duy nhất. Khách đặt hàng xong sẽ thấy các thông tin này, nội dung chuyển khoản là mã đơn.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Tên ngân hàng</label>
              <input type="text" value={payment.bank_name || ''} onChange={e => setP('bank_name', e.target.value)} className={inputCls} placeholder="Vietcombank" />
            </div>
            <div>
              <label className={labelCls}>Mã ngân hàng (để tạo mã QR)</label>
              <input type="text" value={payment.bank_code || ''} onChange={e => setP('bank_code', e.target.value.trim())} className={inputCls} placeholder="VCB, MB, TCB, ACB..." />
            </div>
            <div>
              <label className={labelCls}>Số tài khoản</label>
              <input type="text" value={payment.account_number || ''} onChange={e => setP('account_number', e.target.value.trim())} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Chủ tài khoản</label>
              <input type="text" value={payment.account_name || ''} onChange={e => setP('account_name', e.target.value)} className={inputCls} placeholder="NGUYEN VAN A" />
            </div>
          </div>
          <div>
            <label className={labelCls}>Lời nhắn cho khách sau khi đặt hàng</label>
            <textarea rows={3} value={payment[k('instructions')] || ''} onChange={e => setP(k('instructions'), e.target.value)} className={inputCls + ' resize-none'} />
            <ViHint text={payment.instructions} />
          </div>
          <div>
            <label className={labelCls}>Ghi chú size Pre-order</label>
            <input type="text" value={payment[k('preorder_note')] || ''} onChange={e => setP(k('preorder_note'), e.target.value)} className={inputCls} />
            <ViHint text={payment.preorder_note} />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-6 space-y-5">
          <h2 className="text-[10px] tracking-[0.25em] uppercase text-warm-gray">Trang “Chính sách đổi trả sản phẩm”</h2>
          <div>
            <label className={labelCls}>Tiêu đề</label>
            <input type="text" value={policies[k('returns_title')] || ''} onChange={e => setPol(k('returns_title'), e.target.value)} className={inputCls} />
            <ViHint text={policies.returns_title} />
          </div>
          <div>
            <label className={labelCls}>Nội dung (xuống dòng để tách đoạn)</label>
            <textarea rows={10} value={policies[k('returns_body')] || ''} onChange={e => setPol(k('returns_body'), e.target.value)} className={inputCls} />
            <ViHint text={policies.returns_body} />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-6 space-y-5">
          <h2 className="text-[10px] tracking-[0.25em] uppercase text-warm-gray">Trang “Hướng dẫn sử dụng sản phẩm”</h2>
          <div>
            <label className={labelCls}>Tiêu đề</label>
            <input type="text" value={policies[k('guide_title')] || ''} onChange={e => setPol(k('guide_title'), e.target.value)} className={inputCls} />
            <ViHint text={policies.guide_title} />
          </div>
          <div>
            <label className={labelCls}>Nội dung (xuống dòng để tách đoạn)</label>
            <textarea rows={10} value={policies[k('guide_body')] || ''} onChange={e => setPol(k('guide_body'), e.target.value)} className={inputCls} />
            <ViHint text={policies.guide_body} />
          </div>
        </div>

        {error && <p className="text-red-500 text-sm font-inter">{error}</p>}
        <div className="flex items-center gap-4">
          <button type="submit" disabled={saving} className="btn-dark">{saving ? 'ĐANG LƯU...' : 'LƯU'}</button>
          {saved && <span className="text-xs text-green-600 font-inter">Đã lưu thành công.</span>}
        </div>
      </form>
    </div>
  );
}
