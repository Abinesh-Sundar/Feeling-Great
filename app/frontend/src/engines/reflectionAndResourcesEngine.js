import { COGNITIVE_DISTORTIONS, FIFTY_TECHNIQUES, MAGICAL_THINKING_QUIZ_ROWS, RESISTANCE_TABLE_ROWS } from '../data/bookContent.js';
import { el } from '../utils/dom.js';

export function renderReflectionEngine({ exercise, entry, onSave }) {
  const cfg = exercise.config || {};
  const payload = structuredClone(entry?.payload || {});
  const root = el('div', {});
  let showAns = false;

  if (cfg.referenceTable === 'resistance') {
    root.appendChild(
      el('div', { className: 'card-muted' }, [
        el('h3', {}, 'The Resistance Table (p. 22)'),
        el('table', { className: 'fg-table' }, [
          el('thead', {}, el('tr', {}, ['Target', 'What Does Recovery Look Like?', 'Outcome Resistance', 'Process Resistance'].map((h) => el('th', {}, h)))),
          el('tbody', {}, RESISTANCE_TABLE_ROWS.map((r) =>
            el('tr', {}, [r.target, r.recovery, r.outcome, r.process].map((c) => el('td', {}, c)))
          )),
        ]),
      ])
    );
  }

  const card = el('div', { className: 'card' });
  (cfg.questions || []).forEach((q) => {
    const wrap = el('div', { style: { marginBottom: '16px' } });
    wrap.appendChild(el('label', { className: 'stat-label', style: { display: 'block', marginBottom: '6px' } }, q.label));
    if (q.type === 'textarea') {
      wrap.appendChild(el('textarea', { value: payload[q.id] || '', oninput: (e) => { payload[q.id] = e.target.value; } }));
    } else if (q.type === 'radio') {
      (q.options || []).forEach((opt) => {
        wrap.appendChild(
          el('label', { style: { display: 'flex', gap: '8px', margin: '4px 0', cursor: 'pointer', fontSize: '0.9rem' } }, [
            el('input', { type: 'radio', name: q.id, checked: payload[q.id] === opt, onchange: () => { payload[q.id] = opt; } }),
            opt,
          ])
        );
      });
    } else if (q.type === 'checkboxes') {
      payload[q.id] = payload[q.id] || [];
      (q.options || []).forEach((opt) => {
        wrap.appendChild(
          el('label', { style: { display: 'flex', gap: '8px', margin: '4px 0', cursor: 'pointer', fontSize: '0.9rem' } }, [
            el('input', {
              type: 'checkbox',
              checked: payload[q.id].includes(opt),
              onchange: (e) => {
                if (e.target.checked) { if (!payload[q.id].includes(opt)) payload[q.id].push(opt); }
                else payload[q.id] = payload[q.id].filter((x) => x !== opt);
              },
            }),
            opt,
          ])
        );
      });
    } else if (q.type === 'list') {
      const cnt = q.count || 5;
      if (!Array.isArray(payload[q.id])) {
        payload[q.id] = Array.from({ length: cnt }, (_, idx) => (q.prefill && q.prefill[idx]) || '');
      }
      payload[q.id].forEach((val, idx) => {
        wrap.appendChild(
          el('input', {
            type: 'text',
            value: val,
            placeholder: `${idx + 1}.`,
            style: { marginBottom: '6px' },
            oninput: (e) => { payload[q.id][idx] = e.target.value; },
          })
        );
      });
    }
    card.appendChild(wrap);
  });

  if (cfg.tablePrompt) {
    const tp = cfg.tablePrompt;
    payload.table = payload.table || tp.rows.map((r) => ({ row: r, col1: '', col2: '' }));
    card.appendChild(el('h3', {}, tp.title));
    const tbl = el('table', { className: 'fg-table' });
    tbl.appendChild(el('thead', {}, el('tr', {}, tp.columns.map((c) => el('th', {}, c)))));
    tbl.appendChild(
      el('tbody', {}, payload.table.map((rowObj) =>
        el('tr', {}, [
          el('td', { style: { fontWeight: '600', width: '160px' } }, rowObj.row),
          el('td', {}, el('textarea', { value: rowObj.col1 || '', oninput: (e) => { rowObj.col1 = e.target.value; } })),
          el('td', {}, el('textarea', { value: rowObj.col2 || '', oninput: (e) => { rowObj.col2 = e.target.value; } })),
        ])
      ))
    );
    card.appendChild(tbl);
  }

  const ansBox = el('div', { className: 'card-muted', style: { display: 'none', marginTop: '12px' } });
  if (cfg.revealAnswer) {
    ansBox.innerHTML = `<strong>Book Answer & Key Insight:</strong> ${cfg.revealAnswer}`;
  }

  const btns = el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, [
    el('button', { className: 'btn btn-primary', onclick: () => onSave({ payload }) }, entry ? 'Update Responses' : 'Save Responses to SQLite'),
    cfg.revealAnswer
      ? el('button', { className: 'btn', onclick: () => { showAns = !showAns; ansBox.style.display = showAns ? 'block' : 'none'; } }, 'Reveal Book Answer')
      : null,
  ]);
  card.append(btns, ansBox);
  root.appendChild(card);
  return root;
}

