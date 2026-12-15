/* ========================================================= */
/* BAYT AL-HIKMAH — MODULAR APPLICATION ENGINE (ES MODULE)   */
/* ========================================================= */

const BASE_URL = 'https://bayt-al-hiqmah.github.io/Tamkeen';

let i18nStrings = {};
let cycleLanguage = () => {};
let curriculumSyllabi = {};
let humanOriginsStages = [];
let seerahMapPins = [];
let seerahMilestones = [];
let dalailUnitTitles = [
    'Unit 01 • Prophetic Character & Pre-Mission Integrity',
    'Unit 02 • Quranic Inimitability (I\'jāz)',
    'Unit 03 • Unseen Knowledge & Fulfilled Prophecies',
    'Unit 04 • Historical & Social Transformation',
    'Unit 05 • Material, Sensory & Spiritual Signs',
    'Unit 06 • Classical Canon & Methodological Synthesis'
];
let mirajProphetsData = [];
let ibrahimArcsData = [];
let anbiyaQuizQuestions = [];
let deepDiveProphetsArcs = {};
let aqeedahSchoolsData = [];
let aqeedahQuizQuestions = [];

/* Safe optional module loader so one missing file never blocks the app */
async function tryLoadModule(path) {
    try {
        return await import(path);
    } catch (err) {
        console.warn(`Optional module not loaded (${path}):`, err.message || err);
        return null;
    }
}

