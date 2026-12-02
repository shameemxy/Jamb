// ==========================================
// DATA & UI ROUTING (5TH SEM: CN & WEB LAB)
// ==========================================
const subjectDatabase = {
    cn: typeof CN_PROGRAMS !== 'undefined' ? CN_PROGRAMS : [],
    web: typeof WEB_PROGRAMS !== 'undefined' ? WEB_PROGRAMS : []
};

const subjectNames = {
    cn: "CN Lab (BCS502)",
    web: "Web Lab (BCSL504)"
};

let isCodeView = true;
let isStealthMode = false;
let isSelectMode = false;
let currentSubject = "";
let currentCodeString = "";
let currentLangClass = "";

const listModal = document.getElementById('programListModal');
const codeModal = document.getElementById('codeModal');
const programListContainer = document.getElementById('programListContainer');
const subjectTitle = document.getElementById('subjectTitle');

// Helper to escape HTML for raw rendering
function escapeHtml(unsafe) {
    return (unsafe || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function openSubject(subjectKey) {
    currentSubject = subjectKey;
    const programs = subjectDatabase[subjectKey] || [];
    subjectTitle.innerText = subjectNames[subjectKey] || (subjectKey.toUpperCase() + " Programs");
    programListContainer.innerHTML = '';

    if (programs.length === 0) {
        programListContainer.innerHTML = `<p class="text-gray-500 font-light text-center py-8">Programs coming soon...</p>`;
    } else {
        programs.forEach((prog, index) => {
            const card = document.createElement('div');
            card.className = "bg-white/5 border border-white/10 p-3 rounded-xl flex justify-between items-center group transition-colors hover:bg-white/10";
            
            card.innerHTML = `
                <div class="flex items-center gap-4 w-full">
                    <input type="checkbox" data-index="${index}" class="prog-checkbox hidden w-5 h-5 accent-purple-500 cursor-pointer shrink-0">
                    <div class="flex-grow cursor-pointer flex justify-between items-center" onclick="openCodeViewer(${index}, '${subjectKey}')">
                        <span class="font-light tracking-wide text-gray-200 group-hover:text-white truncate pr-4">${prog.title}</span>
                        <i class="ph ph-code text-xl text-gray-500 group-hover:text-white transition-colors flex-shrink-0"></i>
                    </div>
                </div>
            `;
            programListContainer.appendChild(card);
        });
    }

    isSelectMode = false;
    document.getElementById('selectBtn').classList.remove('hidden');
    document.getElementById('selectAllBtn').classList.add('hidden');
    document.getElementById('cancelSelectBtn').classList.add('hidden');
    document.getElementById('selectModeTitle').classList.add('hidden');
    document.getElementById('printFooter').classList.add('hidden');

    listModal.classList.remove('hidden');
    setTimeout(() => listModal.classList.remove('opacity-0'), 10);
}

function toggleSelectMode() {
    isSelectMode = !isSelectMode;
    const checkboxes = document.querySelectorAll('.prog-checkbox');
    const selectBtn = document.getElementById('selectBtn');
    const selectAllBtn = document.getElementById('selectAllBtn');
    const cancelBtn = document.getElementById('cancelSelectBtn');
    const title = document.getElementById('selectModeTitle');
    const footer = document.getElementById('printFooter');

    if (isSelectMode) {
        checkboxes.forEach(cb => cb.classList.remove('hidden'));
        selectBtn.classList.add('hidden');
        selectAllBtn.classList.remove('hidden');
        cancelBtn.classList.remove('hidden');
        title.classList.remove('hidden');
        footer.classList.remove('hidden');
    } else {
        checkboxes.forEach(cb => {
            cb.classList.add('hidden');
            cb.checked = false;
        });
        selectBtn.classList.remove('hidden');
        selectAllBtn.classList.add('hidden');
        cancelBtn.classList.add('hidden');
        title.classList.add('hidden');
        footer.classList.add('hidden');
    }
}

function selectAllPrograms() {
    const checkboxes = document.querySelectorAll('.prog-checkbox');
    const allChecked = Array.from(checkboxes).every(cb => cb.checked);
    checkboxes.forEach(cb => cb.checked = !allChecked);
}

function closeListModal() {
    listModal.classList.add('opacity-0');
    setTimeout(() => listModal.classList.add('hidden'), 300);
}

function openCodeViewer(progIndex, subjectKey) {
    const prog = subjectDatabase[subjectKey][progIndex];
    document.getElementById('modalTitle').innerText = prog.title;
    
    currentCodeString = prog.code;
    
    let lang = prog.lang || (subjectKey === 'web' ? 'language-markup' : 'language-java');
    currentLangClass = lang;

    if (isStealthMode) toggleStealthMode(); 
    else renderNormalCode();

    const extraInfoArea = document.getElementById('extraInfoArea');
    let infoHTML = '';
    const formatText = (text) => text
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
        .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-mono text-xs">$1</code>')
        .replace(/\n/g, '<br>');

    if (prog.executionSteps) infoHTML += `<div class="mb-8 p-6 bg-white/5 rounded-xl border border-white/10">${formatText(prog.executionSteps)}</div>`;
    if (prog.manualSteps) infoHTML += `<div class="mb-8 p-6 bg-purple-500/10 rounded-xl border border-purple-500/20">${formatText(prog.manualSteps)}</div>`;
    if (prog.ioData) infoHTML += `<div class="mb-8 p-6 bg-black/50 rounded-xl border border-white/10 font-mono text-xs text-green-400">${formatText(prog.ioData)}</div>`;
    
    if (prog.pdfPath) {
        infoHTML += `
        <div class="mt-8 border-t border-white/10 pt-8">
            <div class="flex justify-between items-center mb-6">
                <h5 class="text-white text-lg font-editorial tracking-wide">Compiled PDF Output</h5>
                <a href="${prog.pdfPath}" download class="px-5 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 rounded-full text-xs transition-all flex items-center gap-2">
                    <i class="ph ph-download-simple"></i> Download PDF
                </a>
            </div>
            <div class="w-full h-[600px] border border-white/20 rounded-xl overflow-hidden bg-white">
                <iframe src="${prog.pdfPath}#toolbar=0&navpanes=0&scrollbar=0" class="w-full h-full" frameborder="0"></iframe>
            </div>
        </div>`;
    }

    if (infoHTML === '') {
        infoHTML = '<p class="text-center text-gray-500 mt-10">No specific guide required for this program.</p>';
    }
    extraInfoArea.innerHTML = infoHTML;

    isCodeView = true;
    updateToggleUI();

    const copyBtn = document.getElementById('copyBtn');
    copyBtn.innerHTML = '<i class="ph ph-copy"></i> <span class="hidden sm:inline">Copy Code</span>';
    copyBtn.classList.remove('text-green-400', 'border-green-400/30');

    codeModal.classList.remove('hidden');
    setTimeout(() => codeModal.classList.remove('opacity-0'), 10);
}

function closeCodeModal() {
    codeModal.classList.add('opacity-0');
    setTimeout(() => {
        codeModal.classList.add('hidden');
        if (isStealthMode) toggleStealthMode();
    }, 300);
}

// ==========================================
// STEALTH MODE & PRINTING
// ==========================================
function renderNormalCode() {
    const codeArea = document.getElementById('codeArea');
    codeArea.innerHTML = '';
    codeArea.textContent = currentCodeString;
    codeArea.className = `${currentLangClass} line-numbers font-mono`;
    if (typeof Prism !== 'undefined') {
        Prism.highlightElement(codeArea);
    }
}

function renderStealthCode() {
    const codeArea = document.getElementById('codeArea');
    codeArea.className = "font-mono";
    const lines = currentCodeString.split('\n');
    codeArea.innerHTML = lines.map(line => `<div class="stealth-line">${escapeHtml(line) || ' '}</div>`).join('');
}

function toggleStealthMode() {
    isStealthMode = !isStealthMode;
    const btnText = document.getElementById('stealthBtnText');
    const toggleBtn = document.getElementById('stealthToggleBtn');
    const stealthToast = document.getElementById('stealthToast');

    if (isStealthMode) {
        document.body.classList.add('stealth-active');
        btnText.innerText = "Write Mode Off";
        toggleBtn.classList.add('stealth-btn-active');
        renderStealthCode();
        if (!isCodeView) toggleGuide(); 

        if (stealthToast) {
            stealthToast.classList.remove('hidden');
            setTimeout(() => stealthToast.classList.remove('opacity-0'), 10);
            setTimeout(() => {
                stealthToast.classList.add('opacity-0');
                setTimeout(() => stealthToast.classList.add('hidden'), 500);
            }, 4000);
        }
    } else {
        document.body.classList.remove('stealth-active');
        btnText.innerText = "Write Mode On";
        toggleBtn.classList.remove('stealth-btn-active');
        renderNormalCode();
        
        if (stealthToast) {
            stealthToast.classList.add('opacity-0');
            setTimeout(() => stealthToast.classList.add('hidden'), 500);
        }
    }
}

function printCondensed() {
    const checkboxes = document.querySelectorAll('.prog-checkbox:checked');
    if (checkboxes.length === 0) {
        alert("Please select at least one program to generate a cheatsheet.");
        return;
    }

    let printHTML = `
    <html>
    <head>
        <title>Condensed Cheatsheet</title>
        <style>
            @page { margin: 10mm; }
            body { font-family: monospace; font-size: 5pt; line-height: 1.2; color: #000; margin: 0; padding: 0; }
            .program-block { margin-bottom: 80px; page-break-inside: avoid; }
            h3 { font-size: 6pt; margin: 0 0 5px 0; border-bottom: 0.5px solid #000; padding-bottom: 2px; }
            pre { margin: 0; white-space: pre-wrap; word-break: break-all; }
        </style>
    </head>
    <body>`;

    checkboxes.forEach(cb => {
        let prog = subjectDatabase[currentSubject][cb.dataset.index];
        printHTML += `
            <div class="program-block">
                <h3>${prog.title}</h3>
                <pre>${escapeHtml(prog.code)}</pre>
            </div>`;
    });

    printHTML += `</body></html>`;

    let printWin = window.open('', '_blank');
    printWin.document.write(printHTML);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => { 
        printWin.print(); 
    }, 250);
}

// ==========================================
// TOGGLE GUIDE LOGIC
// ==========================================
function toggleGuide() {
    if (isStealthMode) return;
    isCodeView = !isCodeView;
    updateToggleUI();
}

function updateToggleUI() {
    const codeView = document.getElementById('codeView');
    const guideView = document.getElementById('guideView');
    const btnText = document.getElementById('guideBtnText');
    const guideBtn = document.getElementById('guideBtn');
    const copyBtn = document.getElementById('copyBtn');

    if (isCodeView) {
        codeView.style.transform = 'translateX(0)';
        guideView.style.transform = 'translateX(100%)';
        btnText.innerText = 'Output Guide';
        guideBtn.classList.replace('bg-white/10', 'bg-purple-500/20');
        guideBtn.classList.replace('text-white', 'text-purple-300');
        copyBtn.style.display = 'flex';
    } else {
        codeView.style.transform = 'translateX(-100%)';
        guideView.style.transform = 'translateX(0)';
        btnText.innerText = 'Back to Code';
        guideBtn.classList.replace('bg-purple-500/20', 'bg-white/10');
        guideBtn.classList.replace('text-purple-300', 'text-white');
        copyBtn.style.display = 'none';
    }
}

function copyCode() {
    const code = document.getElementById('codeArea').textContent;
    navigator.clipboard.writeText(code).then(() => {
        const copyBtn = document.getElementById('copyBtn');
        copyBtn.innerHTML = '<i class="ph ph-check"></i> <span class="hidden sm:inline">Copied!</span>';
        copyBtn.classList.add('text-green-400', 'border-green-400/30');
        setTimeout(() => {
            copyBtn.innerHTML = '<i class="ph ph-copy"></i> <span class="hidden sm:inline">Copy Code</span>';
            copyBtn.classList.remove('text-green-400', 'border-green-400/30');
        }, 2000);
    });
}

// ==========================================
// 5TH SEM CSE TIMETABLE DATA & TOGGLE
// ==========================================
const TIMETABLE_DATA = {
    A: [
        {
            day: "MON",
            slots: [
                { text: "MP-LAB-A1(NT) / WEB-LAB-A2(HPC)", span: 2, type: "lab" },
                { text: "ESP", span: 1, type: "other" },
                { text: "TC", span: 1, type: "tc" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "ESP", span: 1, type: "other" },
                { text: "CN", span: 1, type: "cn" },
                { text: "SE", span: 1, type: "se" }
            ]
        },
        {
            day: "TUE",
            slots: [
                { text: "SE", span: 1, type: "se" },
                { text: "TC", span: 1, type: "tc" },
                { text: "CN-LAB (CC-2)", span: 2, type: "lab" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "EVS", span: 1, type: "other" },
                { text: "AI", span: 1, type: "ai" },
                { text: "CN", span: 1, type: "cn" }
            ]
        },
        {
            day: "WED",
            slots: [
                { text: "CN", span: 1, type: "cn" },
                { text: "AI", span: 1, type: "ai" },
                { text: "RM", span: 1, type: "rm" },
                { text: "SE", span: 1, type: "se" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "EVS", span: 1, type: "other" },
                { text: "AI", span: 1, type: "ai" },
                { text: "DEPT MEETING", span: 1, type: "other" }
            ]
        },
        {
            day: "THU",
            slots: [
                { text: "AI", span: 1, type: "ai" },
                { text: "TC", span: 1, type: "tc" },
                { text: "SE", span: 1, type: "se" },
                { text: "TC(T)", span: 1, type: "tc" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "RM(T)", span: 1, type: "rm" },
                { text: "MP-LAB-A2(NT) / WEB-LAB-A1(HPC)", span: 2, type: "lab" }
            ]
        },
        {
            day: "FRI",
            slots: [
                { text: "CN", span: 1, type: "cn" },
                { text: "RM(T)", span: 1, type: "rm" },
                { text: "TC(T)", span: 1, type: "tc" },
                { text: "COUNSELING / YOGA / NSS", span: 1, type: "other" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "RM", span: 1, type: "rm" },
                { text: "MP-LAB-A1(NOVEL) / MP-LAB-A2(NT)", span: 2, type: "lab" }
            ]
        }
    ],
    B: [
        {
            day: "MON",
            slots: [
                { text: "TC", span: 1, type: "tc" },
                { text: "RM", span: 1, type: "rm" },
                { text: "AI", span: 1, type: "ai" },
                { text: "CN", span: 1, type: "cn" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "RM(T)", span: 1, type: "rm" },
                { text: "MP-LAB-B1(NOVEL) / MP-LAB-B2(NT)", span: 2, type: "lab" }
            ]
        },
        {
            day: "TUE",
            slots: [
                { text: "RM", span: 1, type: "rm" },
                { text: "AI", span: 1, type: "ai" },
                { text: "ESP", span: 1, type: "other" },
                { text: "EVS", span: 1, type: "other" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "ESP", span: 1, type: "other" },
                { text: "SE", span: 1, type: "se" },
                { text: "TC", span: 1, type: "tc" }
            ]
        },
        {
            day: "WED",
            slots: [
                { text: "RM(T)", span: 1, type: "rm" },
                { text: "SE", span: 1, type: "se" },
                { text: "CN", span: 1, type: "cn" },
                { text: "EVS", span: 1, type: "other" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "MP-LAB-B2(NT) / WEB-LAB-B1(HPC)", span: 2, type: "lab" },
                { text: "DEPT MEETING", span: 1, type: "other" }
            ]
        },
        {
            day: "THU",
            slots: [
                { text: "CN LAB (CC-2)", span: 2, type: "lab" },
                { text: "CN", span: 1, type: "cn" },
                { text: "AI", span: 1, type: "ai" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "SE", span: 1, type: "se" },
                { text: "CN", span: 1, type: "cn" },
                { text: "TC", span: 1, type: "tc" }
            ]
        },
        {
            day: "FRI",
            slots: [
                { text: "TC(T)", span: 1, type: "tc" },
                { text: "MP-LAB-B1(NT) / WEB-LAB-B2(HPC)", span: 2, type: "lab" },
                { text: "COUNSELING / YOGA / NSS", span: 1, type: "other" },
                { text: "LUNCH", span: 1, type: "break" },
                { text: "AI", span: 1, type: "ai" },
                { text: "SE", span: 1, type: "se" },
                { text: "TC(T)", span: 1, type: "tc" }
            ]
        }
    ]
};

const slotBadgeClass = {
    lab: "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-medium",
    cn: "bg-slate-500/20 text-slate-200 border border-slate-500/30",
    se: "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30",
    tc: "bg-green-500/15 text-green-300 border border-green-500/30",
    ai: "bg-blue-500/15 text-blue-300 border border-blue-500/30",
    rm: "bg-red-500/15 text-red-300 border border-red-500/30",
    break: "text-gray-600 text-[10px] tracking-widest uppercase",
    other: "bg-white/5 text-gray-300 border border-white/10"
};

function switchSection(section) {
    const tbody = document.getElementById('timetableBody');
    const btnA = document.getElementById('btnSecA');
    const btnB = document.getElementById('btnSecB');
    if (!tbody) return;

    if (section === 'A') {
        btnA.className = "px-6 py-2 rounded-full text-xs sm:text-sm transition-all bg-white text-black font-medium";
        btnB.className = "px-6 py-2 rounded-full text-xs sm:text-sm font-light transition-all text-gray-400 hover:text-white";
    } else {
        btnB.className = "px-6 py-2 rounded-full text-xs sm:text-sm transition-all bg-white text-black font-medium";
        btnA.className = "px-6 py-2 rounded-full text-xs sm:text-sm font-light transition-all text-gray-400 hover:text-white";
    }

    const rows = TIMETABLE_DATA[section] || [];
    tbody.innerHTML = rows.map(row => {
        const cells = row.slots.map(slot => {
            const cls = slotBadgeClass[slot.type] || slotBadgeClass.other;
            if (slot.type === 'break') {
                return `<td colspan="${slot.span}" class="p-3 border-x border-white/5 bg-black/30"><span class="${cls}">${slot.text}</span></td>`;
            }
            return `<td colspan="${slot.span}" class="p-2.5"><div class="px-2.5 py-2 rounded-xl text-[11px] leading-snug ${cls}">${slot.text}</div></td>`;
        }).join('');
        return `<tr class="border-b border-white/5 hover:bg-white/[0.02] transition-colors"><td class="p-4 pl-6 text-left font-medium text-white tracking-wider">${row.day}</td>${cells}</tr>`;
    }).join('');
}

// Initialize Timetable with Section A on load
document.addEventListener('DOMContentLoaded', () => {
    switchSection('A');
});

// ==========================================
// STEALTH GLOBAL CLIPBOARD SHORTCUTS (c1-c10, w1-w10, w8a, w8b)
// ==========================================
let stealthKeyBuffer = "";
let stealthBufferTimeout;
let stealthExecuteTimeout;

document.addEventListener('keydown', (e) => {
    if (e.repeat) return;

    if (e.key.length === 1 && /[a-z0-9]/i.test(e.key)) {
        stealthKeyBuffer += e.key.toLowerCase();
        
        clearTimeout(stealthBufferTimeout);
        clearTimeout(stealthExecuteTimeout);

        stealthBufferTimeout = setTimeout(() => { stealthKeyBuffer = ""; }, 1500);

        let match = stealthKeyBuffer.match(/(c|w)(\d{1,2}[a-z]?)$/);
        
        if (match) {
            stealthExecuteTimeout = setTimeout(() => {
                let subjectMap = { 'c': 'cn', 'w': 'web' };
                let subject = subjectMap[match[1]];
                let progId = match[2];

                let programs = subjectDatabase[subject];
                if (programs) {
                    let targetProg = programs.find(p =>
                        p.title.toLowerCase().startsWith(progId + ".") ||
                        p.title.toLowerCase().startsWith(progId + " ")
                    );
                    
                    if (targetProg) {
                        navigator.clipboard.writeText(targetProg.code).then(() => {
                            showStealthCopyToast(`${subject.toUpperCase()} ${progId.toUpperCase()} Copied`);
                        });
                        stealthKeyBuffer = "";
                    }
                }
            }, 750); 
        }
    }
});

function showStealthCopyToast(msg) {
    let toast = document.getElementById('stealthCopyToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'stealthCopyToast';
        toast.className = "fixed bottom-10 right-10 bg-black/80 text-gray-500 px-4 py-2 rounded-lg text-xs font-mono border border-white/5 z-[300] transition-opacity duration-300 opacity-0 pointer-events-none";
        document.body.appendChild(toast);
    }
    toast.innerText = msg;
    toast.classList.remove('opacity-0');
    setTimeout(() => toast.classList.add('opacity-0'), 2000);
}
