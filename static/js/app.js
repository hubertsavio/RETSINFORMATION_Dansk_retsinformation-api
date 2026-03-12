/**
 * Main JavaScript for Retsinformation Search Application
 * Handles search functionality, pagination, and UI interactions
 */

// State management
const state = {
    currentTab: 'laws',
    currentPage: 0,
    pageSize: 20,
    totalResults: 0,
    lastSearch: {}
};

// DOM Elements
const elements = {
    // Tabs
    tabButtons: document.querySelectorAll('.tab-button'),
    lawsTab: document.getElementById('laws-tab'),
    billsTab: document.getElementById('bills-tab'),
    
    // Laws search
    lawsSearch: document.getElementById('laws-search'),
    lawsSearchBtn: document.getElementById('laws-search-btn'),
    lawsRessort: document.getElementById('laws-ressort'),
    lawsHistorical: document.getElementById('laws-historical'),
    lawsDocumentType: document.getElementById('laws-document-type'),
    
    // Bills search
    billsSearch: document.getElementById('bills-search'),
    billsSearchBtn: document.getElementById('bills-search-btn'),
    billsStatus: document.getElementById('bills-status'),
    billsEnacted: document.getElementById('bills-enacted'),
    billsRessort: document.getElementById('bills-ressort'),
    
    // Results
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    results: document.getElementById('results'),
    resultsCount: document.getElementById('results-count'),
    resultsContainer: document.getElementById('results-container'),
    
    // Pagination
    pagination: document.getElementById('pagination'),
    prevPage: document.getElementById('prev-page'),
    nextPage: document.getElementById('next-page'),
    pageInfo: document.getElementById('page-info')
};

/**
 * Initialize the application
 */
function init() {
    // Tab switching
    elements.tabButtons.forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });
    
    // Search buttons
    elements.lawsSearchBtn.addEventListener('click', () => searchLaws());
    elements.billsSearchBtn.addEventListener('click', () => searchBills());
    
    // Enter key for search
    elements.lawsSearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchLaws();
    });
    elements.billsSearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchBills();
    });
    
    // Pagination
    elements.prevPage.addEventListener('click', () => changePage(-1));
    elements.nextPage.addEventListener('click', () => changePage(1));
}

/**
 * Switch between tabs
 */
function switchTab(tab) {
    state.currentTab = tab;
    
    // Update tab buttons
    elements.tabButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    
    // Update tab content
    elements.lawsTab.classList.toggle('active', tab === 'laws');
    elements.billsTab.classList.toggle('active', tab === 'bills');
    
    // Clear results when switching tabs
    hideResults();
}

/**
 * Search for laws
 */
async function searchLaws() {
    const params = {
        search: elements.lawsSearch.value.trim(),
        skip: state.currentPage * state.pageSize,
        limit: state.pageSize,
        ressort: elements.lawsRessort.value.trim() || undefined,
        historical: elements.lawsHistorical.value || undefined,
        document_type: elements.lawsDocumentType.value.trim() || undefined
    };
    
    // Store search params for pagination
    state.lastSearch = { type: 'laws', params };
    
    showLoading();
    hideError();
    
    try {
        const response = await fetch('/api/search/laws?' + new URLSearchParams(
            Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined))
        ));
        
        const result = await response.json();
        
        if (result.success) {
            displayLawsResults(result.data);
        } else {
            showError(result.error || 'Der opstod en fejl ved søgning');
        }
    } catch (error) {
        showError('Kunne ikke forbinde til serveren');
    } finally {
        hideLoading();
    }
}

/**
 * Search for bills
 */
async function searchBills() {
    const params = {
        search: elements.billsSearch.value.trim(),
        skip: state.currentPage * state.pageSize,
        limit: state.pageSize,
        status: elements.billsStatus.value || undefined,
        enacted: elements.billsEnacted.value || undefined,
        ressort: elements.billsRessort.value.trim() || undefined
    };
    
    // Store search params for pagination
    state.lastSearch = { type: 'bills', params };
    
    showLoading();
    hideError();
    
    try {
        const response = await fetch('/api/search/bills?' + new URLSearchParams(
            Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined))
        ));
        
        const result = await response.json();
        
        if (result.success) {
            displayBillsResults(result.data);
        } else {
            showError(result.error || 'Der opstod en fejl ved søgning');
        }
    } catch (error) {
        showError('Kunne ikke forbinde til serveren');
    } finally {
        hideLoading();
    }
}

/**
 * Display laws search results
 */
function displayLawsResults(data) {
    const { data: laws, count } = data;
    state.totalResults = count;
    
    elements.resultsContainer.innerHTML = '';
    
    if (laws.length === 0) {
        elements.resultsContainer.innerHTML = '<p class="no-results">Ingen resultater fundet</p>';
        showResults();
        hidePagination();
        return;
    }
    
    laws.forEach(law => {
        const card = createLawCard(law);
        elements.resultsContainer.appendChild(card);
    });
    
    updateResultsCount();
    showResults();
    updatePagination();
}

/**
 * Display bills search results
 */
