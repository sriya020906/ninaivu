import { t } from '../i18n.js';
import { ClipboardIcon, RecordIcon, ChatIcon } from './Icons.jsx';

const TABS = [
  { id: 'before', key: 'tabBefore', Icon: ClipboardIcon },
  { id: 'during', key: 'tabDuring', Icon: RecordIcon },
  { id: 'after', key: 'tabAfter', Icon: ChatIcon },
];

export default function Tabs({ tab, onTab, lang }) {
  return (
    <nav className="tabs" aria-label="Visit stage">
      {TABS.map(({ id, key, Icon }) => (
        <button
          key={id}
          className={`tab ${tab === id ? 'active' : ''}`}
          aria-current={tab === id ? 'page' : undefined}
          onClick={() => onTab(id)}
        >
          <Icon width={28} height={28} />
          <span>{t(key, lang)}</span>
        </button>
      ))}
    </nav>
  );
}
