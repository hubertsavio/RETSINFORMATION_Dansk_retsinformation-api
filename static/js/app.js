/**
 * Main Application JavaScript with i18n Support
 * Handles search, filtering, pagination, and translation
 */

// State management
const state = {
    currentPage: 1,
    pageSize: 20,
    totalResults: 0,
    currentQuery: '',
    currentType: 'all',
    currentStatus: '',
    isLoading: false,
    translationCache: new Map()
};

// DOM Elements
let searchInput, searchButton, clearButton, typeFilter, statusFilter;
let resultsContainer, resultsInfo, pagination, loadingOverlay, languageButtons;

/**
 * Initialize application
 */
async function initApp() {
    // Wait for i18n to initialize
    await window.i18n.init();
    
    // Get DOM elements
    searchInput = document.getElementById('searchInput');
    searchButton = document.getElementById('searchButton');
    clearButton = document.getElementById('clearButton');
    typeFilter = document.getElementById('typeFilter');
    statusFilter = document.getElementById('statusFilter');
    resultsContainer = document.getElementById('resultsContainer');
    resultsInfo = document.getElementById('resultsInfo');
    pagination = document.getElementById('pagination');
    loadingOverlay = document.getElementById('loadingOverlay');
    languageButtons = document.querySelectorAll('.lang-btn');
    
    // Set up event listeners
    setupEventListeners();
    
    // Perform initial search
    performSearch();
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Search button
    searchButton.addEventListener('click', () => {
        state.currentPage = 1;
        performSearch();
    });
    
    // Enter key in search input
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            state.currentPage = 1;
            performSearch();
        }
    });
    
    // Clear button
    clearButton.addEventListener('click', () => {
        searchInput.value = '';
        state.currentPage = 1;
        performSearch();
    });
    
    // Filter changes
    typeFilter.addEventListener('change', () => {
        state.currentPage = 1;
        performSearch();
    });
    
    statusFilter.addEventListener('change', () => {
        state.currentPage = 1;
        performSearch();
    });
    
    // Language buttons
    languageButtons.forEach(btn => {
        btn.addEventListener('click', async (e) => {
            try {
                e.preventDefault();
                e.stopPropagation();
                
                const newLang = btn.dataset.lang;
                const currentLang = window.i18n.getCurrentLanguage();
                
                console.log(`[V3.1] Button clicked: ${newLang}, Current: ${currentLang}`);
                
                // Don't do anything if already in this language
                if (newLang === currentLang) {
                    console.log(`[V3.1] Already in ${newLang}, skipping`);
                    return;
                }
                
                console.log(`[V3.1] Switching from ${currentLang} to ${newLang}`);
                console.log(`[V3.1] Last results count: ${state.lastResults ? state.lastResults.length : 0}`);
                
                // Batch translate all titles when language changes (before setting language)
                if (state.lastResults && state.lastResults.length > 0 && newLang !== 'da') {
                    console.log(`[V3.1] Starting batch translation of ${state.lastResults.length} titles to ${newLang}`);
                    await batchTranslateTitles(state.lastResults, newLang);
                    console.log('[V3.1] Batch translation complete');
                } else {
                    console.log(`[V3.1] Skipping batch translation - results: ${state.lastResults ? state.lastResults.length : 0}, lang: ${newLang}`);
                }
                
                // Now set the language (this will trigger languageChanged event)
                console.log(`[V3.1] Setting language to ${newLang}`);
                window.i18n.setLanguage(newLang);
                
                // Re-render results with new language
                if (state.lastResults && state.lastResults.length > 0) {
                    console.log('[V3.1] Re-rendering results with translated titles');
                    await renderResults(state.lastResults);
                    console.log('[V3.1] Re-render complete');
                } else {
                    console.log('[V3.1] No results to re-render');
                }
            } catch (error) {
                console.error('[V3.1] Error in language button click:', error);
                alert(`Error switching language: ${error.message}`);
            }
        });
    });
    
    // Listen for language change events
    window.addEventListener('languageChanged', () => {
        // Update filter options
        updateFilterOptions();
        
        // Re-render results if any
        if (state.lastResults) {
            renderResults(state.lastResults);
        }
    });
}

/**
 * Update filter options with translations
 */
function updateFilterOptions() {
    // Type filter
    const typeOptions = typeFilter.querySelectorAll('option');
    typeOptions[0].textContent = window.i18n.t('filter_all');
    typeOptions[1].textContent = window.i18n.t('filter_laws');
    typeOptions[2].textContent = window.i18n.t('filter_bills');
    
    // Status filter
    const statusOptions = statusFilter.querySelectorAll('option');
    statusOptions[0].textContent = window.i18n.t('filter_any');
    statusOptions[1].textContent = window.i18n.t('filter_active');
    statusOptions[2].textContent = window.i18n.t('filter_repealed');
}

/**
 * Perform search with current parameters
 */
