/**
 * Bill Detail Page JavaScript
 * Handles displaying detailed bill (lovforslag) information
 */

// Get bill number from URL
const pathParts = window.location.pathname.split('/');
const billNumber = decodeURIComponent(pathParts[2]);

// DOM Elements
const elements = {
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    billDetails: document.getElementById('bill-details'),
    breadcrumbTitle: document.getElementById('breadcrumb-title'),
    
    // Tabs
    tabButtons: document.querySelectorAll('.detail-tab-button'),
    overviewTab: document.getElementById('overview-tab'),
    stepsTab: document.getElementById('steps-tab'),
    documentsTab: document.getElementById('documents-tab'),
    actorsTab: document.getElementById('actors-tab'),
    textTab: document.getElementById('text-tab'),
    
    // Overview fields
    billTitle: document.getElementById('bill-title'),
    billNumber: document.getElementById('bill-number'),
    billStatus: document.getElementById('bill-status'),
    billShortTitle: document.getElementById('bill-short-title'),
    billCaseType: document.getElementById('bill-case-type'),
    billStatusText: document.getElementById('bill-status-text'),
    billRessort: document.getElementById('bill-ressort'),
    billSession: document.getElementById('bill-session'),
    billDecisionDate: document.getElementById('bill-decision-date'),
    billEnactmentDate: document.getElementById('bill-enactment-date'),
    billUpdated: document.getElementById('bill-updated'),
    billLawNumber: document.getElementById('bill-law-number'),
    billDecisionResult: document.getElementById('bill-decision-result'),
    billRetsinformationLink: document.getElementById('bill-retsinformation-link'),
    billResume: document.getElementById('bill-resume'),
    resumeContent: document.getElementById('resume-content'),
    
    // Other tabs
    stepsList: document.getElementById('steps-list'),
    documentsList: document.getElementById('documents-list'),
    actorsList: document.getElementById('actors-list'),
    textContent: document.getElementById('text-content')
};

/**
 * Initialize the page
 */
async function init() {
    // Setup tab switching
    elements.tabButtons.forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });
    
    // Load bill data
    await loadBillData();
}

/**
 * Switch between tabs
 */
