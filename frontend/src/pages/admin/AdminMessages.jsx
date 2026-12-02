import { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';

// Tin nhắn khách gửi từ form trang Liên hệ
export default function AdminMessages() {
  const { authFetch } = useAdmin();
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');

  const load = () => authFetch('/api/admin/contacts')
    .then(r => r.json())
    .then(d => setMessages(Array.isArray(d) ? d : []))
    .catch(() => { setError('Không thể kết nối máy chủ'); setMessages([]); });

  useEffect(() => { load(); }, []);

  const setRead = async (m, is_read) => {
    setMessages(list => list.map(x => x.id === m.id ? { ...x, is_read: is_read ? 1 : 0 } : x));
    await authFetch(`/api/admin/contacts/${m.id}`, { method: 'PUT', body: JSON.stringify({ is_read }) }).catch(() => {});
  };

  const remove = async (m) => {
    if (!window.confirm(`Xóa tin nhắn của "${m.name}"?`)) return;
    const res = await authFetch(`/api/admin/contacts/${m.id}`, { method: 'DELETE' }).catch(() => null);
    if (res?.ok) setMessages(list => list.filter(x => x.id !== m.id));
  };

  if (!messages) return <div className="p-8 text-center font-inter text-sm text-warm-gray">Đang tải...</div>;
  const unread = messages.filter(m => !m.is_read).length;

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.3em] uppercase text-warm-gray mb-1">Từ Trang Liên Hệ</p>
        <h1 className="font-cormorant text-3xl font-light tracking-[0.08em]">Tin Nhắn ({messages.length}{unread ? ` · ${unread} chưa đọc` : ''})</h1>
      </div>

      {error && <p className="text-red-500 text-sm font-inter mb-4">{error}</p>}

      {messages.length === 0 ? (
        <div className="bg-white border border-gray-100 text-center py-16">
          <p className="text-sm text-warm-gray font-inter">Chưa có tin nhắn nào</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map(m => (
            <div key={m.id} className={`bg-white border p-5 ${m.is_read ? 'border-gray-100' : 'border-black'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <p className="text-sm font-inter font-medium">
                    {!m.is_read && <span className="inline-block w-2 h-2 rounded-full bg-black mr-2 align-middle" />}
                    {m.name}
                    {m.subject && <span className="ml-2 text-[10px] tracking-[0.1em] uppercase text-warm-gray">· {m.subject}</span>}
                  </p>
                  <p className="text-xs text-warm-gray font-inter mt-1 break-words">
                    <a href={`mailto:${m.email}`} className="underline underline-offset-2 hover:text-black">{m.email}</a>
                    {m.phone && <> · <a href={`tel:${m.phone}`} className="underline underline-offset-2 hover:text-black">{m.phone}</a></>}
                  </p>
                </div>
                <p className="text-[11px] text-warm-gray font-inter flex-shrink-0">
                  {new Date(String(m.created_at).replace(' ', 'T') + 'Z').toLocaleString('vi-VN')}
                </p>
              </div>
              <p className="text-sm font-inter text-gray-700 whitespace-pre-line leading-relaxed">{m.message}</p>
              <div className="flex gap-4 mt-4">
                <button onClick={() => setRead(m, !m.is_read)} className="text-xs font-inter underline underline-offset-2 hover:opacity-50">
                  {m.is_read ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}
                </button>
                <button onClick={() => remove(m)} className="text-xs font-inter text-red-500 underline underline-offset-2 hover:opacity-50">Xóa</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
