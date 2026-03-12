// Retsinformation Demo JavaScript

// Search for laws
async function searchLaws() {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const searchTerm = searchInput.value.trim();
    
    if (!searchTerm) {
        showError(searchResults, 'Indtast venligst et søgeord');
        return;
    }
    
    showLoading(searchResults);
    
    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}&limit=10`);
        const data = await response.json();
        
        if (!response.ok) {
            showError(searchResults, data.error || 'Fejl ved søgning');
            return;
        }
        
        displaySearchResults(data, searchResults);
    } catch (error) {
        showError(searchResults, 'Netværksfejl: ' + error.message);
    }
}

// Display search results
function displaySearchResults(results, container) {
    if (!results || results.length === 0) {
        container.innerHTML = '<p class="error">Ingen resultater fundet</p>';
        return;
    }
    
    let html = '';
    results.forEach(law => {
        html += `
            <div class="law-item" onclick="getLawById(${law.year}, ${law.number})">
                <h3>${law.title || 'Ingen titel'}</h3>
                <p class="law-meta">
                    <strong>LOV nr ${law.number} af ${law.year}</strong>
                    ${law.popular_title ? ` | ${law.popular_title}` : ''}
                </p>
                ${law.ministry ? `<p><strong>Ministerium:</strong> ${law.ministry}</p>` : ''}
                ${law.effective_date ? `<p><strong>Ikrafttrædelsesdato:</strong> ${law.effective_date}</p>` : ''}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Get specific law
async function getLaw() {
    const year = document.getElementById('lawYear').value;
    const number = document.getElementById('lawNumber').value;
    const lawDetails = document.getElementById('lawDetails');
    
    if (!year || !number) {
        showError(lawDetails, 'Indtast venligst både år og nummer');
        return;
    }
    
    await getLawById(year, number);
}

// Get law by ID (used by both search and direct lookup)
async function getLawById(year, number) {
    const lawDetails = document.getElementById('lawDetails');
    showLoading(lawDetails);
    
    try {
        const response = await fetch(`/api/law/${year}/${number}`);
        const data = await response.json();
        
        if (!response.ok) {
            showError(lawDetails, data.error || 'Lov ikke fundet');
            return;
        }
        
        displayLawDetails(data, lawDetails);
    } catch (error) {
        showError(lawDetails, 'Netværksfejl: ' + error.message);
    }
}

// Display law details
function displayLawDetails(law, container) {
    let html = `
        <div class="law-details">
            <h3>${law.title}</h3>
            <div class="detail-row">
                <span class="detail-label">LOV nummer:</span>
                <span class="detail-value">${law.year}/${law.number}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Kort navn:</span>
                <span class="detail-value">${law.short_name || 'N/A'}</span>
            </div>
            ${law.popular_title ? `
            <div class="detail-row">
                <span class="detail-label">Populært navn:</span>
                <span class="detail-value">${law.popular_title}</span>
            </div>
            ` : ''}
            <div class="detail-row">
                <span class="detail-label">Ministerium:</span>
                <span class="detail-value">${law.ministry || 'N/A'}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Underskriftsdato:</span>
                <span class="detail-value">${law.signature_date || 'N/A'}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Ikrafttrædelsesdato:</span>
                <span class="detail-value">${law.effective_date || 'N/A'}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Publikationsdato:</span>
                <span class="detail-value">${law.publication_date || 'N/A'}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">ELI URI:</span>
                <span class="detail-value">${law.eli_uri || 'N/A'}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Historisk:</span>
                <span class="detail-value">${law.historical ? 'Ja' : 'Nej'}</span>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

// Get amendments
async function getAmendments() {
    const year = document.getElementById('amendYear').value;
    const number = document.getElementById('amendNumber').value;
    const amendmentResults = document.getElementById('amendmentResults');
    
    if (!year || !number) {
        showError(amendmentResults, 'Indtast venligst både år og nummer');
        return;
    }
    
    showLoading(amendmentResults);
    
    try {
        const response = await fetch(`/api/law/${year}/${number}/amendments`);
        const data = await response.json();
        
        if (!response.ok) {
            showError(amendmentResults, data.error || 'Kunne ikke hente ændringer');
            return;
        }
        
        displayAmendments(data, amendmentResults);
    } catch (error) {
        showError(amendmentResults, 'Netværksfejl: ' + error.message);
    }
}

// Display amendments
function displayAmendments(amendments, container) {
    if (!amendments || amendments.length === 0) {
        container.innerHTML = '<p class="success">Ingen ændringer fundet for denne lov</p>';
        return;
    }
    
    let html = '<h3>Ændringshistorik:</h3>';
    amendments.forEach(amendment => {
        html += `
            <div class="law-item">
                <h4>${amendment.title || 'Ændring'}</h4>
                <p><strong>Dato:</strong> ${amendment.effective_date || 'N/A'}</p>
                ${amendment.description ? `<p>${amendment.description}</p>` : ''}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Get law version at date
async function getLawVersion() {
    const year = document.getElementById('versionYear').value;
    const number = document.getElementById('versionNumber').value;
    const date = document.getElementById('versionDate').value;
    const versionResults = document.getElementById('versionResults');
    
    if (!year || !number || !date) {
        showError(versionResults, 'Indtast venligst år, nummer og dato');
        return;
    }
    
    showLoading(versionResults);
    
    try {
        const response = await fetch(`/api/law/${year}/${number}/version?date=${date}`);
        const data = await response.json();
        
        if (!response.ok) {
            showError(versionResults, data.error || 'Version ikke fundet');
            return;
        }
        
        displayLawDetails(data, versionResults);
    } catch (error) {
        showError(versionResults, 'Netværksfejl: ' + error.message);
    }
}

// Get markdown
async function getMarkdown() {
    const year = document.getElementById('mdYear').value;
    const number = document.getElementById('mdNumber').value;
    const paragraphs = document.getElementById('mdParagraphs').value;
    const markdownResults = document.getElementById('markdownResults');
    
    if (!year || !number) {
        showError(markdownResults, 'Indtast venligst både år og nummer');
        return;
    }
    
    showLoading(markdownResults);
    
    try {
        let url = `/api/law/${year}/${number}/markdown`;
        if (paragraphs) {
            url += `?paragraphs=${encodeURIComponent(paragraphs)}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (!response.ok) {
            showError(markdownResults, data.error || 'Kunne ikke hente markdown');
            return;
        }
        
        displayMarkdown(data.markdown, markdownResults);
    } catch (error) {
        showError(markdownResults, 'Netværksfejl: ' + error.message);
    }
}

// Display markdown
function displayMarkdown(markdown, container) {
    container.innerHTML = `
        <div class="markdown-content">${escapeHtml(markdown)}</div>
    `;
}

// Download PDF
async function downloadPDF() {
    const year = document.getElementById('pdfYear').value;
    const number = document.getElementById('pdfNumber').value;
    
    if (!year || !number) {
        alert('Indtast venligst både år og nummer');
        return;
    }
    
    try {
        const url = `/api/law/${year}/${number}/pdf`;
        window.open(url, '_blank');
    } catch (error) {
        alert('Fejl ved download: ' + error.message);
    }
}

// Utility functions
function showLoading(container) {
    container.innerHTML = '<div class="loading">Indlæser</div>';
}

function showError(container, message) {
    container.innerHTML = `<div class="error">${escapeHtml(message)}</div>`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Allow Enter key to trigger search
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchLaws();
            }
        });
    }
});

// Made with Bob