function displayBillsResults(data) {
    const { data: bills, count } = data;
    state.totalResults = count;
    
    elements.resultsContainer.innerHTML = '';
    
    if (bills.length === 0) {
        elements.resultsContainer.innerHTML = '<p class="no-results">Ingen resultater fundet</p>';
        showResults();
        hidePagination();
        return;
    }
    
    bills.forEach(bill => {
        const card = createBillCard(bill);
        elements.resultsContainer.appendChild(card);
    });
    
    updateResultsCount();
    showResults();
    updatePagination();
}

/**
 * Create a law result card
 */
function createLawCard(law) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.onclick = () => window.location.href = `/law/${law.year}/${law.number}`;
    
    const title = document.createElement('h3');
    title.textContent = law.title || 'Ingen titel';
    
    const meta = document.createElement('div');
    meta.className = 'result-meta';
    
    const numberBadge = document.createElement('span');
    numberBadge.className = 'badge';
    numberBadge.textContent = `${law.year}/${law.number}`;
    meta.appendChild(numberBadge);
    
    if (law.document_type) {
        const typeBadge = document.createElement('span');
        typeBadge.className = 'badge badge-secondary';
        typeBadge.textContent = law.document_type;
        meta.appendChild(typeBadge);
    }
    
    if (law.historical) {
        const historicalBadge = document.createElement('span');
        historicalBadge.className = 'badge badge-warning';
        historicalBadge.textContent = 'Historisk';
        meta.appendChild(historicalBadge);
    }
    
    const description = document.createElement('div');
    description.className = 'result-description';
    
    const details = [];
    if (law.short_name) details.push(`Kort titel: ${law.short_name}`);
    if (law.ressort) details.push(`Ministerium: ${law.ressort}`);
    if (law.publication_date) details.push(`Offentliggjort: ${formatDate(law.publication_date)}`);
    
    description.textContent = details.join(' • ');
    
    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(description);
    
    return card;
}

/**
 * Create a bill result card
 */
function createBillCard(bill) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.onclick = () => window.location.href = `/bill/${encodeURIComponent(bill.number)}`;
    
    const title = document.createElement('h3');
    title.textContent = bill.title || 'Ingen titel';
    
    const meta = document.createElement('div');
    meta.className = 'result-meta';
    
    const numberBadge = document.createElement('span');
    numberBadge.className = 'badge';
    numberBadge.textContent = bill.number;
    meta.appendChild(numberBadge);
    
    if (bill.status) {
        const statusBadge = document.createElement('span');
        statusBadge.className = 'badge ' + getStatusBadgeClass(bill.status);
        statusBadge.textContent = bill.status;
        meta.appendChild(statusBadge);
    }
    
    if (bill.enacted_law_id) {
        const enactedBadge = document.createElement('span');
        enactedBadge.className = 'badge badge-success';
        enactedBadge.textContent = 'Vedtaget som lov';
        meta.appendChild(enactedBadge);
    }
    
    const description = document.createElement('div');
    description.className = 'result-description';
    
    const details = [];
    if (bill.short_title) details.push(`Kort titel: ${bill.short_title}`);
    if (bill.decision_date) details.push(`Afgørelsesdato: ${formatDate(bill.decision_date)}`);
    
    description.textContent = details.join(' • ');
    
    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(description);
    
    return card;
}

/**
 * Get badge class for status
 */
function getStatusBadgeClass(status) {
    const statusMap = {
        'Vedtaget': 'badge-success',
        'Forkastet': 'badge-error',
        'Fremsat': 'badge-secondary',
        'Bortfaldet': 'badge-warning'
    };
    return statusMap[status] || 'badge-secondary';
}

/**
 * Format date string
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('da-DK', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

/**
 * Update results count display
 */
function updateResultsCount() {
    const start = state.currentPage * state.pageSize + 1;
    const end = Math.min((state.currentPage + 1) * state.pageSize, state.totalResults);
    elements.resultsCount.textContent = `Viser ${start}-${end} af ${state.totalResults} resultater`;
}

/**
 * Update pagination controls
 */
function updatePagination() {
    const totalPages = Math.ceil(state.totalResults / state.pageSize);
    
    if (totalPages <= 1) {
        hidePagination();
        return;
    }
    
    elements.prevPage.disabled = state.currentPage === 0;
    elements.nextPage.disabled = state.currentPage >= totalPages - 1;
    elements.pageInfo.textContent = `Side ${state.currentPage + 1} af ${totalPages}`;
    
    elements.pagination.classList.remove('hidden');
}

/**
 * Change page
 */
function changePage(direction) {
    state.currentPage += direction;
    
    // Re-run last search with new page
    if (state.lastSearch.type === 'laws') {
        searchLaws();
    } else if (state.lastSearch.type === 'bills') {
        searchBills();
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Show/hide UI elements
 */
function showLoading() {
    elements.loading.classList.remove('hidden');
}

function hideLoading() {
    elements.loading.classList.add('hidden');
}

function showError(message) {
    elements.error.textContent = message;
    elements.error.classList.remove('hidden');
}

function hideError() {
    elements.error.classList.add('hidden');
}

function showResults() {
    elements.results.classList.remove('hidden');
}

function hideResults() {
    elements.results.classList.add('hidden');
}

function hidePagination() {
    elements.pagination.classList.add('hidden');
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Made with Bob
