document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    initNavigation();
    initModals();
    initToasts();
    initDropZones();
    loadDashboardData();
}

function initNavigation() {
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userMenu = document.getElementById('userMenu');

    if (userMenuBtn && userMenu) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', () => {
            userMenu.classList.add('hidden');
        });
    }

    const globalSearch = document.getElementById('globalSearch');
    const searchResults = document.getElementById('searchResults');

    if (globalSearch && searchResults) {
        let debounceTimer;

        globalSearch.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(async () => {
                const query = e.target.value.trim();
                if (query.length < 2) {
                    searchResults.classList.add('hidden');
                    return;
                }

                try {
                    const response = await fetch(`/api/v1/genes/search?q=${encodeURIComponent(query)}`);
                    const data = await response.json();

                    if (data.results && data.results.length > 0) {
                        searchResults.innerHTML = data.results.slice(0, 8).map(g => `
                            <div class="search-result-item" onclick="window.location.href='pages/genes.html?symbol=${g.symbol}'">
                                <div class="font-medium text-text-primary">${g.symbol}</div>
                                <div class="text-xs text-text-muted">${g.name || 'No description'}</div>
                            </div>
                        `).join('');
                        searchResults.classList.remove('hidden');
                    } else {
                        searchResults.innerHTML = '<div class="p-4 text-center text-text-muted text-sm">No results found</div>';
                        searchResults.classList.remove('hidden');
                    }
                } catch (error) {
                    console.error('Search failed:', error);
                }
            }, 300);
        });

        globalSearch.addEventListener('blur', () => {
            setTimeout(() => searchResults.classList.add('hidden'), 200);
        });
    }
}

function initModals() {
    window.showUploadModal = () => document.getElementById('uploadModal')?.classList.remove('hidden');
    window.showNCBIImportModal = () => document.getElementById('ncbiImportModal')?.classList.remove('hidden');
    window.showVCFImportModal = () => document.getElementById('vcfImportModal')?.classList.remove('hidden');

    window.closeModal = (id) => document.getElementById(id)?.classList.add('hidden');

    document.querySelectorAll('[id$="Modal"]').forEach(modal => {
        modal?.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        });
    });
}

function initToasts() {
    window.showToast = (type, title, message) => {
        const toast = document.getElementById('toast');
        const icon = document.getElementById('toastIcon');
        const titleEl = document.getElementById('toastTitle');
        const messageEl = document.getElementById('toastMessage');

        const icons = {
            success: '<svg class="w-5 h-5 text-accent-green" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>',
            error: '<svg class="w-5 h-5 text-accent-red" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>',
            warning: '<svg class="w-5 h-5 text-accent-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>',
            info: '<svg class="w-5 h-5 text-accent-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
        };

        icon.innerHTML = icons[type] || icons.info;
        titleEl.textContent = title;
        messageEl.textContent = message || '';

        toast.classList.remove('translate-y-full', 'opacity-0');
        toast.classList.add('animate-slide-up');

        setTimeout(() => {
            toast.classList.add('translate-y-full', 'opacity-0');
            toast.classList.remove('animate-slide-up');
        }, 4000);
    };
}

function initDropZones() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');

    if (dropZone && fileInput) {
        dropZone.addEventListener('click', () => fileInput.click());

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('border-accent-green', 'bg-accent-green/5');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('border-accent-green', 'bg-accent-green/5');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('border-accent-green', 'bg-accent-green/5');
            const file = e.dataTransfer.files[0];
            if (file) handleFileSelect(file);
        });

        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) handleFileSelect(file);
        });
    }

    function handleFileSelect(file) {
        const validExtensions = ['.fasta', '.fa', '.fna', '.gb', '.gbff', '.fastq', '.fq'];
        const ext = '.' + file.name.split('.').pop().toLowerCase();

        if (!validExtensions.includes(ext)) {
            showToast('error', 'Invalid File', 'Please upload a FASTA, GenBank, or FASTQ file');
            return;
        }

        if (file.size > 500 * 1024 * 1024) {
            showToast('error', 'File Too Large', 'Maximum file size is 500MB');
            return;
        }

        fileName.textContent = file.name;
        fileInfo.classList.remove('hidden');
        dropZone.classList.add('hidden');
    }

    window.removeFile = () => {
        fileInput.value = '';
        fileInfo.classList.add('hidden');
        dropZone.classList.remove('hidden');
    };
}

