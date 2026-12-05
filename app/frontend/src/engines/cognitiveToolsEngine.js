import { COGNITIVE_DISTORTIONS, FIFTY_TECHNIQUES, SELF_DEFEATING_BELIEFS } from '../data/bookContent.js';
import { CHEAT_SHEET_ROWS } from '../data/cheatSheet.js';
import { el } from '../utils/dom.js';

export function renderDistortionsQuizEngine({ exercise, entry, onSave }) {
  const cfg = exercise.config || {};
  const payload = structuredClone(entry?.payload || { checked_distortions: [], thought: cfg.promptThought || '' });
  const root = el('div', {});
  const resBox = el('div', {});

  const card = el('div', { className: 'card' });
  if (cfg.promptThought) {
    card.appendChild(el('div', { className: 'card-muted' }, el('strong', {}, 'Target Thought: '), cfg.promptThought));
  }
  card.appendChild(
    el('div', { style: { marginBottom: '12px' } }, [
      el('label', { className: 'stat-label' }, 'Thought Being Analyzed'),
      el('input', { type: 'text', value: payload.thought || '', oninput: (e) => { payload.thought = e.target.value; } }),
    ])
  );

  const tbl = el('table', { className: 'fg-table' });
  tbl.appendChild(el('thead', {}, el('tr', {}, ['Cognitive Distortion', 'Check (✓)'].map((h) => el('th', {}, h)))));
  const tbody = el('tbody', {});
  COGNITIVE_DISTORTIONS.forEach((d, idx) => {
    const checked = (payload.checked_distortions || []).includes(d.code);
    const cb = el('input', {
      type: 'checkbox',
      checked,
      onchange: (e) => {
        payload.checked_distortions = payload.checked_distortions || [];
        if (e.target.checked) {
          if (!payload.checked_distortions.includes(d.code)) payload.checked_distortions.push(d.code);
        } else {
          payload.checked_distortions = payload.checked_distortions.filter((x) => x !== d.code);
        }
      },
    });
    tbody.appendChild(
      el('tr', {}, [
        el('td', {}, [el('strong', {}, `${idx + 1}. ${d.name} (${d.code}). `), d.desc]),
        el('td', { style: { textAlign: 'center', width: '90px' } }, cb),
      ])
    );
  });
  tbl.appendChild(tbody);
  card.appendChild(tbl);

  function showScore(saved) {
    resBox.innerHTML = '';
    if (!saved?.scores) return;
    resBox.appendChild(
      el('div', { className: 'card saved-result-card' }, [
        el('strong', {}, `Score: ${saved.scores.distortions_count} / 10 — ${saved.scores.severity}`),
        el('p', { style: { margin: '6px 0 0' } }, saved.scores.meaning || ''),
      ])
    );
  }
  if (entry) showScore(entry);

  card.appendChild(
    el('button', {
      className: 'btn btn-primary',
      onclick: async () => {
        const saved = await onSave({ payload });
        showScore(saved);
      },
    }, entry ? 'Update Quiz' : 'Submit Quiz & Score')
  );
  root.append(card, resBox);
  return root;
}

export function renderCheatSheetEngine() {
  const root = el('div', { className: 'card' });
  root.appendChild(el('h3', {}, 'Interactive Cheat Sheet Matrix (pp. 55–56)'));
  root.appendChild(el('p', { className: 'muted' }, 'Filter by distortion or problem area to see all recommended TEAM-CBT techniques.'));

  const filterSel = el('select', { style: { maxWidth: '340px', marginBottom: '14px' } }, [
    el('option', { value: 'ALL' }, 'Show All Distortions & Problem Areas'),
    ...CHEAT_SHEET_ROWS.map((r) => el('option', { value: r.id }, `${r.label} (${r.domain})`)),
  ]);
  const out = el('div', {});

  function draw() {
    const val = filterSel.value;
    const rows = val === 'ALL' ? CHEAT_SHEET_ROWS : CHEAT_SHEET_ROWS.filter((r) => r.id === val);
    out.innerHTML = '';
    rows.forEach((r) => {
      const techs = r.techniques.map((num) => FIFTY_TECHNIQUES.find((t) => t.num === num)).filter(Boolean);
      out.appendChild(
        el('div', { className: 'card-muted' }, [
          el('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '6px' } }, [
            el('strong', {}, r.label),
            el('span', { className: 'pill' }, r.domain),
          ]),
          el('div', {}, techs.map((t) => el('span', { className: 'pill', title: t.desc }, `#${t.num} ${t.name}`))),
        ])
      );
    });
  }
  filterSel.onchange = draw;
  draw();
  root.append(filterSel, out);
  return root;
}

