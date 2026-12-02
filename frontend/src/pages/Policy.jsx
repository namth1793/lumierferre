import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';

// Trang "Chính sách đổi trả sản phẩm" và "Hướng dẫn sử dụng sản phẩm" — nội dung admin soạn ở mục Thanh toán & Chính sách
export default function Policy({ kind }) {
  const { t } = useLanguage();
  const { settings, loaded } = useSiteSettings();
  const p = settings.policies;
  const title = p[`${kind}_title`] || t(kind === 'returns' ? 'footer.returns' : 'footer.guide');
  const body = p[`${kind}_body`] || '';

  return (
    <div>
      <div className="border-b border-gray-100 py-14 text-center px-6">
        <p className="text-[10px] tracking-[0.3em] uppercase font-inter text-warm-gray mb-3">{settings.general.site_name}</p>
        <h1 className="font-cormorant text-4xl md:text-5xl font-light leading-tight tracking-[0.06em] uppercase">{title}</h1>
      </div>
      <div className="max-w-[760px] mx-auto px-6 py-16">
        {loaded && (
          <div className="text-sm text-gray-700 font-inter leading-loose whitespace-pre-line">{body}</div>
        )}
        <div className="mt-14 text-center">
          <Link to="/lien-he" className="btn-outline">{t('nav.contact')}</Link>
        </div>
      </div>
    </div>
  );
}
