import { api } from './api/client.js';
import { renderDashboard } from './components/dashboard.js';
import { renderHistoryStrip } from './components/historyBar.js';
import { BOOK_SECTIONS, findExerciseById } from './data/bookStructure.js';
import { renderAssessmentEngine } from './engines/assessmentEngine.js';
import {
  renderCheatSheetEngine,
  renderCostBenefitEngine,
  renderDistortionsQuizEngine,
  renderDownwardArrowEngine,
  renderRecoveryCircleEngine,
  renderWorstBestAvgEngine,
} from './engines/cognitiveToolsEngine.js';
import { renderDailyMoodJournalEngine } from './engines/dailyMoodJournalEngine.js';
import { renderPositiveReframingEngine } from './engines/positiveReframingEngine.js';
import {
  renderBehavioralToolsEngine,
  renderBenchmarksEngine,
  renderDecisionToolEngine,
  renderMagicalThinkingEngine,
  renderReflectionEngine,
  renderTechniquesHubEngine,
} from './engines/reflectionAndResourcesEngine.js';
import {
  renderFloodingEngine,
  renderRelationshipJournalEngine,
  renderSessionEvalEngine,
} from './engines/relationshipAndExposureEngine.js';
import { el, formatDate, showToast } from './utils/dom.js';

const TOOLKIT_ITEMS = [
  { id: 'ch1_assessment', label: 'Mood Check-In (Ch 1)' },
  { id: 'ch10_daily_mood_journal', label: 'Daily Mood Journal (Ch 10)' },
  { id: 'ch10_positive_reframing_tool', label: 'Positive Reframing Tool' },
  { id: 'ch16_cba', label: 'Cost-Benefit Analysis' },
  { id: 'ch19_evidence', label: 'Examine the Evidence' },
  { id: 'ch17_downward_arrow', label: 'Downward Arrow & 23 Beliefs' },
  { id: 'ch17_relationship_journal', label: 'Relationship Journal (EAR)' },
  { id: 'ch18_flooding', label: 'Flooding Flowsheet + Timer' },
  { id: 'ch21_wba', label: 'Worst, Best, Average' },
  { id: 'ch28_retake', label: 'Retake & Score Calculator (Ch 28)' },
  { id: 'ch33_decision_tool', label: 'Decision-Making Tool (#32)' },
  { id: 'ch33_techniques_hub', label: '50 Techniques Encyclopedia' },
];

const state = {
  view: 'dashboard', // 'dashboard' | 'exercise'
  navTab: 'book',    // 'book' | 'toolkit'
  activeExerciseId: 'ch1_assessment',
  activeEntryId: null,
  justSavedEntryId: null,
  justSavedSelector: null,
  sidebarOpen: false,
  sidebarCollapsed: localStorage.getItem('fg_sidebar_collapsed') === '1',
  sidebarWidth: Math.min(540, Math.max(240, Number(localStorage.getItem('fg_sidebar_width')) || 316)),
  searchQuery: '',
  authProtected: false,
  locked: false,
  dashboardData: { completed_exercises: [], completed_chapters: [], assessment_series: {}, comparisons: {}, recent_entries: [] },
  exerciseEntries: [],
};

const ALL_CHAPTERS = BOOK_SECTIONS.flatMap((sec) => sec.chapters.map((ch) => ({ section: sec, chapter: ch })));
const TOTAL_EXERCISES = ALL_CHAPTERS.reduce((acc, item) => acc + item.chapter.exercises.length, 0);

async function refreshDashboard() {
  state.dashboardData = await api.dashboard();
}

