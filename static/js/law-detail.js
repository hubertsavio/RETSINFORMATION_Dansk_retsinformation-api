/**
 * Law Detail Page JavaScript
 * Handles displaying detailed law information with tabs
 */

// Get law identifiers from URL
const pathParts = window.location.pathname.split('/');
const lawYear = pathParts[2];
const lawNumber = pathParts[3];

// DOM Elements
const elements = {
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    lawDetails: document.getElementById('law-details'),
    breadcrumbTitle: document.getElementById('breadcrumb-title'),
    
    // Tabs
    tabButtons: document.querySelectorAll('.detail-tab-button'),
    overviewTab: document.getElementById('overview-tab'),
    structureTab: document.getElementById('structure-tab'),
    versionsTab: document.getElementById('versions-tab'),
    amendmentsTab: document.getElementById('amendments-tab'),
    historyTab: document.getElementById('history-tab'),
    
    // Overview fields
    lawTitle: document.getElementById('law-title'),
    lawNumber: document.getElementById('law-number'),
    lawType: document.getElementById('law-type'),
    lawShortName: document.getElementById('law-short-name'),
    lawPopularTitle: document.getElementById('law-popular-title'),
    lawMinistry: document.getElementById('law-ministry'),
    lawRessort: document.getElementById('law-ressort'),
    lawSignatureDate: document.getElementById('law-signature-date'),
    lawPublicationDate: document.getElementById('law-publication-date'),
    lawHistorical: document.getElementById('law-historical'),
    lawConsolidated: document.getElementById('law-consolidated'),
    lawEliUri: document.getElementById('law-eli-uri'),
    lawDocumentId: document.getElementById('law-document-id'),
    lawAccessionNumber: document.getElementById('law-accession-number'),
    caseInfo: document.getElementById('case-info'),
    caseDetails: document.getElementById('case-details'),
    actorsInfo: document.getElementById('actors-info'),
    actorsList: document.getElementById('actors-list'),
    
    // Structure fields
    lawPreamble: document.getElementById('law-preamble'),
    preambleContent: document.getElementById('preamble-content'),
    lawChapters: document.getElementById('law-chapters'),
    chaptersContent: document.getElementById('chapters-content'),
    lawSignature: document.getElementById('law-signature'),
    signatureContent: document.getElementById('signature-content'),
    
    // Other tabs
    versionsList: document.getElementById('versions-list'),
    amendmentsList: document.getElementById('amendments-list'),
    timelineContainer: document.getElementById('timeline-container')
};

/**
 * Initialize the page
 */
async function init() {
    // Setup tab switching
    elements.tabButtons.forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });
    
    // Load law data
    await loadLawData();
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
    if (tab === 'versions' && !elements.versionsList.dataset.loaded) {
        loadVersions();
    } else if (tab === 'amendments' && !elements.amendmentsList.dataset.loaded) {
        loadAmendments();
    }
}

/**
 * Load law data from API
 */
async function loadLawData() {
    try {
        const response = await fetch(`/api/law/${lawYear}/${lawNumber}?include=case,actors,timeline`);
        const result = await response.json();
        
        if (result.success) {
            displayLawData(result.data);
        } else {
            showError(result.error || 'Kunne ikke hente lovdata');
        }
    } catch (error) {
        showError('Kunne ikke forbinde til serveren');
    } finally {
        hideLoading();
    }
}

/**
 * Display law data
 */
