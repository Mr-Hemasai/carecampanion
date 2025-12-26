import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          "appName": "HealthWeb",
          "navigation": {
            "home": "Home",
            "medications": "Medications",
            "healthLog": "Health Journal",
            "appointments": "Appointments",
            "nutrition": "Nutrition",
            "wellness": "Wellness",
            "mind": "Mental Wellness",
            "family": "Family",
            "help": "Help",
            "settings": "Settings",
            "notifications": "Notifications",
            "openMenu": "Open menu",
            "closeMenu": "Close menu"
          },
          "reminder": {
            "title": "Reminder",
            "description": "Don't forget to take your medication!"
          }
        }
      }
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    }
  });

export default i18n;
