import { CASE_STUDIES, COGNITIVE_DISTORTIONS, EMOTION_GROUPS } from '../data/bookContent.js';
import { el } from '../utils/dom.js';

export function renderDailyMoodJournalEngine({ exercise, entry, onSave }) {
  const cfg = exercise.config || {};
  const preset = cfg.presetKey ? CASE_STUDIES[cfg.presetKey] : null;

  const payload = structuredClone(
    entry?.payload ||
      preset || {
        event: '',
        emotions: EMOTION_GROUPS.map((g) => ({ group: g.label, circled: [], now: '', goal: '', after: '' })),
        thoughts: [{ negative: '', now: '', after: '', distortions: [], positive: '', belief: '' }],
      }
  );

  let sessionTag = entry?.session_tag || '';
  let notes = entry?.notes || '';

  const root = el('div', {});
  const summaryBox = el('div', {});

  if (cfg.description) {
    root.appendChild(el('div', { className: 'card-muted' }, cfg.description));
  }

  root.appendChild(
    el('div', { className: 'card' }, [
      el('div', { className: 'grid-2', style: { marginBottom: '12px' } }, [
        el('div', {}, [
          el('label', { className: 'stat-label' }, 'Attempt Label / Tag'),
          el('input', { type: 'text', value: sessionTag, placeholder: 'e.g., Morning check-in', oninput: (e) => { sessionTag = e.target.value; } }),
        ]),
        el('div', {}, [
          el('label', { className: 'stat-label' }, 'Additional Notes'),
          el('input', { type: 'text', value: notes, placeholder: 'Optional context...', oninput: (e) => { notes = e.target.value; } }),
        ]),
      ]),
      el('label', { className: 'stat-label' }, 'Upsetting Event (Describe briefly what happened)'),
      el('textarea', {
        value: payload.event || '',
        placeholder: 'Describe the upsetting event...',
        oninput: (e) => { payload.event = e.target.value; },
      }),
    ])
  );

  // Emotions Table
  const emoCard = el('div', { className: 'card' }, [
    el('h3', {}, 'Step 1: Emotions — Click words to circle them, then rate % Now, % Goal (Magic Dial), and % After'),
  ]);
  const emoTbl = el('table', { className: 'fg-table' });
  emoTbl.appendChild(el('thead', {}, el('tr', {}, ['Emotion Category (click to circle)', '% Now (0–100)', '% Goal', '% After'].map((h) => el('th', {}, h)))));
  const emoBody = el('tbody', {});

  EMOTION_GROUPS.forEach((g, idx) => {
    let rowData = payload.emotions.find((e) => e.group === g.label);
    if (!rowData) {
      rowData = { group: g.label, circled: [], now: '', goal: '', after: '' };
      payload.emotions.push(rowData);
    }
    const wordWrap = el('div', {});
    g.words.forEach((w) => {
      const isSel = (rowData.circled || []).includes(w);
      const pill = el(
        'span',
        {
          className: `pill ${isSel ? 'selected' : ''}`,
          onclick: () => {
            rowData.circled = rowData.circled || [];
            if (rowData.circled.includes(w)) {
              rowData.circled = rowData.circled.filter((x) => x !== w);
              pill.classList.remove('selected');
            } else {
              rowData.circled.push(w);
              pill.classList.add('selected');
            }
          },
        },
        w
      );
      wordWrap.appendChild(pill);
    });

    const tr = el('tr', {}, [
      el('td', {}, wordWrap),
      el('td', { style: { width: '95px' } }, el('input', { type: 'number', min: 0, max: 100, value: rowData.now ?? '', oninput: (e) => { rowData.now = e.target.value; } })),
      el('td', { style: { width: '95px' } }, el('input', { type: 'number', min: 0, max: 100, value: rowData.goal ?? '', oninput: (e) => { rowData.goal = e.target.value; } })),
      el('td', { style: { width: '95px' } }, el('input', { type: 'number', min: -1000, max: 100, value: rowData.after ?? '', oninput: (e) => { rowData.after = e.target.value; } })),
    ]);
    emoBody.appendChild(tr);
  });
  emoTbl.appendChild(emoBody);
  emoCard.appendChild(emoTbl);
  root.appendChild(emoCard);

  // Thoughts Table
  const thCard = el('div', { className: 'card' });
  const thHeader = el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' } }, [
    el('h3', { style: { margin: 0 } }, 'Step 2: Negative Thoughts, Cognitive Distortions & Positive Thoughts'),
    el('button', {
      className: 'btn btn-sm',
      onclick: () => {
        payload.thoughts.push({ negative: '', now: '', after: '', distortions: [], positive: '', belief: '' });
        renderThoughtsRows();
      },
    }, '+ Add Thought'),
  ]);
  thCard.appendChild(thHeader);

  const thList = el('div', {});
  function renderThoughtsRows() {
    thList.innerHTML = '';
    payload.thoughts.forEach((t, i) => {
      const box = el('div', { className: 'card-muted' });
      box.appendChild(
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' } }, [
          el('strong', {}, `Thought #${i + 1}`),
          payload.thoughts.length > 1
            ? el('button', {
                className: 'btn btn-sm btn-danger',
                onclick: () => { payload.thoughts.splice(i, 1); renderThoughtsRows(); },
              }, 'Remove')
            : null,
        ])
      );

      box.appendChild(
        el('div', { className: 'grid-2', style: { marginBottom: '10px' } }, [
          el('div', {}, [
            el('label', { className: 'stat-label' }, 'Negative Thought'),
            el('textarea', { value: t.negative || '', placeholder: 'Write the exact negative thought...', oninput: (e) => { t.negative = e.target.value; } }),
          ]),
          el('div', {}, [
            el('label', { className: 'stat-label' }, 'Positive Thought (100% True)'),
            el('textarea', { value: t.positive || '', placeholder: 'Write a 100% true positive thought that crushes the negative thought...', oninput: (e) => { t.positive = e.target.value; } }),
          ]),
        ])
      );

      box.appendChild(
        el('div', { className: 'grid-3', style: { marginBottom: '10px' } }, [
          el('div', {}, [
            el('label', { className: 'stat-label' }, 'Negative % Now'),
            el('input', { type: 'number', min: 0, max: 100, value: t.now ?? '', oninput: (e) => { t.now = e.target.value; } }),
          ]),
          el('div', {}, [
            el('label', { className: 'stat-label' }, 'Negative % After'),
            el('input', { type: 'number', min: 0, max: 100, value: t.after ?? '', oninput: (e) => { t.after = e.target.value; } }),
          ]),
          el('div', {}, [
            el('label', { className: 'stat-label' }, 'Positive Thought % Belief'),
            el('input', { type: 'number', min: 0, max: 100, value: t.belief ?? '', oninput: (e) => { t.belief = e.target.value; } }),
          ]),
        ])
      );

      const distWrap = el('div', {});
      distWrap.appendChild(el('div', { className: 'stat-label', style: { marginBottom: '4px' } }, 'Cognitive Distortions:'));
      COGNITIVE_DISTORTIONS.forEach((d) => {
        const active = (t.distortions || []).includes(d.code);
        const pill = el('span', {
          className: `pill ${active ? 'selected' : ''}`,
          title: d.desc,
          onclick: () => {
            t.distortions = t.distortions || [];
            if (t.distortions.includes(d.code)) {
              t.distortions = t.distortions.filter((x) => x !== d.code);
              pill.classList.remove('selected');
            } else {
              t.distortions.push(d.code);
              pill.classList.add('selected');
            }
          },
        }, `${d.code} — ${d.name}`);
        distWrap.appendChild(pill);
      });
      box.appendChild(distWrap);
      thList.appendChild(box);
    });
  }
  renderThoughtsRows();
  thCard.appendChild(thList);
  root.appendChild(thCard);

  function renderSummary(saved) {
    summaryBox.innerHTML = '';
    const emoSum = saved?.scores?.emotions_summary;
    const thSum = saved?.scores?.thoughts_summary;
    if (!emoSum && !thSum) return;
    summaryBox.appendChild(
      el('div', { className: 'card saved-result-card' }, [
        el('h3', {}, 'Journal Impact Summary'),
        el('div', { className: 'grid-3' }, [
          el('div', { className: 'stat-box' }, [
            el('div', { className: 'stat-label' }, 'Emotions Avg Now → After'),
            el('div', { className: 'stat-val' }, `${emoSum?.avg_now ?? '—'}% → ${emoSum?.avg_after ?? '—'}%`),
          ]),
          el('div', { className: 'stat-box' }, [
            el('div', { className: 'stat-label' }, 'Emotion % Reduction'),
            el('div', { className: 'stat-val' }, emoSum?.pct_reduction !== null && emoSum?.pct_reduction !== undefined ? `${emoSum.pct_reduction}%` : '—'),
          ]),
          el('div', { className: 'stat-box' }, [
            el('div', { className: 'stat-label' }, 'Thoughts % Reduction'),
            el('div', { className: 'stat-val' }, thSum?.pct_reduction !== null && thSum?.pct_reduction !== undefined ? `${thSum.pct_reduction}%` : '—'),
          ]),
        ]),
      ])
    );
  }
  if (entry) renderSummary(entry);

  root.appendChild(
    el('div', { style: { display: 'flex', gap: '10px', marginBottom: '16px' } }, [
      el('button', {
        className: 'btn btn-primary',
        onclick: async () => {
          const saved = await onSave({ session_tag: sessionTag, notes, payload });
          renderSummary(saved);
        },
      }, entry ? 'Update Journal' : 'Save Daily Mood Journal to SQLite'),
    ])
  );
  root.appendChild(summaryBox);

  return root;
}
