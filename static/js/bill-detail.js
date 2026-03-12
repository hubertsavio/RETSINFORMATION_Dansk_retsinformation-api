/**
 * Bill Detail Page JavaScript with Translation Support
 * Handles loading and displaying bill details with on-the-fly translation
 */

// State management
const state = {
    billId: BILL_ID,
    billData: null,
    documentsData: null,
    actorsData: null,
    processData: null,
    currentTab: 'overview',
    isTranslating: false,
    translationCache: new Map()
};

// DOM Elements
let billDetails, loadingOverlay, languageButtons;

/**
 * Initialize bill detail page
 */
async function initBillDetail() {
    // Wait for i18n to initialize
    await window.i18n.init();
    
    // Get DOM elements
    billDetails = document.getElementById('billDetails');
    loadingOverlay = document.getElementById('loadingOverlay');
    languageButtons = document.querySelectorAll('.lang-btn');
    
    // Set up event listeners
    setupEventListeners();
    
    // Load bill data
    await loadBillData();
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
            await renderBillDetails();
        });
    });
    
    // Listen for language change events
    window.addEventListener('languageChanged', async () => {
        await renderBillDetails();
    });
}

/**
 * Load bill data from API
 */
async function loadBillData() {
    showLoading(true);
    
    try {
        // Load bill details
        const detailsResponse = await fetch(`/api/bill/${state.billId}`);
        if (!detailsResponse.ok) {
            throw new Error('Failed to load bill details');
        }
        state.billData = await detailsResponse.json();
        
        // Load documents
        try {
            const documentsResponse = await fetch(`/api/bill/${state.billId}/documents`);
            if (documentsResponse.ok) {
                state.documentsData = await documentsResponse.json();
            }
        } catch (error) {
            console.log('Documents not available:', error);
        }
        
        // Load actors
        try {
            const actorsResponse = await fetch(`/api/bill/${state.billId}/actors`);
            if (actorsResponse.ok) {
                state.actorsData = await actorsResponse.json();
            }
        } catch (error) {
            console.log('Actors not available:', error);
        }
        
        // Load process
        try {
            const processResponse = await fetch(`/api/bill/${state.billId}/process`);
            if (processResponse.ok) {
                state.processData = await processResponse.json();
            }
        } catch (error) {
            console.log('Process not available:', error);
        }
        
        // Render the page
        await renderBillDetails();
        
    } catch (error) {
        console.error('Error loading bill data:', error);
        showError(window.i18n.t('error_message'));
    } finally {
        showLoading(false);
    }
}

/**
 * Render bill details
 */
async function renderBillDetails() {
    if (!state.billData) return;
    
    const bill = state.billData;
    const currentLang = window.i18n.getCurrentLanguage();
    
    // Get title (translate if needed)
    let title = bill.titel || bill.title || window.i18n.t('no_title');
    if (currentLang !== 'da' && title) {
        title = await getTranslation(title, 'title');
    }
    
    billDetails.innerHTML = `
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
                    <div class="meta-label" data-i18n="bill_number">${window.i18n.t('bill_number')}</div>
                    <div class="meta-value">${bill.forslagsnummer || state.billId}</div>
                </div>
                
                ${bill.status ? `
                    <div class="meta-card">
                        <div class="meta-label" data-i18n="status">${window.i18n.t('status')}</div>
                        <div class="meta-value">${bill.status}</div>
                    </div>
                ` : ''}
                
                ${bill.dato || bill.date ? `
                    <div class="meta-card">
                        <div class="meta-label" data-i18n="date">${window.i18n.t('date')}</div>
                        <div class="meta-value">${window.i18n.formatDate(bill.dato || bill.date)}</div>
                    </div>
                ` : ''}
                
                ${bill.ministerium || bill.ministry ? `
                    <div class="meta-card">
                        <div class="meta-label" data-i18n="ministry">${window.i18n.t('ministry')}</div>
                        <div class="meta-value">${bill.ministerium || bill.ministry}</div>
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
            <button class="tab-button ${state.currentTab === 'documents' ? 'active' : ''}" 
                    onclick="switchTab('documents')" 
                    data-i18n="documents">
                ${window.i18n.t('documents')}
            </button>
            <button class="tab-button ${state.currentTab === 'actors' ? 'active' : ''}" 
                    onclick="switchTab('actors')" 
                    data-i18n="actors">
                ${window.i18n.t('actors')}
            </button>
            <button class="tab-button ${state.currentTab === 'process' ? 'active' : ''}" 
                    onclick="switchTab('process')" 
                    data-i18n="process">
                ${window.i18n.t('process')}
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
        case 'documents':
            return renderDocuments();
        case 'actors':
            return renderActors();
        case 'process':
            return renderProcess();
        default:
            return '';
    }
}

