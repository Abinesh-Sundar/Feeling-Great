import { api } from '../api/client.js';
import { el, formatDate, showToast } from '../utils/dom.js';
import { BOOK_SECTIONS } from '../data/bookStructure.js';

function renderLineChartSvg(series) {
  const keys = ['depression', 'anxiety', 'anger', 'happiness'].filter((k) => (series[k] || []).length > 0);
  if (keys.length === 0) {
    return el('div', { className: 'empty-note' }, 'Complete Chapter 1 or Chapter 31 mood scales to see your longitudinal trend chart.');
  }

  const colors = { depression: '#ca8a04', anxiety: '#c2410c', anger: '#b91c1c', happiness: '#2563eb' };
  const w = 680;
  const h = 220;
  const padL = 38;
  const padR = 20;
  const padY = 22;

  const xFor = (i, len) => (len <= 1 ? padL + (w - padL - padR) / 2 : padL + (i / (len - 1)) * (w - padL - padR));
  const yFor = (val) => h - padY - (Math.min(20, Math.max(0, val)) / 20) * (h - 2 * padY);

  const svgParts = [];
  [0, 5, 10, 15, 20].forEach((tick) => {
    const y = yFor(tick);
    const stroke = tick === 0 ? '#94a3b8' : '#e2e8f0';
    svgParts.push(`<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="${stroke}" stroke-dasharray="${tick === 0 ? '' : '4 4'}" />`);
    svgParts.push(`<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#555c6b">${tick}</text>`);
  });

  for (const k of keys) {
    const pts = series[k];
    const coords = pts.map((p, i) => `${xFor(i, pts.length)},${yFor(p.score)}`).join(' ');
    svgParts.push(`<polyline fill="none" stroke="${colors[k]}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${coords}" />`);
    pts.forEach((p, i) => {
      svgParts.push(`<circle cx="${xFor(i, pts.length)}" cy="${yFor(p.score)}" r="4.5" fill="#ffffff" stroke="${colors[k]}" stroke-width="2.2"><title>${k}: ${p.score}/20 (${p.severity})</title></circle>`);
    });
  }

  const legend = el(
    'div',
    { style: { display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '10px', fontSize: '0.84rem', fontWeight: '500' } },
    keys.map((k) =>
      el('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, [
        el('span', { style: { width: '10px', height: '10px', borderRadius: '50%', background: colors[k], display: 'inline-block' } }),
        k.charAt(0).toUpperCase() + k.slice(1),
      ])
    )
  );

  const svgWrap = el('div', { html: `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:740px;height:auto;display:block;">${svgParts.join('')}</svg>` });
  return el('div', {}, svgWrap, legend);
}