function switchTab(tab) {
    // Update buttons
    elements.tabButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    
    // Update content
    document.querySelectorAll('.detail-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tab}-tab`).classList.add('active');
    
    // Load data for specific tabs if not loaded yet
    if (tab === 'steps' && !elements.stepsList.dataset.loaded) {
        loadSteps();
    } else if (tab === 'documents' && !elements.documentsList.dataset.loaded) {
        loadDocuments();
    } else if (tab === 'actors' && !elements.actorsList.dataset.loaded) {
        loadActors();
    } else if (tab === 'text' && !elements.textContent.dataset.loaded) {
        loadText();
    }
}

/**
 * Load bill data from API
 */
async function loadBillData() {
    try {
        const response = await fetch(`/api/bill/${encodeURIComponent(billNumber)}`);
        const result = await response.json();
        
        if (result.success) {
            displayBillData(result.data);
        } else {
            showError(result.error || 'Kunne ikke hente lovforslag');
        }
    } catch (error) {
        showError('Kunne ikke forbinde til serveren');
    } finally {
        hideLoading();
    }
}

/**
 * Display bill data
 */
function displayBillData(bill) {
    // Update breadcrumb
    elements.breadcrumbTitle.textContent = bill.number;
    
    // Header
    elements.billTitle.textContent = bill.title || 'Ingen titel';
    elements.billNumber.textContent = bill.number;
    elements.billStatus.textContent = bill.status || 'Ukendt';
    elements.billStatus.className = 'badge ' + getStatusBadgeClass(bill.status);
    
    // Overview - Basic info
    elements.billShortTitle.textContent = bill.short_title || 'N/A';
    elements.billCaseType.textContent = bill.case_type || 'N/A';
    elements.billStatusText.textContent = bill.status || 'N/A';
    elements.billRessort.textContent = bill.ressort || 'N/A';
    
    // Dates and period
    elements.billSession.textContent = bill.session || 'N/A';
    elements.billDecisionDate.textContent = formatDate(bill.decision_date);
    elements.billEnactmentDate.textContent = formatDate(bill.enactment_date);
    elements.billUpdated.textContent = formatDate(bill.ft_updated_at);
    
    // Result
    elements.billLawNumber.textContent = bill.law_number || 'N/A';
    elements.billDecisionResult.textContent = bill.decision_result_code || 'N/A';
    
    if (bill.retsinformation_url) {
        elements.billRetsinformationLink.innerHTML = `<a href="${bill.retsinformation_url}" target="_blank">Se på retsinformation.dk</a>`;
    } else {
        elements.billRetsinformationLink.textContent = 'N/A';
    }
    
    // Resume
    if (bill.resume) {
        elements.resumeContent.innerHTML = `<p>${escapeHtml(bill.resume)}</p>`;
        elements.billResume.classList.remove('hidden');
    }
    
    // Show the details
    elements.billDetails.classList.remove('hidden');
}

/**
 * Load legislative steps
 */
async function loadSteps() {
    try {
        const response = await fetch(`/api/bill/${encodeURIComponent(billNumber)}/steps`);
        const result = await response.json();
        
        if (result.success && result.data.data) {
            displaySteps(result.data.data);
            elements.stepsList.dataset.loaded = 'true';
        } else {
            elements.stepsList.innerHTML = '<p>Ingen behandlingstrin fundet</p>';
        }
    } catch (error) {
        elements.stepsList.innerHTML = '<p>Kunne ikke hente behandlingstrin</p>';
    }
}

/**
 * Display legislative steps
 */
function displaySteps(steps) {
    if (steps.length === 0) {
        elements.stepsList.innerHTML = '<p>Ingen behandlingstrin fundet</p>';
        return;
    }
    
    const html = steps.map(step => `
        <div class="timeline-item">
            <div class="timeline-date">${formatDate(step.date)}</div>
            <div class="timeline-content">
                <div class="timeline-title">${escapeHtml(step.step_type || 'Ukendt')}</div>
                ${step.status ? `<div class="timeline-status">${escapeHtml(step.status)}</div>` : ''}
            </div>
        </div>
    `).join('');
    
    elements.stepsList.innerHTML = html;
}

/**
 * Load documents
 */
async function loadDocuments() {
    try {
        const response = await fetch(`/api/bill/${encodeURIComponent(billNumber)}/documents`);
        const result = await response.json();
        
        if (result.success && result.data.data) {
            displayDocuments(result.data.data);
            elements.documentsList.dataset.loaded = 'true';
        } else {
            elements.documentsList.innerHTML = '<p>Ingen dokumenter fundet</p>';
        }
    } catch (error) {
        elements.documentsList.innerHTML = '<p>Kunne ikke hente dokumenter</p>';
    }
}

/**
 * Display documents
 */
function displayDocuments(documents) {
    if (documents.length === 0) {
        elements.documentsList.innerHTML = '<p>Ingen dokumenter fundet</p>';
        return;
    }
    
    const html = documents.map(doc => `
        <div class="document-item">
            <div class="document-title">${escapeHtml(doc.title || 'Uden titel')}</div>
            <div class="document-meta">
                ${doc.document_type ? `<span>Type: ${escapeHtml(doc.document_type)}</span>` : ''}
                ${doc.date ? `<span>Dato: ${formatDate(doc.date)}</span>` : ''}
            </div>
            ${doc.file_url ? `<a href="${doc.file_url}" target="_blank" class="document-link">Download PDF</a>` : ''}
            ${doc.html_url ? `<a href="${doc.html_url}" target="_blank" class="document-link">Se HTML</a>` : ''}
        </div>
    `).join('');
    
    elements.documentsList.innerHTML = html;
}

/**
 * Load actors
 */
async function loadActors() {
    try {
        const response = await fetch(`/api/bill/${encodeURIComponent(billNumber)}/actors`);
        const result = await response.json();
        
        if (result.success && result.data.data) {
            displayActors(result.data.data);
            elements.actorsList.dataset.loaded = 'true';
        } else {
            elements.actorsList.innerHTML = '<p>Ingen aktører fundet</p>';
        }
    } catch (error) {
        elements.actorsList.innerHTML = '<p>Kunne ikke hente aktører</p>';
    }
}

/**
 * Display actors
 */
function displayActors(actors) {
    if (actors.length === 0) {
        elements.actorsList.innerHTML = '<p>Ingen aktører fundet</p>';
        return;
    }
    
    const html = actors.map(actor => `
        <div class="actor-item">
            <div class="actor-name">${escapeHtml(actor.name || 'Ukendt')}</div>
            <div class="actor-role">${escapeHtml(actor.role || 'N/A')}</div>
            ${actor.party ? `<span class="actor-party">${escapeHtml(actor.party)}</span>` : ''}
            ${actor.actor_type ? `<div style="margin-top: 0.5rem; color: var(--text-muted); font-size: 0.85rem;">Type: ${escapeHtml(actor.actor_type)}</div>` : ''}
        </div>
    `).join('');
    
    elements.actorsList.innerHTML = html;
}

/**
 * Load text content
 */
async function loadText() {
    try {
        const response = await fetch(`/api/bill/${encodeURIComponent(billNumber)}/text`);
        const result = await response.json();
        
        if (result.success && result.data) {
            displayText(result.data);
            elements.textContent.dataset.loaded = 'true';
        } else {
            elements.textContent.innerHTML = '<p>Ingen tekstindhold fundet</p>';
        }
    } catch (error) {
        elements.textContent.innerHTML = '<p>Kunne ikke hente tekstindhold</p>';
    }
}

/**
 * Display text content
 */
function displayText(textData) {
    let html = '';
    
    if (textData.resume) {
        html += `
            <div class="text-section">
                <h4>Resumé</h4>
                <p>${escapeHtml(textData.resume)}</p>
            </div>
        `;
    }
    
    if (textData.decision_text) {
        html += `
            <div class="text-section">
                <h4>Afgørelse</h4>
                <p>${escapeHtml(textData.decision_text)}</p>
            </div>
        `;
    }
    
    if (textData.voting_conclusion) {
        html += `
            <div class="text-section">
                <h4>Afstemningskonklusion</h4>
                <p>${escapeHtml(textData.voting_conclusion)}</p>
            </div>
        `;
    }
    
    if (textData.background_material) {
        html += `
            <div class="text-section">
                <h4>Baggrundsmateriale</h4>
                <p>${escapeHtml(textData.background_material)}</p>
            </div>
        `;
    }
    
    if (textData.justification) {
        html += `
            <div class="text-section">
                <h4>Begrundelse</h4>
                <p>${escapeHtml(textData.justification)}</p>
            </div>
        `;
    }
    
    if (!html) {
        html = '<p>Ingen tekstindhold tilgængeligt</p>';
    }
    
    elements.textContent.innerHTML = html;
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
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show/hide UI elements
 */
function hideLoading() {
    elements.loading.classList.add('hidden');
}

function showError(message) {
    elements.error.textContent = message;
    elements.error.classList.remove('hidden');
    hideLoading();
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Made with Bob