function displayLawData(law) {
    // Update breadcrumb
    elements.breadcrumbTitle.textContent = `${law.year}/${law.number}`;
    
    // Header
    elements.lawTitle.textContent = law.title || 'Ingen titel';
    elements.lawNumber.textContent = `${law.year}/${law.number}`;
    elements.lawType.textContent = law.document_type || 'Lov';
    
    // Overview - Basic info
    elements.lawShortName.textContent = law.short_name || 'N/A';
    elements.lawPopularTitle.textContent = law.popular_title || 'N/A';
    elements.lawMinistry.textContent = law.ministry || 'N/A';
    elements.lawRessort.textContent = law.ressort || 'N/A';
    
    // Dates
    elements.lawSignatureDate.textContent = formatDate(law.signature_date);
    elements.lawPublicationDate.textContent = formatDate(law.publication_date);
    elements.lawHistorical.textContent = law.historical ? 'Ja' : 'Nej';
    elements.lawConsolidated.textContent = law.is_consolidated ? 'Ja' : 'Nej';
    
    // Identification
    elements.lawEliUri.textContent = law.eli_uri || 'N/A';
    elements.lawDocumentId.textContent = law.document_id || 'N/A';
    elements.lawAccessionNumber.textContent = law.accession_number || 'N/A';
    
    // Case info (if included)
    if (law.case) {
        displayCaseInfo(law.case);
    }
    
    // Actors (if included)
    if (law.actors && law.actors.length > 0) {
        displayActors(law.actors);
    }
    
    // Timeline (if included)
    if (law.timeline && law.timeline.length > 0) {
        displayTimeline(law.timeline);
    }
    
    // Structure
    if (law.structure) {
        displayStructure(law.structure);
    }
    
    // Show the details
    elements.lawDetails.classList.remove('hidden');
}

/**
 * Display case information
 */
function displayCaseInfo(caseData) {
    const html = `
        <dl class="info-list">
            <dt>Sagsnummer:</dt>
            <dd>${caseData.number || 'N/A'}</dd>
            <dt>Titel:</dt>
            <dd>${caseData.title || 'N/A'}</dd>
            <dt>Status:</dt>
            <dd>${caseData.status || 'N/A'}</dd>
            <dt>Ministerium:</dt>
            <dd>${caseData.ressort || 'N/A'}</dd>
        </dl>
    `;
    elements.caseDetails.innerHTML = html;
    elements.caseInfo.classList.remove('hidden');
}

/**
 * Display actors
 */
function displayActors(actors) {
    const html = actors.map(actor => `
        <div class="actor-item">
            <div class="actor-name">${actor.name || 'Ukendt'}</div>
            <div class="actor-role">${actor.role || 'N/A'}</div>
            ${actor.party ? `<span class="actor-party">${actor.party}</span>` : ''}
        </div>
    `).join('');
    
    elements.actorsList.innerHTML = html;
    elements.actorsInfo.classList.remove('hidden');
}

/**
 * Display timeline
 */
function displayTimeline(timeline) {
    const html = timeline.map(event => `
        <div class="timeline-item">
            <div class="timeline-date">${formatDate(event.date)}</div>
            <div class="timeline-content">
                <div class="timeline-title">${event.event_type || 'Ukendt'}</div>
                ${event.status ? `<div class="timeline-status">${event.status}</div>` : ''}
            </div>
        </div>
    `).join('');
    
    elements.timelineContainer.innerHTML = html;
}

/**
 * Display law structure
 */
function displayStructure(structure) {
    // Preamble
    if (structure.preamble && structure.preamble.length > 0) {
        const preambleHtml = structure.preamble.map(p => `<p>${escapeHtml(p)}</p>`).join('');
        elements.preambleContent.innerHTML = preambleHtml;
        elements.lawPreamble.classList.remove('hidden');
    }
    
    // Chapters
    if (structure.chapters && structure.chapters.length > 0) {
        const chaptersHtml = structure.chapters.map(chapter => {
            let html = '<div class="chapter">';
            
            if (chapter.chapter_title) {
                html += `<div class="chapter-title">${escapeHtml(chapter.chapter_number)} ${escapeHtml(chapter.chapter_title)}</div>`;
            }
            
            if (chapter.paragraph_groups) {
                chapter.paragraph_groups.forEach(group => {
                    if (group.heading) {
                        html += `<h4>${escapeHtml(group.heading)}</h4>`;
                    }
                    
                    if (group.paragraphs) {
                        group.paragraphs.forEach(para => {
                            html += '<div class="paragraph">';
                            html += `<div class="paragraph-number">${escapeHtml(para.number)}</div>`;
                            
                            if (para.stk) {
                                para.stk.forEach(stk => {
                                    html += '<div class="stk">';
                                    if (stk.number) {
                                        html += `<span class="stk-number">${escapeHtml(stk.number)}</span> `;
                                    }
                                    html += escapeHtml(stk.text);
                                    
                                    if (stk.litra && stk.litra.length > 0) {
                                        stk.litra.forEach(lit => {
                                            html += `<div class="litra">${escapeHtml(lit.number)} ${escapeHtml(lit.text)}</div>`;
                                        });
                                    }
                                    
                                    html += '</div>';
                                });
                            }
                            
                            html += '</div>';
                        });
                    }
                });
            }
            
            html += '</div>';
            return html;
        }).join('');
        
        elements.chaptersContent.innerHTML = chaptersHtml;
    }
    
    // Signature
    if (structure.signature && (structure.signature.location || structure.signature.minister)) {
        const sigHtml = `
            <p><strong>Sted:</strong> ${escapeHtml(structure.signature.location || 'N/A')}</p>
            <p><strong>Dato:</strong> ${escapeHtml(structure.signature.date || 'N/A')}</p>
            <p><strong>Kongelig underskrift:</strong> ${escapeHtml(structure.signature.royal_signature || 'N/A')}</p>
            <p><strong>Minister:</strong> ${escapeHtml(structure.signature.minister || 'N/A')}</p>
        `;
        elements.signatureContent.innerHTML = sigHtml;
        elements.lawSignature.classList.remove('hidden');
    }
}