/**
 * Render overview tab
 */
async function renderOverview() {
    const bill = state.billData;
    const currentLang = window.i18n.getCurrentLanguage();
    
    let html = '<div class="tab-content">';
    
    // Description
    if (bill.beskrivelse || bill.description) {
        let description = bill.beskrivelse || bill.description;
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
    
    if (bill.fremsaettelsesdato || bill.proposalDate) {
        html += `
            <div class="metadata-item">
                <span class="metadata-label">${window.i18n.t('proposal_date')}:</span>
                <span class="metadata-value">${window.i18n.formatDate(bill.fremsaettelsesdato || bill.proposalDate)}</span>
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
 * Render documents tab
 */
function renderDocuments() {
    if (!state.documentsData || state.documentsData.error || !state.documentsData.dokumenter) {
        return `
            <div class="tab-content">
                <div class="info-message">
                    <p>${window.i18n.t('documents_not_available')}</p>
                </div>
            </div>
        `;
    }
    
    let html = '<div class="tab-content"><div class="documents-list">';
    
    for (const doc of state.documentsData.dokumenter) {
        html += `
            <div class="document-card">
                <div class="document-icon">📄</div>
                <div class="document-info">
                    <h4 class="document-title">${doc.titel || doc.title || window.i18n.t('untitled_document')}</h4>
                    <div class="document-meta">
                        ${doc.type ? `<span class="document-type">${doc.type}</span>` : ''}
                        ${doc.dato || doc.date ? `<span class="document-date">${window.i18n.formatDate(doc.dato || doc.date)}</span>` : ''}
                    </div>
                </div>
                ${doc.url ? `
                    <a href="${doc.url}" target="_blank" class="btn btn-sm btn-primary" data-i18n="download">
                        ${window.i18n.t('download')}
                    </a>
                ` : ''}
            </div>
        `;
    }
    
    html += '</div></div>';
    return html;
}

/**
 * Render actors tab
 */
function renderActors() {
    if (!state.actorsData || state.actorsData.error || !state.actorsData.aktoerer) {
        return `
            <div class="tab-content">
                <div class="info-message">
                    <p>${window.i18n.t('actors_not_available')}</p>
                </div>
            </div>
        `;
    }
    
    let html = '<div class="tab-content"><div class="actors-list">';
    
    for (const actor of state.actorsData.aktoerer) {
        html += `
            <div class="actor-card">
                <div class="actor-icon">👤</div>
                <div class="actor-info">
                    <h4 class="actor-name">${actor.navn || actor.name || window.i18n.t('unknown_actor')}</h4>
                    ${actor.rolle || actor.role ? `<p class="actor-role">${actor.rolle || actor.role}</p>` : ''}
                    ${actor.parti || actor.party ? `<p class="actor-party">${actor.parti || actor.party}</p>` : ''}
                </div>
            </div>
        `;
    }
    
    html += '</div></div>';
    return html;
}

/**
 * Render process tab
 */
function renderProcess() {
    if (!state.processData || state.processData.error || !state.processData.trin) {
        return `
            <div class="tab-content">
                <div class="info-message">
                    <p>${window.i18n.t('process_not_available')}</p>
                </div>
            </div>
        `;
    }
    
    let html = '<div class="tab-content"><div class="process-timeline">';
    
    for (const step of state.processData.trin) {
        const isCompleted = step.status === 'completed' || step.afsluttet;
        
        html += `
            <div class="process-step ${isCompleted ? 'completed' : 'pending'}">
                <div class="step-marker">${isCompleted ? '✓' : '○'}</div>
                <div class="step-content">
                    <h4 class="step-title">${step.titel || step.title || window.i18n.t('untitled_step')}</h4>
                    ${step.dato || step.date ? `
                        <p class="step-date">${window.i18n.formatDate(step.dato || step.date)}</p>
                    ` : ''}
                    ${step.beskrivelse || step.description ? `
                        <p class="step-description">${step.beskrivelse || step.description}</p>
                    ` : ''}
                </div>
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
    await renderBillDetails();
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
    billDetails.innerHTML = `
        <div class="error-message">
            <div class="error-icon">⚠️</div>
            <h3 data-i18n="error">${window.i18n.t('error')}</h3>
            <p>${message}</p>
        </div>
    `;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBillDetail);
} else {
    initBillDetail();
}

// Make switchTab available globally
window.switchTab = switchTab;

// Made with Bob
