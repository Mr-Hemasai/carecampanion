import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue as _SelectValue } from '../ui/select.jsx';
import { useLanguage } from '../../contexts/LanguageContext.jsx';

const LanguageSelector = ({ className }) => {
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage } = useLanguage();
  
  // Default languages in case translation is not available
  const defaultLanguages = {
    en: { native: 'English', english: 'English' },
    es: { native: 'Español', english: 'Spanish' },
    fr: { native: 'Français', english: 'French' },
    te: { native: 'తెలుగు', english: 'Telugu' },
    hi: { native: 'हिंदी', english: 'Hindi' }
  };

  const [languages, setLanguages] = useState(defaultLanguages);

  // Update languages when translation is ready
  useEffect(() => {
    try {
      const translatedLangs = t('languages', { returnObjects: true });
      if (translatedLangs && typeof translatedLangs === 'object' && !Array.isArray(translatedLangs)) {
        setLanguages({
          ...defaultLanguages,
          ...translatedLangs
        });
      }
    } catch (e) {
      console.warn('Failed to load language translations, using defaults', e);
      setLanguages(defaultLanguages);
    }
  }, [t]);

  const handleLanguageChange = (language) => {
    changeLanguage(language);
  };

  const currentLanguageName = languages[currentLanguage]?.native || currentLanguage;

  return (
    <div className={className}>
      <Select
        value={currentLanguage}
        onValueChange={handleLanguageChange}
        aria-label={t('settings.accessibility.language')}
      >
        <SelectTrigger className="w-full h-10">
          <div className="flex items-center w-full">
            <span className="flex-1 text-left">{currentLanguageName}</span>
          </div>
        </SelectTrigger>
        <SelectContent>
          {Object.entries(languages).map(([code, {native, english}]) => (
            <SelectItem key={code} value={code} className="py-2">
              <div className="flex items-center">
                <span className="flex-1 font-medium">{native}</span>
                <span className="ml-2 text-sm text-muted-foreground">
                  {code !== 'en' ? english : ''}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default LanguageSelector;