export function renderRecoveryCircleEngine({ exercise, entry, onSave }) {
  const cfg = exercise.config || {};
  const defaultSpokes = Array.from({ length: 32 }, (_, i) => {
    if (i === 0) return { num: 1, technique: 'Positive Reframing', notes: '' };
    if (i === 1) return { num: 2, technique: 'Magic Dial', notes: '' };
    if (i === 2) return { num: 3, technique: 'Straightforward Technique', notes: '' };
    return { num: i + 1, technique: '', notes: '' };
  });

  const payload = structuredClone(
    entry?.payload || {
      centralThought: cfg.defaultThought || '',
      spokes: defaultSpokes,
    }
  );
  let selectedSpoke = 0;

  const root = el('div', {});
  const card = el('div', { className: 'card' });
  card.appendChild(el('label', { className: 'stat-label' }, 'Central Negative Thought (Inside the Circle)'));
  card.appendChild(
    el('input', {
      type: 'text',
      value: payload.centralThought || '',
      style: { marginBottom: '14px' },
      oninput: (e) => { payload.centralThought = e.target.value; },
    })
  );

  const grid = el('div', { className: 'grid-2' });
  const svgBox = el('div', {});
  const editorBox = el('div', { className: 'card-muted' });

  function drawCircle() {
    const cx = 210, cy = 210, rIn = 68, rOut = 175;
    let lines = '';
    payload.spokes.forEach((sp, i) => {
      const ang = ((i / 32) * 2 * Math.PI) - Math.PI / 2;
      const x1 = cx + rIn * Math.cos(ang);
      const y1 = cy + rIn * Math.sin(ang);
      const x2 = cx + rOut * Math.cos(ang);
      const y2 = cy + rOut * Math.sin(ang);
      const isFilled = Boolean(sp.technique);
      const isSel = i === selectedSpoke;
      const stroke = isSel ? '#c87d55' : isFilled ? '#3b6650' : '#cbd5e1';
      lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${isSel ? 3 : 1.5}" />`;
      const tx = cx + (rOut + 14) * Math.cos(ang);
      const ty = cy + (rOut + 14) * Math.sin(ang);
      lines += `<circle cx="${x2}" cy="${y2}" r="7" fill="${isSel ? '#c87d55' : isFilled ? '#3b6650' : '#e2e8f0'}" data-spoke="${i}" style="cursor:pointer" />`;
      lines += `<text x="${tx}" y="${ty + 3}" text-anchor="middle" font-size="9" fill="#475569">${sp.num}</text>`;
    });
    svgBox.innerHTML = `<svg viewBox="0 0 420 420" style="width:100%;max-width:400px;display:block;margin:auto;">
      ${lines}
      <circle cx="${cx}" cy="${cy}" r="${rIn}" fill="#f4f7f5" stroke="#3b6650" stroke-width="2" />
      <text x="${cx}" y="${cy}" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">Negative Thought</text>
    </svg>`;
    svgBox.querySelectorAll('[data-spoke]').forEach((node) => {
      node.addEventListener('click', () => {
        selectedSpoke = Number(node.getAttribute('data-spoke'));
        drawCircle();
        drawEditor();
      });
    });
  }

  function drawEditor() {
    const sp = payload.spokes[selectedSpoke];
    editorBox.innerHTML = '';
    editorBox.appendChild(el('h3', {}, `Spoke #${sp.num} of 32`));
    const sel = el('select', {
      style: { marginBottom: '10px' },
      onchange: (e) => { sp.technique = e.target.value; drawCircle(); },
    }, [
      el('option', { value: '' }, '-- Select a Technique --'),
      ...FIFTY_TECHNIQUES.map((t) => {
        const opt = el('option', { value: t.name }, `#${t.num} ${t.name} (${t.cat})`);
        if (sp.technique === t.name) opt.selected = true;
        return opt;
      }),
    ]);
    editorBox.appendChild(el('label', { className: 'stat-label' }, 'Technique'));
    editorBox.appendChild(sel);
    editorBox.appendChild(el('label', { className: 'stat-label' }, 'Notes / Positive Thought Generated'));
    editorBox.appendChild(el('textarea', { value: sp.notes || '', oninput: (e) => { sp.notes = e.target.value; } }));

    // Quick spoke selector
    const quick = el('div', { style: { marginTop: '10px' } }, [
      el('div', { className: 'stat-label' }, 'Jump to spoke:'),
      el('div', {}, payload.spokes.map((s, idx) =>
        el('span', {
          className: `pill ${idx === selectedSpoke ? 'selected' : ''}`,
          onclick: () => { selectedSpoke = idx; drawCircle(); drawEditor(); },
        }, String(s.num))
      )),
    ]);
    editorBox.appendChild(quick);
  }

  drawCircle();
  drawEditor();
  grid.append(svgBox, editorBox);
  card.appendChild(grid);
  card.appendChild(
    el('button', { className: 'btn btn-primary', style: { marginTop: '14px' }, onclick: () => onSave({ payload }) }, entry ? 'Update Recovery Circle' : 'Save Recovery Circle')
  );
  root.appendChild(card);
  return root;
}