/* ========================================================= */
/* MODALS & CURRICULUM                                       */
/* ========================================================= */
function openCurriculumDetail(key) {
    const item = curriculumSyllabi[key];
    const modal = document.getElementById('curriculum-detail-modal');
    if (!item || !modal) return;

    document.getElementById('curr-modal-arabic').textContent = item.arabic || '';
    document.getElementById('curr-modal-title').textContent = item.title || '';
    document.getElementById('curr-modal-desc').textContent = item.desc || '';
    document.getElementById('curr-modal-topics').innerHTML = (item.topics || []).map(t => `
        <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
            <span class="text-[10px] font-bold uppercase tracking-wider text-gold-400">${t.tag}</span>
            <h3 class="text-sm font-bold text-white">${t.name}</h3>
            <p class="text-xs text-slate-300 leading-relaxed">${t.detail}</p>
        </div>
    `).join('');

    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function openWaqfModal() {
    const modal = document.getElementById('waqf-compliance-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
}

/* ========================================================= */
/* SCIENCE & HUMAN ORIGINS MODULE (XML-BACKED)               */
/* ========================================================= */
let activeOriginStageIdx = 0;
let scienceAstronomyTopics = [];
let scienceQuizQuestions = [];
let scienceQuizAnswers = {};

async function loadScienceXML(url = './science.xml') {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xmlText = await res.text();
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Invalid XML in science.xml');

    const xmlStages = Array.from(doc.querySelectorAll('humanOrigins > stage')).map((el, idx) => ({
        index: Number(el.getAttribute('index') || idx),
        era: el.getAttribute('era') || '',
        region: el.getAttribute('region') || '',
        title: el.querySelector('title')?.textContent?.trim() || '',
        arabicTitle: el.querySelector('arabicTitle')?.textContent?.trim() || '',
        summary: el.querySelector('summary')?.textContent?.trim() || '',
        keyTakeaway: el.querySelector('keyTakeaway')?.textContent?.trim() || '',
        evidence: Array.from(el.querySelectorAll('evidence > item')).map(item => ({
            tag: item.querySelector('tag')?.textContent?.trim() || '',
            heading: item.querySelector('heading')?.textContent?.trim() || '',
            detail: item.querySelector('detail')?.textContent?.trim() || '',
            ref: item.querySelector('ref')?.textContent?.trim() || ''
        }))
    }));

    if (xmlStages.length) humanOriginsStages = xmlStages;

    scienceAstronomyTopics = Array.from(doc.querySelectorAll('astronomy > topic')).map(el => ({
        id: el.getAttribute('id') || '',
        badge: el.getAttribute('badge') || '',
        title: el.querySelector('title')?.textContent?.trim() || '',
        arabicTitle: el.querySelector('arabicTitle')?.textContent?.trim() || '',
        summary: el.querySelector('summary')?.textContent?.trim() || '',
        points: Array.from(el.querySelectorAll('points > point')).map(pt => ({
            label: pt.getAttribute('label') || '',
            text: pt.textContent.trim()
        }))
    }));

    scienceQuizQuestions = Array.from(doc.querySelectorAll('quiz > question')).map(q => ({
        q: q.querySelector('prompt')?.textContent?.trim() || '',
        options: Array.from(q.querySelectorAll('option')).map(o => o.textContent.trim()),
        correct: Number(q.getAttribute('correct') || 0),
        explanation: q.querySelector('explanation')?.textContent?.trim() || ''
    }));
}

function renderHumanOriginsStages() {
    const btnRow = document.getElementById('origins-stage-buttons');
    const detailBox = document.getElementById('origins-stage-detail');
    if (!btnRow || !detailBox || !humanOriginsStages.length) return;

    btnRow.innerHTML = humanOriginsStages.map((st, idx) => {
        const active = idx === activeOriginStageIdx;
        return `
            <button type="button" onclick="selectOriginStage(${idx})"
                class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${active ? 'bg-gold-400 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-cyan-500/40'}">
                ${st.era}
            </button>
        `;
    }).join('');

    const current = humanOriginsStages[activeOriginStageIdx] || humanOriginsStages[0];
    const evidenceHtml = (current.evidence || []).length ? `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            ${current.evidence.map(ev => `
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col justify-between space-y-2">
                    <div class="space-y-1">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">${ev.tag}</span>
                        <h5 class="text-sm font-bold text-white leading-snug">${ev.heading}</h5>
                        <p class="text-xs text-slate-300 leading-relaxed">${ev.detail}</p>
                    </div>
                    <div class="pt-2 border-t border-slate-800/80 text-[11px] text-gold-400 font-medium">${ev.ref}</div>
                </div>
            `).join('')}
        </div>
    ` : '';

    detailBox.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">${current.era}</span>
                <span class="text-xs font-medium text-emerald-400">📍 ${current.region}</span>
            </div>
            ${current.arabicTitle ? `<span class="font-arabic text-xl text-gold-400" dir="rtl">${current.arabicTitle}</span>` : ''}
        </div>
        <h4 class="text-base sm:text-lg font-bold text-white">${current.title}</h4>
        <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${current.summary}</p>
        ${evidenceHtml}
        <div class="pt-2.5 border-t border-slate-800 text-xs text-gold-400 font-medium">
            ✦ Key Insight: <span class="text-slate-200 font-normal">${current.keyTakeaway}</span>
        </div>
    `;
}

function selectOriginStage(idx) {
    activeOriginStageIdx = Number(idx) || 0;
    renderHumanOriginsStages();
}

function selectScienceModule(modKey) {
    document.querySelectorAll('[data-sci-panel]').forEach(panel => {
        panel.classList.toggle('hidden', panel.dataset.sciPanel !== modKey);
    });

    document.querySelectorAll('[data-sci-btn]').forEach(btn => {
        const active = btn.dataset.sciBtn === modKey;
        btn.className = active
            ? 'sci-tab-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 transition-colors'
            : 'sci-tab-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:border-cyan-500/40 transition-colors';
    });
}

function renderScienceAstronomy() {
    const container = document.getElementById('science-astronomy-container');
    if (!container || !scienceAstronomyTopics.length) return;

    container.innerHTML = scienceAstronomyTopics.map(topic => `
        <article class="rounded-2xl bg-slate-950/85 border border-slate-800 p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">${topic.badge}</span>
                <span class="font-arabic text-xl text-gold-400" dir="rtl">${topic.arabicTitle}</span>
            </div>
            <h3 class="text-base sm:text-lg font-bold text-white">${topic.title}</h3>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${topic.summary}</p>
            <div class="space-y-2 pt-2 border-t border-slate-800/80">
                ${topic.points.map(pt => `
                    <div class="rounded-xl bg-slate-900/90 border border-slate-800/80 p-3 text-xs space-y-0.5">
                        <div class="font-bold text-emerald-400">${pt.label}</div>
                        <p class="text-slate-300 leading-relaxed">${pt.text}</p>
                    </div>
                `).join('')}
            </div>
        </article>
    `).join('');
}

function renderScienceQuiz() {
    const container = document.getElementById('science-quiz-container');
    const scoreBadge = document.getElementById('science-quiz-score');
    if (!container || !scienceQuizQuestions.length) return;

    let correctCount = 0;
    Object.keys(scienceQuizAnswers).forEach(k => {
        const idx = Number(k);
        if (scienceQuizAnswers[idx] === scienceQuizQuestions[idx].correct) correctCount++;
    });

    if (scoreBadge) {
        const answered = Object.keys(scienceQuizAnswers).length;
        scoreBadge.textContent = answered > 0 ? `Score: ${correctCount} / ${scienceQuizQuestions.length}` : 'Interactive Drill';
    }

    container.innerHTML = scienceQuizQuestions.map((item, qIdx) => {
        const chosen = scienceQuizAnswers[qIdx];
        const hasAnswered = chosen !== undefined;
        return `
            <div class="rounded-xl bg-slate-900/85 border border-slate-800 p-4 flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Question 0${qIdx + 1}</span>
                    <p class="text-xs sm:text-sm font-semibold text-white leading-snug">${item.q}</p>
                    <div class="space-y-1.5 pt-1">
                        ${item.options.map((opt, oIdx) => {
                            let btnStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-cyan-500/40';
                            if (hasAnswered) {
                                if (oIdx === item.correct) btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold';
                                else if (oIdx === chosen) btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-200';
                                else btnStyle = 'bg-slate-950/60 border-slate-800/60 text-slate-500';
                            }
                            return `
                                <button type="button" onclick="answerScienceQuiz(${qIdx}, ${oIdx})"
                                    class="w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${btnStyle}">
                                    ${opt}
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
                ${hasAnswered ? `
                    <div class="pt-2 border-t border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                        <span class="font-bold ${chosen === item.correct ? 'text-emerald-400' : 'text-amber-300'}">
                            ${chosen === item.correct ? '✓ Verified:' : '✦ Note:'}
                        </span> ${item.explanation}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

function answerScienceQuiz(qIdx, oIdx) {
    scienceQuizAnswers[qIdx] = oIdx;
    renderScienceQuiz();
}

/* ========================================================= */
/* SEERAH MODULE (XML LOADER + MAP + TIMELINE)               */
/* ========================================================= */
let activeSeerahEra = 'all';
let activeMapPinId = null;

async function loadSeerahXML(url = './seerah.xml') {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xmlText = await res.text();
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Invalid XML in seerah.xml');

    const xmlPins = Array.from(doc.querySelectorAll('mapPins > pin')).map(el => ({
        id: el.getAttribute('id') || '',
        name: el.getAttribute('name') || '',
        arabic: el.getAttribute('arabic') || '',
        x: Number(el.getAttribute('x') || 320),
        y: Number(el.getAttribute('y') || 240),
        color: el.getAttribute('color') || '#FBBF24',
        eras: (el.getAttribute('eras') || '').split(',').map(s => s.trim()).filter(Boolean),
        labelOffset: {
            dx: Number(el.getAttribute('dx') || 8),
            dy: Number(el.getAttribute('dy') || 4)
        },
        desc: el.querySelector('description')?.textContent?.trim() || ''
    }));

    const xmlMilestones = Array.from(doc.querySelectorAll('milestones > milestone')).map((el, i) => ({
        stop: el.getAttribute('stop') || String(i + 1),
        era: el.getAttribute('era') || 'makkah',
        pinId: el.getAttribute('pinId') || '',
        date: el.getAttribute('date') || '',
        title: el.querySelector('title')?.textContent?.trim() || '',
        location: el.querySelector('location')?.textContent?.trim() || '',
        summary: el.querySelector('summary')?.textContent?.trim() || '',
        ref: el.querySelector('ref')?.textContent?.trim() || '',
        sourceDetail: {
            category: el.querySelector('ref')?.getAttribute('category') || 'Classical Source',
            citation: el.querySelector('sourceDetail > citation')?.textContent?.trim() || '',
            note: el.querySelector('sourceDetail > note')?.textContent?.trim() || ''
        },
        arabicStudy: {
            arabic: el.querySelector('arabicStudy > arabic')?.textContent?.trim() || '',
            meaning: el.querySelector('arabicStudy > meaning')?.textContent?.trim() || '',
            roots: Array.from(el.querySelectorAll('arabicStudy > roots > root')).map(r => ({
                word: r.getAttribute('word') || '',
                root: r.getAttribute('root') || '',
                meaning: r.getAttribute('meaning') || ''
            }))
        }
    }));

    if (xmlPins.length) seerahMapPins = xmlPins;
    if (xmlMilestones.length) seerahMilestones = xmlMilestones;
}

function toggleSourceReference(stopId) {
    const panel = document.getElementById(`ref-panel-${stopId}`);
    const btnLabel = document.getElementById(`ref-btn-label-${stopId}`);
    if (!panel) return;
    const isHidden = panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !isHidden);
    if (btnLabel) btnLabel.textContent = isHidden ? 'Hide Source ▴' : 'Source Reference ▾';
}

function openArabicStudy(stopId) {
    const item = seerahMilestones.find(m => String(m.stop) === String(stopId));
    const modal = document.getElementById('arabic-study-modal');
    if (!item || !modal) return;

    const study = item.arabicStudy || { arabic: '', meaning: '', roots: [] };
    const detail = item.sourceDetail || { citation: item.ref || '', note: '' };

    document.getElementById('study-modal-tag').textContent = `Milestone #${item.stop} • ${item.date}`;
    document.getElementById('study-modal-title').textContent = item.title;
    document.getElementById('study-modal-source-label').textContent = item.ref;
    document.getElementById('study-modal-arabic').textContent = study.arabic;
    document.getElementById('study-modal-meaning').textContent = study.meaning;
    document.getElementById('study-modal-note').textContent = `${detail.citation} — ${detail.note}`;

    document.getElementById('study-modal-roots').innerHTML = (study.roots || []).map(r => `
        <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3 flex items-center justify-between gap-3">
            <div class="space-y-0.5">
                <div class="text-xs font-bold text-gold-400">Root: ${r.root}</div>
                <div class="text-xs text-slate-300 leading-relaxed">${r.meaning}</div>
            </div>
            <span class="font-arabic text-2xl text-white shrink-0" dir="rtl">${r.word}</span>
        </div>
    `).join('');

    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function renderSeerahTimeline() {
    const container = document.getElementById('seerah-timeline-list');
    if (!container) return;

    const filtered = seerahMilestones.filter(item => {
        const eraOk = activeSeerahEra === 'all' || item.era === activeSeerahEra;
        const pinOk = !activeMapPinId || item.pinId === activeMapPinId;
        return eraOk && pinOk;
    });

    const eraBadgeMap = {
        pre: { label: 'Pre-Prophethood', cls: 'bg-slate-800 text-slate-300 border-slate-700' },
        makkah: { label: 'Meccan Era', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
        madinah: { label: 'Medinan Era', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' }
    };

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="glass-panel rounded-2xl p-6 text-center space-y-3">
                <p class="text-sm text-slate-300">No milestones match the active era or map pin filter yet.</p>
                <button type="button" onclick="filterSeerah('all'); selectMapPin(null);" class="px-4 py-2 rounded-xl bg-gold-400 text-slate-950 font-bold text-xs">
                    Reset All Filters
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(item => {
        const badge = eraBadgeMap[item.era] || eraBadgeMap.makkah;
        const detail = item.sourceDetail || { category: 'Source', citation: item.ref || '', note: '' };
        return `
            <article class="glass-panel rounded-2xl p-5 border-slate-800/90 hover:border-gold-500/40 transition-colors space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                        <span class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gold-500/15 border border-gold-500/35 text-xs font-bold text-gold-400">
                            ${item.stop}
                        </span>
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.cls}">
                            ${badge.label}
                        </span>
                    </div>
                    <span class="text-xs font-medium text-gold-400">${item.date}</span>
                </div>

                <div>
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span class="text-xs text-emerald-400 font-medium">📍 ${item.location}</span>
                        <div class="flex items-center gap-3">
                            <button type="button" onclick="openArabicStudy('${item.stop}')" class="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-2">
                                Study Arabic ✦
                            </button>
                            <button type="button" onclick="selectMapPin('${item.pinId}', true)" class="text-[11px] font-semibold text-gold-400 hover:text-amber-300 underline underline-offset-2">
                                Locate on Map ↑
                            </button>
                        </div>
                    </div>
                    <h3 class="text-base sm:text-lg font-bold text-white leading-snug">${item.title}</h3>
                    <p class="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">${item.summary}</p>
                </div>

                <div class="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                    <span class="text-slate-200 font-medium truncate">${item.ref}</span>
                    <button type="button" onclick="toggleSourceReference('${item.stop}')" class="shrink-0 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-gold-500/30 text-gold-400 font-semibold transition-colors">
                        <span id="ref-btn-label-${item.stop}">Source Reference ▾</span>
                    </button>
                </div>

                <div id="ref-panel-${item.stop}" class="hidden rounded-xl bg-slate-950/80 border border-gold-500/25 p-3.5 space-y-1.5 text-xs">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">${detail.category}</span>
                        <span class="text-[10px] text-slate-400">Stop #${item.stop}</span>
                    </div>
                    <p class="text-slate-200 font-medium leading-relaxed">${detail.citation}</p>
                    <p class="text-slate-400 leading-relaxed">${detail.note}</p>
                </div>
            </article>
        `;
    }).join('');
}

function renderMapPins() {
    const layer = document.getElementById('map-pins-layer');
    if (!layer) return;

    layer.innerHTML = seerahMapPins.map(pin => {
        const isEraMatch = activeSeerahEra === 'all' || (pin.eras && pin.eras.includes(activeSeerahEra));
        const isSelected = activeMapPinId === pin.id;
        const opacity = isEraMatch ? '1' : '0.25';
        const r = isSelected ? 7.5 : 5.5;
        const dx = pin.labelOffset?.dx ?? 8;
        const dy = pin.labelOffset?.dy ?? 4;

        return `
            <g class="cursor-pointer transition-opacity" style="opacity: ${opacity}" onclick="selectMapPin('${pin.id}')">
                ${isSelected ? `<circle cx="${pin.x}" cy="${pin.y}" r="12" fill="none" stroke="${pin.color}" stroke-width="2" />` : ''}
                <circle cx="${pin.x}" cy="${pin.y}" r="14" fill="transparent" />
                <circle cx="${pin.x}" cy="${pin.y}" r="${r}" fill="${pin.color}" stroke="#070B14" stroke-width="2" />
                <text x="${pin.x + dx}" y="${pin.y + dy}"
                      fill="${isSelected ? '#FBBF24' : '#E2E8F0'}"
                      font-size="${isSelected ? '12' : '10.5'}"
                      font-weight="${isSelected ? '700' : '600'}"
                      style="text-shadow: 0 1px 4px rgba(0,0,0,0.95);">
                    ${pin.name}
                </text>
            </g>
        `;
    }).join('');
}

function updateMapInspector() {
    const badge = document.getElementById('inspector-badge');
    const arabic = document.getElementById('inspector-arabic');
    const title = document.getElementById('inspector-title');
    const desc = document.getElementById('inspector-desc');
    const resetBtn = document.getElementById('inspector-reset-btn');
    const clearTopBtn = document.getElementById('clear-map-pin-btn');
    if (!badge || !arabic || !title || !desc) return;

    if (!activeMapPinId) {
        badge.textContent = 'Map Explorer';
        arabic.textContent = 'مَكَّة وَالمَدِينَة';
        title.textContent = 'Tap any pin on the map to filter milestones by location';
        desc.textContent = 'Explore 13 key geographic stops across Makkah, Madinah, Badr, Uhud, Hudaybiyyah, Khaybar, Tabuk, Jerusalem, and Abyssinia.';
        resetBtn?.classList.add('hidden');
        clearTopBtn?.classList.add('hidden');
        return;
    }

    const pin = seerahMapPins.find(p => p.id === activeMapPinId);
    if (!pin) return;

    const count = seerahMilestones.filter(m =>
        m.pinId === pin.id && (activeSeerahEra === 'all' || m.era === activeSeerahEra)
    ).length;

    badge.textContent = `${count} Milestone${count === 1 ? '' : 's'} Here`;
    arabic.textContent = pin.arabic;
    title.textContent = pin.name;
    desc.textContent = pin.desc;
    resetBtn?.classList.remove('hidden');
    clearTopBtn?.classList.remove('hidden');
}

function selectMapPin(pinId, scrollToMap = false) {
    activeMapPinId = (activeMapPinId === pinId && !scrollToMap) ? null : pinId;
    renderMapPins();
    updateMapInspector();
    renderSeerahTimeline();

    if (scrollToMap) {
        document.getElementById('seerah-map-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function filterSeerah(era) {
    activeSeerahEra = era;
    renderMapPins();
    updateMapInspector();
    renderSeerahTimeline();

    document.querySelectorAll('.seerah-filter-btn').forEach(btn => {
        const active = btn.dataset.seerahFilter === era;
        btn.className = active
            ? 'seerah-filter-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gold-400 text-slate-950 transition-colors'
            : 'seerah-filter-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40 transition-colors';
    });
}

/* ========================================================= */
/* SLIDER & NAVIGATION ROUTING                               */
/* ========================================================= */
const track = document.getElementById('islamicSliderTrack');
const dotsContainer = document.getElementById('islamicSliderDots');

if (track && dotsContainer) {
    const cards = Array.from(track.children);
    cards.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Go to card ${idx + 1}`);
        dot.className = 'h-2 rounded-full transition-all duration-300 ' + (idx === 0 ? 'w-6 bg-gold-400' : 'w-2 bg-slate-700 hover:bg-slate-500');
        dot.addEventListener('click', () => {
            cards[idx].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        });
        dotsContainer.appendChild(dot);
    });

    const updateDots = () => {
        const trackCenter = track.scrollLeft + track.clientWidth / 2;
        let activeIdx = 0;
        let minDist = Infinity;

        cards.forEach((card, idx) => {
            const cardCenter = card.offsetLeft + card.clientWidth / 2;
            const dist = Math.abs(trackCenter - cardCenter);
            if (dist < minDist) {
                minDist = dist;
                activeIdx = idx;
            }
        });

        Array.from(dotsContainer.children).forEach((dot, idx) => {
            dot.className = 'h-2 rounded-full transition-all duration-300 ' + (idx === activeIdx ? 'w-6 bg-gold-400' : 'w-2 bg-slate-700 hover:bg-slate-500');
        });
    };

    track.addEventListener('scroll', updateDots, { passive: true });
    window.addEventListener('resize', updateDots);
}

function switchView(viewName) {
    const views = {
        academy: document.getElementById('bayt-al-hikmah-main'),
        seerah: document.getElementById('seerah-view'),
        aqeedah: document.getElementById('aqeedah-view'),
        anbiya: document.getElementById('anbiya-view'),
        dalail: document.getElementById('dalail-nubuwwah-view'),
        science: document.getElementById('science-hub-view'),
        tamkeen: document.getElementById('al-tamkeen-view')
    };

    Object.values(views).forEach(el => el?.classList.add('hidden'));
    const target = views[viewName] || views.academy;
    target?.classList.remove('hidden');

    const tabAcademy = document.getElementById('tab-academy');
    if (tabAcademy) {
        const isHome = !viewName || viewName === 'academy';
        tabAcademy.className = isHome
            ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-gold-500 text-slate-950 transition-colors shrink-0'
            : 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-slate-200 border border-slate-700 hover:border-gold-500/50 transition-colors shrink-0';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ========================================================= */
/* AL-TAMKEEN MODULE (XML-BACKED)                            */
/* ========================================================= */
let tamkeenPillarsData = [];
let tamkeenChecklistItems = [];
let tamkeenQuizQuestions = [];
let activeTamkeenPillarKey = 'knowledge';
let tamkeenQuizAnswers = {};

async function loadTamkeenXML(url = './tamkeen.xml') {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xmlText = await res.text();
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Invalid XML in tamkeen.xml');

    tamkeenPillarsData = Array.from(doc.querySelectorAll('pillars > pillar')).map(el => ({
        key: el.getAttribute('key') || '',
        badge: el.getAttribute('badge') || '',
        tabLabel: el.getAttribute('tabLabel') || '',
        title: el.querySelector('title')?.textContent?.trim() || '',
        arabicTitle: el.querySelector('arabicTitle')?.textContent?.trim() || '',
        summary: el.querySelector('summary')?.textContent?.trim() || '',
        practices: Array.from(el.querySelectorAll('practices > item')).map(item => ({
            tag: item.querySelector('tag')?.textContent?.trim() || '',
            heading: item.querySelector('heading')?.textContent?.trim() || '',
            detail: item.querySelector('detail')?.textContent?.trim() || '',
            ref: item.querySelector('ref')?.textContent?.trim() || ''
        })),
        anchor: {
            arabic: el.querySelector('arabicAnchor > arabic')?.textContent?.trim() || '',
            ref: el.querySelector('arabicAnchor > ref')?.textContent?.trim() || '',
            translation: el.querySelector('arabicAnchor > translation')?.textContent?.trim() || '',
            roots: Array.from(el.querySelectorAll('arabicAnchor > roots > root')).map(r => ({
                word: r.getAttribute('word') || '',
                root: r.getAttribute('root') || '',
                meaning: r.getAttribute('meaning') || ''
            }))
        }
    }));

    tamkeenChecklistItems = Array.from(doc.querySelectorAll('checklist > item')).map((el, idx) => ({
        id: el.getAttribute('id') || `chk-${idx + 1}`,
        text: el.textContent.trim()
    }));

    tamkeenQuizQuestions = Array.from(doc.querySelectorAll('quiz > question')).map(q => ({
        q: q.querySelector('prompt')?.textContent?.trim() || '',
        options: Array.from(q.querySelectorAll('option')).map(o => o.textContent.trim()),
        correct: Number(q.getAttribute('correct') || 0),
        explanation: q.querySelector('explanation')?.textContent?.trim() || ''
    }));
}

function renderTamkeenPillarTabs() {
    const container = document.getElementById('tamkeen-pillar-tabs');
    if (!container || !tamkeenPillarsData.length) return;

    container.innerHTML = tamkeenPillarsData.map(p => {
        const isActive = p.key === activeTamkeenPillarKey;
        return `
            <button type="button" onclick="selectTamkeenPillar('${p.key}')"
                class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${isActive
                    ? 'bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-emerald-500/40'}">
                ${p.tabLabel}
            </button>
        `;
    }).join('');
}

function renderTamkeenPillarDetail() {
    const box = document.getElementById('tamkeen-pillar-detail');
    if (!box || !tamkeenPillarsData.length) return;

    const p = tamkeenPillarsData.find(item => item.key === activeTamkeenPillarKey) || tamkeenPillarsData[0];

    box.innerHTML = `
        <article class="glass-panel rounded-2xl p-5 sm:p-6 border-emerald-500/35 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                    <span class="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">${p.badge}</span>
                    <h2 class="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">${p.title}</h2>
                </div>
                <span class="font-arabic text-2xl sm:text-3xl text-emerald-400" dir="rtl">${p.arabicTitle}</span>
            </div>

            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${p.summary}</p>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                ${p.practices.map(pr => `
                    <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col justify-between space-y-2.5">
                        <div class="space-y-1.5">
                            <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">${pr.tag}</span>
                            <h3 class="text-sm font-bold text-white leading-snug">${pr.heading}</h3>
                            <p class="text-xs text-slate-300 leading-relaxed">${pr.detail}</p>
                        </div>
                        <div class="pt-2 border-t border-slate-800/80 text-[11px] font-medium text-gold-400">
                            ${pr.ref}
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="rounded-2xl bg-slate-950/90 border border-emerald-500/30 p-4 sm:p-5 space-y-3">
                <div class="flex items-center justify-between text-[11px]">
                    <span class="font-bold uppercase tracking-wider text-emerald-400">Scriptural Anchor • ${p.anchor.ref}</span>
                    <span class="font-arabic text-sm text-emerald-400">المِرْجِعُ القُرْآنِيّ</span>
                </div>
                <p class="font-arabic text-xl sm:text-2xl text-white leading-loose text-right" dir="rtl">${p.anchor.arabic}</p>
                <p class="text-xs sm:text-sm text-slate-300 italic pt-2 border-t border-slate-800/90">"${p.anchor.translation}"</p>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    ${p.anchor.roots.map(r => `
                        <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3 flex items-center justify-between gap-3">
                            <div>
                                <div class="text-xs font-bold text-emerald-400">Root: ${r.root}</div>
                                <div class="text-xs text-slate-300">${r.meaning}</div>
                            </div>
                            <span class="font-arabic text-xl text-white shrink-0" dir="rtl">${r.word}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </article>
    `;
}

function selectTamkeenPillar(pillarKey) {
    activeTamkeenPillarKey = pillarKey;
    renderTamkeenPillarTabs();
    renderTamkeenPillarDetail();
}

function renderTamkeenChecklist() {
    const container = document.getElementById('tamkeen-checklist-container');
    if (!container || !tamkeenChecklistItems.length) return;

    const saved = JSON.parse(localStorage.getItem('tamkeen_chk_state') || '{}');

    container.innerHTML = tamkeenChecklistItems.map(item => `
        <label class="flex items-center gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-colors cursor-pointer">
            <input type="checkbox" data-chk-id="${item.id}" ${saved[item.id] ? 'checked' : ''} onchange="updateTamkeenChecklist()" class="tamkeen-chk w-4 h-4 accent-emerald-400 shrink-0">
            <span class="text-slate-200">${item.text}</span>
        </label>
    `).join('');

    updateTamkeenChecklist();
}

function updateTamkeenChecklist() {
    const boxes = Array.from(document.querySelectorAll('.tamkeen-chk'));
    const state = {};
    let checkedCount = 0;

    boxes.forEach(b => {
        if (b.checked) {
            checkedCount++;
            if (b.dataset.chkId) state[b.dataset.chkId] = true;
        }
    });

    try {
        localStorage.setItem('tamkeen_chk_state', JSON.stringify(state));
    } catch (_) {}

    const counter = document.getElementById('tamkeen-check-counter');
    if (counter) counter.textContent = `${checkedCount} / ${boxes.length} Checked`;
}

function renderTamkeenQuiz() {
    const container = document.getElementById('tamkeen-quiz-container');
    const scoreBadge = document.getElementById('tamkeen-quiz-score');
    if (!container || !tamkeenQuizQuestions.length) return;

    let correctCount = 0;
    Object.keys(tamkeenQuizAnswers).forEach(k => {
        const idx = Number(k);
        if (tamkeenQuizAnswers[idx] === tamkeenQuizQuestions[idx].correct) correctCount++;
    });

    if (scoreBadge) {
        const answered = Object.keys(tamkeenQuizAnswers).length;
        scoreBadge.textContent = answered > 0 ? `Score: ${correctCount} / ${tamkeenQuizQuestions.length}` : 'Interactive Drill';
    }

    container.innerHTML = tamkeenQuizQuestions.map((item, qIdx) => {
        const chosen = tamkeenQuizAnswers[qIdx];
        const hasAnswered = chosen !== undefined;
        return `
            <div class="rounded-xl bg-slate-900/85 border border-slate-800 p-4 flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Question 0${qIdx + 1}</span>
                    <p class="text-xs sm:text-sm font-semibold text-white leading-snug">${item.q}</p>
                    <div class="space-y-1.5 pt-1">
                        ${item.options.map((opt, oIdx) => {
                            let btnStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-emerald-500/40';
                            if (hasAnswered) {
                                if (oIdx === item.correct) btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold';
                                else if (oIdx === chosen) btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-200';
                                else btnStyle = 'bg-slate-950/60 border-slate-800/60 text-slate-500';
                            }
                            return `
                                <button type="button" onclick="answerTamkeenQuiz(${qIdx}, ${oIdx})"
                                    class="w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${btnStyle}">
                                    ${opt}
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
                ${hasAnswered ? `
                    <div class="pt-2 border-t border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                        <span class="font-bold ${chosen === item.correct ? 'text-emerald-400' : 'text-amber-300'}">
                            ${chosen === item.correct ? '✓ Verified:' : '✦ Note:'}
                        </span> ${item.explanation}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

function answerTamkeenQuiz(qIdx, oIdx) {
    tamkeenQuizAnswers[qIdx] = oIdx;
    renderTamkeenQuiz();
}

window.addEventListener('scroll', () => {
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    bar.style.width = `${pct}%`;
}, { passive: true });

/* ========================================================= */
/* ANBIYA MODULE                                             */
/* ========================================================= */
let activeProphetId = 'ibrahim';
let anbiyaQuizAnswers = {};
let activeDeepDiveProphetKey = 'ibrahim';
let activeDeepDiveArcIdx = 0;

function renderAnbiyaModule() {
    const pillsContainer = document.getElementById('anbiya-heaven-pills');
    const detailContainer = document.getElementById('anbiya-prophet-detail');
    if (!pillsContainer || !detailContainer || !mirajProphetsData.length) return;

    pillsContainer.innerHTML = mirajProphetsData.map(p => {
        const isActive = p.id === activeProphetId;
        return `
            <button type="button" onclick="selectMirajProphet('${p.id}')"
                class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${isActive
                    ? 'bg-gold-400 text-slate-950 shadow-md shadow-gold-500/20'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40'}">
                ${p.heaven} • ${p.name.replace('Prophet ', '')} (${p.mentionsCount}×)
            </button>
        `;
    }).join('');

    const p = mirajProphetsData.find(item => item.id === activeProphetId) || mirajProphetsData[0];
    detailContainer.innerHTML = `
        <div class="glass-panel rounded-2xl p-5 sm:p-6 border-gold-500/30 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-gold-500/15 text-gold-400 border border-gold-500/35">${p.heaven} • ${p.heavenAr}</span>
                <span class="font-arabic text-2xl sm:text-3xl text-gold-400" dir="rtl">${p.arabicName}</span>
            </div>
            <h2 class="font-serif text-xl sm:text-2xl font-bold text-white">${p.name}</h2>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${p.role}</p>
        </div>
    `;
}

function selectMirajProphet(prophetId) {
    activeProphetId = prophetId;
    renderAnbiyaModule();
    if (deepDiveProphetsArcs[prophetId]) selectDeepDiveProphet(prophetId);
}

function renderDeepDiveProphetTabs() {
    const container = document.getElementById('deepdive-prophet-tabs');
    if (!container) return;
    const entries = Object.entries(deepDiveProphetsArcs);
    container.innerHTML = entries.map(([key, cfg]) => {
        const isActive = key === activeDeepDiveProphetKey;
        return `
            <button type="button" onclick="selectDeepDiveProphet('${key}')"
                class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${isActive
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-emerald-500/40'}">
                ${cfg.tabLabel}
            </button>
        `;
    }).join('');
}

function selectDeepDiveProphet(key) {
    if (!deepDiveProphetsArcs[key]) return;
    activeDeepDiveProphetKey = key;
    activeDeepDiveArcIdx = 0;
    renderDeepDiveProphetTabs();
    renderIbrahimArcs();
}

function renderIbrahimArcs() {
    const tabsEl = document.getElementById('ibrahim-arc-tabs');
    const contentEl = document.getElementById('ibrahim-arc-content');
    const cfg = deepDiveProphetsArcs[activeDeepDiveProphetKey];
    if (!tabsEl || !contentEl || !cfg || !cfg.arcs?.length) return;

    tabsEl.innerHTML = cfg.arcs.map((arc, idx) => {
        const isActive = idx === activeDeepDiveArcIdx;
        return `
            <button type="button" onclick="selectIbrahimArc(${idx})"
                class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${isActive
                    ? 'bg-gold-400 text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40'}">
                ${arc.label}
            </button>
        `;
    }).join('');

    const arc = cfg.arcs[activeDeepDiveArcIdx] || cfg.arcs[0];
    contentEl.innerHTML = (arc.verses || []).map(v => `
        <article class="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-2">
            <span class="text-xs font-mono font-bold text-gold-400">Āyah ${v.ayah}</span>
            <p class="font-arabic text-xl text-white text-right" dir="rtl">${v.arabic}</p>
            <p class="text-xs text-slate-300">"${v.context}"</p>
        </article>
    `).join('');
}

function selectIbrahimArc(arcIdx) {
    activeDeepDiveArcIdx = typeof arcIdx === 'number' ? arcIdx : 0;
    renderIbrahimArcs();
}

function renderAnbiyaQuiz() {
    const container = document.getElementById('anbiya-quiz-container');
    const scoreBadge = document.getElementById('anbiya-quiz-score');
    if (!container || !anbiyaQuizQuestions.length) return;

    let correctCount = 0;
    Object.keys(anbiyaQuizAnswers).forEach(k => {
        const idx = Number(k);
        if (anbiyaQuizAnswers[idx] === anbiyaQuizQuestions[idx].correct) correctCount++;
    });
    if (scoreBadge) {
        const answered = Object.keys(anbiyaQuizAnswers).length;
        scoreBadge.textContent = answered > 0 ? `Score: ${correctCount} / ${anbiyaQuizQuestions.length}` : 'Interactive Drill';
    }

    container.innerHTML = anbiyaQuizQuestions.map((item, qIdx) => {
        const chosen = anbiyaQuizAnswers[qIdx];
        const hasAnswered = chosen !== undefined;
        return `
            <div class="rounded-xl bg-slate-900/85 border border-slate-800 p-4 space-y-2.5">
                <p class="text-xs sm:text-sm font-semibold text-white">${item.q}</p>
                <div class="space-y-1.5">
                    ${item.options.map((opt, oIdx) => {
                        let btnStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-gold-500/40';
                        if (hasAnswered) {
                            if (oIdx === item.correct) btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold';
                            else if (oIdx === chosen) btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-200';
                        }
                        return `<button type="button" onclick="answerAnbiyaQuiz(${qIdx}, ${oIdx})" class="w-full text-left px-3 py-2 rounded-lg border text-xs ${btnStyle}">${opt}</button>`;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function answerAnbiyaQuiz(qIdx, oIdx) {
    anbiyaQuizAnswers[qIdx] = oIdx;
    renderAnbiyaQuiz();
}

/* ========================================================= */
/* AQEEDAH MODULE                                            */
/* ========================================================= */
let activeAqeedahSchoolId = 'ashari';
let aqeedahQuizAnswers = {};

function renderAqeedahSchoolPills() {
    const container = document.getElementById('aqeedah-school-pills');
    if (!container || !aqeedahSchoolsData.length) return;

    container.innerHTML = aqeedahSchoolsData.map(s => {
        const isActive = s.id === activeAqeedahSchoolId;
        return `
            <button type="button" onclick="selectAqeedahSchool('${s.id}')"
                class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${isActive
                    ? 'bg-gold-400 text-slate-950 shadow-md shadow-gold-500/20'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40'}">
                ${s.name.replace('The ', '')}
            </button>
        `;
    }).join('');
}

function renderAqeedahSchoolDetail() {
    const box = document.getElementById('aqeedah-school-detail');
    if (!box || !aqeedahSchoolsData.length) return;

    const s = aqeedahSchoolsData.find(item => item.id === activeAqeedahSchoolId) || aqeedahSchoolsData[0];

    box.innerHTML = `
        <article class="glass-panel rounded-2xl p-5 sm:p-6 border-gold-500/35 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                    <span class="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-400">${s.badge}</span>
                    <h2 class="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">${s.name}</h2>
                    <p class="text-xs sm:text-sm font-medium text-amber-300">${s.subtitle}</p>
                </div>
                <span class="font-arabic text-2xl sm:text-3xl text-gold-400" dir="rtl">${s.arabic}</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-gold-400">Founder / Key Figure</div>
                    <p class="text-slate-200 leading-relaxed font-medium">${s.founder}</p>
                </div>
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Origin / Birthplace</div>
                    <p class="text-slate-200 leading-relaxed font-medium">${s.origin}</p>
                </div>
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Geographic Spread Today</div>
                    <p class="text-slate-300 leading-relaxed">${s.spread}</p>
                </div>
            </div>

            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${s.intro}</p>

            <div class="space-y-2.5">
                <div class="text-xs font-bold uppercase tracking-wider text-gold-400">Distinguishing Methodology &amp; Aspects</div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    ${(s.aspects || []).map((a, idx) => `
                        <div class="rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-1.5">
                            <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">0${idx + 1} • Aspect</span>
                            <h3 class="text-sm font-bold text-white">${a.title}</h3>
                            <p class="text-xs text-slate-300 leading-relaxed">${a.body}</p>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="space-y-2.5 pt-2 border-t border-slate-800/80">
                <div class="text-xs font-bold uppercase tracking-wider text-emerald-400">Key Terminologies &amp; Roots</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    ${(s.terms || []).map(t => `
                        <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3 space-y-1">
                            <div class="flex items-center justify-between gap-2">
                                <span class="text-xs font-bold text-gold-400">${t.term}</span>
                                <span class="font-arabic text-lg text-white" dir="rtl">${t.ar}</span>
                            </div>
                            <div class="text-[10px] font-semibold text-emerald-400">Root: ${t.root}</div>
                            <p class="text-[11px] text-slate-300 leading-relaxed">${t.desc}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        </article>
    `;
}

function selectAqeedahSchool(schoolId) {
    activeAqeedahSchoolId = schoolId;
    renderAqeedahSchoolPills();
    renderAqeedahSchoolDetail();
}

function renderAqeedahQuiz() {
    const container = document.getElementById('aqeedah-quiz-container');
    const scoreBadge = document.getElementById('aqeedah-quiz-score');
    if (!container || !aqeedahQuizQuestions.length) return;

    let correctCount = 0;
    Object.keys(aqeedahQuizAnswers).forEach(k => {
        const idx = Number(k);
        if (aqeedahQuizAnswers[idx] === aqeedahQuizQuestions[idx].correct) correctCount++;
    });

    if (scoreBadge) {
        const answered = Object.keys(aqeedahQuizAnswers).length;
        scoreBadge.textContent = answered > 0 ? `Score: ${correctCount} / ${aqeedahQuizQuestions.length}` : 'Interactive Drill';
    }

    container.innerHTML = aqeedahQuizQuestions.map((item, qIdx) => {
        const chosen = aqeedahQuizAnswers[qIdx];
        const hasAnswered = chosen !== undefined;
        return `
            <div class="rounded-xl bg-slate-900/85 border border-slate-800 p-4 flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Question 0${qIdx + 1}</span>
                    <p class="text-xs sm:text-sm font-semibold text-white leading-snug">${item.q}</p>
                    <div class="space-y-1.5 pt-1">
                        ${item.options.map((opt, oIdx) => {
                            let btnStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-gold-500/40';
                            if (hasAnswered) {
                                if (oIdx === item.correct) btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold';
                                else if (oIdx === chosen) btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-200';
                                else btnStyle = 'bg-slate-950/60 border-slate-800/60 text-slate-500';
                            }
                            return `
                                <button type="button" onclick="answerAqeedahQuiz(${qIdx}, ${oIdx})"
                                    class="w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${btnStyle}">
                                    ${opt}
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
                ${hasAnswered ? `
                    <div class="pt-2 border-t border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                        <span class="font-bold ${chosen === item.correct ? 'text-emerald-400' : 'text-amber-300'}">
                            ${chosen === item.correct ? '✓ Verified:' : '✦ Note:'}
                        </span> ${item.explanation}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

function answerAqeedahQuiz(qIdx, oIdx) {
    aqeedahQuizAnswers[qIdx] = oIdx;
    renderAqeedahQuiz();
}

/* ========================================================= */
/* DALĀ'IL AL-NUBUWWAH MODULE (XML-BACKED)                   */
/* ========================================================= */
let dalailUnitsData = [];
let dalailQuizQuestions = [];
let activeDalailUnitIdx = 0;
let dalailQuizAnswers = {};

async function loadDalailXML(url = './dalail.xml') {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xmlText = await res.text();
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Invalid XML in dalail.xml');

    dalailUnitsData = Array.from(doc.querySelectorAll('units > unit')).map(el => ({
        index: Number(el.getAttribute('index') || 0),
        number: el.getAttribute('number') || '1',
        badge: el.getAttribute('badge') || '',
        shortTitle: el.getAttribute('shortTitle') || '',
        title: el.querySelector('title')?.textContent?.trim() || '',
        arabicTitle: el.querySelector('arabicTitle')?.textContent?.trim() || '',
        summary: el.querySelector('summary')?.textContent?.trim() || '',
        evidence: Array.from(el.querySelectorAll('evidence > item')).map(item => ({
            tag: item.querySelector('tag')?.textContent?.trim() || '',
            heading: item.querySelector('heading')?.textContent?.trim() || '',
            detail: item.querySelector('detail')?.textContent?.trim() || '',
            ref: item.querySelector('ref')?.textContent?.trim() || ''
        })),
        anchor: {
            arabic: el.querySelector('arabicAnchor > arabic')?.textContent?.trim() || '',
            ref: el.querySelector('arabicAnchor > ref')?.textContent?.trim() || '',
            translation: el.querySelector('arabicAnchor > translation')?.textContent?.trim() || '',
            roots: Array.from(el.querySelectorAll('arabicAnchor > roots > root')).map(r => ({
                word: r.getAttribute('word') || '',
                root: r.getAttribute('root') || '',
                meaning: r.getAttribute('meaning') || ''
            }))
        }
    }));

    if (dalailUnitsData.length) {
        dalailUnitTitles = dalailUnitsData.map(u => u.shortTitle || u.title);
    }

    dalailQuizQuestions = Array.from(doc.querySelectorAll('quiz > question')).map(q => ({
        q: q.querySelector('prompt')?.textContent?.trim() || '',
        options: Array.from(q.querySelectorAll('option')).map(o => o.textContent.trim()),
        correct: Number(q.getAttribute('correct') || 0),
        explanation: q.querySelector('explanation')?.textContent?.trim() || ''
    }));
}

function renderDalailUnit() {
    const box = document.getElementById('dalail-unit-detail');
    const label = document.getElementById('dalail-unit-label');
    if (!box || !dalailUnitsData.length) return;

    const unit = dalailUnitsData[activeDalailUnitIdx] || dalailUnitsData[0];
    if (label) label.textContent = unit.shortTitle || dalailUnitTitles[activeDalailUnitIdx] || unit.title;

    document.querySelectorAll('[data-dalail-btn]').forEach(btn => {
        const isActive = Number(btn.dataset.dalailBtn) === activeDalailUnitIdx;
        btn.className = isActive
            ? 'dalail-tier-btn shrink-0 w-9 h-9 rounded-full text-xs font-bold bg-gold-400 text-slate-950 shadow-md shadow-gold-500/25 transition-all'
            : 'dalail-tier-btn shrink-0 w-9 h-9 rounded-full text-xs font-bold bg-slate-900 text-slate-400 border border-slate-800 hover:border-gold-500/40 transition-all';
    });

    box.innerHTML = `
        <article class="glass-panel rounded-2xl p-5 sm:p-6 border-gold-500/35 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                    <span class="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-400">${unit.badge}</span>
                    <h2 class="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">${unit.title}</h2>
                </div>
                <span class="font-arabic text-2xl sm:text-3xl text-gold-400" dir="rtl">${unit.arabicTitle}</span>
            </div>

            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${unit.summary}</p>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                ${unit.evidence.map(ev => `
                    <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col justify-between space-y-2.5">
                        <div class="space-y-1.5">
                            <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">${ev.tag}</span>
                            <h3 class="text-sm font-bold text-white leading-snug">${ev.heading}</h3>
                            <p class="text-xs text-slate-300 leading-relaxed">${ev.detail}</p>
                        </div>
                        <div class="pt-2 border-t border-slate-800/80 text-[11px] font-medium text-gold-400">
                            ${ev.ref}
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="rounded-2xl bg-slate-950/90 border border-gold-500/30 p-4 sm:p-5 space-y-3">
                <div class="flex items-center justify-between text-[11px]">
                    <span class="font-bold uppercase tracking-wider text-gold-400">Scriptural Anchor • ${unit.anchor.ref}</span>
                    <span class="font-arabic text-sm text-gold-400">الدَّلِيلُ النَّقْلِيّ</span>
                </div>
                <p class="font-arabic text-xl sm:text-2xl text-white leading-loose text-right" dir="rtl">${unit.anchor.arabic}</p>
                <p class="text-xs sm:text-sm text-slate-300 italic pt-2 border-t border-slate-800/90">"${unit.anchor.translation}"</p>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    ${unit.anchor.roots.map(r => `
                        <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3 flex items-center justify-between gap-3">
                            <div>
                                <div class="text-xs font-bold text-gold-400">Root: ${r.root}</div>
                                <div class="text-xs text-slate-300">${r.meaning}</div>
                            </div>
                            <span class="font-arabic text-xl text-white shrink-0" dir="rtl">${r.word}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </article>
    `;
}

function selectDalailUnit(unitIndex) {
    activeDalailUnitIdx = Number(unitIndex) || 0;
    renderDalailUnit();
}

function renderDalailQuiz() {
    const container = document.getElementById('dalail-quiz-container');
    const scoreBadge = document.getElementById('dalail-quiz-score');
    if (!container || !dalailQuizQuestions.length) return;

    let correctCount = 0;
    Object.keys(dalailQuizAnswers).forEach(k => {
        const idx = Number(k);
        if (dalailQuizAnswers[idx] === dalailQuizQuestions[idx].correct) correctCount++;
    });

    if (scoreBadge) {
        const answered = Object.keys(dalailQuizAnswers).length;
        scoreBadge.textContent = answered > 0 ? `Score: ${correctCount} / ${dalailQuizQuestions.length}` : 'Interactive Drill';
    }

    container.innerHTML = dalailQuizQuestions.map((item, qIdx) => {
        const chosen = dalailQuizAnswers[qIdx];
        const hasAnswered = chosen !== undefined;
        return `
            <div class="rounded-xl bg-slate-900/85 border border-slate-800 p-4 flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Question 0${qIdx + 1}</span>
                    <p class="text-xs sm:text-sm font-semibold text-white leading-snug">${item.q}</p>
                    <div class="space-y-1.5 pt-1">
                        ${item.options.map((opt, oIdx) => {
                            let btnStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-gold-500/40';
                            if (hasAnswered) {
                                if (oIdx === item.correct) btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold';
                                else if (oIdx === chosen) btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-200';
                                else btnStyle = 'bg-slate-950/60 border-slate-800/60 text-slate-500';
                            }
                            return `
                                <button type="button" onclick="answerDalailQuiz(${qIdx}, ${oIdx})"
                                    class="w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${btnStyle}">
                                    ${opt}
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
                ${hasAnswered ? `
                    <div class="pt-2 border-t border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                        <span class="font-bold ${chosen === item.correct ? 'text-emerald-400' : 'text-amber-300'}">
                            ${chosen === item.correct ? '✓ Verified:' : '✦ Note:'}
                        </span> ${item.explanation}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

function answerDalailQuiz(qIdx, oIdx) {
    dalailQuizAnswers[qIdx] = oIdx;
    renderDalailQuiz();
}

/* ========================================================= */
/* EXPOSE GLOBAL HANDLERS & BOOTSTRAP                      */
/* ========================================================= */
Object.assign(window, {
    cycleLanguage,
    openCurriculumDetail,
    openWaqfModal,
    closeModal,
    selectOriginStage,
    selectScienceModule,
    answerScienceQuiz,
    toggleSourceReference,
    openArabicStudy,
    selectMapPin,
    filterSeerah,
    switchView,
    selectDalailUnit,
    answerDalailQuiz,
    selectTamkeenPillar,
    updateTamkeenChecklist,
    answerTamkeenQuiz,
    selectMirajProphet,
    selectDeepDiveProphet,
    selectIbrahimArc,
    selectAqeedahSchool,
    answerAqeedahQuiz,
    answerAnbiyaQuiz
});

async function bootstrap() {
    const [i18nMod, currMod, sciMod, seerahMod, dalailMod, anbiyaMod, aqeedahMod] = await Promise.all([
        tryLoadModule(`${BASE_URL}/i18n.js`),
        tryLoadModule(`${BASE_URL}/curriculum.js`),
        tryLoadModule(`${BASE_URL}/science.js`),
        tryLoadModule(`${BASE_URL}/seerah.js`),
        tryLoadModule(`${BASE_URL}/dalail.js`),
        tryLoadModule(`${BASE_URL}/anbiya.js`),
        tryLoadModule('./aqeedah.js')
    ]);

    if (i18nMod) {
        i18nStrings = i18nMod.i18nStrings || {};
        if (typeof i18nMod.cycleLanguage === 'function') {
            cycleLanguage = i18nMod.cycleLanguage;
            window.cycleLanguage = cycleLanguage;
        }
    }
    if (currMod?.curriculumSyllabi) curriculumSyllabi = currMod.curriculumSyllabi;
    if (sciMod?.humanOriginsStages) humanOriginsStages = sciMod.humanOriginsStages;
    if (seerahMod?.seerahMapPins) seerahMapPins = seerahMod.seerahMapPins;
    if (seerahMod?.seerahMilestones) seerahMilestones = seerahMod.seerahMilestones;
    if (dalailMod?.dalailUnitTitles) dalailUnitTitles = dalailMod.dalailUnitTitles;
    if (anbiyaMod) {
        mirajProphetsData = anbiyaMod.mirajProphetsData || [];
        ibrahimArcsData = anbiyaMod.ibrahimArcsData || [];
        anbiyaQuizQuestions = anbiyaMod.anbiyaQuizQuestions || [];
        deepDiveProphetsArcs = anbiyaMod.deepDiveProphetsArcs || {};
    }
    if (aqeedahMod) {
        aqeedahSchoolsData = aqeedahMod.aqeedahSchoolsData || [];
        aqeedahQuizQuestions = aqeedahMod.aqeedahQuizQuestions || [];
    }

    await Promise.all([
        loadSeerahXML('./seerah.xml').catch(err => {
            console.warn('Using JS fallback for Seerah data:', err.message || err);
        }),
        loadDalailXML('./dalail.xml').catch(err => {
            console.warn('Using fallback for Dalā\'il data:', err.message || err);
        }),
        loadScienceXML('./science.xml').catch(err => {
            console.warn('Using fallback for Science data:', err.message || err);
        }),
        loadTamkeenXML('./tamkeen.xml').catch(err => {
            console.warn('Using fallback for Al-Tamkeen data:', err.message || err);
        })
    ]);

    renderMapPins();
    updateMapInspector();
    renderSeerahTimeline();

    renderAqeedahSchoolPills();
    renderAqeedahSchoolDetail();
    renderAqeedahQuiz();

    renderDalailUnit();
    renderDalailQuiz();

    renderHumanOriginsStages();
    renderScienceAstronomy();
    renderScienceQuiz();

    renderTamkeenPillarTabs();
    renderTamkeenPillarDetail();
    renderTamkeenChecklist();
    renderTamkeenQuiz();

    renderAnbiyaModule();
    renderDeepDiveProphetTabs();
    renderIbrahimArcs();
    renderAnbiyaQuiz();
}

bootstrap();
