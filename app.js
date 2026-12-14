/* =====================================================================
 * BAYT AL-HIKMAH — MODULE ENTRY POINT (app.js)
 * ===================================================================== */

(function () {
    "use strict";

    // Global state shared across modules
    window.appState = window.appState || {
        view: "academy",
        lang: "en",
        seerahFilter: "all",
        selectedMapPin: null,
        aqeedahSchoolIndex: 0,
        anbiyaHeavenIndex: 0,
        deepDiveProphet: "ibrahim",
        ibrahimArcStage: 1,
        dalailUnit: 0,
        scienceModule: "origins",
        originsStageIndex: 0,
        tamkeenPillar: "knowledge",
        seerahData: null,
        anbiyaData: null,
        aqeedahData: null,
        quizAnswers: {}
    };

    const VIEW_MAP = {
        academy: "bayt-al-hikmah-main",
        seerah: "seerah-view",
        aqeedah: "aqeedah-view",
        anbiya: "anbiya-view",
        dalail: "dalail-nubuwwah-view",
        science: "science-hub-view",
        tamkeen: "al-tamkeen-view"
    };

    const CURRENCY_SYLLABI = {
        arabic: {
            arabic: "اللُّغَة العَرَبِيَّة",
            title: "Classical Arabic Morphology & Roots",
            desc: "Systematic study of triconsonantal root families, verb forms (awzān), script structure, and Qur'anic lexical semantics.",
            topics: [
                "Triconsonantal Root Derivations (الجُذُورُ الثُّلَاثِيَّة)",
                "Augmented Verb Forms (الأَوْزَانُ المَزِيدَة)",
                "Script Geometry & Connected Letter Forms"
            ]
        },
        seerah: {
            arabic: "السِّيرَة النَّبَوِيَّة",
            title: "Prophetic Biography & Geography",
            desc: "Chronological examination of milestones from pre-prophethood and Makkah to Madinah, paired with historical geography and primary source references.",
            topics: [
                "Pre-Prophethood & Early Meccan Foundations",
                "Hijrah, Covenant of Madinah & Key Expeditions",
                "Farewell Pilgrimage & Legacy"
            ]
        },
        science: {
            arabic: "العُلُوم الطَّبِيعِيَّة",
            title: "Astronomy, Earth & Human Origins",
            desc: "Empirical inquiry across observational sky tracking, planetary mechanics, and paleoanthropological timelines.",
            topics: [
                "Southern & Northern Sky Observation",
                "Planetary Orbits & Coordinate Frames",
                "Hominin & Human Evolutionary Milestones"
            ]
        }
    };

    const ORIGINS_STAGES = [
        {
            label: "7–5 Ma",
            title: "Early Hominin Divergence",
            region: "East & Central Africa",
            summary: "Earliest bipedal hominin lineages diverging from panin ancestors, marked by habitual or facultative upright posture."
        },
        {
            label: "~3.3–2.6 Ma",
            title: "Australopithecus & Oldowan Stone Tools",
            region: "Eastern & Southern Africa",
            summary: "Combination of arboreal and bipedal adaptations alongside the earliest flaked stone tool industries."
        },
        {
            label: "~2.8–1.5 Ma",
            title: "Emergence of Genus Homo & Dispersal",
            region: "Africa & Early Eurasia",
            summary: "Increased cranial capacity, broader dietary flexibility, and initial dispersals out of Africa."
        },
        {
            label: "~300–50 ka",
            title: "Homo sapiens & Behavioral Complexity",
            region: "Pan-African & Global Expansion",
            summary: "Anatomical emergence of Homo sapiens, symbolic expression, blade technologies, and wide geographic adaptation."
        }
    ];

    // Helper: pick localized string with fallback
    function pickText(obj, attrEn, attrAr) {
        if (!obj) return "";
        const lang = window.appState.lang;
        if (lang === "ar") {
            return (obj.getAttribute && obj.getAttribute(attrAr)) ||
                   (obj.querySelector && obj.querySelector(attrAr) && obj.querySelector(attrAr).textContent.trim()) ||
                   (obj.getAttribute && obj.getAttribute(attrEn)) ||
                   (obj.querySelector && obj.querySelector(attrEn) && obj.querySelector(attrEn).textContent.trim()) ||
                   "";
        }
        return (obj.getAttribute && obj.getAttribute(attrEn)) ||
               (obj.querySelector && obj.querySelector(attrEn) && obj.querySelector(attrEn).textContent.trim()) ||
               (obj.getAttribute && obj.getAttribute(attrAr)) ||
               (obj.querySelector && obj.querySelector(attrAr) && obj.querySelector(attrAr).textContent.trim()) ||
               "";
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // View Navigation
    window.switchView = function (viewName) {
        const targetId = VIEW_MAP[viewName] || VIEW_MAP.academy;
        window.appState.view = viewName;

        Object.values(VIEW_MAP).forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.classList.toggle("hidden", id !== targetId);
            }
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    window.cycleLanguage = function () {
        window.appState.lang = window.appState.lang === "en" ? "ar" : "en";
        renderAnbiyaModule();
        renderAqeedahModule();
        renderSeerahModule();
        renderOriginsStage();
    };

    window.openWaqfModal = function () {
        const modal = document.getElementById("waqf-compliance-modal");
        if (modal) modal.classList.remove("hidden");
    };

    window.openCurriculumDetail = function (key) {
        const item = CURRENCY_SYLLABI[key];
        const modal = document.getElementById("curriculum-detail-modal");
        if (!item || !modal) return;

        document.getElementById("curr-modal-arabic").textContent = item.arabic;
        document.getElementById("curr-modal-title").textContent = item.title;
        document.getElementById("curr-modal-desc").textContent = item.desc;

        const topicsContainer = document.getElementById("curr-modal-topics");
        if (topicsContainer) {
            topicsContainer.innerHTML = item.topics.map((t, idx) => `
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3 text-xs text-slate-200 flex items-center gap-2.5">
                    <span class="w-5 h-5 rounded-full bg-gold-500/20 text-gold-400 font-bold flex items-center justify-center shrink-0">${idx + 1}</span>
                    <span>${escapeHtml(t)}</span>
                </div>
            `).join("");
        }

        modal.classList.remove("hidden");
    };

    window.closeModal = function (modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add("hidden");
    };

    // Slider Dots
    function initSliderDots() {
        const track = document.getElementById("islamicSliderTrack");
        const dots = document.getElementById("islamicSliderDots");
        if (!track || !dots) return;

        const cards = Array.from(track.children);
        if (!cards.length) return;

        dots.innerHTML = cards.map((_, idx) => `
            <button type="button" aria-label="Slide ${idx + 1}"
                class="w-2.5 h-2.5 rounded-full transition-all ${idx === 0 ? "bg-gold-400 w-6" : "bg-slate-700 hover:bg-slate-500"}"></button>
        `).join("");

        const dotBtns = Array.from(dots.children);
        dotBtns.forEach((btn, idx) => {
            btn.addEventListener("click", () => {
                cards[idx].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            });
        });

        track.addEventListener("scroll", () => {
            const center = track.scrollLeft + track.clientWidth / 2;
            let activeIdx = 0;
            let minDist = Infinity;
            cards.forEach((card, idx) => {
                const cardCenter = card.offsetLeft + card.clientWidth / 2;
                const dist = Math.abs(center - cardCenter);
                if (dist < minDist) {
                    minDist = dist;
                    activeIdx = idx;
                }
            });
            dotBtns.forEach((btn, idx) => {
                btn.className = idx === activeIdx
                    ? "w-6 h-2.5 rounded-full bg-gold-400 transition-all"
                    : "w-2.5 h-2.5 rounded-full bg-slate-700 hover:bg-slate-500 transition-all";
            });
        }, { passive: true });
    }

    // Scroll Progress Bar
    function initScrollProgress() {
        const bar = document.getElementById("scroll-progress-bar");
        if (!bar) return;
        window.addEventListener("scroll", () => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
            bar.style.width = pct.toFixed(1) + "%";
        }, { passive: true });
    }

    // =====================================================
    // XML LOADER FOR SEERAH, ANBIYA & AQEEDAH
    // =====================================================
    async function loadXmlFile(url) {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) {
            throw new Error(`Failed to fetch ${url}: ${res.status}`);
        }
        const xmlText = await res.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(xmlText, "application/xml");
        if (doc.querySelector("parsererror")) {
            throw new Error(`XML parse error in ${url}`);
        }
        return doc;
    }

    // =====================================================
    // SEERAH RENDERING (XML-BACKED)
    // =====================================================
    window.filterSeerah = function (eraKey) {
        window.appState.seerahFilter = eraKey;
        document.querySelectorAll(".seerah-filter-btn").forEach((btn) => {
            const active = btn.getAttribute("data-seerah-filter") === eraKey;
            btn.className = active
                ? "seerah-filter-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gold-400 text-slate-950 transition-colors"
                : "seerah-filter-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40 transition-colors";
        });
        renderSeerahModule();
    };

    window.selectMapPin = function (pinId) {
        window.appState.selectedMapPin = pinId;
        renderSeerahModule();
    };

    function renderSeerahModule() {
        const doc = window.appState.seerahData;
        const timelineEl = document.getElementById("seerah-timeline-list");
        const pinsLayer = document.getElementById("map-pins-layer");
        if (!doc || !timelineEl || !pinsLayer) return;

        const locations = Array.from(doc.querySelectorAll("locations > location"));
        const milestones = Array.from(doc.querySelectorAll("milestones > milestone"));
        const activePinId = window.appState.selectedMapPin;
        const activeEra = window.appState.seerahFilter;

        // Render SVG Pins
        pinsLayer.innerHTML = locations.map((loc) => {
            const id = loc.getAttribute("id");
            const x = Number(loc.getAttribute("x") || 320);
            const y = Number(loc.getAttribute("y") || 240);
            const name = pickText(loc, "name_en", "name_ar");
            const selected = activePinId === id;
            return `
                <g class="cursor-pointer" onclick="selectMapPin('${escapeHtml(id)}')">
                    <circle cx="${x}" cy="${y}" r="${selected ? 11 : 7}"
                        fill="${selected ? "#FBBF24" : "#10B981"}" fill-opacity="${selected ? "0.35" : "0.25"}" />
                    <circle cx="${x}" cy="${y}" r="${selected ? 5.5 : 4}"
                        fill="${selected ? "#FBBF24" : "#34D399"}" stroke="#060A13" stroke-width="1.5" />
                    <text x="${x + 8}" y="${y + 4}" fill="${selected ? "#FDE68A" : "#E2E8F0"}"
                        font-size="10.5" font-weight="${selected ? "700" : "500"}">${escapeHtml(name)}</text>
                </g>
            `;
        }).join("");

        // Update Location Inspector
        const badgeEl = document.getElementById("inspector-badge");
        const arabicEl = document.getElementById("inspector-arabic");
        const titleEl = document.getElementById("inspector-title");
        const descEl = document.getElementById("inspector-desc");
        const clearBtn = document.getElementById("clear-map-pin-btn");
        const resetBtn = document.getElementById("inspector-reset-btn");

        const selectedLoc = activePinId ? locations.find((l) => l.getAttribute("id") === activePinId) : null;
        if (selectedLoc) {
            if (badgeEl) badgeEl.textContent = "Selected Location";
            if (arabicEl) arabicEl.textContent = selectedLoc.getAttribute("name_ar") || "";
            if (titleEl) titleEl.textContent = pickText(selectedLoc, "name_en", "name_ar");
            if (descEl) descEl.textContent = pickText(selectedLoc, "desc_en", "desc_ar");
            if (clearBtn) clearBtn.classList.remove("hidden");
            if (resetBtn) resetBtn.classList.remove("hidden");
        } else {
            if (badgeEl) badgeEl.textContent = "Map Explorer";
            if (arabicEl) arabicEl.textContent = "مَكَّة وَالمَدِينَة";
            if (titleEl) titleEl.textContent = "Tap any pin on the map to filter milestones by location";
            if (descEl) descEl.textContent = `Showing ${locations.length} historical locations across Hejaz, the Levant, and the Red Sea region.`;
            if (clearBtn) clearBtn.classList.add("hidden");
            if (resetBtn) resetBtn.classList.add("hidden");
        }

        // Filter Milestones
        const filtered = milestones.filter((m) => {
            const eraMatch = activeEra === "all" || (m.getAttribute("era") || "").toLowerCase() === activeEra;
            const pinMatch = !activePinId || (m.getAttribute("location_id") || "") === activePinId;
            return eraMatch && pinMatch;
        });

        if (!filtered.length) {
            timelineEl.innerHTML = `
                <div class="glass-panel rounded-2xl p-6 text-center space-y-3">
                    <p class="text-sm text-slate-300">No milestones match the active era and location filter.</p>
                    <button type="button" onclick="filterSeerah('all'); selectMapPin(null);" class="px-4 py-2 rounded-xl text-xs font-bold bg-gold-400 text-slate-950">
                        Reset All Filters
                    </button>
                </div>
            `;
            return;
        }

        timelineEl.innerHTML = filtered.map((m, idx) => {
            const id = m.getAttribute("id") || `m-${idx}`;
            const yearLabel = pickText(m, "year_en", "year_ar");
            const title = pickText(m, "title_en", "title_ar");
            const summary = pickText(m, "summary_en", "summary_ar");
            const source = m.getAttribute("source") || "";
            const hasArabic = Boolean(m.querySelector("arabic_passage"));

            return `
                <article class="glass-panel rounded-2xl p-5 border-slate-800 hover:border-gold-500/35 transition-colors space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-gold-500/15 text-gold-400 border border-gold-500/30">
                            ${escapeHtml(yearLabel)}
                        </span>
                        ${source ? `<span class="text-[11px] text-emerald-400 font-medium">${escapeHtml(source)}</span>` : ""}
                    </div>
                    <h3 class="text-base sm:text-lg font-bold text-white">${escapeHtml(title)}</h3>
                    <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${escapeHtml(summary)}</p>
                    ${hasArabic ? `
                        <div class="pt-1">
                            <button type="button" onclick="openSeerahArabicModal('${escapeHtml(id)}')" class="text-xs font-bold text-gold-400 hover:text-gold-300">
                                Inspect Arabic Text &amp; Roots →
                            </button>
                        </div>
                    ` : ""}
                </article>
            `;
        }).join("");
    }

    window.openSeerahArabicModal = function (milestoneId) {
        const doc = window.appState.seerahData;
        const modal = document.getElementById("arabic-study-modal");
        if (!doc || !modal) return;

        const m = Array.from(doc.querySelectorAll("milestones > milestone")).find((el) => el.getAttribute("id") === milestoneId);
        if (!m) return;

        const passage = m.querySelector("arabic_passage");
        document.getElementById("study-modal-tag").textContent = pickText(m, "year_en", "year_ar");
        document.getElementById("study-modal-title").textContent = pickText(m, "title_en", "title_ar");
        document.getElementById("study-modal-source-label").textContent = m.getAttribute("source") || "";
        document.getElementById("study-modal-arabic").textContent = passage ? (passage.querySelector("arabic")?.textContent || "").trim() : "";
        document.getElementById("study-modal-meaning").textContent = passage ? (passage.querySelector("translation")?.textContent || "").trim() : "";
        document.getElementById("study-modal-note").textContent = passage ? (passage.querySelector("note")?.textContent || "").trim() : "";

        const roots = Array.from(m.querySelectorAll("roots > root"));
        document.getElementById("study-modal-roots").innerHTML = roots.map((r) => `
            <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3 flex items-center justify-between gap-2 text-xs">
                <span class="font-arabic text-lg text-gold-400" dir="rtl">${escapeHtml(r.getAttribute("letters") || "")}</span>
                <span class="font-semibold text-white">${escapeHtml(r.getAttribute("translit") || "")}</span>
                <span class="text-slate-300 text-right">${escapeHtml(r.getAttribute("meaning") || "")}</span>
            </div>
        `).join("");

        modal.classList.remove("hidden");
    };

    // =====================================================
    // AQEEDAH RENDERING (XML-BACKED 3-TIER)
    // =====================================================
    window.selectAqeedahSchool = function (index) {
        window.appState.aqeedahSchoolIndex = index;
        renderAqeedahModule();
    };

    window.answerAqeedahQuiz = function (qid, optIdx) {
        window.appState.quizAnswers[qid] = optIdx;
        renderAqeedahModule();
    };

    function renderAqeedahModule() {
        const doc = window.appState.aqeedahData;
        const pillsEl = document.getElementById("aqeedah-school-pills");
        const detailEl = document.getElementById("aqeedah-school-detail");
        const quizEl = document.getElementById("aqeedah-quiz-container");
        if (!doc || !pillsEl || !detailEl || !quizEl) return;

        const schools = Array.from(doc.querySelectorAll("schools > school"));
        if (!schools.length) return;

        const activeIdx = Math.min(window.appState.aqeedahSchoolIndex, schools.length - 1);
        const activeSchool = schools[activeIdx];

        // Tier 1 Pills
        pillsEl.innerHTML = schools.map((s, idx) => {
            const label = pickText(s.querySelector("badge"), "en", "ar") || pickText(s.querySelector("name"), "en", "ar");
            const active = idx === activeIdx;
            return `
                <button type="button" onclick="selectAqeedahSchool(${idx})"
                    class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${active
                        ? "bg-emerald-400 text-slate-950"
                        : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-emerald-500/40"}">
                    ${escapeHtml(label)}
                </button>
            `;
        }).join("");

        // Tier 1 School Card + Tier 2 Comparative Matrix
        const principles = Array.from(activeSchool.querySelectorAll("core_principles > principle"));
        const terms = Array.from(activeSchool.querySelectorAll("key_terms > term"));
        const matrixRows = Array.from(doc.querySelectorAll("comparison_matrix > row"));
        const matrixTitle = pickText(doc.querySelector("comparison_matrix > title"), "en", "ar");

        detailEl.innerHTML = `
            <div class="space-y-6">
                <div class="glass-panel rounded-2xl p-5 sm:p-6 border-emerald-500/30 space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            ${escapeHtml(pickText(activeSchool.querySelector("badge"), "en", "ar"))}
                        </span>
                        <span class="font-arabic text-xl text-gold-400" dir="rtl">${escapeHtml((activeSchool.querySelector("arabic_title")?.textContent || "").trim())}</span>
                    </div>
                    <h2 class="text-xl font-bold text-white">${escapeHtml(pickText(activeSchool.querySelector("name"), "en", "ar"))}</h2>
                    <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${escapeHtml(pickText(activeSchool.querySelector("summary"), "en", "ar"))}</p>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-2">
                            <div class="text-xs font-bold uppercase tracking-wider text-emerald-400">Core Methodological Principles</div>
                            <ul class="space-y-2 text-xs text-slate-200 list-disc list-inside">
                                ${principles.map((p) => `<li>${escapeHtml(pickText(p, "en", "ar"))}</li>`).join("")}
                            </ul>
                        </div>
                        <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-2">
                            <div class="text-xs font-bold uppercase tracking-wider text-gold-400">Key Terminologies</div>
                            <div class="space-y-2">
                                ${terms.map((t) => `
                                    <div class="rounded-lg bg-slate-900/90 border border-slate-800/80 p-2.5">
                                        <div class="text-xs font-bold text-white">${escapeHtml(t.getAttribute("name") || "")}</div>
                                        <div class="text-xs text-slate-300 mt-0.5">${escapeHtml(pickText(t, "desc_en", "desc_ar"))}</div>
                                    </div>
                                `).join("")}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tier 2: Comparative Matrix -->
                <div class="glass-panel rounded-2xl p-5 sm:p-6 border-gold-500/25 space-y-3">
                    <h3 class="text-base sm:text-lg font-bold text-white">${escapeHtml(matrixTitle || "Comparative Methodological Matrix")}</h3>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr class="border-b border-slate-800 text-gold-400">
                                    <th class="py-2.5 pr-4 font-bold">Dimension</th>
                                    <th class="py-2.5 px-3 font-bold">Atharī / Salafī</th>
                                    <th class="py-2.5 px-3 font-bold">Ash'arī &amp; Māturīdī</th>
                                    <th class="py-2.5 pl-3 font-bold">Mu'tazilī</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-800/80 text-slate-200">
                                ${matrixRows.map((r) => `
                                    <tr>
                                        <td class="py-3 pr-4 font-semibold text-white align-top">${escapeHtml(pickText(r, "dimension_en", "dimension_ar"))}</td>
                                        <td class="py-3 px-3 align-top">${escapeHtml(pickText(r, "col1_en", "col1_ar"))}</td>
                                        <td class="py-3 px-3 align-top">${escapeHtml(pickText(r, "col2_en", "col2_ar"))}</td>
                                        <td class="py-3 pl-3 align-top">${escapeHtml(pickText(r, "col3_en", "col3_ar"))}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        // Tier 3 Quiz
        const quizItems = Array.from(doc.querySelectorAll("quiz > item"));
        let correctCount = 0;
        quizEl.innerHTML = quizItems.map((item) => {
            const qid = item.getAttribute("id");
            const selected = window.appState.quizAnswers[qid];
            const correctIdx = Number(item.querySelector("correct_index")?.textContent || 0);
            if (selected === correctIdx) correctCount += 1;

            const options = Array.from(item.querySelectorAll("options > option"));
            const explanation = pickText(item.querySelector("explanation"), "en", "ar");

            return `
                <div class="rounded-xl bg-slate-950/85 border border-slate-800 p-4 space-y-3">
                    <p class="text-xs sm:text-sm font-bold text-white">${escapeHtml(pickText(item.querySelector("question"), "en", "ar"))}</p>
                    <div class="space-y-1.5">
                        ${options.map((opt) => {
                            const idx = Number(opt.getAttribute("index") || 0);
                            const isPicked = selected === idx;
                            const isRight = idx === correctIdx;
                            let cls = "w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors ";
                            if (selected === undefined) {
                                cls += "bg-slate-900 text-slate-200 border-slate-800 hover:border-cyan-500/40";
                            } else if (isRight) {
                                cls += "bg-emerald-500/20 text-emerald-200 border-emerald-500/50 font-semibold";
                            } else if (isPicked) {
                                cls += "bg-rose-500/20 text-rose-200 border-rose-500/50";
                            } else {
                                cls += "bg-slate-900/60 text-slate-400 border-slate-800/70";
                            }
                            return `<button type="button" onclick="answerAqeedahQuiz('${escapeHtml(qid)}', ${idx})" class="${cls}">${escapeHtml(pickText(opt, "en", "ar"))}</button>`;
                        }).join("")}
                    </div>
                    ${selected !== undefined ? `<p class="text-xs text-cyan-200/90 pt-1">${escapeHtml(explanation)}</p>` : ""}
                </div>
            `;
        }).join("");

        const scoreBadge = document.getElementById("aqeedah-quiz-score");
        if (scoreBadge) {
            scoreBadge.textContent = `${correctCount} / ${quizItems.length} Correct`;
        }
    }

    // =====================================================
    // ANBIYA & MI'RAJ RENDERING (XML-BACKED 3-TIER)
    // =====================================================
    window.selectAnbiyaHeaven = function (index) {
        window.appState.anbiyaHeavenIndex = index;
        renderAnbiyaModule();
    };

    window.selectDeepDiveProphet = function (prophetId) {
        window.appState.deepDiveProphet = prophetId;
        window.appState.ibrahimArcStage = 1;
        renderAnbiyaModule();
    };

    window.selectIbrahimArcStage = function (stageIndex) {
        window.appState.ibrahimArcStage = stageIndex;
        renderAnbiyaModule();
    };

    window.answerAnbiyaQuiz = function (qid, optIdx) {
        window.appState.quizAnswers[qid] = optIdx;
        renderAnbiyaModule();
    };

    function renderAnbiyaModule() {
        const doc = window.appState.anbiyaData;
        const pillsEl = document.getElementById("anbiya-heaven-pills");
        const detailEl = document.getElementById("anbiya-prophet-detail");
        const quizEl = document.getElementById("anbiya-quiz-container");
        if (!doc || !pillsEl || !detailEl || !quizEl) return;

        const heavens = Array.from(doc.querySelectorAll("heavens > heaven"));
        if (!heavens.length) return;

        const activeIdx = Math.min(window.appState.anbiyaHeavenIndex, heavens.length - 1);
        const activeHeaven = heavens[activeIdx];

        // Tier 1 Heaven Pills
        pillsEl.innerHTML = heavens.map((h, idx) => {
            const name = pickText(h.querySelector("prophet_name"), "en", "ar");
            const active = idx === activeIdx;
            return `
                <button type="button" onclick="selectAnbiyaHeaven(${idx})"
                    class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${active
                        ? "bg-amber-400 text-slate-950"
                        : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-amber-500/40"}">
                    H${idx + 1} • ${escapeHtml(name)}
                </button>
            `;
        }).join("");

        // Tier 1 Active Heaven Card
        const anchor = activeHeaven.querySelector("quran_anchor");
        detailEl.innerHTML = `
            <div class="glass-panel rounded-2xl p-5 sm:p-6 border-amber-500/30 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        ${escapeHtml(pickText(activeHeaven.querySelector("badge"), "en", "ar"))}
                    </span>
                    <span class="font-arabic text-xl text-gold-400" dir="rtl">${escapeHtml(pickText(activeHeaven.querySelector("prophet_name"), "en", "ar"))}</span>
                </div>
                <h2 class="text-xl font-bold text-white">${escapeHtml(pickText(activeHeaven.querySelector("title"), "en", "ar"))}</h2>
                <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${escapeHtml(pickText(activeHeaven.querySelector("summary"), "en", "ar"))}</p>

                ${anchor ? `
                    <div class="rounded-xl bg-slate-950/85 border border-gold-500/25 p-4 space-y-1.5">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-gold-400">
                            Qur'anic Anchor • ${escapeHtml(anchor.getAttribute("surah") || "")} (${escapeHtml(anchor.getAttribute("ayah") || "")})
                        </div>
                        <p class="font-arabic text-xl text-white text-right" dir="rtl">${escapeHtml(anchor.getAttribute("arabic") || "")}</p>
                        <p class="text-xs text-slate-300 italic">${escapeHtml(anchor.getAttribute("translation") || "")}</p>
                    </div>
                ` : ""}

                <div class="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 text-xs text-emerald-200">
                    <span class="font-bold">Core Takeaway:</span> ${escapeHtml(pickText(activeHeaven.querySelector("key_lesson"), "en", "ar"))}
                </div>
            </div>
        `;

        // Tier 2 Thematic Deep Dive
        const deepDive = doc.querySelector("thematic_deep_dive");
        if (deepDive) {
            const eyebrowEl = document.getElementById("deepdive-eyebrow");
            const headingEl = document.getElementById("deepdive-heading");
            const arabicEl = document.getElementById("deepdive-arabic");
            const termsTitleEl = document.getElementById("deepdive-terms-title");
            const prophetTabsEl = document.getElementById("deepdive-prophet-tabs");
            const termsGridEl = document.getElementById("deepdive-terms-grid");
            const arcTabsEl = document.getElementById("ibrahim-arc-tabs");
            const arcContentEl = document.getElementById("ibrahim-arc-content");

            if (eyebrowEl) eyebrowEl.textContent = pickText(deepDive.querySelector("metadata > eyebrow"), "en", "ar");
            if (headingEl) headingEl.textContent = pickText(deepDive.querySelector("metadata > heading"), "en", "ar");
            if (arabicEl) arabicEl.textContent = (deepDive.querySelector("metadata > arabic")?.textContent || "").trim();
            if (termsTitleEl) termsTitleEl.textContent = pickText(deepDive.querySelector("metadata > terms_title"), "en", "ar");

            const tabs = Array.from(deepDive.querySelectorAll("prophet_tabs > tab"));
            const currentProphet = window.appState.deepDiveProphet || "ibrahim";

            if (prophetTabsEl) {
                prophetTabsEl.innerHTML = tabs.map((t) => {
                    const tid = t.getAttribute("id");
                    const label = window.appState.lang === "ar" ? (t.getAttribute("label_ar") || "") : (t.getAttribute("label_en") || "");
                    const active = tid === currentProphet;
                    return `
                        <button type="button" onclick="selectDeepDiveProphet('${escapeHtml(tid)}')"
                            class="shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${active
                                ? "bg-emerald-400 text-slate-950"
                                : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-emerald-500/40"}">
                            ${escapeHtml(label)}
                        </button>
                    `;
                }).join("");
            }

            const terms = Array.from(deepDive.querySelectorAll("key_terms > term"));
            if (termsGridEl) {
                termsGridEl.innerHTML = terms.map((tm) => `
                    <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-1">
                        <div class="font-bold text-white">${escapeHtml(pickText(tm, "term_en", "term_ar"))}</div>
                        <p class="text-slate-300 leading-relaxed">${escapeHtml(pickText(tm, "meaning_en", "meaning_ar"))}</p>
                    </div>
                `).join("");
            }

            const activeArc = Array.from(deepDive.querySelectorAll("arcs > arc")).find((a) => a.getAttribute("prophet_id") === currentProphet);
            const stages = activeArc ? Array.from(activeArc.querySelectorAll("stage")) : [];
            const activeStageIdx = Math.min(Math.max(1, window.appState.ibrahimArcStage || 1), Math.max(1, stages.length));

            if (arcTabsEl) {
                arcTabsEl.innerHTML = stages.map((st) => {
                    const sIdx = Number(st.getAttribute("index") || 1);
                    const active = sIdx === activeStageIdx;
                    return `
                        <button type="button" onclick="selectIbrahimArcStage(${sIdx})"
                            class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${active
                                ? "bg-gold-400 text-slate-950"
                                : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40"}">
                            Phase ${sIdx}
                        </button>
                    `;
                }).join("");
            }

            if (arcContentEl && stages.length) {
                const currentStage = stages.find((st) => Number(st.getAttribute("index") || 1) === activeStageIdx) || stages[0];
                arcContentEl.innerHTML = `
                    <div class="rounded-xl bg-slate-950/90 border border-gold-500/25 p-4 space-y-1.5">
                        <h3 class="text-sm font-bold text-white">${escapeHtml(pickText(currentStage, "title_en", "title_ar"))}</h3>
                        <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(pickText(currentStage, "detail_en", "detail_ar"))}</p>
                    </div>
                `;
            }
        }

        // Tier 3 Quiz
        const quizItems = Array.from(doc.querySelectorAll("quiz > item"));
        let correctCount = 0;
        quizEl.innerHTML = quizItems.map((item) => {
            const qid = item.getAttribute("id");
            const selected = window.appState.quizAnswers[qid];
            const correctIdx = Number(item.querySelector("correct_index")?.textContent || 0);
            if (selected === correctIdx) correctCount += 1;

            const options = Array.from(item.querySelectorAll("options > option"));
            const explanation = pickText(item.querySelector("explanation"), "en", "ar");

            return `
                <div class="rounded-xl bg-slate-950/85 border border-slate-800 p-4 space-y-3">
                    <p class="text-xs sm:text-sm font-bold text-white">${escapeHtml(pickText(item.querySelector("question"), "en", "ar"))}</p>
                    <div class="space-y-1.5">
                        ${options.map((opt) => {
                            const idx = Number(opt.getAttribute("index") || 0);
                            const isPicked = selected === idx;
                            const isRight = idx === correctIdx;
                            let cls = "w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors ";
                            if (selected === undefined) {
                                cls += "bg-slate-900 text-slate-200 border-slate-800 hover:border-cyan-500/40";
                            } else if (isRight) {
                                cls += "bg-emerald-500/20 text-emerald-200 border-emerald-500/50 font-semibold";
                            } else if (isPicked) {
                                cls += "bg-rose-500/20 text-rose-200 border-rose-500/50";
                            } else {
                                cls += "bg-slate-900/60 text-slate-400 border-slate-800/70";
                            }
                            return `<button type="button" onclick="answerAnbiyaQuiz('${escapeHtml(qid)}', ${idx})" class="${cls}">${escapeHtml(pickText(opt, "en", "ar"))}</button>`;
                        }).join("")}
                    </div>
                    ${selected !== undefined ? `<p class="text-xs text-cyan-200/90 pt-1">${escapeHtml(explanation)}</p>` : ""}
                </div>
            `;
        }).join("");

        const scoreBadge = document.getElementById("anbiya-quiz-score");
        if (scoreBadge) {
            scoreBadge.textContent = `${correctCount} / ${quizItems.length} Correct`;
        }
    }

    // =====================================================
    // DALAIL, SCIENCE & TAMKEEN CONTROLS
    // =====================================================
    const DALAIL_LABELS = [
        "Unit 1: Prophetic Character & Integrity",
        "Unit 2: Prophetic Foreknowledge & Historical Fulfillments",
        "Unit 3: Scriptural Coherence & Enduring Legacy"
    ];

    window.selectDalailUnit = function (unitIdx) {
        window.appState.dalailUnit = unitIdx;
        document.querySelectorAll(".dalail-tier-btn").forEach((btn) => {
            const idx = Number(btn.getAttribute("data-dalail-btn"));
            btn.className = idx === unitIdx
                ? "dalail-tier-btn shrink-0 w-9 h-9 rounded-full text-xs font-bold bg-gold-400 text-slate-950 shadow-md shadow-gold-500/25 transition-all"
                : "dalail-tier-btn shrink-0 w-9 h-9 rounded-full text-xs font-bold bg-slate-900 text-slate-400 border border-slate-800 hover:border-gold-500/40 transition-all";
        });
        document.querySelectorAll("[data-dalail-panel]").forEach((panel) => {
            const idx = Number(panel.getAttribute("data-dalail-panel"));
            panel.classList.toggle("hidden", idx !== unitIdx);
        });
        const labelEl = document.getElementById("dalail-unit-label");
        if (labelEl) labelEl.textContent = DALAIL_LABELS[unitIdx] || DALAIL_LABELS[0];
    };

    window.selectScienceModule = function (modKey) {
        window.appState.scienceModule = modKey;
        document.querySelectorAll(".sci-tab-btn").forEach((btn) => {
            const active = btn.getAttribute("data-sci-btn") === modKey;
            btn.className = active
                ? "sci-tab-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-400 text-slate-950 transition-colors"
                : "sci-tab-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:border-cyan-500/40 transition-colors";
        });
        document.querySelectorAll("[data-sci-panel]").forEach((panel) => {
            panel.classList.toggle("hidden", panel.getAttribute("data-sci-panel") !== modKey);
        });
    };

    window.selectOriginsStage = function (idx) {
        window.appState.originsStageIndex = idx;
        renderOriginsStage();
    };

    function renderOriginsStage() {
        const btnsEl = document.getElementById("origins-stage-buttons");
        const detailEl = document.getElementById("origins-stage-detail");
        if (!btnsEl || !detailEl) return;

        const idx = Math.min(window.appState.originsStageIndex, ORIGINS_STAGES.length - 1);
        const st = ORIGINS_STAGES[idx];

        btnsEl.innerHTML = ORIGINS_STAGES.map((item, i) => {
            const active = i === idx;
            return `
                <button type="button" onclick="selectOriginsStage(${i})"
                    class="shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${active
                        ? "bg-cyan-400 text-slate-950"
                        : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-cyan-500/40"}">
                    ${escapeHtml(item.label)}
                </button>
            `;
        }).join("");

        detailEl.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-cyan-400">${escapeHtml(st.label)} • ${escapeHtml(st.region)}</span>
            </div>
            <h3 class="text-base sm:text-lg font-bold text-white">${escapeHtml(st.title)}</h3>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${escapeHtml(st.summary)}</p>
        `;
    }

    window.selectTamkeenPillar = function (pillarKey) {
        window.appState.tamkeenPillar = pillarKey;
        document.querySelectorAll(".tamkeen-pillar-btn").forEach((btn) => {
            const active = btn.getAttribute("data-tamkeen-btn") === pillarKey;
            btn.className = active
                ? "tamkeen-pillar-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-400 text-slate-950 transition-colors"
                : "tamkeen-pillar-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:border-emerald-500/40 transition-colors";
        });
        document.querySelectorAll("[data-tamkeen-panel]").forEach((panel) => {
            panel.classList.toggle("hidden", panel.getAttribute("data-tamkeen-panel") !== pillarKey);
        });
    };

    window.updateTamkeenChecklist = function () {
        const boxes = Array.from(document.querySelectorAll(".tamkeen-chk"));
        const checked = boxes.filter((b) => b.checked).length;
        const counter = document.getElementById("tamkeen-check-counter");
        if (counter) {
            counter.textContent = `${checked} / ${boxes.length} Checked`;
        }
    };

    // =====================================================
    // BOOTSTRAP
    // =====================================================
    document.addEventListener("DOMContentLoaded", async () => {
        initSliderDots();
        initScrollProgress();
        renderOriginsStage();

        const [seerahRes, anbiyaRes, aqeedahRes] = await Promise.allSettled([
            loadXmlFile("./seerah.xml"),
            loadXmlFile("./anbiya.xml"),
            loadXmlFile("./aqeedah.xml")
        ]);

        if (seerahRes.status === "fulfilled") {
            window.appState.seerahData = seerahRes.value;
            renderSeerahModule();
        }
        if (anbiyaRes.status === "fulfilled") {
            window.appState.anbiyaData = anbiyaRes.value;
            renderAnbiyaModule();
        }
        if (aqeedahRes.status === "fulfilled") {
            window.appState.aqeedahData = aqeedahRes.value;
            renderAqeedahModule();
        }
    });

})();
