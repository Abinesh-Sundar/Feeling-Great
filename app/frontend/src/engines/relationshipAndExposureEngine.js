import { EMOTION_GROUPS } from '../data/bookContent.js';
import { el } from '../utils/dom.js';

export function renderRelationshipJournalEngine({ entry, onSave }) {
  const payload = structuredClone(
    entry?.payload || {
      theySaid: '',
      youSaid: '',
      theirEmotions: [],
      yourEmotions: [],
      earGood: { E: false, A: false, R: false },
      earBad: { E: false, A: false, R: false },
      consequences: '',
      revisedVersion: '',
    }
  );
  const root = el('div', {});

  // Reference Five Secrets
  root.appendChild(
    el('div', { className: 'card-muted' }, [
      el('strong', {}, 'Five Secrets of Effective Communication (EAR, p. 140): '),
      'E = Empathy (1. Disarming Technique, 2. Thought & Feeling Empathy, 3. Inquiry) • A = Assertiveness (4. “I Feel” Statements) • R = Respect (5. Stroking)',
    ])
  );

  const card = el('div', { className: 'card' });
  card.appendChild(
    el('div', { className: 'grid-2', style: { marginBottom: '14px' } }, [
      el('div', {}, [
        el('label', { className: 'stat-label' }, 'Step 1: What They Said (Be brief)'),
        el('textarea', { value: payload.theySaid || '', oninput: (e) => { payload.theySaid = e.target.value; } }),
        el('div', { className: 'stat-label', style: { marginTop: '8px' } }, 'Emotions He/She Might Have Been Feeling'),
        el('div', {}, EMOTION_GROUPS.slice(0, 9).map((g) => {
          const w = g.words[0];
          const active = (payload.theirEmotions || []).includes(w);
          const pill = el('span', {
            className: `pill ${active ? 'selected' : ''}`,
            onclick: () => {
              payload.theirEmotions = payload.theirEmotions || [];
              if (payload.theirEmotions.includes(w)) {
                payload.theirEmotions = payload.theirEmotions.filter((x) => x !== w);
                pill.classList.remove('selected');
              } else {
                payload.theirEmotions.push(w);
                pill.classList.add('selected');
              }
            },
          }, w);
          return pill;
        })),
      ]),
      el('div', {}, [
        el('label', { className: 'stat-label' }, 'Step 2: What You Said Next (Be brief)'),
        el('textarea', { value: payload.youSaid || '', oninput: (e) => { payload.youSaid = e.target.value; } }),
        el('div', { className: 'stat-label', style: { marginTop: '8px' } }, 'Emotions You Were Feeling'),
        el('div', {}, EMOTION_GROUPS.slice(0, 9).map((g) => {
          const w = g.words[0];
          const active = (payload.yourEmotions || []).includes(w);
          const pill = el('span', {
            className: `pill ${active ? 'selected' : ''}`,
            onclick: () => {
              payload.yourEmotions = payload.yourEmotions || [];
              if (payload.yourEmotions.includes(w)) {
                payload.yourEmotions = payload.yourEmotions.filter((x) => x !== w);
                pill.classList.remove('selected');
              } else {
                payload.yourEmotions.push(w);
                pill.classList.add('selected');
              }
            },
          }, w);
          return pill;
        })),
      ]),
    ])
  );

  // Step 3 EAR Checklist
  card.appendChild(el('h3', {}, 'Step 3: EAR Checklist — Good vs. Bad Communication'));
  const earRows = [
    ['E', 'Empathy', '1. Acknowledge feelings & find truth in what they said.', '1. Ignore feelings or argue & insist they are wrong.'],
    ['A', 'Assertiveness', '2. Express your feelings openly and directly.', '2. Fail to express feelings or express them aggressively.'],
    ['R', 'Respect', '3. Your attitude is respectful and caring.', '3. Your attitude is not respectful or caring.'],
  ];
  const earTbl = el('table', { className: 'fg-table' });
  earTbl.appendChild(el('thead', {}, el('tr', {}, ['EAR', 'Good Communication', '✓', 'Bad Communication', '✓'].map((h) => el('th', {}, h)))));
  earTbl.appendChild(
    el('tbody', {}, earRows.map(([k, lbl, goodTxt, badTxt]) =>
      el('tr', {}, [
        el('td', { style: { fontWeight: '700' } }, `${k} = ${lbl}`),
        el('td', {}, goodTxt),
        el('td', { style: { textAlign: 'center' } }, el('input', { type: 'checkbox', checked: Boolean(payload.earGood[k]), onchange: (e) => { payload.earGood[k] = e.target.checked; } })),
        el('td', {}, badTxt),
        el('td', { style: { textAlign: 'center' } }, el('input', { type: 'checkbox', checked: Boolean(payload.earBad[k]), onchange: (e) => { payload.earBad[k] = e.target.checked; } })),
      ])
    ))
  );
  card.appendChild(earTbl);

  card.appendChild(el('label', { className: 'stat-label' }, 'Step 4: Consequences — Did your response make the problem better or worse? Why?'));
  card.appendChild(el('textarea', { value: payload.consequences || '', style: { marginBottom: '12px' }, oninput: (e) => { payload.consequences = e.target.value; } }));

  card.appendChild(el('label', { className: 'stat-label' }, 'Step 5: Revised Version — Rewrite using the Five Secrets of Effective Communication (EAR)'));
  card.appendChild(el('textarea', { value: payload.revisedVersion || '', style: { marginBottom: '14px' }, oninput: (e) => { payload.revisedVersion = e.target.value; } }));

  card.appendChild(el('button', { className: 'btn btn-primary', onclick: () => onSave({ payload }) }, entry ? 'Update Relationship Journal' : 'Save Relationship Journal'));
  root.appendChild(card);
  return root;
}

