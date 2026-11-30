import { t } from '../i18n.js';

export default function Footer({ lang }) {
  return (
    <footer className="footer" role="contentinfo">
      {t('footer', lang)}
    </footer>
  );
}