async function performSearch() {
    if (state.isLoading) return;
    
    state.currentQuery = searchInput.value.trim();
    state.currentType = typeFilter.value;
    state.currentStatus = statusFilter.value;
    
    showLoading(true);
    
    try {
        const params = new URLSearchParams({
            query: state.currentQuery,
            type: state.currentType,
            page: state.currentPage,
            pageSize: state.pageSize
        });
        
        if (state.currentStatus) {
            params.append('status', state.currentStatus);
        }
        
        const response = await fetch(`/api/search?${params}`);
        if (!response.ok) {
            throw new Error('Search failed');
        }
        
        const data = await response.json();
        state.totalResults = data.total;
        state.lastResults = data.results;
        
        renderResults(data.results);
        renderPagination();
        updateResultsInfo();
        
    } catch (error) {
        console.error('Search error:', error);
        showError(window.i18n.t('error_message'));
    } finally {
        showLoading(false);
    }
}

/**
 * Batch translate all titles in results
 */
async function batchTranslateTitles(results, targetLang) {
    console.log(`[V3.1 batchTranslateTitles] Called with ${results ? results.length : 0} results, target: ${targetLang}`);
    
    if (!results || results.length === 0 || targetLang === 'da') {
        console.log('[V3.1 batchTranslateTitles] Skipping - no results or Danish language');
        return;
    }
    
    // Collect all titles that need translation
    const titlesToTranslate = [];
    const titleMap = new Map();
    
    for (const result of results) {
        const id = result.id || result.lovnummer || result.forslagsnummer;
        const title = result.titel || result.title;
        const cacheKey = `title_${id}_${targetLang}`;
        
        if (title && !state.translationCache.has(cacheKey)) {
            titlesToTranslate.push(title);
            titleMap.set(title, cacheKey);
        }
    }
    
    console.log(`[V3.1 batchTranslateTitles] Found ${titlesToTranslate.length} titles to translate`);
    console.log(`[V3.1 batchTranslateTitles] Cache size: ${state.translationCache.size}`);
    
    if (titlesToTranslate.length === 0) {
        console.log('[V3.1 batchTranslateTitles] All titles already cached');
        return;
    }
    
    try {
        // Show loading indicator
        showLoading(true);
        
        console.log(`[V3.1 batchTranslateTitles] Calling /api/translate/batch with ${titlesToTranslate.length} texts`);
        
        // Call batch translation endpoint
        const response = await fetch('/api/translate/batch', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                texts: titlesToTranslate,
                targetLang: targetLang,
                sourceLang: 'da'
            })
        });
        
        console.log(`[V3.1 batchTranslateTitles] Response status: ${response.status}`);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`[V3.1 batchTranslateTitles] Error response: ${errorText}`);
            throw new Error(`Batch translation failed: ${response.status}`);
        }
        
        const data = await response.json();
        console.log(`[V3.1 batchTranslateTitles] Received ${data.translations ? data.translations.length : 0} translations`);
        
        // Cache all translations
        data.translations.forEach(item => {
            const cacheKey = titleMap.get(item.original);
            if (cacheKey) {
                state.translationCache.set(cacheKey, item.translated);
            }
        });
        
    } catch (error) {
        console.error('Batch translation error:', error);
    } finally {
        showLoading(false);
    }
}

/**
 * Render search results
 */
