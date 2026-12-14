/* ========================================================= */
/* BAYT AL-HIKMAH — MODULAR APPLICATION ENGINE (ES MODULE)   */
/* ========================================================= */

import { i18nStrings, cycleLanguage } from 'https://bayt-al-hiqmah.github.io/Tamkeen/i18n.js';
import { curriculumSyllabi } from 'https://bayt-al-hiqmah.github.io/Tamkeen/curriculum.js';
import { humanOriginsStages } from 'https://bayt-al-hiqmah.github.io/Tamkeen/science.js';
import { seerahMapPins, seerahMilestones } from 'https://bayt-al-hiqmah.github.io/Tamkeen/seerah.js';
import { dalailUnitTitles } from 'https://bayt-al-hiqmah.github.io/Tamkeen/dalail.js';
import { mirajProphetsData, ibrahimArcsData, anbiyaQuizQuestions, deepDiveProphetsArcs } from 'https://bayt-al-hiqmah.github.io/Tamkeen/anbiya.js';
import { aqeedahSchoolsData, aqeedahQuizQuestions } from 'https://bayt-al-hiqmah.github.io/Tamkeen/aqeedah.js';

/* ========================================================= */
/* TIER 3 -> TIER 2: XML LOADER FOR SEERAH (NO EXTRA .JS)     */
/* ========================================================= */
let seerahPinsData = seerahMapPins;
let seerahMilestonesData = seerahMilestones;

function parseSeerahXmlText(xmlText) {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) {
        throw new Error('Invalid seerah.xml structure');
    }

    const pins = Array.from(doc.querySelectorAll('mapPins > pin')).map(el => ({
        id: el.getAttribute('id'),
        name: el.getAttribute('name'),
        arabic: el.getAttribute('arabic') || '',
        x: Number(el.getAttribute('x')),
        y: Number(el.getAttribute('y')),
        color: el.getAttribute('color') || '#FBBF24',
        eras: (el.getAttribute('eras') || '').split(',').map(s => s.trim()).filter(Boolean),
        labelOffset: {
            dx: Number(el.getAttribute('dx') || 8),
            dy: Number(el.getAttribute('dy') || 4)
        },
        desc: el.querySelector('description')?.textContent?.trim() || ''
    })).filter(p => p.id);

    const milestones = Array.from(doc.querySelectorAll('milestones > milestone')).map(el => {
        const arNode = el.querySelector('arabicStudy');
        const srcNode = el.querySelector('sourceDetail');
        const refEl = el.querySelector('ref');

        return {
            stop: el.getAttribute('stop'),
            era: el.getAttribute('era'),
            pinId: el.getAttribute('pinId'),
            date: el.getAttribute('date') || '',
            title: el.querySelector('title')?.textContent?.trim() || '',
            location: el.querySelector('location')?.textContent?.trim() || '',
            summary: el.querySelector('summary')?.textContent?.trim() || '',
            ref: refEl?.textContent?.trim() || '',
            sourceDetail: {
                category: refEl?.getAttribute('category') || 'Primary Source',
                citation: srcNode?.querySelector('citation')?.textContent?.trim() || '',
                note: srcNode?.querySelector('note')?.textContent?.trim() || ''
            },
            arabicStudy: arNode ? {
                arabic: arNode.querySelector('arabic')?.textContent?.trim() || '',
                meaning: arNode.querySelector('meaning')?.textContent?.trim() || '',
                roots: Array.from(arNode.querySelectorAll('roots > root')).map(r => ({
                    word: r.getAttribute('word') || '',
                    root: r.getAttribute('root') || '',
                    meaning: r.getAttribute('meaning') || ''
                }))
            } : null
        };
    }).filter(m => m.stop);

    return { pins, milestones };
}

async function hydrateSeerahFromXml(xmlUrl = './seerah.xml') {
    try {
        const res = await fetch(xmlUrl, { cache: 'no-store' });
        if (!res.ok) return false;
        const xmlText = await res.text();
        const parsed = parseSeerahXmlText(xmlText);
        if (parsed.pins.length > 0 && parsed.milestones.length > 0) {
            seerahPinsData = parsed.pins;
            seerahMilestonesData = parsed.milestones;
            renderMapPins();
            updateMapInspector();
            renderSeerahTimeline();
            return true;
        }
    } catch (err) {
        console.warn('Seerah XML fallback to seerah.js:', err);
    }
    return false;
}

