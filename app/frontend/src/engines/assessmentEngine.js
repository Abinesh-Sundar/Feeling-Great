import { ASSESSMENT_SCALES } from '../data/bookContent.js';
import { el } from '../utils/dom.js';

export function renderAssessmentEngine({ exercise, entry, onSave }) {
  const cfg = exercise.config || {};
  const scaleIds = cfg.scales || ['depression', 'anxiety'];
  const isBeforeAfter = cfg.phase === 'before_after';

  const payload = structuredClone(entry?.payload || {});
  payload.phase = cfg.phase || 'single';
  payload.scales = payload.scales || {};
  if (isBeforeAfter) payload.after_scales = payload.after_scales || {};

  let sessionTag = entry?.session_tag || (cfg.phase === 'baseline' ? 'Baseline' : cfg.phase === 'retake' ? 'Retake' : 'Session');
  let notes = entry?.notes || '';

  const root = el('div', {});
  const resultsBox = el('div', {});

  // Tag & notes bar
  const metaRow = el('div', { className: 'grid-2 card-muted' }, [
    el('div', {}, [
      el('label', { className: 'stat-label' }, 'Attempt Label / Session Tag'),
      el('input', {
        type: 'text',
        value: sessionTag,
        placeholder: 'e.g., Baseline, Week 2 Retake, Before/After Session',
        oninput: (e) => { sessionTag = e.target.value; },
      }),
    ]),
    el('div', {}, [
      el('label', { className: 'stat-label' }, 'Notes (optional)'),
      el('input', {
        type: 'text',
        value: notes,
        placeholder: 'Context or reflections...',
        oninput: (e) => { notes = e.target.value; },
      }),
    ]),
  ]);
  root.appendChild(metaRow);

  function renderScaleBlock(scaleId, targetDict, prefixLabel = '') {
    const def = ASSESSMENT_SCALES[scaleId];
    if (!def) return el('div', {});
    if (!Array.isArray(targetDict[scaleId])) {
      targetDict[scaleId] = def.items.map(() => 0);
    }
    const vals = targetDict[scaleId];

    const card = el('div', { className: 'card' });
    const header = el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' } }, [
      el('h3', { style: { margin: 0 } }, `${prefixLabel}${def.title}`),
      el('span', { className: 'pill', id: `total-${prefixLabel}-${scaleId}` }, `Total: ${vals.reduce((a, b) => a + Number(b || 0), 0)} / ${def.items.length * def.maxPerItem}`),
    ]);
    card.appendChild(header);
    card.appendChild(el('p', { className: 'muted', style: { marginTop: 0 } }, def.instruction));

    if (def.hasRelationshipName && !prefixLabel.includes('After')) {
      card.appendChild(
        el('div', { style: { marginBottom: '10px' } }, [
          el('label', { className: 'stat-label' }, 'Person / Relationship Name'),
          el('input', {
            type: 'text',
            value: payload.relationship_name || '',
            placeholder: 'e.g., Spouse, Partner, Friend, Colleague',
            oninput: (e) => { payload.relationship_name = e.target.value; },
          }),
        ])
      );
    }

    const tbl = el('table', { className: 'fg-table' });
    tbl.appendChild(
      el('thead', {}, el('tr', {}, [
        el('th', {}, 'Item'),
        ...def.labels.map((lbl) => el('th', { style: { textAlign: 'center', fontSize: '0.75rem' } }, lbl)),
      ]))
    );

    const tbody = el('tbody', {});
    def.items.forEach((itemText, idx) => {
      const tr = el('tr', {}, [el('td', {}, `${idx + 1}. ${itemText}`)]);
      for (let v = 0; v <= def.maxPerItem; v++) {
        const radio = el('input', {
          type: 'radio',
          name: `sc-${prefixLabel}-${scaleId}-${idx}`,
          value: String(v),
          checked: Number(vals[idx]) === v,
          onchange: () => {
            vals[idx] = v;
            const badge = document.getElementById(`total-${prefixLabel}-${scaleId}`);
            if (badge) badge.textContent = `Total: ${vals.reduce((a, b) => a + Number(b || 0), 0)} / ${def.items.length * def.maxPerItem}`;
          },
        });
        tr.appendChild(el('td', { style: { textAlign: 'center' } }, radio));
      }
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    card.appendChild(tbl);
    const prefixSlug = (prefixLabel || 'single').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const inlineId = `inline-result-${prefixSlug}-${scaleId}`;
    const inlineBox = el('div', { id: inlineId });

    function renderInlineScaleResult(saved) {
      inlineBox.innerHTML = '';
      const isAfter = prefixLabel.includes('After');
      const scoreObj = isAfter ? saved?.scores?.after_scales?.[scaleId] : saved?.scores?.scales?.[scaleId];
      if (!scoreObj) return;
      inlineBox.appendChild(
        el('div', { className: 'inline-scale-result' }, [
          el('div', {}, [
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
              el('strong', {}, `Saved Result: ${scoreObj.total} / ${scoreObj.max_score}`),
              el('span', { className: 'pill selected' }, scoreObj.severity),
            ]),
            scoreObj.meaning
              ? el('div', { className: 'muted', style: { marginTop: '4px', fontSize: '0.86rem' } }, scoreObj.meaning)
              : null,
          ]),
          el('span', { className: 'badge-done' }, 'Saved ✓'),
        ])
      );
    }

    if (entry) renderInlineScaleResult(entry);

    card.appendChild(
      el('div', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: '8px' } }, [
        el('button', {
          className: 'btn btn-sm',
          onclick: async () => {
            const saved = await onSave({ session_tag: sessionTag, notes, payload, focusSelector: `#${inlineId}` });
            renderInlineScaleResult(saved);
            renderSavedResults(saved);
          },
        }, `Save ${def.title}`),
      ])
    );
    card.appendChild(inlineBox);
    return card;
  }

  if (isBeforeAfter) {
    root.appendChild(el('h2', {}, 'Part A: Before Session'));
    scaleIds.forEach((id) => root.appendChild(renderScaleBlock(id, payload.scales, 'Before: ')));
    root.appendChild(el('h2', { style: { marginTop: '24px' } }, 'Part B: After Session (Optional — fill after completing your work)'));
    scaleIds.forEach((id) => root.appendChild(renderScaleBlock(id, payload.after_scales, 'After: ')));
  } else {
    scaleIds.forEach((id) => root.appendChild(renderScaleBlock(id, payload.scales, '')));
  }

  function renderSavedResults(saved) {
    resultsBox.innerHTML = '';
    if (!saved?.scores?.scales) return;
    if (saved.scores.suicidal_flag) {
      resultsBox.appendChild(
        el('div', { className: 'alert-crisis' }, [
          el('strong', {}, 'Support & Safety Note: '),
          'You indicated some suicidal thoughts or urges. Please reach out for support immediately — call or text 988 (US/Canada), contact your doctor, or reach a local crisis service.',
        ])
      );
    }
    const card = el('div', { className: 'card saved-result-card' }, [
      el('h3', {}, 'Computed Results & Dr. Burns Scoring Key'),
      el('table', { className: 'fg-table' }, [
        el('thead', {}, el('tr', {}, ['Scale', 'Score', 'Severity / Level', 'Book Interpretation'].map((h) => el('th', {}, h)))),
        el('tbody', {}, Object.entries(saved.scores.scales).map(([k, v]) =>
          el('tr', {}, [
            el('td', { style: { fontWeight: '600', textTransform: 'capitalize' } }, k.replace('_', ' ')),
            el('td', {}, `${v.total} / ${v.max_score}`),
            el('td', {}, el('span', { className: 'pill selected' }, v.severity)),
            el('td', {}, v.meaning || ''),
          ])
        )),
      ]),
    ]);
    resultsBox.appendChild(card);
  }

  if (entry) renderSavedResults(entry);

  const saveBtn = el('button', {
    className: 'btn btn-primary',
    onclick: async () => {
      const saved = await onSave({ session_tag: sessionTag, notes, payload });
      renderSavedResults(saved);
    },
  }, entry ? 'Update Assessment & Recalculate' : 'Save Assessment to SQLite');

  root.appendChild(el('div', { style: { display: 'flex', gap: '10px', marginBottom: '16px' } }, saveBtn));
  root.appendChild(resultsBox);

  return root;
}
