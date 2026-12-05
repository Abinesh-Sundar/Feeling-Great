import { el, formatDate } from '../utils/dom.js';

export function renderHistoryStrip({ entries, activeEntryId, onSelectEntry, onNewAttempt, onCloneEntry, onDeleteEntry }) {
  const wrap = el('div', { className: 'history-strip no-print' });

  const left = el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } });
  const activeEntry = entries.find((e) => e.id === activeEntryId);
  left.appendChild(el('strong', { style: { fontSize: '0.85rem' } }, `Saved Attempts (${entries.length}):`));
  if (activeEntry) {
    left.appendChild(el('span', { className: 'badge-done' }, `Saved ✓ ${formatDate(activeEntry.updated_at || activeEntry.created_at)}`));
  } else {
    left.appendChild(el('span', { className: 'pill' }, 'New Unsaved Attempt'));
  }

  if (entries.length > 0) {
    const sel = el('select', {
      style: { width: 'auto', minWidth: '230px' },
      'aria-label': 'Select saved attempt',
      onchange: (e) => {
        const val = e.target.value;
        onSelectEntry(val ? Number(val) : null);
      },
    });
    sel.appendChild(el('option', { value: '' }, '+ New Attempt (Blank / Fresh)'));
    entries.forEach((ent, idx) => {
      const label = `${formatDate(ent.created_at)}${ent.session_tag ? ` — ${ent.session_tag}` : ''} (#${entries.length - idx})`;
      const opt = el('option', { value: String(ent.id) }, label);
      if (activeEntryId === ent.id) opt.selected = true;
      sel.appendChild(opt);
    });
    left.appendChild(sel);
  } else {
    left.appendChild(el('span', { className: 'muted', style: { fontSize: '0.83rem' } }, 'No saved attempts yet.'));
  }

  const right = el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } });
  right.appendChild(el('button', { className: 'btn btn-sm', onclick: onNewAttempt }, 'Retake Fresh'));
  if (activeEntryId) {
    right.appendChild(el('button', { className: 'btn btn-sm', onclick: () => onCloneEntry(activeEntryId) }, 'Clone as New'));
    right.appendChild(el('button', { className: 'btn btn-sm btn-danger', onclick: () => onDeleteEntry(activeEntryId) }, 'Delete'));
  }

  wrap.append(left, right);
  return wrap;
}
