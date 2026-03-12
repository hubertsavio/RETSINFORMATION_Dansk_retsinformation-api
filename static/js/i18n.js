/**
 * Internationalization (i18n) Module
 * Handles language switching and translation of UI elements
 */

class I18n {
    constructor() {
        this.currentLang = 'da'; // Default to Danish
        this.translations = {};
        this.fallbackLang = 'en';
        this.initialized = false;
    }

    /**
     * Initialize i18n system
     */
    async init() {
        // Load translations
        await this.loadTranslations();
        
        // Get saved language preference or detect from browser
        const savedLang = localStorage.getItem('preferredLanguage');
        if (savedLang && this.translations[savedLang]) {
            this.currentLang = savedLang;
        } else {
            // Try to detect from browser
            const browserLang = navigator.language.split('-')[0];
            if (this.translations[browserLang]) {
                this.currentLang = browserLang;
            }
        }
        
        this.initialized = true;
        this.updateUI();
        
        return this.currentLang;
    }

    /**
     * Load translation files
     */
    async loadTranslations() {
        try {
            const response = await fetch('/api/translations');
            if (!response.ok) {
                throw new Error('Failed to load translations');
            }
            this.translations = await response.json();
        } catch (error) {
            console.error('Error loading translations:', error);
            // Fallback to minimal English translations
            this.translations = {
                en: {
                    app_title: 'Danish Legal Information System',
                    error: 'Error',
                    loading: 'Loading...'
                }
            };
        }
    }

    /**
     * Get translation for a key
     */
    t(key, defaultValue = '') {
        if (!this.initialized) {
            return defaultValue || key;
        }

        const translation = this.translations[this.currentLang]?.[key] 
            || this.translations[this.fallbackLang]?.[key]
            || defaultValue
            || key;

        return translation;
    }

    /**
     * Change current language
     */
    setLanguage(lang) {
        if (!this.translations[lang]) {
            console.warn(`Language ${lang} not available`);
            return false;
        }

        this.currentLang = lang;
        localStorage.setItem('preferredLanguage', lang);
        this.updateUI();
        
        // Dispatch event for other components to react
        window.dispatchEvent(new CustomEvent('languageChanged', { 
            detail: { language: lang } 
        }));

        return true;
    }

    /**
     * Get current language
     */
    getCurrentLanguage() {
        return this.currentLang;
    }

    /**
     * Get available languages
     */
    getAvailableLanguages() {
        return Object.keys(this.translations);
    }

    /**
     * Update all UI elements with data-i18n attribute
     */
    updateUI() {
        // Update elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);
            
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        });

        // Update elements with data-i18n-title attribute (for tooltips)
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            element.title = this.t(key);
        });

        // Update page title
        const titleKey = document.querySelector('meta[name="i18n-title"]')?.content;
        if (titleKey) {
            document.title = this.t(titleKey);
        }

        // Update language selector
        this.updateLanguageSelector();
    }

    /**
     * Update language selector dropdown
     */
    updateLanguageSelector() {
        const selector = document.getElementById('languageSelector');
        if (selector) {
            selector.value = this.currentLang;
        }

        // Update flag icon if present
        const flagIcon = document.querySelector('.language-flag');
        if (flagIcon) {
            const flags = {
                'en': '🇬🇧',
                'da': '🇩🇰',
                'it': '🇮🇹',
                'fr': '🇫🇷'
            };
            flagIcon.textContent = flags[this.currentLang] || '🌐';
        }
    }

    /**
     * Translate dynamic content (for API responses)
     */
    async translateContent(text, targetLang = null) {
        const lang = targetLang || this.currentLang;
        
        // Don't translate if target is Danish (original language)
        if (lang === 'da') {
            return text;
        }

        try {
            const response = await fetch('/api/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    sourceLang: 'da',
                    targetLang: lang
                })
            });

            if (!response.ok) {
                throw new Error('Translation failed');
            }

            const data = await response.json();
            return data.translated;
        } catch (error) {
            console.error('Translation error:', error);
            return text; // Return original on error
        }
    }

    /**
     * Translate law structure
     */
    async translateStructure(structure, targetLang = null) {
        const lang = targetLang || this.currentLang;
        
        // Don't translate if target is Danish (original language)
        if (lang === 'da') {
            return structure;
        }

        try {
            const response = await fetch('/api/translate/structure', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    structure: structure,
                    targetLang: lang
                })
            });

            if (!response.ok) {
                throw new Error('Structure translation failed');
            }

            return await response.json();
        } catch (error) {
            console.error('Structure translation error:', error);
            return structure; // Return original on error
        }
    }

    /**
     * Format date according to current language
     */
    formatDate(dateString) {
        if (!dateString) return '';

        const date = new Date(dateString);
        const locales = {
            'en': 'en-GB',
            'da': 'da-DK',
            'it': 'it-IT',
            'fr': 'fr-FR'
        };

        const locale = locales[this.currentLang] || 'da-DK';
        
        return date.toLocaleDateString(locale, {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    /**
     * Get language name in native form
     */
    getLanguageName(langCode) {
        const names = {
            'en': 'English',
            'da': 'Dansk',
            'it': 'Italiano',
            'fr': 'Français'
        };
        return names[langCode] || langCode;
    }
}

// Create global i18n instance
const i18n = new I18n();

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => i18n.init());
} else {
    i18n.init();
}

// Export for use in other modules
window.i18n = i18n;

// Made with Bob