export function renderMagicalThinkingEngine({ entry, onSave }) {
  const payload = structuredClone(
    entry?.payload || {
      rows: MAGICAL_THINKING_QUIZ_ROWS.map((r) => ({ type: r.type, guess: '' })),
      overcome: '',
    }
  );
  let revealed = false;
  const root = el('div', { className: 'card' });
  root.appendChild(el('h3', {}, 'Magical Thinking Quiz (pp. 26, 29)'));
  const tbl = el('table', { className: 'fg-table' });
  tbl.appendChild(el('thead', {}, el('tr', {}, ['Type of Anxiety', 'How does this anxiety help or protect you? (Your Guess)', 'Book Answer'].map((h) => el('th', {}, h)))));
  const ansCells = [];
  tbl.appendChild(
    el('tbody', {}, MAGICAL_THINKING_QUIZ_ROWS.map((r, i) => {
      const ansTd = el('td', { style: { color: 'var(--primary)', fontSize: '0.84rem' } }, '— Hidden —');
      ansCells.push({ td: ansTd, text: r.answer });
      return el('tr', {}, [
        el('td', {}, [el('strong', {}, r.type), el('div', { className: 'muted', style: { fontSize: '0.82rem' } }, r.prompt)]),
        el('td', {}, el('textarea', { value: payload.rows[i]?.guess || '', oninput: (e) => { payload.rows[i].guess = e.target.value; } })),
        ansTd,
      ]);
    }))
  );
  root.appendChild(tbl);
  root.appendChild(el('label', { className: 'stat-label' }, 'What will you have to do (that you probably won’t want to do) to overcome your fears?'));
  root.appendChild(el('textarea', { value: payload.overcome || '', style: { marginBottom: '12px' }, oninput: (e) => { payload.overcome = e.target.value; } }));

  root.appendChild(
    el('div', { style: { display: 'flex', gap: '10px' } }, [
      el('button', { className: 'btn btn-primary', onclick: () => onSave({ payload }) }, entry ? 'Update Quiz' : 'Save Quiz'),
      el('button', {
        className: 'btn',
        onclick: () => {
          revealed = !revealed;
          ansCells.forEach((c) => { c.td.textContent = revealed ? c.text : '— Hidden —'; });
        },
      }, 'Reveal / Hide Book Answers (p. 29)'),
    ])
  );
  return root;
}

export function renderBenchmarksEngine({ dashboardData }) {
  const cmp = dashboardData?.comparisons || {};
  const root = el('div', { className: 'card' });
  root.appendChild(el('h3', {}, 'Chapter 6: TEAM-CBT Clinical Benchmarks vs. Your Progress (pp. 63–64)'));
  const rows = [
    ['Depression Reduction', '91%', cmp.depression ? `${cmp.depression.pct_change ?? 0}%` : 'No data yet'],
    ['Anxiety Reduction', '88%', cmp.anxiety ? `${cmp.anxiety.pct_change ?? 0}%` : 'No data yet'],
    ['Anger Reduction', '89%', cmp.anger ? `${cmp.anger.pct_change ?? 0}%` : 'No data yet'],
    ['Happiness Increase', '+85%', cmp.happiness ? `${cmp.happiness.pct_change ?? 0}%` : 'No data yet'],
  ];
  root.appendChild(
    el('table', { className: 'fg-table' }, [
      el('thead', {}, el('tr', {}, ['Metric', 'Book Benchmark (Single Session)', 'Your Baseline → Latest Change'].map((h) => el('th', {}, h)))),
      el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c) => el('td', {}, c))))),
    ])
  );
  return root;
}

