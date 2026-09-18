import React, { useState } from 'react';
import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '../i18n';

const LanguageSwitcher = ({ className = '' }) => {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const current = i18n.resolvedLanguage || i18n.language || 'fr';

  const handleSelect = (lng) => {
    i18n.changeLanguage(lng);
    setOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('language.label')}
        className="flex items-center gap-2 p-3 bg-gray-900/80 rounded-full border border-gray-800 hover:border-blue-500 transition-all duration-300"
      >
        <Languages className="w-5 h-5 text-gray-300" aria-hidden="true" />
        <span className="text-xs font-bold uppercase text-gray-300">{current}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <ul
            role="listbox"
            className="absolute end-0 mt-2 w-40 bg-gray-900/95 backdrop-blur-xl border border-gray-800 rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            {SUPPORTED_LANGUAGES.map((lng) => (
              <li key={lng}>
                <button
                  type="button"
                  role="option"
                  aria-selected={current === lng}
                  onClick={() => handleSelect(lng)}
                  className={`w-full text-start px-4 py-3 text-sm transition ${
                    current === lng
                      ? 'bg-blue-600/30 text-white font-semibold'
                      : 'text-gray-300 hover:bg-gray-800/60'
                  }`}
                >
                  {t(`language.${lng}`)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default LanguageSwitcher;
