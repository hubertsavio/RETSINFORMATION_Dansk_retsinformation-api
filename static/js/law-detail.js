/**
 * Law Detail Page JavaScript with Translation Support
 * Handles loading and displaying law details with on-the-fly translation
 */

// State management
const state = {
    lawId: LAW_ID,
    lawData: null,
    structureData: null,
    versionsData: null,
    currentTab: 'overview',
    isTranslating: false,
    showTranslation: false,
    translationCache: new Map()
};

// DOM Elements
let lawDetails, loadingOverlay, languageButtons;

/**
 * Initialize law detail page
 */
async function initLawDetail() {
    // Wait for i18n to initialize
    await window.i18n.init();
    
    // Get DOM elements
    lawDetails = document.getElementById('lawDetails');
    loadingOverlay = document.getElementById('loadingOverlay');
    languageButtons = document.querySelectorAll('.lang-btn');
    
    // Set up event listeners
    setupEventListeners();
    
    // Load law data
    await loadLawData();
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Language buttons
    languageButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const newLang = btn.dataset.lang;
            window.i18n.setLanguage(newLang);
            
            // Determine if we should show translation
            state.showTranslation = newLang !== 'da';
            
            // Re-render with new language
            await renderLawDetails();
        });
    });
    
    // Listen for language change events
    window.addEventListener('languageChanged', async () => {
        state.showTranslation = window.i18n.getCurrentLanguage() !== 'da';
        await renderLawDetails();
    });
}

/**
 * Load law data from API
 */
async function loadLawData() {
    showLoading(true);
    
    try {
        // Load law details
        const detailsResponse = await fetch(`/api/law/${state.lawId}`);
        if (!detailsResponse.ok) {
            throw new Error('Failed to load law details');
        }
        state.lawData = await detailsResponse.json();
        
        // Load structure
        try {
            const structureResponse = await fetch(`/api/law/${state.lawId}/structure`);
            if (structureResponse.ok) {
                state.structureData = await structureResponse.json();
            }
        } catch (error) {
            console.log('Structure not available:', error);
        }
        
        // Load versions
        try {
            const versionsResponse = await fetch(`/api/law/${state.lawId}/versions`);
            if (versionsResponse.ok) {
                state.versionsData = await versionsResponse.json();
            }
        } catch (error) {
            console.log('Versions not available:', error);
        }
        
        // Render the page
        await renderLawDetails();
        
    } catch (error) {
        console.error('Error loading law data:', error);
        showError(window.i18n.t('error_message'));
    } finally {
        showLoading(false);
    }
}

/**
 * Render law details
 */