async function loadDashboardData() {
    const statsElements = ['totalAnalyses', 'activeAnalyses', 'variantsDetected', 'hypothesesGenerated'];

    statsElements.forEach(id => {
        const el = document.getElementById(id);
        if (el) animateValue(el, 0, Math.floor(Math.random() * 100), 1000);
    });
}

function animateValue(element, start, end, duration) {
    const range = end - start;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(start + range * easeProgress);
        element.textContent = current.toLocaleString();

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

async function uploadSequence() {
    const format = document.getElementById('uploadFormat').value;
    const name = document.getElementById('uploadName').value || 'Unnamed Sequence';
    const fileInput = document.getElementById('fileInput');
    const sequenceInput = document.getElementById('sequenceInput').value;

    let sequenceData;

    if (fileInput.files.length > 0) {
        sequenceData = await fileInput.files[0].text();
    } else if (sequenceInput.trim()) {
        sequenceData = sequenceInput;
    } else {
        showToast('error', 'No Data', 'Please upload a file or enter a sequence');
        return;
    }

    try {
        showToast('info', 'Uploading', 'Processing sequence...');

        const formData = new FormData();
        formData.append('name', name);
        formData.append('format', format);
        formData.append('sequence', sequenceData);

        const response = await fetch('/api/v1/sequences/upload', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('gm_token')}` },
            body: formData,
        });

        if (response.ok) {
            showToast('success', 'Success', 'Sequence uploaded successfully');
            closeModal('uploadModal');
        } else {
            throw new Error('Upload failed');
        }
    } catch (error) {
        showToast('error', 'Upload Failed', error.message);
    }
}

async function importFromNCBI() {
    const database = document.getElementById('ncbiDatabase').value;
    const accession = document.getElementById('ncbiAccession').value;
    const chr = document.getElementById('ncbiChr').value;
    const start = document.getElementById('ncbiStart').value;
    const end = document.getElementById('ncbiEnd').value;

    if (!accession) {
        showToast('error', 'Missing Data', 'Please enter an accession ID');
        return;
    }

    try {
        showToast('info', 'Importing', `Fetching from ${database}...`);

        let url = `/api/v1/external/${database}/${accession}`;
        if (chr && start && end) {
            url += `?region=${chr}:${start}-${end}`;
        }

        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('gm_token')}` },
        });

        if (response.ok) {
            showToast('success', 'Success', 'Data imported from NCBI');
            closeModal('ncbiImportModal');
        } else {
            throw new Error('Import failed');
        }
    } catch (error) {
        showToast('error', 'Import Failed', error.message);
    }
}

async function importVCF() {
    const vcfFileInput = document.getElementById('vcfFileInput');
    const sampleName = document.getElementById('vcfSampleName').value || 'Unnamed Sample';

    if (vcfFileInput.files.length === 0) {
        showToast('error', 'No File', 'Please select a VCF file');
        return;
    }

    try {
        showToast('info', 'Importing', 'Processing VCF file...');

        const formData = new FormData();
        formData.append('name', sampleName);
        formData.append('vcf', vcfFileInput.files[0]);

        const response = await fetch('/api/v1/sequences/vcf-import', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('gm_token')}` },
            body: formData,
        });

        if (response.ok) {
            showToast('success', 'Success', 'VCF file imported successfully');
            closeModal('vcfImportModal');
        } else {
            throw new Error('Import failed');
        }
    } catch (error) {
        showToast('error', 'Import Failed', error.message);
    }
}

const BASE_COLORS = {
    'A': '#00D9A5',
    'T': '#EF4444',
    'G': '#F59E0B',
    'C': '#3B82F6',
    'N': '#5C6773'
};

function colorizeSequence(sequence) {
    return sequence.split('').map(base => {
        const color = BASE_COLORS[base.toUpperCase()] || BASE_COLORS['N'];
        return `<span style="color: ${color}; font-weight: 600;">${base}</span>`;
    }).join('');
}

function formatSequenceDisplay(sequence, charsPerLine = 80, charsPerGroup = 10) {
    const lines = [];
    for (let i = 0; i < sequence.length; i += charsPerLine) {
        const line = sequence.slice(i, i + charsPerLine);
        const groups = [];
        for (let j = 0; j < line.length; j += charsPerGroup) {
            groups.push(line.slice(j, j + charsPerGroup));
        }
        lines.push(groups.join(' '));
    }
    return lines.join('\n');
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

window.gmApp = {
    initApp,
    showToast,
    uploadSequence,
    importFromNCBI,
    importVCF,
    colorizeSequence,
    formatSequenceDisplay,
    debounce,
};