/**
 * Load versions
 */
async function loadVersions() {
    try {
        const response = await fetch(`/api/law/${lawYear}/${lawNumber}/versions`);
        const result = await response.json();
        
        if (result.success && result.data.data) {
            displayVersions(result.data.data);
            elements.versionsList.dataset.loaded = 'true';
        } else {
            elements.versionsList.innerHTML = '<p>Ingen versioner fundet</p>';
        }
    } catch (error) {
        elements.versionsList.innerHTML = '<p>Kunne ikke hente versioner</p>';
    }
}

/**
 * Display versions
 */
function displayVersions(versions) {
    if (versions.length === 0) {
        elements.versionsList.innerHTML = '<p>Ingen versioner fundet</p>';
        return;
    }
    
    const html = versions.map(version => `
        <div class="info-card">
            <h4>Version ${version.version_number}</h4>
            <dl class="info-list">
                <dt>Ikrafttrædelsesdato:</dt>
                <dd>${formatDate(version.effective_date)}</dd>
                <dt>Titel:</dt>
                <dd>${version.title || 'N/A'}</dd>
                <dt>Oprettet:</dt>
                <dd>${formatDate(version.created_at)}</dd>
            </dl>
        </div>
    `).join('');
    
    elements.versionsList.innerHTML = html;
}

/**
 * Load amendments
 */
async function loadAmendments() {
    try {
        const response = await fetch(`/api/law/${lawYear}/${lawNumber}/amendments`);
        const result = await response.json();
        
        if (result.success && result.data.data) {
            displayAmendments(result.data.data);
            elements.amendmentsList.dataset.loaded = 'true';
        } else {
            elements.amendmentsList.innerHTML = '<p>Ingen ændringer fundet</p>';
        }
    } catch (error) {
        elements.amendmentsList.innerHTML = '<p>Kunne ikke hente ændringer</p>';
    }
}

/**
 * Display amendments
 */
function displayAmendments(amendments) {
    if (amendments.length === 0) {
        elements.amendmentsList.innerHTML = '<p>Ingen ændringer fundet</p>';
        return;
    }
    
    const html = amendments.map(amendment => `
        <div class="info-card">
            <h4>${amendment.short_name || 'Ændring'}</h4>
            <dl class="info-list">
                <dt>Titel:</dt>
                <dd>${amendment.title || 'N/A'}</dd>
                <dt>Paragraf:</dt>
                <dd>${amendment.paragraph_number || 'N/A'}</dd>
                <dt>Offentliggørelsesdato:</dt>
                <dd>${formatDate(amendment.publication_date)}</dd>
                <dt>Ikrafttrædelsesdato:</dt>
                <dd>${formatDate(amendment.application_date)}</dd>
            </dl>
        </div>
    `).join('');
    
    elements.amendmentsList.innerHTML = html;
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