async function renderLawDetails() {
    if (!state.lawData) return;
    
    const law = state.lawData;
    const currentLang = window.i18n.getCurrentLanguage();
    
    // Get title (translate if needed)
    let title = law.titel || law.title || window.i18n.t('no_title');
    if (currentLang !== 'da' && title) {
        title = await getTranslation(title, 'title');
    }
    
    lawDetails.innerHTML = `
        <div class="detail-header">
            <div class="detail-title-section">
                <h1 class="detail-title">${title}</h1>
                ${currentLang !== 'da' ? `
                    <div class="translation-badge">
                        🌐 <span data-i18n="translated_text">${window.i18n.t('translated_text')}</span>
                    </div>
                ` : ''}
            </div>
            
            <div class="detail-meta-grid">
                <div class="meta-card">
                    <div class="meta-label" data-i18n="law_number">${window.i18n.t('law_number')}</div>
                    <div class="meta-value">${law.lovnummer || state.lawId}</div>
                </div>
                
                ${law.status ? `
                    <div class="meta-card">
                        <div class="meta-label" data-i18n="status">${window.i18n.t('status')}</div>
                        <div class="meta-value">${law.status}</div>
                    </div>
                ` : ''}
                
                ${law.offentliggjort || law.published ? `
                    <div class="meta-card">
                        <div class="meta-label" data-i18n="published">${window.i18n.t('published')}</div>
                        <div class="meta-value">${window.i18n.formatDate(law.offentliggjort || law.published)}</div>
                    </div>
                ` : ''}
                
                ${law.ikrafttraedelsesdato || law.effectiveDate ? `
                    <div class="meta-card">
                        <div class="meta-label" data-i18n="effective_date">${window.i18n.t('effective_date')}</div>
                        <div class="meta-value">${window.i18n.formatDate(law.ikrafttraedelsesdato || law.effectiveDate)}</div>
                    </div>
                ` : ''}
                
                ${law.ministerium || law.ministry ? `
                    <div class="meta-card">
                        <div class="meta-label" data-i18n="responsible_ministry">${window.i18n.t('responsible_ministry')}</div>
                        <div class="meta-value">${law.ministerium || law.ministry}</div>
                    </div>
                ` : ''}
                
                ${law.lovtype || law.lawType ? `
                    <div class="meta-card">
                        <div class="meta-label" data-i18n="law_type">${window.i18n.t('law_type')}</div>
                        <div class="meta-value">${law.lovtype || law.lawType}</div>
                    </div>
                ` : ''}
            </div>
        </div>
        
        <div class="detail-tabs">
            <button class="tab-button ${state.currentTab === 'overview' ? 'active' : ''}" 
                    onclick="switchTab('overview')" 
                    data-i18n="overview">
                ${window.i18n.t('overview')}
            </button>
            <button class="tab-button ${state.currentTab === 'structure' ? 'active' : ''}" 
                    onclick="switchTab('structure')" 
                    data-i18n="structure">
                ${window.i18n.t('structure')}
            </button>
            <button class="tab-button ${state.currentTab === 'versions' ? 'active' : ''}" 
                    onclick="switchTab('versions')" 
                    data-i18n="versions">
                ${window.i18n.t('versions')}
            </button>
        </div>
        
        <div class="detail-content">
            ${await renderTabContent()}
        </div>
    `;
}

/**
 * Render tab content based on current tab
 */
async function renderTabContent() {
    switch (state.currentTab) {
        case 'overview':
            return await renderOverview();
        case 'structure':
            return await renderStructure();
        case 'versions':
            return renderVersions();
        default:
            return '';
    }
}

/**
 * Render overview tab
 */
async function renderOverview() {
    const law = state.lawData;
    const currentLang = window.i18n.getCurrentLanguage();
    
    let html = '<div class="tab-content">';
    
    // Description
    if (law.beskrivelse || law.description) {
        let description = law.beskrivelse || law.description;
        if (currentLang !== 'da') {
            description = await getTranslation(description, 'description');
        }
        
        html += `
            <div class="content-section">
                <h3 data-i18n="overview">${window.i18n.t('overview')}</h3>
                <p>${description}</p>
            </div>
        `;
    }
    
    // Additional metadata
    html += `
        <div class="content-section">
            <h3 data-i18n="metadata">${window.i18n.t('metadata')}</h3>
            <div class="metadata-list">
    `;
    
    if (law.sidstOpdateret || law.lastUpdated) {
        html += `
            <div class="metadata-item">
                <span class="metadata-label" data-i18n="last_updated">${window.i18n.t('last_updated')}:</span>
                <span class="metadata-value">${window.i18n.formatDate(law.sidstOpdateret || law.lastUpdated)}</span>
            </div>
        `;
    }
    
    html += `
            </div>
        </div>
    `;
    
    html += '</div>';
    return html;
}

/**
 * Render structure tab
 */