export function renderTechniquesHubEngine() {
  const root = el('div', { className: 'card' });
  root.appendChild(el('h3', {}, 'Fifty Ways to Untwist Your Thinking (pp. 200–217)'));
  const search = el('input', { type: 'text', placeholder: 'Search 50 techniques or filter by category...', style: { maxWidth: '360px', marginBottom: '12px' } });
  const list = el('div', { className: 'grid-2' });

  function draw() {
    const q = search.value.trim().toLowerCase();
    const items = FIFTY_TECHNIQUES.filter((t) => !q || t.name.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q));
    list.innerHTML = '';
    items.forEach((t) => {
      list.appendChild(
        el('div', { className: 'card-muted' }, [
          el('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '4px' } }, [
            el('strong', {}, `#${t.num} ${t.name}`),
            el('span', { className: 'pill' }, t.cat),
          ]),
          el('p', { style: { margin: 0, fontSize: '0.86rem' } }, t.desc),
        ])
      );
    });
  }
  search.oninput = draw;
  draw();
  root.append(search, list);

  // Distortions reference
  const dCard = el('div', { className: 'card-muted', style: { marginTop: '16px' } }, [
    el('h3', {}, 'Checklist of Negative and Positive Distortions (pp. 218–219)'),
    el('table', { className: 'fg-table' }, [
      el('thead', {}, el('tr', {}, ['Distortion', 'Negative Example', 'Positive Example'].map((h) => el('th', {}, h)))),
      el('tbody', {}, COGNITIVE_DISTORTIONS.map((d) =>
        el('tr', {}, [el('td', {}, el('strong', {}, `${d.name} (${d.code})`)), el('td', {}, d.negEx), el('td', {}, d.posEx)])
      )),
    ]),
  ]);
  root.appendChild(dCard);
  return root;
}

export function renderDecisionToolEngine({ entry, onSave }) {
  const payload = structuredClone(
    entry?.payload || {
      dilemma: '',
      option_a: { name: 'Option A', pros: [{ text: '', weight: 10 }], cons: [{ text: '', weight: 10 }] },
      option_b: { name: 'Option B', pros: [{ text: '', weight: 10 }], cons: [{ text: '', weight: 10 }] },
    }
  );
  const root = el('div', { className: 'card' });
  const resBox = el('div', {});
  root.appendChild(el('h3', {}, 'Tool #32: Decision-Making Tool (p. 210)'));
  root.appendChild(el('label', { className: 'stat-label' }, 'Decision / Dilemma'));
  root.appendChild(el('input', { type: 'text', value: payload.dilemma || '', style: { marginBottom: '12px' }, oninput: (e) => { payload.dilemma = e.target.value; } }));

  const cols = el('div', { className: 'grid-2' });
  function buildOpt(optKey) {
    const opt = payload[optKey];
    const box = el('div', { className: 'card-muted' });
    box.appendChild(el('input', { type: 'text', value: opt.name, style: { fontWeight: '700', marginBottom: '10px' }, oninput: (e) => { opt.name = e.target.value; } }));

    ['pros', 'cons'].forEach((kind) => {
      box.appendChild(el('strong', { style: { fontSize: '0.85rem' } }, kind === 'pros' ? 'Advantages (Pros)' : 'Disadvantages (Cons)'));
      const list = el('div', {});
      function draw() {
        list.innerHTML = '';
        opt[kind].forEach((it, idx) => {
          list.appendChild(
            el('div', { style: { display: 'flex', gap: '6px', margin: '4px 0' } }, [
              el('input', { type: 'text', value: it.text, placeholder: 'Reason...', oninput: (e) => { it.text = e.target.value; } }),
              el('input', { type: 'number', value: it.weight, min: 0, max: 100, style: { width: '75px' }, title: 'Weight (0-100)', oninput: (e) => { it.weight = Number(e.target.value); } }),
              opt[kind].length > 1 ? el('button', { className: 'btn btn-sm btn-danger', onclick: () => { opt[kind].splice(idx, 1); draw(); } }, '×') : null,
            ])
          );
        });
      }
      draw();
      box.append(list, el('button', { className: 'btn btn-sm', style: { marginBottom: '10px' }, onclick: () => { opt[kind].push({ text: '', weight: 10 }); draw(); } }, `+ Add ${kind === 'pros' ? 'Pro' : 'Con'}`));
    });
    return box;
  }
  cols.append(buildOpt('option_a'), buildOpt('option_b'));
  root.appendChild(cols);

  function showDec(saved) {
    resBox.innerHTML = '';
    const d = saved?.scores?.decision;
    if (!d) return;
    resBox.appendChild(
      el('div', { className: 'card saved-result-card', style: { marginTop: '12px' } }, [
        el('strong', {}, `Pattern: ${d.pattern}`),
        el('div', {}, `${payload.option_a.name} Net Score: ${d.net_a} | ${payload.option_b.name} Net Score: ${d.net_b}`),
      ])
    );
  }
  if (entry) showDec(entry);

  root.appendChild(el('button', { className: 'btn btn-primary', style: { marginTop: '12px' }, onclick: async () => { const s = await onSave({ payload }); showDec(s); } }, 'Calculate & Save Decision'));
  root.appendChild(resBox);
  return root;
}