export function renderFloodingEngine({ entry, onSave }) {
  const payload = structuredClone(
    entry?.payload || {
      fearTopic: '',
      rows: [{ time: '00:00', anxiety: 80, images: '', thoughts: '' }],
    }
  );
  let seconds = 0;
  let timerId = null;

  const root = el('div', { className: 'card' });
  root.appendChild(el('h3', {}, 'Flooding Flowsheet (p. 148)'));
  root.appendChild(el('p', { className: 'muted' }, 'Visualize your fear and intensify it rather than avoiding it. Log anxiety (0–100) every 2–3 minutes until it burns out.'));

  root.appendChild(el('label', { className: 'stat-label' }, 'Feared Situation / Fantasy'));
  root.appendChild(el('input', { type: 'text', value: payload.fearTopic || '', style: { marginBottom: '12px' }, oninput: (e) => { payload.fearTopic = e.target.value; } }));

  // Live Timer
  const timerDisplay = el('span', { className: 'stat-val', style: { fontSize: '1.2rem' } }, '00:00');
  const timerBar = el('div', { className: 'card-muted', style: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' } }, [
    el('strong', {}, 'Exposure Timer: '),
    timerDisplay,
    el('button', {
      className: 'btn btn-sm btn-primary',
      onclick: () => {
        if (timerId) return;
        timerId = setInterval(() => {
          seconds++;
          const m = String(Math.floor(seconds / 60)).padStart(2, '0');
          const s = String(seconds % 60).padStart(2, '0');
          timerDisplay.textContent = `${m}:${s}`;
        }, 1000);
      },
    }, 'Start'),
    el('button', { className: 'btn btn-sm', onclick: () => { clearInterval(timerId); timerId = null; } }, 'Pause'),
    el('button', {
      className: 'btn btn-sm',
      onclick: () => {
        payload.rows.push({ time: timerDisplay.textContent, anxiety: 50, images: '', thoughts: '' });
        drawRows();
        drawCurve();
      },
    }, '+ Log Interval Now'),
  ]);
  root.appendChild(timerBar);

  const tbl = el('table', { className: 'fg-table' });
  tbl.appendChild(el('thead', {}, el('tr', {}, ['Time', 'Anxiety (0–100)', 'Frightening Images / Fantasies', 'Frightening Negative Thoughts', ''].map((h) => el('th', {}, h)))));
  const tbody = el('tbody', {});
  const curveBox = el('div', { style: { margin: '12px 0' } });

  function drawCurve() {
    if (payload.rows.length < 2) { curveBox.innerHTML = ''; return; }
    const w = 520, h = 130, pad = 24;
    const pts = payload.rows.map((r, i) => {
      const x = pad + (i / (payload.rows.length - 1)) * (w - 2 * pad);
      const y = h - pad - (Math.min(100, Math.max(0, Number(r.anxiety || 0))) / 100) * (h - 2 * pad);
      return `${x},${y}`;
    }).join(' ');
    curveBox.innerHTML = `<div class="stat-label">Anxiety Habituation Curve</div><svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:520px;border:1px solid var(--border);border-radius:8px;background:#fff;"><polyline fill="none" stroke="#c87d55" stroke-width="2.5" points="${pts}" /></svg>`;
  }

  function drawRows() {
    tbody.innerHTML = '';
    payload.rows.forEach((r, idx) => {
      tbody.appendChild(
        el('tr', {}, [
          el('td', { style: { width: '90px' } }, el('input', { type: 'text', value: r.time, oninput: (e) => { r.time = e.target.value; } })),
          el('td', { style: { width: '100px' } }, el('input', { type: 'number', min: 0, max: 100, value: r.anxiety, oninput: (e) => { r.anxiety = e.target.value; drawCurve(); } })),
          el('td', {}, el('input', { type: 'text', value: r.images, oninput: (e) => { r.images = e.target.value; } })),
          el('td', {}, el('input', { type: 'text', value: r.thoughts, oninput: (e) => { r.thoughts = e.target.value; } })),
          el('td', { style: { width: '50px' } }, payload.rows.length > 1 ? el('button', { className: 'btn btn-sm btn-danger', onclick: () => { payload.rows.splice(idx, 1); drawRows(); drawCurve(); } }, '×') : ''),
        ])
      );
    });
  }
  drawRows();
  drawCurve();
  tbl.appendChild(tbody);
  root.append(tbl, curveBox);
  root.appendChild(el('button', { className: 'btn btn-primary', onclick: () => onSave({ payload }) }, entry ? 'Update Flooding Log' : 'Save Flooding Log'));
  return root;
}