export function renderCostBenefitEngine({ exercise, entry, onSave }) {
  const cfg = exercise.config || {};
  const payload = structuredClone(
    entry?.payload || {
      subject: cfg.subjectPrompt || '',
      leftItems: [''],
      rightItems: [''],
      leftWeight: 50,
      rightWeight: 50,
    }
  );
  const root = el('div', { className: 'card' });
  root.appendChild(el('label', { className: 'stat-label' }, 'Thought / Habit / Belief Being Analyzed'));
  root.appendChild(el('input', { type: 'text', value: payload.subject || '', style: { marginBottom: '12px' }, oninput: (e) => { payload.subject = e.target.value; } }));

  const cols = el('div', { className: 'grid-2' });
  function buildCol(title, key, weightKey) {
    const box = el('div', { className: 'card-muted' });
    box.appendChild(el('h3', {}, title));
    const listWrap = el('div', {});
    function drawList() {
      listWrap.innerHTML = '';
      payload[key].forEach((val, idx) => {
        listWrap.appendChild(
          el('div', { style: { display: 'flex', gap: '6px', marginBottom: '6px' } }, [
            el('input', { type: 'text', value: val, placeholder: `Item ${idx + 1}...`, oninput: (e) => { payload[key][idx] = e.target.value; } }),
            payload[key].length > 1
              ? el('button', { className: 'btn btn-sm btn-danger', onclick: () => { payload[key].splice(idx, 1); drawList(); } }, '×')
              : null,
          ])
        );
      });
    }
    drawList();
    box.appendChild(listWrap);
    box.appendChild(el('button', { className: 'btn btn-sm', onclick: () => { payload[key].push(''); drawList(); } }, '+ Add Item'));
    box.appendChild(
      el('div', { style: { marginTop: '10px' } }, [
        el('label', { className: 'stat-label' }, `Weight Circle (0–100): ${payload[weightKey]}`),
        el('input', {
          type: 'range',
          min: 0,
          max: 100,
          value: payload[weightKey] ?? 50,
          oninput: (e) => {
            payload[weightKey] = Number(e.target.value);
            e.target.previousSibling.textContent = `Weight Circle (0–100): ${payload[weightKey]}`;
          },
        }),
      ])
    );
    return box;
  }

  cols.append(buildCol(cfg.leftTitle || 'Advantages', 'leftItems', 'leftWeight'), buildCol(cfg.rightTitle || 'Disadvantages', 'rightItems', 'rightWeight'));
  root.appendChild(cols);
  root.appendChild(el('button', { className: 'btn btn-primary', style: { marginTop: '12px' }, onclick: () => onSave({ payload }) }, entry ? 'Update Chart' : 'Save to SQLite'));
  return root;
}