export function renderBehavioralToolsEngine({ entry, onSave }) {
  const payload = structuredClone(
    entry?.payload || {
      selfMonitoringCount: 0,
      smileHello: { pos: 0, neu: 0, neg: 0 },
      pleasureRows: [{ activity: '', withWhom: '', predicted: 50, actual: 50 }],
      antiProcRows: [{ step: '', predDiff: 50, predSat: 50, actDiff: 50, actSat: 50 }],
      fearHierarchy: Array.from({ length: 5 }, (_, i) => ({ rank: i + 1, item: '', anxiety: 50 })),
    }
  );
  const root = el('div', { className: 'card' });
  root.appendChild(el('h3', {}, 'Interactive Behavioral & Exposure Tools (Ch 33)'));

  // #15 Self-Monitoring & #42 Smile and Hello
  const topGrid = el('div', { className: 'grid-2', style: { marginBottom: '14px' } });
  const smCountSpan = el('strong', { style: { fontSize: '1.3rem', margin: '0 10px' } }, String(payload.selfMonitoringCount));
  topGrid.appendChild(
    el('div', { className: 'card-muted' }, [
      el('h4', { style: { marginTop: 0 } }, '#15 Self-Monitoring Counter (Negative Thoughts)'),
      el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
        el('button', { className: 'btn btn-sm', onclick: () => { payload.selfMonitoringCount = Math.max(0, payload.selfMonitoringCount - 1); smCountSpan.textContent = String(payload.selfMonitoringCount); } }, '-1'),
        smCountSpan,
        el('button', { className: 'btn btn-sm btn-primary', onclick: () => { payload.selfMonitoringCount++; smCountSpan.textContent = String(payload.selfMonitoringCount); } }, '+1 Negative Thought'),
      ]),
    ])
  );

  topGrid.appendChild(
    el('div', { className: 'card-muted' }, [
      el('h4', { style: { marginTop: 0 } }, '#42 Smile & Hello Practice Tally'),
      el('div', { className: 'grid-3' }, ['pos', 'neu', 'neg'].map((k) =>
        el('div', {}, [
          el('label', { className: 'stat-label' }, k === 'pos' ? 'Positive' : k === 'neu' ? 'Neutral' : 'Negative'),
          el('input', { type: 'number', min: 0, value: payload.smileHello[k], oninput: (e) => { payload.smileHello[k] = Number(e.target.value); } }),
        ])
      )),
    ])
  );
  root.appendChild(topGrid);

  // #34 Pleasure-Predicting Sheet
  root.appendChild(el('h4', {}, '#34 Pleasure-Predicting Sheet (0–100)'));
  const pTbl = el('table', { className: 'fg-table' });
  pTbl.appendChild(el('thead', {}, el('tr', {}, ['Activity', 'With Whom', 'Predicted (0–100)', 'Actual (0–100)'].map((h) => el('th', {}, h)))));
  const pBody = el('tbody', {});
  function drawPleasure() {
    pBody.innerHTML = '';
    payload.pleasureRows.forEach((r) => {
      pBody.appendChild(el('tr', {}, [
        el('td', {}, el('input', { type: 'text', value: r.activity, oninput: (e) => { r.activity = e.target.value; } })),
        el('td', {}, el('input', { type: 'text', value: r.withWhom, oninput: (e) => { r.withWhom = e.target.value; } })),
        el('td', { style: { width: '110px' } }, el('input', { type: 'number', min: 0, max: 100, value: r.predicted, oninput: (e) => { r.predicted = Number(e.target.value); } })),
        el('td', { style: { width: '110px' } }, el('input', { type: 'number', min: 0, max: 100, value: r.actual, oninput: (e) => { r.actual = Number(e.target.value); } })),
      ]));
    });
  }
  drawPleasure();
  pTbl.appendChild(pBody);
  root.append(pTbl, el('button', { className: 'btn btn-sm', style: { marginBottom: '14px' }, onclick: () => { payload.pleasureRows.push({ activity: '', withWhom: '', predicted: 50, actual: 50 }); drawPleasure(); } }, '+ Add Activity'));

  // #35 Anti-Procrastination Sheet
  root.appendChild(el('h4', {}, '#35 Anti-Procrastination Sheet (0–100)'));
  const aTbl = el('table', { className: 'fg-table' });
  aTbl.appendChild(el('thead', {}, el('tr', {}, ['Tiny Step', 'Pred Difficulty', 'Pred Satisfaction', 'Actual Difficulty', 'Actual Satisfaction'].map((h) => el('th', {}, h)))));
  const aBody = el('tbody', {});
  function drawAnti() {
    aBody.innerHTML = '';
    payload.antiProcRows.forEach((r) => {
      aBody.appendChild(el('tr', {}, [
        el('td', {}, el('input', { type: 'text', value: r.step, oninput: (e) => { r.step = e.target.value; } })),
        ...['predDiff', 'predSat', 'actDiff', 'actSat'].map((k) => el('td', { style: { width: '95px' } }, el('input', { type: 'number', min: 0, max: 100, value: r[k], oninput: (e) => { r[k] = Number(e.target.value); } }))),
      ]));
    });
  }
  drawAnti();
  aTbl.appendChild(aBody);
  root.append(aTbl, el('button', { className: 'btn btn-sm', style: { marginBottom: '14px' }, onclick: () => { payload.antiProcRows.push({ step: '', predDiff: 50, predSat: 50, actDiff: 50, actSat: 50 }); drawAnti(); } }, '+ Add Tiny Step'));

  // #36 Gradual Exposure Fear Hierarchy
  root.appendChild(el('h4', {}, '#36 Gradual Exposure Fear Hierarchy'));
  const fTbl = el('table', { className: 'fg-table' });
  fTbl.appendChild(el('thead', {}, el('tr', {}, ['Rank', 'Feared Situation', 'Anxiety (0–100)'].map((h) => el('th', {}, h)))));
  fTbl.appendChild(el('tbody', {}, payload.fearHierarchy.map((r) => el('tr', {}, [
    el('td', { style: { width: '60px' } }, String(r.rank)),
    el('td', {}, el('input', { type: 'text', value: r.item, oninput: (e) => { r.item = e.target.value; } })),
    el('td', { style: { width: '110px' } }, el('input', { type: 'number', min: 0, max: 100, value: r.anxiety, oninput: (e) => { r.anxiety = Number(e.target.value); } })),
  ]))));
  root.appendChild(fTbl);

  root.appendChild(el('button', { className: 'btn btn-primary', onclick: () => onSave({ payload }) }, entry ? 'Update Behavioral Tools' : 'Save Behavioral Tools to SQLite'));
  return root;
}