function openCurriculumDetail(key) {
    const item = curriculumSyllabi[key];
    const modal = document.getElementById('curriculum-detail-modal');
    if (!item || !modal) return;

    document.getElementById('curr-modal-arabic').textContent = item.arabic;
    document.getElementById('curr-modal-title').textContent = item.title;
    document.getElementById('curr-modal-desc').textContent = item.desc;
    document.getElementById('curr-modal-topics').innerHTML = item.topics.map(t => `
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

let activeOriginStageIdx = 0;

function renderHumanOriginsStages() {
    const btnRow = document.getElementById('origins-stage-buttons');
    const detailBox = document.getElementById('origins-stage-detail');
    if (!btnRow || !detailBox) return;

    btnRow.innerHTML = humanOriginsStages.map((st, idx) => {
        const active = idx === activeOriginStageIdx;
        return `
            <button type="button" onclick="selectOriginStage(${idx})"
                class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${active ? 'bg-gold-400 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-cyan-500/40'}">
                ${st.era}
            </button>
        `;
    }).join('');

    const current = humanOriginsStages[activeOriginStageIdx];
    detailBox.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">${current.era}</span>
            <span class="text-xs font-medium text-emerald-400">📍 ${current.region}</span>
        </div>
        <h4 class="text-base sm:text-lg font-bold text-white">${current.title}</h4>
        <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${current.summary}</p>
        <div class="pt-2.5 border-t border-slate-800 text-xs text-gold-400 font-medium">
            ✦ Key Insight: <span class="text-slate-200 font-normal">${current.keyTakeaway}</span>
        </div>
    `;
}

function selectOriginStage(idx) {
    activeOriginStageIdx = idx;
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

/* ========================================================= */

function toggleSourceReference(stopId) {
    const panel = document.getElementById(`ref-panel-${stopId}`);
    const btnLabel = document.getElementById(`ref-btn-label-${stopId}`);
    if (!panel) return;
    const isHidden = panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !isHidden);
    if (btnLabel) btnLabel.textContent = isHidden ? 'Hide Source ▴' : 'Source Reference ▾';
}

function openArabicStudy(stopId) {
    const item = seerahMilestonesData.find(m => String(m.stop) === String(stopId));
    const modal = document.getElementById('arabic-study-modal');
    if (!item || !item.arabicStudy || !modal) return;

    document.getElementById('study-modal-tag').textContent = `Milestone #${item.stop} • ${item.date}`;
    document.getElementById('study-modal-title').textContent = item.title;
    document.getElementById('study-modal-source-label').textContent = item.ref;
    document.getElementById('study-modal-arabic').textContent = item.arabicStudy.arabic;
    document.getElementById('study-modal-meaning').textContent = item.arabicStudy.meaning;
    document.getElementById('study-modal-note').textContent = `${item.sourceDetail.citation} — ${item.sourceDetail.note}`;

    document.getElementById('study-modal-roots').innerHTML = item.arabicStudy.roots.map(r => `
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

let activeSeerahEra = 'all';
let activeMapPinId = null;

function renderSeerahTimeline() {
    const container = document.getElementById('seerah-timeline-list');
    if (!container) return;

    const filtered = seerahMilestonesData.filter(item => {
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
                <p class="text-sm text-slate-300">No milestones match the combined era and map pin filter.</p>
                <button type="button" onclick="filterSeerah('all'); selectMapPin(null);" class="px-4 py-2 rounded-xl bg-gold-400 text-slate-950 font-bold text-xs">
                    Reset All Filters
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(item => {
        const badge = eraBadgeMap[item.era] || eraBadgeMap.pre;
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
                        <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">${item.sourceDetail.category}</span>
                        <span class="text-[10px] text-slate-400">Stop #${item.stop}</span>
                    </div>
                    <p class="text-slate-200 font-medium leading-relaxed">${item.sourceDetail.citation}</p>
                    <p class="text-slate-400 leading-relaxed">${item.sourceDetail.note}</p>
                </div>
            </article>
        `;
    }).join('');
}