async function renderStructure() {
    if (!state.structureData || state.structureData.error) {
        return `
            <div class="tab-content">
                <div class="info-message">
                    <p>${window.i18n.t('structure_not_available')}</p>
                </div>
            </div>
        `;
    }
    
    const currentLang = window.i18n.getCurrentLanguage();
    let structure = state.structureData;
    
    // Translate structure if needed
    if (currentLang !== 'da') {
        showLoading(true);
        try {
            structure = await window.i18n.translateStructure(structure, currentLang);
        } catch (error) {
            console.error('Structure translation error:', error);
        } finally {
            showLoading(false);
        }
    }
    
    let html = '<div class="tab-content"><div class="structure-container">';
    
    if (structure.kapitler && structure.kapitler.length > 0) {
        for (const chapter of structure.kapitler) {
            html += `
                <div class="structure-chapter">
                    <h3 class="chapter-title">
                        ${window.i18n.t('chapter')} ${chapter.nummer || ''}: ${chapter.titel || ''}
                    </h3>
            `;
            
            if (chapter.afsnit && chapter.afsnit.length > 0) {
                for (const section of chapter.afsnit) {
                    html += `
                        <div class="structure-section">
                            <h4 class="section-title">
                                ${window.i18n.t('section')} ${section.nummer || ''}: ${section.titel || ''}
                            </h4>
                    `;
                    
                    if (section.paragraffer && section.paragraffer.length > 0) {
                        for (const para of section.paragraffer) {
                            html += `
                                <div class="structure-paragraph">
                                    <div class="paragraph-number">§ ${para.nummer || ''}</div>
                                    <div class="paragraph-text">${para.tekst || ''}</div>
                                </div>
                            `;
                        }
                    }
                    
                    html += '</div>';
                }
            }
            
            html += '</div>';
        }
    } else {
        html += `
            <div class="info-message">
                <p>${window.i18n.t('no_structure_data')}</p>
            </div>
        `;
    }
    
    html += '</div></div>';
    return html;
}

/**
 * Render versions tab
 */
function renderVersions() {
    if (!state.versionsData || state.versionsData.error || !state.versionsData.versioner) {
        return `
            <div class="tab-content">
                <div class="info-message">
                    <p>${window.i18n.t('versions_not_available')}</p>
                </div>
            </div>
        `;
    }
    
    let html = '<div class="tab-content"><div class="versions-list">';
    
    for (const version of state.versionsData.versioner) {
        html += `
            <div class="version-card">
                <div class="version-header">
                    <h4>${window.i18n.t('version')} ${version.versionsnummer || version.nummer || ''}</h4>
                    <span class="version-date">${window.i18n.formatDate(version.dato || version.date)}</span>
                </div>
                ${version.beskrivelse || version.description ? `
                    <p class="version-description">${version.beskrivelse || version.description}</p>
                ` : ''}
            </div>
        `;
    }
    
    html += '</div></div>';
    return html;
}

/**
 * Switch between tabs
 */
async function switchTab(tab) {
    state.currentTab = tab;
    await renderLawDetails();
}

/**
 * Get translation with caching
 */
async function getTranslation(text, key) {
    const currentLang = window.i18n.getCurrentLanguage();
    const cacheKey = `${key}_${currentLang}`;
    
    if (state.translationCache.has(cacheKey)) {
        return state.translationCache.get(cacheKey);
    }
    
    try {
        const translated = await window.i18n.translateContent(text, currentLang);
        state.translationCache.set(cacheKey, translated);
        return translated;
    } catch (error) {
        console.error('Translation error:', error);
        return text;
    }
}

/**
 * Show/hide loading overlay
 */
function showLoading(show) {
    loadingOverlay.style.display = show ? 'flex' : 'none';
}

/**
 * Show error message
 */
function showError(message) {
    lawDetails.innerHTML = `
        <div class="error-message">
            <div class="error-icon">⚠️</div>
            <h3 data-i18n="error">${window.i18n.t('error')}</h3>
            <p>${message}</p>
        </div>
    `;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLawDetail);
} else {
    initLawDetail();
}

// Make switchTab available globally
window.switchTab = switchTab;

// Made with Bob