export function renderDownwardArrowEngine({ entry, onSave }) {
  const payload = structuredClone(
    entry?.payload || {
      chain: [{ thought: '', question: 'If that were true, what would it mean to you? Why would that be upsetting?' }],
      beliefs: [],
    }
  );
  const root = el('div', {});
  const card = el('div', { className: 'card' });
  card.appendChild(el('h3', {}, 'Downward Arrow Technique (pp. 132–133)'));

  const chainWrap = el('div', {});
  function drawChain() {
    chainWrap.innerHTML = '';
    payload.chain.forEach((step, idx) => {
      chainWrap.appendChild(
        el('div', { className: 'card-muted' }, [
          el('label', { className: 'stat-label' }, idx === 0 ? 'Initial Negative Thought' : `↓ Deeper Thought #${idx}`),
          el('input', { type: 'text', value: step.thought || '', placeholder: 'Enter thought...', oninput: (e) => { step.thought = e.target.value; } }),
        ])
      );
    });
  }
  drawChain();
  card.appendChild(chainWrap);
  card.appendChild(el('button', { className: 'btn btn-sm', onclick: () => { payload.chain.push({ thought: '' }); drawChain(); } }, '↓ Add Downward Arrow Step'));

  card.appendChild(el('h3', { style: { marginTop: '18px' } }, 'Twenty-Three Common Self-Defeating Beliefs (p. 131)'));
  SELF_DEFEATING_BELIEFS.forEach((grp) => {
    const gBox = el('div', { style: { marginBottom: '10px' } }, [el('strong', { style: { fontSize: '0.88rem' } }, grp.group)]);
    grp.items.forEach((item) => {
      const checked = (payload.beliefs || []).includes(item);
      gBox.appendChild(
        el('label', { style: { display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.86rem', margin: '4px 0', cursor: 'pointer' } }, [
          el('input', {
            type: 'checkbox',
            checked,
            onchange: (e) => {
              payload.beliefs = payload.beliefs || [];
              if (e.target.checked) payload.beliefs.push(item);
              else payload.beliefs = payload.beliefs.filter((x) => x !== item);
            },
          }),
          item,
        ])
      );
    });
    card.appendChild(gBox);
  });

  card.appendChild(el('button', { className: 'btn btn-primary', style: { marginTop: '12px' }, onclick: () => onSave({ payload }) }, entry ? 'Update Downward Arrow' : 'Save to SQLite'));
  root.appendChild(card);
  return root;
}

export function renderWorstBestAvgEngine({ entry, onSave }) {
  const payload = structuredClone(
    entry?.payload || {
      negativeLabel: '',
      oppositeLabel: '',
      qualities: Array.from({ length: 10 }, () => ({ name: '', worst: '', best: '', avg: '' })),
      improveSteps: ['', '', '', '', ''],
    }
  );
  const root = el('div', { className: 'card' });
  root.appendChild(el('h3', {}, 'Worst, Best, Average Worksheet (p. 158)'));
  root.appendChild(
    el('div', { className: 'grid-2', style: { marginBottom: '12px' } }, [
      el('div', {}, [
        el('label', { className: 'stat-label' }, 'Harsh Negative Label (e.g., “I’m a bad mother”)'),
        el('input', { type: 'text', value: payload.negativeLabel || '', oninput: (e) => { payload.negativeLabel = e.target.value; } }),
      ]),
      el('div', {}, [
        el('label', { className: 'stat-label' }, 'Opposite Label (e.g., “Good-enough mother”)'),
        el('input', { type: 'text', value: payload.oppositeLabel || '', oninput: (e) => { payload.oppositeLabel = e.target.value; } }),
      ]),
    ])
  );

  const tbl = el('table', { className: 'fg-table' });
  tbl.appendChild(el('thead', {}, el('tr', {}, ['Quality (Opposite of Negative Label)', 'At Worst (0–100)', 'At Best (0–100)', 'On Average (0–100)'].map((h) => el('th', {}, h)))));
  tbl.appendChild(
    el(
      'tbody',
      {},
      payload.qualities.map((q, i) =>
        el('tr', {}, [
          el('td', {}, el('input', { type: 'text', value: q.name, placeholder: `Quality ${i + 1}`, oninput: (e) => { q.name = e.target.value; } })),
          el('td', { style: { width: '110px' } }, el('input', { type: 'number', min: 0, max: 100, value: q.worst, oninput: (e) => { q.worst = e.target.value; } })),
          el('td', { style: { width: '110px' } }, el('input', { type: 'number', min: 0, max: 100, value: q.best, oninput: (e) => { q.best = e.target.value; } })),
          el('td', { style: { width: '110px' } }, el('input', { type: 'number', min: 0, max: 100, value: q.avg, oninput: (e) => { q.avg = e.target.value; } })),
        ])
      )
    )
  );
  root.appendChild(tbl);

  root.appendChild(el('h3', {}, 'Specific Steps to Improve One Quality (1–5)'));
  payload.improveSteps.forEach((s, i) => {
    root.appendChild(el('input', { type: 'text', value: s, placeholder: `Step ${i + 1}...`, style: { marginBottom: '6px' }, oninput: (e) => { payload.improveSteps[i] = e.target.value; } }));
  });
  root.appendChild(el('button', { className: 'btn btn-primary', style: { marginTop: '10px' }, onclick: () => onSave({ payload }) }, entry ? 'Update Worksheet' : 'Save to SQLite'));
  return root;
}