function renderMapPins() {
    const layer = document.getElementById('map-pins-layer');
    if (!layer) return;

    layer.innerHTML = seerahPinsData.map(pin => {
        const isEraMatch = activeSeerahEra === 'all' || pin.eras.includes(activeSeerahEra);
        const isSelected = activeMapPinId === pin.id;
        const opacity = isEraMatch ? '1' : '0.25';
        const r = isSelected ? 7.5 : 5.5;

        return `
            <g class="cursor-pointer transition-opacity" style="opacity: ${opacity}" onclick="selectMapPin('${pin.id}')">
                ${isSelected ? `<circle cx="${pin.x}" cy="${pin.y}" r="12" fill="none" stroke="${pin.color}" stroke-width="2" class="pin-pulse" />` : ''}
                <circle cx="${pin.x}" cy="${pin.y}" r="14" fill="transparent" />
                <circle cx="${pin.x}" cy="${pin.y}" r="${r}" fill="${pin.color}" stroke="#070B14" stroke-width="2" />
                <text x="${pin.x + pin.labelOffset.dx}" y="${pin.y + pin.labelOffset.dy}"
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
        if (resetBtn) resetBtn.classList.add('hidden');
        if (clearTopBtn) clearTopBtn.classList.add('hidden');
        return;
    }

    const pin = seerahPinsData.find(p => p.id === activeMapPinId);
    if (!pin) return;

    const count = seerahMilestonesData.filter(m =>
        m.pinId === pin.id && (activeSeerahEra === 'all' || m.era === activeSeerahEra)
    ).length;

    badge.textContent = `${count} Milestone${count === 1 ? '' : 's'} Here`;
    arabic.textContent = pin.arabic;
    title.textContent = pin.name;
    desc.textContent = pin.desc;
    if (resetBtn) resetBtn.classList.remove('hidden');
    if (clearTopBtn) clearTopBtn.classList.remove('hidden');
}

function selectMapPin(pinId, scrollToMap = false) {
    activeMapPinId = (activeMapPinId === pinId && !scrollToMap) ? null : pinId;
    renderMapPins();
    updateMapInspector();
    renderSeerahTimeline();

    if (scrollToMap) {
        const mapCard = document.getElementById('seerah-map-card');
        if (mapCard) mapCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
/* 5. HORIZONTAL SLIDER & NAVIGATION ROUTING                 */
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
    const academyView = document.getElementById('bayt-al-hikmah-main');
    const seerahView = document.getElementById('seerah-view');
    const aqeedahView = document.getElementById('aqeedah-view');
    const anbiyaView = document.getElementById('anbiya-view');
    const dalailView = document.getElementById('dalail-nubuwwah-view');
    const scienceView = document.getElementById('science-hub-view');
    const tamkeenView = document.getElementById('al-tamkeen-view');

    const tabAcademy = document.getElementById('tab-academy');

    if (academyView) academyView.classList.add('hidden');
    if (seerahView) seerahView.classList.add('hidden');
    if (aqeedahView) aqeedahView.classList.add('hidden');
    if (anbiyaView) anbiyaView.classList.add('hidden');
    if (dalailView) dalailView.classList.add('hidden');
    if (scienceView) scienceView.classList.add('hidden');
    if (tamkeenView) tamkeenView.classList.add('hidden');

    if (viewName === 'tamkeen') {
        if (tamkeenView) tamkeenView.classList.remove('hidden');
    } else if (viewName === 'anbiya') {
        if (anbiyaView) anbiyaView.classList.remove('hidden');
    } else if (viewName === 'dalail') {
        if (dalailView) dalailView.classList.remove('hidden');
    } else if (viewName === 'aqeedah') {
        if (aqeedahView) aqeedahView.classList.remove('hidden');
    } else if (viewName === 'seerah') {
        if (seerahView) seerahView.classList.remove('hidden');
    } else if (viewName === 'science') {
        if (scienceView) scienceView.classList.remove('hidden');
    } else {
        if (academyView) academyView.classList.remove('hidden');
    }

    if (tabAcademy) {
        const isHome = !viewName || viewName === 'academy';
        tabAcademy.className = isHome
            ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-gold-500 text-slate-950 transition-colors'
            : 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-slate-200 border border-slate-700 hover:border-gold-500/50 transition-colors';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectDalailUnit(unitIndex) {
    document.querySelectorAll('[data-dalail-panel]').forEach(panel => {
        panel.classList.toggle('hidden', Number(panel.dataset.dalailPanel) !== unitIndex);
    });

    document.querySelectorAll('[data-dalail-btn]').forEach(btn => {
        const isActive = Number(btn.dataset.dalailBtn) === unitIndex;
        btn.className = isActive
            ? 'dalail-tier-btn shrink-0 w-9 h-9 rounded-full text-xs font-bold bg-gold-400 text-slate-950 shadow-md shadow-gold-500/25 transition-all'
            : 'dalail-tier-btn shrink-0 w-9 h-9 rounded-full text-xs font-bold bg-slate-900 text-slate-400 border border-slate-800 hover:border-gold-500/40 transition-all';
    });

    const label = document.getElementById('dalail-unit-label');
    if (label && dalailUnitTitles[unitIndex]) {
        label.textContent = dalailUnitTitles[unitIndex];
    }
}

function selectTamkeenPillar(pillarKey) {
    document.querySelectorAll('[data-tamkeen-panel]').forEach(panel => {
        panel.classList.toggle('hidden', panel.dataset.tamkeenPanel !== pillarKey);
    });

    document.querySelectorAll('[data-tamkeen-btn]').forEach(btn => {
        const isActive = btn.dataset.tamkeenBtn === pillarKey;
        btn.className = isActive
            ? 'tamkeen-pillar-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-400 text-slate-950 transition-colors'
            : 'tamkeen-pillar-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:border-emerald-500/40 transition-colors';
    });
}

function updateTamkeenChecklist() {
    const boxes = Array.from(document.querySelectorAll('.tamkeen-chk'));
    const checkedCount = boxes.filter(b => b.checked).length;
    const counter = document.getElementById('tamkeen-check-counter');
    if (counter) {
        counter.textContent = `${checkedCount} / ${boxes.length} Checked`;
    }
}

/* Viewport Reading Progress Bar */
window.addEventListener('scroll', () => {
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    bar.style.width = `${pct}%`;
}, { passive: true });

/* ========================================================= */

let activeProphetId = 'ibrahim';
let activeIbrahimArcId = 'arc1';
let anbiyaQuizAnswers = {};

function renderAnbiyaModule() {
    const pillsContainer = document.getElementById('anbiya-heaven-pills');
    const detailContainer = document.getElementById('anbiya-prophet-detail');
    if (!pillsContainer || !detailContainer) return;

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
        <div class="glass-panel rounded-2xl p-5 sm:p-6 border-gold-500/30 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-gold-500/15 text-gold-400 border border-gold-500/35">
                        ${p.heaven} • ${p.heavenAr}
                    </span>
                    <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        ${p.mentionsCount} Direct Mentions
                    </span>
                </div>
                <span class="font-arabic text-2xl sm:text-3xl text-gold-400" dir="rtl">${p.arabicName}</span>
            </div>

            <div>
                <h2 class="font-serif text-xl sm:text-2xl font-bold text-white">${p.name}</h2>
                <p class="text-xs sm:text-sm font-medium text-amber-300 mt-0.5">${p.title}</p>
                <p class="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">${p.role}</p>
            </div>

            <div class="rounded-2xl bg-slate-950/90 border border-gold-500/30 p-4 sm:p-5 space-y-2.5">
                <div class="flex items-center justify-between text-[11px]">
                    <span class="font-bold uppercase tracking-wider text-gold-400">Primary Āyah Anchor • ${p.anchorRef}</span>
                    <span class="font-arabic text-sm text-gold-400">النَّصُّ القُرْآنِيّ</span>
                </div>
                <p class="font-arabic text-xl sm:text-2xl text-white leading-loose text-right" dir="rtl">${p.anchorArabic}</p>
                <p class="text-xs sm:text-sm text-slate-300 italic pt-2 border-t border-slate-800/90">"${p.anchorTranslation}"</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div class="rounded-xl bg-slate-900/85 border border-slate-800 p-4 space-y-2.5">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold uppercase tracking-wider text-emerald-400">Key Sūrah Structural Metrics</span>
                        <span class="text-[11px] text-slate-400">Tartīb al-Nuzūl</span>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-xs">
                            <thead>
                                <tr class="border-b border-slate-800 text-slate-400">
                                    <th class="py-1.5 pr-2 font-semibold">Sūrah (#)</th>
                                    <th class="py-1.5 px-2 font-semibold">Āyāt</th>
                                    <th class="py-1.5 px-2 font-semibold">Rukū's</th>
                                    <th class="py-1.5 pl-2 font-semibold">Rev. Rank</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-800/70 text-slate-200">
                                ${p.surahs.map(s => `
                                    <tr>
                                        <td class="py-2 pr-2 font-semibold text-white">${s.name} (${s.num})</td>
                                        <td class="py-2 px-2">${s.ayat}</td>
                                        <td class="py-2 px-2">${s.rukus}</td>
                                        <td class="py-2 pl-2">
                                            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.type === 'Makki' ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}">
                                                #${s.rank} (${s.type})
                                            </span>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="rounded-xl bg-slate-900/85 border border-slate-800 p-4 space-y-2.5 flex flex-col justify-between">
                    <div class="space-y-2">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-bold uppercase tracking-wider text-cyan-400">Āyah Occurrence Map</span>
                            <span class="text-[11px] text-slate-400">${p.mentionsNote}</span>
                        </div>
                        <div class="flex flex-wrap gap-1.5 pt-1">
                            ${p.ayahs.map(ref => `
                                <span class="px-2 py-1 rounded-md text-[11px] font-mono font-semibold bg-slate-950 border border-slate-800 text-gold-400">
                                    ${ref}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                    <div class="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                        Format: <span class="text-slate-200 font-semibold">Sūrah Number : Āyah Number</span>
                    </div>
                </div>
            </div>

            <div class="space-y-2.5">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-bold uppercase tracking-wider text-gold-400">Scriptural Terminologies &amp; Roots (Ṣarf)</span>
                    <span class="font-arabic text-base text-gold-400" dir="rtl">مُصْطَلَحَات وَجُذُور</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    ${p.terminologies.map(t => `
                        <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3 space-y-1">
                            <div class="flex items-center justify-between gap-2">
                                <span class="text-xs font-bold text-white">${t.term}</span>
                                <span class="font-arabic text-base text-gold-400" dir="rtl">${t.ar}</span>
                            </div>
                            <div class="text-[10px] font-semibold text-emerald-400">Root: ${t.root}</div>
                            <p class="text-[11px] text-slate-300 leading-relaxed">${t.meaning}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

let activeDeepDiveProphetKey = 'ibrahim';
let activeDeepDiveArcIdx = 0;

function selectMirajProphet(prophetId) {
    activeProphetId = prophetId;
    renderAnbiyaModule();
    if (deepDiveProphetsArcs[prophetId]) {
        selectDeepDiveProphet(prophetId);
    }
}

function renderDeepDiveProphetTabs() {
    const container = document.getElementById('deepdive-prophet-tabs');
    if (!container) return;
    container.innerHTML = Object.entries(deepDiveProphetsArcs).map(([key, cfg]) => {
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
    const cfg = deepDiveProphetsArcs[activeDeepDiveProphetKey] || deepDiveProphetsArcs.ibrahim;
    if (!tabsEl || !contentEl) return;

    const eyebrow = document.getElementById('deepdive-eyebrow');
    const heading = document.getElementById('deepdive-heading');
    const arabicBadge = document.getElementById('deepdive-arabic');
    const termsTitle = document.getElementById('deepdive-terms-title');
    const termsGrid = document.getElementById('deepdive-terms-grid');

    if (eyebrow) eyebrow.textContent = cfg.eyebrow;
    if (heading) heading.textContent = cfg.heading;
    if (arabicBadge) arabicBadge.textContent = cfg.arabicBadge;
    if (termsTitle) termsTitle.textContent = cfg.termsTitle;

    if (termsGrid) {
        termsGrid.innerHTML = cfg.terms.map(t => `
            <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
                <div class="flex items-center justify-between">
                    <span class="font-bold text-gold-400">${t.term}</span>
                    <span class="font-arabic text-lg text-white">${t.ar}</span>
                </div>
                <div class="text-[10px] text-emerald-400 font-semibold">${t.meta}</div>
                <p class="text-slate-300 leading-relaxed pt-0.5">${t.desc}</p>
            </div>
        `).join('');
    }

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

    contentEl.innerHTML = `
        <div class="rounded-xl bg-slate-900/75 border border-emerald-500/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="font-bold text-emerald-300">${arc.label}</span>
            <span class="text-slate-300">${arc.surahInfo}</span>
        </div>
        <div class="space-y-3">
            ${arc.verses.map(v => `
                <article class="rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-gold-500/35 p-4 sm:p-5 space-y-3 transition-colors">
                    <div class="flex items-center justify-between gap-2">
                        <span class="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-gold-500/15 text-gold-400 border border-gold-500/30">
                            Āyah ${v.ayah}
                        </span>
                        <span class="font-arabic text-sm text-gold-400">تَحْلِيلُ الآيَة</span>
                    </div>
                    <p class="font-arabic text-xl sm:text-2xl text-white leading-loose text-right" dir="rtl">${v.arabic}</p>
                    <p class="text-xs sm:text-sm text-slate-200 italic leading-relaxed">"${v.context}"</p>
                    <div class="pt-2.5 border-t border-slate-800/80 text-xs text-slate-300 leading-relaxed">
                        <strong class="text-emerald-400">Structural &amp; Terminology Analysis:</strong> ${v.analysis}
                    </div>
                </article>
            `).join('')}
        </div>
    `;
}

function selectIbrahimArc(arcIdx) {
    activeDeepDiveArcIdx = typeof arcIdx === 'number' ? arcIdx : 0;
    renderIbrahimArcs();
}

/* ========================================================= */

let activeAqeedahSchoolId = 'ashari';
let aqeedahQuizAnswers = {};

function renderAqeedahSchoolPills() {
    const container = document.getElementById('aqeedah-school-pills');
    if (!container) return;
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
    if (!box) return;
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
                    ${s.aspects.map((a, idx) => `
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
                    ${s.terms.map(t => `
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
    if (!container) return;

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
                                if (oIdx === item.correct) {
                                    btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold';
                                } else if (oIdx === chosen) {
                                    btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-200';
                                } else {
                                    btnStyle = 'bg-slate-950/60 border-slate-800/60 text-slate-500';
                                }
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

function renderAnbiyaQuiz() {
    const container = document.getElementById('anbiya-quiz-container');
    const scoreBadge = document.getElementById('anbiya-quiz-score');
    if (!container) return;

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
            <div class="rounded-xl bg-slate-900/85 border border-slate-800 p-4 flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Check 0${qIdx + 1}</span>
                    <p class="text-xs sm:text-sm font-semibold text-white leading-snug">${item.q}</p>
                    <div class="space-y-1.5 pt-1">
                        ${item.options.map((opt, oIdx) => {
                            let btnStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-gold-500/40';
                            if (hasAnswered) {
                                if (oIdx === item.correct) {
                                    btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold';
                                } else if (oIdx === chosen) {
                                    btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-200';
                                } else {
                                    btnStyle = 'bg-slate-950/60 border-slate-800/60 text-slate-500';
                                }
                            }
                            return `
                                <button type="button" onclick="answerAnbiyaQuiz(${qIdx}, ${oIdx})"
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

function answerAnbiyaQuiz(qIdx, oIdx) {
    anbiyaQuizAnswers[qIdx] = oIdx;
    renderAnbiyaQuiz();
}

/* ========================================================= */
/* EXPOSE HANDLERS FOR INLINE HTML EVENT ATTRIBUTES          */
/* ========================================================= */
Object.assign(window, {
    cycleLanguage,
    openCurriculumDetail,
    openWaqfModal,
    closeModal,
    selectOriginStage,
    selectScienceModule,
    toggleSourceReference,
    openArabicStudy,
    selectMapPin,
    filterSeerah,
    switchView,
    selectDalailUnit,
    selectTamkeenPillar,
    updateTamkeenChecklist,
    selectMirajProphet,
    selectDeepDiveProphet,
    selectIbrahimArc,
    selectAqeedahSchool,
    answerAqeedahQuiz,
    answerAnbiyaQuiz
});

/* ========================================================= */
/* INITIALIZE DYNAMIC VIEWS ON LOAD                          */
/* ========================================================= */
try {
    renderMapPins();
    renderSeerahTimeline();
    renderHumanOriginsStages();
    renderAnbiyaModule();
    renderDeepDiveProphetTabs();
    renderIbrahimArcs();
    renderAnbiyaQuiz();
    renderAqeedahSchoolPills();
    renderAqeedahSchoolDetail();
    renderAqeedahQuiz();
} catch (err) {
    console.error('Bayt al-Hikmah initialization error:', err);
}


hydrateSeerahFromXml('./seerah.xml');
