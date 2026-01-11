/**
 * Main Application Logic for Web Filter GUI
 */

class FilterApp {
    constructor() {
        this.setupElements();
        this.setupEventListeners();
        this.log('Ứng dụng đã khởi tạo');
    }

    setupElements() {
        // Filter inputs
        this.eHeroes = document.getElementById('heroes');
        this.eQuick = document.getElementById('quick-search');
        this.eSkins = document.getElementById('skins');
        this.eLevel = document.getElementById('level');
        this.eSo = document.getElementById('so');
        this.eQh = document.getElementById('qh');
        this.eSs = document.getElementById('ss');
        this.eSss = document.getElementById('sss');
        this.eFilterSss = document.getElementById('filter-sss');
        this.eFilterSssSkins = Array.from(document.querySelectorAll('.sss-skin-checkbox'));
        this.eAnime = document.getElementById('anime');
        this.eTimesRecharged = document.getElementById('times-recharged');
        this.eCountries = document.getElementById('countries');

        // Dropdown filters
        this.varFacebook = document.getElementById('facebook');
        this.varRank = document.getElementById('rank');
        this.varStatus = document.getElementById('status');
        this.varBan = document.getElementById('ban');
        this.varEmail = document.getElementById('email');
        this.varCmnd = document.getElementById('cmnd');
        this.varAuthen = document.getElementById('authen');
        this.varSdt = document.getElementById('sdt');

        // Text areas
        this.textInput = document.getElementById('text-input');
        this.textOutput = document.getElementById('text-output');
        this.textLog = document.getElementById('text-log');
        this.dataStats = document.getElementById('data-stats');

        // Buttons
        this.btnLoadFile = document.getElementById('btn-load-file');
        this.btnPasteData = document.getElementById('btn-paste-data');
        this.btnRun = document.getElementById('btn-run');
        this.btnExportTxt = document.getElementById('btn-export-txt');
        this.btnExportUserpass = document.getElementById('btn-export-userpass');
        this.btnExportUserpassColon = document.getElementById('btn-export-userpass-colon');
        this.btnClearOutput = document.getElementById('btn-clear-output');
        this.btnReset = document.getElementById('btn-reset');
        this.btnShowFilters = document.getElementById('btn-show-filters');

        // File input
        this.fileInput = document.getElementById('file-input');

        // Modal
        this.modal = document.getElementById('paste-modal');
        this.pasteTextarea = document.getElementById('paste-textarea');
        this.btnPasteDone = document.getElementById('btn-paste-done');
        this.closeBtn = document.querySelector('.close');

        // Current data
        this.currentRecords = [];
    }

