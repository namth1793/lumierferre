import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useCatalog } from '../context/CatalogContext';

export default function Footer() {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const { categories } = useCatalog();
  const g = settings.general;
  const FB_URL = g.facebook_url || 'https://www.facebook.com/';

  return (
    <footer className="bg-black text-white pt-20 pb-8">
      <div className="max-w-[1440px] mx-auto px-6">
        {/* Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
          <div>
            <h4 className="text-[10px] tracking-[0.25em] uppercase font-inter text-white/60 mb-5">{t('footer.support')}</h4>
            <ul className="space-y-3">
              {[
                [t('footer.contact'), '/lien-he'],
                [t('footer.returns'), '/chinh-sach-doi-tra'],
                [t('footer.guide'), '/huong-dan-su-dung'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link to={href} className="text-xs text-white/70 font-inter hover:text-white transition-colors tracking-wide">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] tracking-[0.25em] uppercase font-inter text-white/60 mb-5">{t('footer.about')}</h4>
            <ul className="space-y-3">
              {[
                [t('footer.story'), '/ve-chung-toi'],
                [t('footer.stores'), '/lien-he'],
                [t('footer.careers'), '/lien-he'],
                [t('footer.collections'), '/san-pham'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link to={href} className="text-xs text-white/70 font-inter hover:text-white transition-colors tracking-wide">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] tracking-[0.25em] uppercase font-inter text-white/60 mb-5">{t('footer.categories')}</h4>
            <ul className="space-y-3">
              {[
                ...categories.slice(0, 6).map(c => [c.name, `/san-pham?category=${c.slug}`]),
              ].map(([label, href]) => (
                <li key={label}>
                  <Link to={href} className="text-xs text-white/70 font-inter hover:text-white transition-colors tracking-wide">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] tracking-[0.25em] uppercase font-inter text-white/60 mb-5">{t('footer.contactTitle')}</h4>
            <address className="not-italic space-y-3 text-xs text-white/70 font-inter leading-relaxed">
              {[g.footer_address_hn, g.footer_address_hcm, g.footer_phone, g.footer_email, g.footer_hours]
                .filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
            </address>
            <div className="flex gap-4 mt-5">
              <a href={FB_URL} target="_blank" rel="noopener noreferrer" className="text-[10px] tracking-[0.1em] uppercase font-inter text-white/50 hover:text-white transition-colors">F</a>
              <a href="#" className="text-[10px] tracking-[0.1em] uppercase font-inter text-white/50 hover:text-white transition-colors">I</a>
              <a href="#" className="text-[10px] tracking-[0.1em] uppercase font-inter text-white/50 hover:text-white transition-colors">P</a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-cormorant text-2xl font-light tracking-[0.2em] uppercase">{g.site_name}</p>
          <p className="text-[10px] text-white/40 font-inter tracking-wider">
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </p>
          <div className="flex gap-3 items-center">
            <Link to="/admin" className="text-[9px] text-white/20 font-inter hover:text-white/50 transition-colors tracking-wider ml-2">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