async function openExercise(exerciseId, entryId = null) {
  state.view = 'exercise';
  state.activeExerciseId = exerciseId;
  state.activeEntryId = entryId;
  state.justSavedEntryId = null;
  state.justSavedSelector = null;
  state.sidebarOpen = false;
  state.exerciseEntries = await api.listEntries({ exercise_id: exerciseId });
  if (!entryId && state.exerciseEntries.length > 0) {
    state.activeEntryId = state.exerciseEntries[0].id;
  }
  renderApp();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

async function openDashboard() {
  state.view = 'dashboard';
  state.justSavedEntryId = null;
  state.justSavedSelector = null;
  state.sidebarOpen = false;
  await refreshDashboard();
  renderApp();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderEngine({ section, chapter, exercise, activeEntry }) {
  const onSave = async ({ session_tag = '', notes = '', payload, focusSelector = null }) => {
    let saved;
    if (state.activeEntryId && activeEntry) {
      saved = await api.updateEntry(state.activeEntryId, {
        title: exercise.title,
        session_tag,
        notes,
        payload,
      });
      showToast('Updated in SQLite!');
    } else {
      saved = await api.createEntry({
        exercise_id: exercise.id,
        chapter_id: chapter.id,
        section_id: section.id,
        title: exercise.title,
        session_tag,
        notes,
        payload,
      });
      state.activeEntryId = saved.id;
      showToast('Saved to SQLite!');
    }
    state.justSavedEntryId = saved.id;
    state.justSavedSelector = focusSelector;
    state.exerciseEntries = await api.listEntries({ exercise_id: exercise.id });
    await refreshDashboard();
    renderApp();
    return saved;
  };

  const props = { exercise, entry: activeEntry, onSave, dashboardData: state.dashboardData };
  switch (exercise.engine) {
    case 'assessment': return renderAssessmentEngine(props);
    case 'daily_mood_journal': return renderDailyMoodJournalEngine(props);
    case 'positive_reframing': return renderPositiveReframingEngine(props);
    case 'distortions_quiz': return renderDistortionsQuizEngine(props);
    case 'cheat_sheet': return renderCheatSheetEngine(props);
    case 'recovery_circle': return renderRecoveryCircleEngine(props);
    case 'cost_benefit': return renderCostBenefitEngine(props);
    case 'downward_arrow': return renderDownwardArrowEngine(props);
    case 'worst_best_avg': return renderWorstBestAvgEngine(props);
    case 'relationship_journal': return renderRelationshipJournalEngine(props);
    case 'flooding': return renderFloodingEngine(props);
    case 'session_eval': return renderSessionEvalEngine(props);
    case 'reflection': return renderReflectionEngine(props);
    case 'magical_thinking': return renderMagicalThinkingEngine(props);
    case 'benchmarks': return renderBenchmarksEngine(props);
    case 'techniques_hub': return renderTechniquesHubEngine(props);
    case 'decision_tool': return renderDecisionToolEngine(props);
    case 'behavioral_tools': return renderBehavioralToolsEngine(props);
    default: return el('div', { className: 'card' }, 'Unknown exercise engine.');
  }
}

function renderSidebarList(scroll) {
  scroll.innerHTML = '';
  const q = state.searchQuery.trim().toLowerCase();
  const doneChapters = new Set(state.dashboardData.completed_chapters || []);
  const currentMeta = findExerciseById(state.activeExerciseId);

  if (state.navTab === 'book') {
    let anyMatch = false;
    BOOK_SECTIONS.forEach((sec) => {
      const matchingChapters = sec.chapters.filter((ch) => {
        if (!q) return true;
        return (
          ch.title.toLowerCase().includes(q) ||
          sec.title.toLowerCase().includes(q) ||
          ch.exercises.some((ex) => ex.title.toLowerCase().includes(q))
        );
      });
      if (matchingChapters.length === 0) return;
      anyMatch = true;
      scroll.appendChild(el('div', { className: 'sec-title' }, sec.title));
      matchingChapters.forEach((ch) => {
        const isActive = state.view === 'exercise' && currentMeta?.chapter.id === ch.id;
        const isDone = doneChapters.has(ch.id);
        scroll.appendChild(
          el('button', {
            className: `ch-btn ${isActive ? 'active' : ''}`,
            onclick: () => openExercise(ch.exercises[0].id),
          }, [
            el('span', {}, ch.title),
            isDone ? el('span', { className: 'badge-done', title: 'Completed' }, '✓') : null,
          ])
        );
      });
    });
    if (!anyMatch) {
      scroll.appendChild(el('div', { className: 'empty-note', style: { margin: '12px 6px' } }, 'No chapters match your search.'));
    }
  } else {
    scroll.appendChild(el('div', { className: 'sec-title' }, 'Daily Core Tools'));
    const matchingTools = TOOLKIT_ITEMS.filter((item) => !q || item.label.toLowerCase().includes(q));
    if (matchingTools.length === 0) {
      scroll.appendChild(el('div', { className: 'empty-note', style: { margin: '12px 6px' } }, 'No tools match your search.'));
    } else {
      matchingTools.forEach((item) => {
        const isActive = state.view === 'exercise' && state.activeExerciseId === item.id;
        scroll.appendChild(
          el('button', {
            className: `ch-btn ${isActive ? 'active' : ''}`,
            onclick: () => openExercise(item.id),
          }, item.label)
        );
      });
    }
  }
}

function svgIcon(pathD) {
  return el('span', {
    style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
    html: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pathD}</svg>`,
  });
}

function toggleSidebarCollapsed(collapsed) {
  state.sidebarCollapsed = collapsed;
  localStorage.setItem('fg_sidebar_collapsed', collapsed ? '1' : '0');
  renderApp();
}

function renderSidebar() {
  const sidebar = el('aside', {
    className: `sidebar no-print ${state.sidebarOpen ? 'open' : ''} ${state.sidebarCollapsed ? 'collapsed' : ''}`,
    style: state.sidebarCollapsed ? {} : { width: `${state.sidebarWidth}px` },
    title: state.sidebarCollapsed ? 'Click anywhere to expand sidebar' : '',
    onclick: (e) => {
      if (state.sidebarCollapsed && window.innerWidth > 900) {
        e.stopPropagation();
        toggleSidebarCollapsed(false);
      }
    },
  });
  const completedCount = (state.dashboardData.completed_exercises || []).length;
  const pctDone = TOTAL_EXERCISES ? Math.min(100, Math.round((completedCount / TOTAL_EXERCISES) * 100)) : 0;

  // Slim collapsed rail (logo + icons, click anywhere to open)
  const rail = el('div', { className: 'sidebar-rail' }, [
    el('div', { className: 'rail-logo', 'aria-label': 'Feeling Great' }, 'FG'),
    el('div', {
      className: `rail-icon-btn ${state.view === 'dashboard' ? 'active' : ''}`,
      title: 'Progress Dashboard',
    }, svgIcon('<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>')),
    el('div', {
      className: `rail-icon-btn ${state.view === 'exercise' && state.navTab === 'book' ? 'active' : ''}`,
      title: 'Chapters (Ch 1–33)',
    }, svgIcon('<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>')),
    el('div', {
      className: `rail-icon-btn ${state.view === 'exercise' && state.navTab === 'toolkit' ? 'active' : ''}`,
      title: 'Quick Toolkit',
    }, svgIcon('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>')),
    el('div', { className: 'rail-expand-hint', title: 'Expand sidebar' }, svgIcon('<path d="m9 18 6-6-6-6"/>')),
  ]);

  const expanded = el('div', { className: 'sidebar-expanded-content' });

  expanded.appendChild(
    el('div', { className: 'sidebar-header' }, [
      el('div', { className: 'brand' }, [
        el('span', {}, 'Feeling Great'),
        el('div', { style: { display: 'flex', gap: '6px', alignItems: 'center' } }, [
          el('button', {
            className: 'btn btn-sm sidebar-collapse-btn',
            title: 'Collapse sidebar',
            'aria-label': 'Collapse sidebar',
            onclick: (e) => {
              e.stopPropagation();
              toggleSidebarCollapsed(true);
            },
          }, svgIcon('<path d="m15 18-6-6 6-6"/>')),
          el('button', {
            className: 'btn btn-sm',
            style: { display: state.sidebarOpen ? 'inline-flex' : 'none' },
            onclick: () => { state.sidebarOpen = false; renderApp(); },
            'aria-label': 'Close navigation',
          }, '✕'),
        ]),
      ]),
      el('div', { className: 'brand-sub' }, 'TEAM-CBT Interactive Workbook'),
      el('button', {
        className: `btn btn-sm ${state.view === 'dashboard' ? 'btn-primary' : ''}`,
        style: { width: '100%', marginTop: '12px', justifyContent: 'center' },
        onclick: openDashboard,
      }, 'Progress Dashboard'),
      el('div', { className: 'sidebar-progress-wrap' }, [
        el('div', { className: 'sidebar-progress-meta' }, [
          el('span', {}, 'Workbook Progress'),
          el('span', {}, `${completedCount}/${TOTAL_EXERCISES} (${pctDone}%)`),
        ]),
        el('div', { className: 'sidebar-progress-track' }, [
          el('div', { className: 'sidebar-progress-fill', style: { width: `${pctDone}%` } }),
        ]),
      ]),
    ])
  );

  expanded.appendChild(
    el('div', { className: 'nav-tabs' }, [
      el('button', {
        className: `nav-tab ${state.navTab === 'book' ? 'active' : ''}`,
        onclick: () => { state.navTab = 'book'; renderApp(); },
      }, 'By Book (Ch 1–33)'),
      el('button', {
        className: `nav-tab ${state.navTab === 'toolkit' ? 'active' : ''}`,
        onclick: () => { state.navTab = 'toolkit'; renderApp(); },
      }, 'Quick Toolkit'),
    ])
  );

  const scroll = el('div', { className: 'sidebar-scroll' });

  expanded.appendChild(
    el('div', { className: 'sidebar-search-wrap' }, [
      el('input', {
        type: 'search',
        className: 'sidebar-search',
        placeholder: state.navTab === 'book' ? 'Filter chapters or exercises…' : 'Filter toolkit…',
        value: state.searchQuery,
        'aria-label': 'Filter navigation',
        oninput: (e) => {
          state.searchQuery = e.target.value;
          renderSidebarList(scroll);
        },
      }),
    ])
  );

  renderSidebarList(scroll);
  expanded.appendChild(scroll);

  // Drag resizer handle on right edge
  const resizer = el('div', {
    className: 'sidebar-resizer',
    title: 'Drag to resize sidebar',
    onmousedown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startW = sidebar.getBoundingClientRect().width;
      sidebar.classList.add('resizing');
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';

      const onMove = (moveEvt) => {
        const nextW = Math.min(540, Math.max(240, Math.round(startW + (moveEvt.clientX - startX))));
        state.sidebarWidth = nextW;
        sidebar.style.width = `${nextW}px`;
      };

      const onUp = () => {
        sidebar.classList.remove('resizing');
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        localStorage.setItem('fg_sidebar_width', String(state.sidebarWidth));
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
  });

  sidebar.append(rail, expanded, resizer);
  return sidebar;
}

function renderMain() {
  const main = el('main', { className: 'main' });

  if (state.view === 'dashboard') {
    main.appendChild(renderDashboard({
      data: state.dashboardData,
      onNavigateExercise: (exId, entryId = null) => openExercise(exId, entryId),
      onImported: openDashboard,
    }));
    return main;
  }

  const found = findExerciseById(state.activeExerciseId);
  if (!found) {
    main.appendChild(el('div', { className: 'card' }, 'Exercise not found.'));
    return main;
  }
  const { section, chapter, exercise } = found;

  // Chapter Header
  const chapterUnitDone = (state.dashboardData.completed_exercises || []).includes(`${chapter.id}_complete_unit`);
  main.appendChild(
    el('div', { className: 'topbar' }, [
      el('div', {}, [
        el('div', { className: 'eyebrow-meta' }, `${section.title} • ${chapter.pages}`),
        el('h1', {}, chapter.title),
        el('p', { className: 'muted', style: { margin: 0 } }, chapter.summary),
      ]),
      el('div', { className: 'no-print', style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, [
        chapter.exercises.length > 1
          ? el('button', {
              className: `btn btn-sm ${chapterUnitDone ? '' : 'btn-primary'}`,
              onclick: async () => {
                // Save current exercise if it has a Save button in DOM, then save chapter unit bundle
                const allChapterEntries = await api.listEntries({ chapter_id: chapter.id });
                const latestByEx = {};
                allChapterEntries.forEach((ent) => {
                  if (ent.exercise_id !== `${chapter.id}_complete_unit` && !latestByEx[ent.exercise_id]) {
                    latestByEx[ent.exercise_id] = { id: ent.id, title: ent.title, updated_at: ent.updated_at, scores: ent.scores };
                  }
                });
                await api.createEntry({
                  exercise_id: `${chapter.id}_complete_unit`,
                  chapter_id: chapter.id,
                  section_id: section.id,
                  title: `${chapter.title} — Complete Unit`,
                  session_tag: 'Complete Chapter Unit',
                  payload: { exercises_included: latestByEx, total_exercises: chapter.exercises.length },
                });
                await refreshDashboard();
                showToast(`Saved complete unit for ${chapter.title}!`);
                renderApp();
              },
            }, chapterUnitDone ? 'Save Complete Chapter Unit Again ✓' : 'Save Complete Chapter Unit')
          : null,
        el('button', { className: 'btn btn-sm', onclick: () => window.print() }, 'Print / PDF'),
      ]),
    ])
  );

  // Exercise Tabs within Chapter
  if (chapter.exercises.length > 1) {
    const tabs = el('div', { className: 'ex-tabs no-print' });
    chapter.exercises.forEach((ex) => {
      const hasSaved = (state.dashboardData.completed_exercises || []).includes(ex.id);
      tabs.appendChild(
        el('button', {
          className: `ex-tab ${ex.id === exercise.id ? 'active' : ''}`,
          onclick: () => openExercise(ex.id),
        }, `${ex.title}${hasSaved ? ' ✓' : ''}`)
      );
    });
    main.appendChild(tabs);
  }

  // History / Retake Strip
  const activeEntry = state.exerciseEntries.find((e) => e.id === state.activeEntryId) || null;
  main.appendChild(
    renderHistoryStrip({
      entries: state.exerciseEntries,
      activeEntryId: state.activeEntryId,
      onSelectEntry: (id) => {
        state.activeEntryId = id;
        renderApp();
      },
      onNewAttempt: () => {
        state.activeEntryId = null;
        renderApp();
      },
      onCloneEntry: async (id) => {
        const src = state.exerciseEntries.find((e) => e.id === id);
        if (!src) return;
        const cloned = await api.createEntry({
          exercise_id: exercise.id,
          chapter_id: chapter.id,
          section_id: section.id,
          title: exercise.title,
          session_tag: src.session_tag ? `${src.session_tag} (Retake)` : 'Retake',
          notes: src.notes || '',
          payload: src.payload,
        });
        state.exerciseEntries = await api.listEntries({ exercise_id: exercise.id });
        state.activeEntryId = cloned.id;
        await refreshDashboard();
        showToast('Cloned as a new dated attempt!');
        renderApp();
      },
      onDeleteEntry: async (id) => {
        await api.deleteEntry(id);
        state.exerciseEntries = await api.listEntries({ exercise_id: exercise.id });
        state.activeEntryId = state.exerciseEntries[0]?.id || null;
        await refreshDashboard();
        showToast('Attempt deleted.');
        renderApp();
      },
    })
  );

  const engineNode = renderEngine({ section, chapter, exercise, activeEntry });
  main.appendChild(engineNode);

  // If the exercise engine didn't render its own saved-result card, show a clear saved summary card right here
  if (activeEntry && !engineNode.querySelector('.saved-result-card') && !engineNode.classList.contains('saved-result-card')) {
    main.appendChild(renderSavedSummaryCard(activeEntry));
  }

  // Previous / Next Chapter navigation
  const chIdx = ALL_CHAPTERS.findIndex((item) => item.chapter.id === chapter.id);
  const prevItem = chIdx > 0 ? ALL_CHAPTERS[chIdx - 1] : null;
  const nextItem = chIdx >= 0 && chIdx < ALL_CHAPTERS.length - 1 ? ALL_CHAPTERS[chIdx + 1] : null;
  if (prevItem || nextItem) {
    main.appendChild(
      el('div', { className: 'chapter-nav no-print' }, [
        prevItem
          ? el('button', {
              className: 'btn btn-sm',
              onclick: () => openExercise(prevItem.chapter.exercises[0].id),
            }, `← ${prevItem.chapter.title}`)
          : el('span', {}),
        nextItem
          ? el('button', {
              className: 'btn btn-sm btn-primary',
              onclick: () => openExercise(nextItem.chapter.exercises[0].id),
            }, `${nextItem.chapter.title} →`)
          : null,
      ])
    );
  }

  return main;
}

function renderMobileBar() {
  return el('header', { className: 'mobile-bar no-print' }, [
    el('div', { className: 'brand', style: { fontSize: '1.08rem' } }, 'Feeling Great'),
    el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, [
      el('button', { className: 'btn btn-sm', onclick: openDashboard }, 'Dashboard'),
      el('button', {
        className: 'btn btn-sm btn-primary',
        onclick: () => { state.sidebarOpen = true; renderApp(); },
      }, 'Chapters'),
    ]),
  ]);
}

function renderSavedSummaryCard(entry) {
  const p = entry.payload || {};
  const details = [];

  if (Array.isArray(p.advantages) || Array.isArray(p.disadvantages)) {
    const advCount = (p.advantages || []).filter((x) => String(x || '').trim()).length;
    const disCount = (p.disadvantages || []).filter((x) => String(x || '').trim()).length;
    details.push({ label: 'Advantages', value: `${advCount} item(s) — Weight ${p.weightAdv ?? 50}` });
    details.push({ label: 'Disadvantages', value: `${disCount} item(s) — Weight ${p.weightDis ?? 50}` });
  } else if (Array.isArray(p.chain)) {
    const filled = p.chain.filter((x) => String(x || '').trim());
    details.push({ label: 'Thought Chain Steps', value: String(filled.length) });
    if (filled.length > 0) details.push({ label: 'Deepest / Core Thought', value: filled[filled.length - 1] });
  } else if (Array.isArray(p.spokes)) {
    const filled = p.spokes.filter((s) => String(s?.technique || s?.notes || '').trim());
    details.push({ label: 'Completed Spokes', value: `${filled.length} / ${p.spokes.length}` });
  } else if (Array.isArray(p.rows)) {
    const filled = p.rows.filter((r) => String(r?.evidence || r?.negative || r?.thought || '').trim());
    details.push({ label: 'Recorded Items', value: String(filled.length) });
  } else if (p.reframes && Array.isArray(p.reframes)) {
    const filled = p.reframes.filter((r) => String(r?.reframe || r?.positive || '').trim());
    details.push({ label: 'Positive Reframes', value: String(filled.length) });
  } else if (p.answers && typeof p.answers === 'object') {
    const answered = Object.values(p.answers).filter((v) => String(v || '').trim()).length;
    details.push({ label: 'Answered Prompts', value: String(answered) });
  } else if (p.fear || Array.isArray(p.exposures)) {
    if (p.fear) details.push({ label: 'Target Fear', value: p.fear });
    if (Array.isArray(p.exposures)) details.push({ label: 'Exposure Steps', value: String(p.exposures.length) });
  } else if (p.whatSaid || p.ear) {
    if (p.whatSaid) details.push({ label: 'Situation', value: p.whatSaid });
  }

  if (entry.notes) {
    details.push({ label: 'Notes', value: entry.notes });
  }

  return el('div', { className: 'card saved-result-card' }, [
    el('div', { className: 'saved-result-header' }, [
      el('h3', { style: { margin: 0 } }, 'Saved Result'),
      el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, [
        entry.session_tag ? el('span', { className: 'pill' }, entry.session_tag) : null,
        el('span', { className: 'badge-done' }, `Saved ✓ ${formatDate(entry.updated_at || entry.created_at)}`),
      ]),
    ]),
    details.length > 0
      ? el('div', { className: 'grid-2' }, details.map((d) =>
          el('div', { className: 'stat-box' }, [
            el('div', { className: 'stat-label' }, d.label),
            el('div', { style: { fontWeight: '600', color: 'var(--text)' } }, d.value),
          ])
        ))
      : el('p', { className: 'muted', style: { margin: 0 } }, 'Your response has been saved locally and is ready to review or update anytime.'),
  ]);
}

function renderUnlockScreen() {
  let code = '';
  let errText = '';
  const errEl = el('div', { className: 'muted', style: { color: 'var(--danger)', marginTop: '8px', display: 'none' } });

  const form = el('form', {
    className: 'card',
    style: { maxWidth: '400px', width: '100%', margin: '0 auto' },
    onsubmit: async (e) => {
      e.preventDefault();
      errEl.style.display = 'none';
      try {
        await api.login(code);
        state.locked = false;
        await refreshDashboard();
        renderApp();
      } catch {
        errText = 'Incorrect passcode. Please try again.';
        errEl.textContent = errText;
        errEl.style.display = 'block';
      }
    },
  }, [
    el('h1', { style: { fontSize: '1.35rem' } }, 'Feeling Great'),
    el('p', { className: 'muted' }, 'Enter your workbook passcode to unlock your personal entries.'),
    el('label', { className: 'stat-label' }, 'Passcode'),
    el('input', {
      type: 'password',
      autocomplete: 'current-password',
      placeholder: 'Enter passcode…',
      style: { fontSize: '16px', marginBottom: '12px' },
      oninput: (e) => { code = e.target.value; },
    }),
    el('button', { type: 'submit', className: 'btn btn-primary', style: { width: '100%' } }, 'Unlock Workbook'),
    errEl,
  ]);

  return el('div', {
    style: { minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' },
  }, form);
}

function renderApp() {
  const root = document.getElementById('app');
  root.innerHTML = '';
  if (state.locked) {
    root.appendChild(renderUnlockScreen());
    return;
  }
  const backdrop = el('div', {
    className: `sidebar-backdrop no-print ${state.sidebarOpen ? 'open' : ''}`,
    onclick: () => { state.sidebarOpen = false; renderApp(); },
  });
  root.appendChild(renderMobileBar());
  root.appendChild(backdrop);
  root.appendChild(el('div', { className: 'layout' }, [renderSidebar(), renderMain()]));

  if (state.justSavedEntryId && state.justSavedEntryId === state.activeEntryId) {
    const target = state.justSavedSelector ? root.querySelector(state.justSavedSelector) : null;
    const card = target?.querySelector('.inline-scale-result') || target || root.querySelector('.saved-result-card');
    if (card) {
      card.classList.add('just-saved');
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    state.justSavedEntryId = null;
    state.justSavedSelector = null;
  }
}

async function init() {
  try {
    const auth = await api.authStatus();
    state.authProtected = Boolean(auth.protected);
    state.locked = Boolean(auth.protected && !auth.authenticated);
    if (!state.locked) {
      await refreshDashboard();
    }
  } catch (err) {
    console.error(err);
  }
  renderApp();
}

init();