    setupEventListeners() {
        this.btnLoadFile.addEventListener('click', () => this.loadFile());
        this.btnPasteData.addEventListener('click', () => this.openPasteModal());
        this.btnRun.addEventListener('click', () => this.runFilters());
        this.btnExportTxt.addEventListener('click', () => this.exportTxt());
        this.btnExportUserpass.addEventListener('click', () => this.exportUserpass());
        this.btnExportUserpassColon.addEventListener('click', () => this.exportUserpassColon());
        this.btnClearOutput.addEventListener('click', () => this.clearOutput());
        this.btnReset.addEventListener('click', () => this.resetFilters());
        this.btnShowFilters.addEventListener('click', () => this.showFilters());

        // File input change
        this.fileInput.addEventListener('change', () => this.handleFileSelect());

        // Modal events
        this.btnPasteDone.addEventListener('click', () => this.handlePasteDone());
        this.closeBtn.addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeModal();
        });
    }

    log(message) {
        const timestamp = new Date().toLocaleString('vi-VN');
        const logEntry = document.createElement('div');
        logEntry.textContent = `[${timestamp}] ${message}`;
        this.textLog.appendChild(logEntry);
        this.textLog.scrollTop = this.textLog.scrollHeight;
    }

    loadFile() {
        this.fileInput.click();
    }

    handleFileSelect() {
        const files = this.fileInput.files;
        if (files.length === 0) return;

        let contents = [];
        let failed = [];
        let processed = 0;

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    contents.push(e.target.result);
                } catch (err) {
                    failed.push([file.name, err.message]);
                }

                processed++;
                if (processed === files.length) {
                    this.displayLoadedData(contents, failed, files);
                }
            };

            reader.onerror = () => {
                failed.push([file.name, 'Read error']);
                processed++;
                if (processed === files.length) {
                    this.displayLoadedData(contents, failed, files);
                }
            };

            reader.readAsText(file, 'utf-8');
        }
    }

    displayLoadedData(contents, failed, files) {
        if (contents.length === 0) {
            alert('Không thể đọc các tệp đã chọn');
            return;
        }

        const text = contents.join('\n');
        this.textInput.value = text;
        this.onDataLoaded(`Loaded ${contents.length} file(s): ${Array.from(files).map(f => f.name).join(', ')}`);

        if (failed.length > 0) {
            this.log('Failed files: ' + failed.map(([name, err]) => `${name} (${err})`).join(', '));
            alert('Some files could not be read; see log for details.');
        }

        this.showFilters();
    }

    openPasteModal() {
        this.pasteTextarea.value = '';
        this.modal.classList.add('active');
        this.pasteTextarea.focus();
    }

    closeModal() {
        this.modal.classList.remove('active');
    }

    handlePasteDone() {
        const data = this.pasteTextarea.value;
        this.textInput.value = data;
        this.closeModal();
        this.onDataLoaded('Dữ liệu đã paste');
    }

    onDataLoaded(message) {
        this.btnRun.disabled = false;
        this.log(message);
        this.updateDataStats();
    }

    updateDataStats() {
        const lines = this.textInput.value.split('\n').filter(line => line.trim().length > 0);
        this.dataStats.textContent = `${lines.length} record(s)`;
    }

    buildArgs() {
        return {
            heroes: this.eHeroes.value.trim() || null,
            skins: this.eSkins.value.trim() || null,
            level_min: this.eLevel.value ? parseInt(this.eLevel.value) : null,
            so_min: this.eSo.value ? parseInt(this.eSo.value) : null,
            qh_min: this.eQh.value ? parseInt(this.eQh.value) : null,
            ss_min: this.eSs.value ? parseInt(this.eSs.value) : null,
            sss_min: this.eSss.value ? parseInt(this.eSss.value) : null,
            anime_min: this.eAnime.value ? parseInt(this.eAnime.value) : null,
            times_recharged_min: this.eTimesRecharged.value ? parseInt(this.eTimesRecharged.value) : null,
            filter_sss: this.eFilterSss ? this.eFilterSss.checked : false,
            filter_sss_skins: this.eFilterSssSkins
                ? this.eFilterSssSkins.filter(cb => cb.checked).map(cb => cb.value)
                : [],
            countries: this.eCountries.value.trim() ? 
                this.eCountries.value.split(',').map(c => c.trim()).filter(c => c) : null,
            facebook: this.varFacebook.value || null,
            rank: this.varRank.value || null,
            statuses: this.varStatus.value ? [this.varStatus.value] : null,
            ban: this.varBan.value || null,
            email: this.varEmail.value || null,
            cmnd: this.varCmnd.value || null,
            authen: this.varAuthen.value || null,
            sdt: this.varSdt.value || null
        };
    }

    runFilters() {
        const text = this.textInput.value;
        const lines = readRecordsFromText(text);
        const args = this.buildArgs();
        const quick = this.eQuick.value.trim();

        this.textOutput.value = '';
        let total = 0;
        let matchesCount = 0;
        let results = [];

        for (const line of lines) {
            total++;
            const rec = parseLine(line);
            let matched = false;

            if (quick) {
                const q = quick.toUpperCase();
                // Check raw line
                if (rec.raw.toUpperCase().includes(q)) {
                    matched = true;
                } else {
                    // Check parsed string fields
                    const pr = parsedRecordStandard(rec);
                    for (const v of Object.values(pr)) {
                        if (v === null || v === undefined) continue;
                        if (typeof v === 'number') continue;
                        if (String(v).toUpperCase().includes(q)) {
                            matched = true;
                            break;
                        }
                    }
                }
            } else {
                if (matches(rec, args)) {
                    matched = true;
                }
            }

            if (matched) {
                results.push(rec.raw);
                matchesCount++;
            }
        }

        // Display results
        const output = results.join('\n') + 
                      (matchesCount > 0 ? `\n\n--- Tổng: ${total}, Khớp: ${matchesCount} ---` : `\n\n--- Tổng: ${total}, Khớp: 0 ---`);
        this.textOutput.value = output;

        this.log(`Ran filters: total=${total}, matches=${matchesCount}`);

        // Enable export buttons
        this.btnExportTxt.disabled = false;
        this.btnExportUserpass.disabled = false;
        this.btnExportUserpassColon.disabled = false;

        this.currentRecords = results;
    }

    exportTxt() {
        const text = this.textOutput.value.trim();
        if (!text) {
            alert('Không có kết quả để xuất');
            return;
        }

        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
        element.setAttribute('download', 'results.txt');
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);

        this.log('Exported TXT: results.txt');
    }

    exportUserpass() {
        const text = this.textOutput.value.trim();
        if (!text) {
            alert('Không có kết quả để xuất');
            return;
        }

        const userpassList = [];
        const lines = text.split('\n');

        const parseCredentials = (line) => {
            const patterns = [
                /(FINAL|result)\s*=\s*([^\s:|]+)\s*[:|]\s*([^\s|]+)/i,
                /^([^:\s|]+)\s*[:|]\s*([^\s|]+)/,
                /login\s*[:=]\s*([^\s:|]+)\s*[:|]\s*([^\s|]+)/i
            ];

            for (const regex of patterns) {
                const m = line.match(regex);
                if (m) {
                    const user = m[m.length - 2].trim();
                    const pass = m[m.length - 1].trim().replace(/[|]+$/, '');
                    if (user && pass) return { user, pass };
                }
            }
            return null;
        };

        for (const line of lines) {
            // Skip summary lines
            if (line.startsWith('Tổng:') || line.startsWith('---')) continue;
            if (!line.trim()) continue;

            const creds = parseCredentials(line);
            if (creds) {
                userpassList.push(`${creds.user}|${creds.pass}`);
            }
        }

        if (userpassList.length === 0) {
            alert('Không tìm thấy cặp user|pass nào trong kết quả');
            return;
        }

        const element = document.createElement('a');
        const content = userpassList.join('\n');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
        element.setAttribute('download', 'userpass.txt');
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);

        this.log(`Exported user|pass: userpass.txt (${userpassList.length} pairs)`);
    }

    exportUserpassColon() {
        const text = this.textOutput.value.trim();
        if (!text) {
            alert('Không có kết quả để xuất');
            return;
        }

        const userpassList = [];
        const lines = text.split('\n');

        const parseCredentials = (line) => {
            const patterns = [
                /(FINAL|result)\s*=\s*([^\s:|]+)\s*[:|]\s*([^\s|]+)/i,
                /^([^:\s|]+)\s*[:|]\s*([^\s|]+)/,
                /login\s*[:=]\s*([^\s:|]+)\s*[:|]\s*([^\s|]+)/i
            ];

            for (const regex of patterns) {
                const m = line.match(regex);
                if (m) {
                    const user = m[m.length - 2].trim();
                    const pass = m[m.length - 1].trim().replace(/[|]+$/, '');
                    if (user && pass) return { user, pass };
                }
            }
            return null;
        };

        for (const line of lines) {
            if (line.startsWith('Tổng:') || line.startsWith('---')) continue;
            if (!line.trim()) continue;

            const creds = parseCredentials(line);
            if (creds) {
                userpassList.push(`${creds.user}:${creds.pass}`);
            }
        }

        if (userpassList.length === 0) {
            alert('Không tìm thấy cặp user:pass nào trong kết quả');
            return;
        }

        const element = document.createElement('a');
        const content = userpassList.join('\n');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
        element.setAttribute('download', 'userpass-colon.txt');
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);

        this.log(`Exported user:pass: userpass-colon.txt (${userpassList.length} pairs)`);
    }

    clearOutput() {
        this.textOutput.value = '';
        this.btnExportTxt.disabled = true;
        this.btnExportUserpass.disabled = true;
        this.btnExportUserpassColon.disabled = true;
    }

    resetFilters() {
        // Clear text inputs
        this.eHeroes.value = '';
        this.eQuick.value = '';
        this.eSkins.value = '';
        this.eLevel.value = '';
        this.eSo.value = '';
        this.eQh.value = '';
        this.eSs.value = '';
        this.eSss.value = '';
        if (this.eFilterSss) this.eFilterSss.checked = false;
        if (this.eFilterSssSkins && this.eFilterSssSkins.length) {
            this.eFilterSssSkins.forEach(cb => cb.checked = true);
        }
        this.eAnime.value = '';
        this.eTimesRecharged.value = '';
        this.eCountries.value = '';

        // Reset dropdowns
        this.varFacebook.value = '';
        this.varRank.value = '';
        this.varStatus.value = '';
        this.varBan.value = '';
        this.varEmail.value = '';
        this.varCmnd.value = '';
        this.varAuthen.value = '';
        this.varSdt.value = '';

        this.log('Bộ lọc đã được đặt lại');
    }

    showFilters() {
        const args = this.buildArgs();
        const items = [];

        for (const [k, v] of Object.entries(args)) {
            if (v !== null && v !== undefined && v !== '' && (!Array.isArray(v) || v.length > 0)) {
                items.push(`${k}=${Array.isArray(v) ? v.join(',') : v}`);
            }
        }

        if (items.length === 0) {
            this.log('Không có bộ lọc nào được kích hoạt');
        } else {
            this.log('Bộ lọc hoạt động: ' + items.join(', '));
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FilterApp();
});