export function renderDashboard({ data, onNavigateExercise, onImported }) {
  const totalExercises = BOOK_SECTIONS.reduce((acc, s) => acc + s.chapters.reduce((cAcc, c) => cAcc + c.exercises.length, 0), 0);
  const completedCount = (data.completed_exercises || []).length;
  const pctDone = totalExercises ? Math.round((completedCount / totalExercises) * 100) : 0;

  const root = el('div', {});

  if (data.suicidal_alert) {
    root.appendChild(
      el('div', { className: 'alert-crisis' }, [
        el('strong', {}, 'Support & Safety Reminder: '),
        'You recently reported suicidal thoughts or urges on a mood survey. Please consider reaching out to a trusted person, healthcare professional, or crisis helpline (988 in the US/Canada, or your local emergency/crisis service).',
      ])
    );
  }

  const fileInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    style: { display: 'none' },
    onchange: async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const res = await api.importJson(parsed);
        showToast(`Imported ${res.imported} entries (${res.skipped} skipped)`);
        if (onImported) await onImported();
      } catch (err) {
        showToast(`Import failed: ${err.message}`);
      } finally {
        fileInput.value = '';
      }
    },
  });

  root.appendChild(
    el('div', { className: 'topbar' }, [
      el('div', {}, [
        el('h1', {}, 'Feeling Great — Progress Dashboard'),
        el('p', { className: 'muted', style: { margin: 0 } }, 'All exercises & assessments are saved with dates so you can retake and compare anytime.'),
      ]),
      el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, [
        fileInput,
        el('button', { className: 'btn btn-sm', onclick: () => fileInput.click() }, 'Import JSON'),
        el('a', { className: 'btn btn-sm', href: '/api/export/json', download: 'feeling_great_export.json' }, 'Export JSON'),
        el('a', { className: 'btn btn-sm', href: '/api/export/csv', download: 'feeling_great_export.csv' }, 'Export CSV'),
        el('button', { className: 'btn btn-primary btn-sm', onclick: () => onNavigateExercise('ch10_daily_mood_journal') }, '+ New Daily Mood Journal'),
      ]),
    ])
  );

  root.appendChild(
    el('div', { className: 'grid-4', style: { marginBottom: '18px' } }, [
      el('div', { className: 'stat-box' }, [
        el('div', { className: 'stat-label' }, 'Workbook Completion'),
        el('div', { className: 'stat-val' }, `${completedCount} / ${totalExercises} (${pctDone}%)`),
      ]),
      el('div', { className: 'stat-box' }, [
        el('div', { className: 'stat-label' }, 'Total Saved Attempts'),
        el('div', { className: 'stat-val' }, String(data.total_entries || 0)),
      ]),
      el('div', { className: 'stat-box' }, [
        el('div', { className: 'stat-label' }, 'Latest Depression'),
        el('div', { className: 'stat-val' }, data.comparisons?.depression ? `${data.comparisons.depression.latest.score}/20` : '—'),
      ]),
      el('div', { className: 'stat-box' }, [
        el('div', { className: 'stat-label' }, 'Latest Happiness'),
        el('div', { className: 'stat-val' }, data.comparisons?.happiness ? `${data.comparisons.happiness.latest.score}/20` : '—'),
      ]),
    ])
  );

  // Longitudinal chart card
  root.appendChild(
    el('div', { className: 'card' }, [
      el('h2', {}, 'Mood Trends Over Time (0–20 Scales)'),
      renderLineChartSvg(data.assessment_series || {}),
    ])
  );

  // Chapter 28 Score Calculator (Baseline vs Latest)
  const cmp = data.comparisons || {};
  const cmpKeys = Object.keys(cmp);
  const cmpCard = el('div', { className: 'card' }, [
    el('h2', {}, 'Baseline vs. Latest Score Calculator (Chapter 1 vs. Retakes)'),
  ]);
  if (cmpKeys.length === 0) {
    cmpCard.appendChild(
      el('div', { className: 'empty-note', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' } }, [
        el('span', {}, 'Take Chapter 1 Assessment to establish your baseline, then retake in Chapter 28 or anytime to see your progress.'),
        el('button', { className: 'btn btn-sm btn-primary', onclick: () => onNavigateExercise('ch1_assessment') }, 'Start Chapter 1 Survey'),
      ])
    );
  } else {
    const tbl = el('table', { className: 'fg-table' }, [
      el('thead', {}, el('tr', {}, ['Test', 'Baseline', 'Latest', 'Change', 'Latest Severity'].map((h) => el('th', {}, h)))),
      el(
        'tbody',
        {},
        cmpKeys.map((k) => {
          const row = cmp[k];
          const chg = row.change;
          const pct = row.pct_change !== null ? ` (${chg > 0 ? '+' : ''}${row.pct_change}%)` : '';
          return el('tr', {}, [
            el('td', { style: { fontWeight: '600', textTransform: 'capitalize' } }, k.replace('_', ' ')),
            el('td', {}, `${row.baseline.score} / ${row.baseline.max_score}`),
            el('td', {}, `${row.latest.score} / ${row.latest.max_score}`),
            el('td', {}, `${chg > 0 ? '+' : ''}${chg}${pct}`),
            el('td', {}, row.latest.severity),
          ]);
        })
      ),
    ]);
    cmpCard.appendChild(tbl);
  }
  root.appendChild(cmpCard);

  // Recent Activity
  const recentCard = el('div', { className: 'card' }, [el('h2', {}, 'Recent Saved Exercises')]);
  const rec = data.recent_entries || [];
  if (rec.length === 0) {
    recentCard.appendChild(el('div', { className: 'empty-note' }, 'No exercises saved yet. Start with Chapter 1: How Are You Feeling?'));
  } else {
    recentCard.appendChild(
      el('table', { className: 'fg-table' }, [
        el('thead', {}, el('tr', {}, ['Date', 'Exercise', 'Tag', 'Action'].map((h) => el('th', {}, h)))),
        el(
          'tbody',
          {},
          rec.map((r) =>
            el('tr', {}, [
              el('td', {}, formatDate(r.created_at)),
              el('td', {}, r.title),
              el('td', {}, r.session_tag || '—'),
              el('td', {}, el('button', { className: 'btn btn-sm', onclick: () => onNavigateExercise(r.exercise_id, r.id) }, 'Open')),
            ])
          )
        ),
      ])
    );
  }
  root.appendChild(recentCard);

  return root;
}