export function renderSessionEvalEngine({ entry, onSave }) {
  const sections = [
    { key: 'empathy', title: 'Therapeutic Empathy (0–20)', items: ['My therapist/guide seemed warm, supportive, and concerned.', 'My therapist seemed trustworthy.', 'My therapist treated me with respect.', 'My therapist did a good job of listening.', 'My therapist understood how I felt inside.'] },
    { key: 'helpfulness', title: 'Helpfulness of the Session (0–20)', items: ['I was able to express my feelings during the session.', 'I talked about the problems that are bothering me.', 'The techniques we used were helpful.', 'The approach made sense.', 'I learned some new ways to deal with my problems.'] },
    { key: 'satisfaction', title: 'Satisfaction with the Session (0–8)', items: ['I believe the session was helpful to me.', 'Overall, I was satisfied with today’s session.'] },
    { key: 'commitment', title: 'Your Commitment (0–8)', items: ['I plan to do therapy homework before the next session.', 'I intend to use what I learned in today’s session.'] },
    { key: 'negative', title: 'Negative Feelings During the Session (0–12)', items: ['At times, my therapist didn’t seem to understand how I felt.', 'At times, I felt uncomfortable during the session.', 'I didn’t always agree with my therapist.'] },
    { key: 'difficulties', title: 'Difficulties with the Questions (0–12)', items: ['It was hard to answer some of these survey questions honestly.', 'Sometimes my survey answers didn’t show how I really felt inside.', 'It would be too upsetting for me to criticize my therapist.'] },
  ];

  const payload = structuredClone(
    entry?.payload || {
      evaluation_sections: Object.fromEntries(sections.map((s) => [s.key, s.items.map(() => 0)])),
      leastLiked: '',
      bestLiked: '',
    }
  );

  const root = el('div', { className: 'card' });
  root.appendChild(el('h3', {}, 'Evaluation of Therapy / Self-Help Session (p. 197)'));

  sections.forEach((sec) => {
    const vals = payload.evaluation_sections[sec.key];
    root.appendChild(el('h4', { style: { marginBottom: '6px' } }, sec.title));
    const tbl = el('table', { className: 'fg-table' });
    tbl.appendChild(el('thead', {}, el('tr', {}, [el('th', {}, 'Item'), ...['0 Not at all', '1 Somewhat', '2 Moderately', '3 Very', '4 Completely'].map((l) => el('th', { style: { fontSize: '0.75rem', textAlign: 'center' } }, l))])));
    tbl.appendChild(
      el('tbody', {}, sec.items.map((txt, idx) =>
        el('tr', {}, [
          el('td', {}, `${idx + 1}. ${txt}`),
          ...[0, 1, 2, 3, 4].map((v) =>
            el('td', { style: { textAlign: 'center' } }, el('input', {
              type: 'radio',
              name: `ev-${sec.key}-${idx}`,
              checked: Number(vals[idx]) === v,
              onchange: () => { vals[idx] = v; },
            }))
          ),
        ])
      ))
    );
    root.appendChild(tbl);
  });

  root.appendChild(el('label', { className: 'stat-label' }, 'What did you like the least about the session?'));
  root.appendChild(el('textarea', { value: payload.leastLiked || '', style: { marginBottom: '10px' }, oninput: (e) => { payload.leastLiked = e.target.value; } }));
  root.appendChild(el('label', { className: 'stat-label' }, 'What did you like the best about the session?'));
  root.appendChild(el('textarea', { value: payload.bestLiked || '', style: { marginBottom: '12px' }, oninput: (e) => { payload.bestLiked = e.target.value; } }));

  const wrap = el('div', {});
  const resBox = el('div', {});
  function showEvalScores(saved) {
    resBox.innerHTML = '';
    const totals = saved?.scores?.evaluation_totals;
    if (!totals) return;
    resBox.appendChild(
      el('div', { className: 'card saved-result-card' }, [
        el('h3', {}, 'Saved Session Evaluation Scores'),
        el('div', { className: 'grid-3' }, sections.map((sec) =>
          el('div', { className: 'stat-box' }, [
            el('div', { className: 'stat-label' }, sec.title),
            el('div', { className: 'stat-val' }, String(totals[sec.key] ?? 0)),
          ])
        )),
      ])
    );
  }
  if (entry) showEvalScores(entry);

  root.appendChild(el('button', {
    className: 'btn btn-primary',
    onclick: async () => {
      const saved = await onSave({ payload });
      showEvalScores(saved);
    },
  }, entry ? 'Update Evaluation' : 'Save Evaluation'));
  wrap.append(root, resBox);
  return wrap;
}