async function renderResults(results) {
    resultsContainer.innerHTML = '';
    
    if (!results || results.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🔍</div>
                <h3 data-i18n="no_results">${window.i18n.t('no_results')}</h3>
                <p data-i18n="no_results_message">${window.i18n.t('no_results_message')}</p>
            </div>
        `;
        return;
    }
    
    // Render each result
    for (const result of results) {
        const card = await createResultCard(result);
        resultsContainer.appendChild(card);
    }
}

/**
 * Create a result card element
 */
async function createResultCard(result) {
    const card = document.createElement('div');
    card.className = 'result-card';
    
    const isLaw = result.type === 'lov' || result.lovnummer;
    const isBill = result.type === 'lovforslag' || result.forslagsnummer;
    
    // Determine ID and type
    const id = result.id || result.lovnummer || result.forslagsnummer;
    const type = isLaw ? 'law' : 'bill';
    
    // Get title (use cached translation if available)
    let title = result.titel || result.title || window.i18n.t('no_title');
    
    // Use cached translation if available
    if (window.i18n.getCurrentLanguage() !== 'da' && title) {
        const cacheKey = `title_${id}_${window.i18n.getCurrentLanguage()}`;
        if (state.translationCache.has(cacheKey)) {
            title = state.translationCache.get(cacheKey);
        }
    }
    
    // Format date
    const date = result.dato || result.date || result.offentliggjort;
    const formattedDate = date ? window.i18n.formatDate(date) : '';
    
    // Get status
    const status = result.status || '';
    const statusClass = status.toLowerCase().includes('aktiv') || status.toLowerCase().includes('active') 
        ? 'status-active' 
        : 'status-repealed';
    
    card.innerHTML = `
        <div class="result-header">
            <div class="result-type ${type}">
                ${isLaw ? '📜' : '📋'} 
                <span data-i18n="${isLaw ? 'filter_laws' : 'filter_bills'}">
                    ${window.i18n.t(isLaw ? 'filter_laws' : 'filter_bills')}
                </span>
            </div>
            ${status ? `<div class="result-status ${statusClass}">${status}</div>` : ''}
        </div>
        
        <h3 class="result-title">${title}</h3>
        
        <div class="result-meta">
            ${isLaw ? `
                <div class="meta-item">
                    <span class="meta-label" data-i18n="law_number">${window.i18n.t('law_number')}:</span>
                    <span class="meta-value">${result.lovnummer || id}</span>
                </div>
            ` : `
                <div class="meta-item">
                    <span class="meta-label" data-i18n="bill_number">${window.i18n.t('bill_number')}:</span>
                    <span class="meta-value">${result.forslagsnummer || id}</span>
                </div>
            `}
            
            ${formattedDate ? `
                <div class="meta-item">
                    <span class="meta-label" data-i18n="date">${window.i18n.t('date')}:</span>
                    <span class="meta-value">${formattedDate}</span>
                </div>
            ` : ''}
            
            ${result.ministerium || result.ministry ? `
                <div class="meta-item">
                    <span class="meta-label" data-i18n="ministry">${window.i18n.t('ministry')}:</span>
                    <span class="meta-value">${result.ministerium || result.ministry}</span>
                </div>
            ` : ''}
        </div>
        
        <div class="result-actions">
            <a href="/${type}/${id}" class="btn btn-primary" data-i18n="view_details">
                ${window.i18n.t('view_details')}
            </a>
        </div>
    `;
    
    return card;
}

/**
 * Translate text in background and update element
 */
async function translateInBackground(text, cacheKey, element, selector) {
    try {
        const translated = await window.i18n.translateContent(text);
        state.translationCache.set(cacheKey, translated);
        
        // Update the element if it still exists
        const targetElement = element.querySelector(selector);
        if (targetElement) {
            targetElement.textContent = translated;
        }
    } catch (error) {
        console.error('Background translation error:', error);
    }
}

/**
 * Render pagination controls
 */
function renderPagination() {
    const totalPages = Math.ceil(state.totalResults / state.pageSize);
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '<div class="pagination-controls">';
    
    // Previous button
    if (state.currentPage > 1) {
        html += `<button class="pagination-btn" onclick="goToPage(${state.currentPage - 1})" data-i18n="previous">
            ${window.i18n.t('previous')}
        </button>`;
    }
    
    // Page numbers
    const maxVisible = 5;
    let startPage = Math.max(1, state.currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }
    
    if (startPage > 1) {
        html += `<button class="pagination-btn" onclick="goToPage(1)">1</button>`;
        if (startPage > 2) {
            html += `<span class="pagination-ellipsis">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const activeClass = i === state.currentPage ? 'active' : '';
        html += `<button class="pagination-btn ${activeClass}" onclick="goToPage(${i})">${i}</button>`;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            html += `<span class="pagination-ellipsis">...</span>`;
        }
        html += `<button class="pagination-btn" onclick="goToPage(${totalPages})">${totalPages}</button>`;
    }
    
    // Next button
    if (state.currentPage < totalPages) {
        html += `<button class="pagination-btn" onclick="goToPage(${state.currentPage + 1})" data-i18n="next">
            ${window.i18n.t('next')}
        </button>`;
    }
    
    html += '</div>';
    pagination.innerHTML = html;
}

/**
 * Go to specific page
 */
function goToPage(page) {
    state.currentPage = page;
    performSearch();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Update results info text
 */
function updateResultsInfo() {
    if (state.totalResults === 0) {
        resultsInfo.innerHTML = '';
        return;
    }
    
    const start = (state.currentPage - 1) * state.pageSize + 1;
    const end = Math.min(state.currentPage * state.pageSize, state.totalResults);
    
    resultsInfo.innerHTML = `
        <p>
            ${start}-${end} ${window.i18n.t('of')} ${state.totalResults} 
            <span data-i18n="results_found">${window.i18n.t('results_found')}</span>
        </p>
    `;
}

/**
 * Show/hide loading overlay
 */
function showLoading(show) {
    state.isLoading = show;
    loadingOverlay.style.display = show ? 'flex' : 'none';
}

/**
 * Show error message
 */
function showError(message) {
    resultsContainer.innerHTML = `
        <div class="error-message">
            <div class="error-icon">⚠️</div>
            <h3 data-i18n="error">${window.i18n.t('error')}</h3>
            <p>${message}</p>
        </div>
    `;
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Make goToPage available globally
window.goToPage = goToPage;

// Made with Bob
