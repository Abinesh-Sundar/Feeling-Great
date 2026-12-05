import { POSITIVE_REFRAMING_MAP_FEELINGS } from '../data/bookContent.js';
import { el } from '../utils/dom.js';

export function renderPositiveReframingEngine({ exercise, entry, onSave }) {
  const cfg = exercise.config || {};
  const payload = structuredClone(
    entry?.payload || {
      rows: cfg.initialRows ? structuredClone(cfg.initialRows) : [{ thought: '', advantages: '', values: '' }],
    }
  );
  let sessionTag = entry?.session_tag || '';
  let showMap = false;
  let showBookAns = false;

  const root = el('div', {});
  const mapDrawer = el('div', { style: { display: 'none' } });
  const ansBox = el('div', { style: { display: 'none' } });

  // Inspiration Map
  mapDrawer.className = 'card-muted';
  mapDrawer.appendChild(el('h3', {}, 'Positive Reframing Map for Negative Feelings (pp. 98–100)'));
  mapDrawer.appendChild(
    el('table', { className: 'fg-table' }, [
      el('thead', {}, el('tr', {}, ['Feeling', 'Advantages / Benefits', 'Core Values'].map((h) => el('th', {}, h)))),
      el('tbody', {}, POSITIVE_REFRAMING_MAP_FEELINGS.map((m) =>
        el('tr', {}, [
          el('td', { style: { fontWeight: '600' } }, m.feeling),
          el('td', {}, el('ul', { style: { margin: 0, paddingLeft: '16px' } }, m.advantages.map((a) => el('li', {}, a)))),
          el('td', {}, el('ul', { style: { margin: 0, paddingLeft: '16px' } }, m.values.map((v) => el('li', {}, v)))),
        ])
      )),
    ])
  );

  const controls = el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' } }, [
    el('button', {
      className: 'btn btn-sm',
      onclick: () => {
        showMap = !showMap;
        mapDrawer.style.display = showMap ? 'block' : 'none';
      },
    }, 'Toggle Positive Reframing Map (pp. 98–100)'),
  ]);

  if (cfg.bookAnswer) {
    ansBox.className = 'card-muted';
    ansBox.innerHTML = `<strong>Book Example / Answer:</strong> ${cfg.bookAnswer}`;
    controls.appendChild(
      el('button', {
        className: 'btn btn-sm',
        onclick: () => {
          showBookAns = !showBookAns;
          ansBox.style.display = showBookAns ? 'block' : 'none';
        },
      }, 'Reveal Book Answer & Compare')
    );
  }

  root.appendChild(controls);
  root.appendChild(mapDrawer);
  root.appendChild(ansBox);

  const card = el('div', { className: 'card' });
  card.appendChild(
    el('div', { style: { marginBottom: '12px' } }, [
      el('label', { className: 'stat-label' }, 'Attempt Label / Tag'),
      el('input', { type: 'text', value: sessionTag, placeholder: 'Optional tag...', oninput: (e) => { sessionTag = e.target.value; } }),
    ])
  );

  const col1 = cfg.col1Label || 'Negative Thought or Feeling';
  const col2 = cfg.col2Label || 'Advantages / Benefits';
  const col3 = cfg.col3Label || 'Core Values (What is positive & awesome?)';

  const tbl = el('table', { className: 'fg-table' });
  tbl.appendChild(el('thead', {}, el('tr', {}, [col1, col2, col3, ''].map((h) => el('th', {}, h)))));
  const tbody = el('tbody', {});

  function renderRows() {
    tbody.innerHTML = '';
    payload.rows.forEach((r, idx) => {
      const tr = el('tr', {}, [
        el('td', {}, el('textarea', { value: r.thought || '', placeholder: 'Thought or feeling...', oninput: (e) => { r.thought = e.target.value; } })),
        el('td', {}, el('textarea', { value: r.advantages || '', placeholder: 'How does this help or protect you?', oninput: (e) => { r.advantages = e.target.value; } })),
        el('td', {}, el('textarea', { value: r.values || '', placeholder: 'What does this show about your core values?', oninput: (e) => { r.values = e.target.value; } })),
        el('td', { style: { width: '60px' } }, payload.rows.length > 1 ? el('button', {
          className: 'btn btn-sm btn-danger',
          onclick: () => { payload.rows.splice(idx, 1); renderRows(); },
        }, '×') : ''),
      ]);
      tbody.appendChild(tr);
    });
  }
  renderRows();
  tbl.appendChild(tbody);
  card.appendChild(tbl);

  card.appendChild(
    el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, [
      el('button', {
        className: 'btn btn-sm',
        onclick: () => { payload.rows.push({ thought: '', advantages: '', values: '' }); renderRows(); },
      }, '+ Add Row'),
      el('button', {
        className: 'btn btn-primary',
        onclick: () => onSave({ session_tag: sessionTag, payload }),
      }, entry ? 'Update Positive Reframing' : 'Save to SQLite'),
    ])
  );

  root.appendChild(card);
  return root;
}
