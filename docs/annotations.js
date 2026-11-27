(() => {
  const panel = document.querySelector('[data-personal-notes]');
  const article = document.querySelector('article.prose');
  const toolbar = document.querySelector('.selection-tools');
  const dialog = document.querySelector('.annotation-dialog');
  const form = dialog.querySelector('form');
  const textarea = form.querySelector('textarea');
  const quoteBox = form.querySelector('[data-note-quote]');
  const error = form.querySelector('[data-note-error]');
  const status = panel.querySelector('[data-notes-status]');
  const list = panel.querySelector('[data-notes-list]');
  const say = (th, en) => document.documentElement.lang === 'th' ? th : en;
  const key = `int182-study-notes:annotations:${panel.dataset.personalNotes}`;
  const source = article.textContent;
  let selected;
  let draft;
  let previousFocus;
  let entries = readEntries();

  function readEntries() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) return saved.filter(entry =>
        entry && typeof entry.id === 'string' && typeof entry.note === 'string' &&
        (entry.anchor === null || (entry.anchor && Number.isInteger(entry.anchor.start) &&
          typeof entry.anchor.quote === 'string' && entry.anchor.quote.trim()))
      );
    } catch {
      // The lesson stays usable when browser storage is unavailable.
    }
    return [];
  }

  function position(anchor) {
    if (!anchor) return -1;
    const {start, quote} = anchor;
    if (start >= 0 && source.slice(start, start + quote.length) === quote) return start;
    const found = source.indexOf(quote);
    return found >= 0 && found === source.lastIndexOf(quote) ? found : -1;
  }

  function selectionAnchor(selection) {
    if (!selection?.rangeCount || selection.isCollapsed) return null;
    const range = selection.getRangeAt(0);
    if (!article.contains(range.startContainer) || !article.contains(range.endContainer)) return null;
    const quote = range.toString();
    if (!quote.trim()) return null;
    const prefix = document.createRange();
    prefix.selectNodeContents(article);
    prefix.setEnd(range.startContainer, range.startOffset);
    return { start: prefix.toString().length, quote };
  }

  function refreshSelection() {
    selected = selectionAnchor(window.getSelection());
    toolbar.hidden = !selected || !!document.querySelector('dialog[open]');
  }

  function persist(change) {
    try {
      const next = change(readEntries());
      localStorage.setItem(key, JSON.stringify(next));
      entries = next;
      render();
      status.textContent = '';
      return true;
    } catch {
      const message = say('บันทึกไม่สำเร็จ ตรวจการตั้งค่าพื้นที่จัดเก็บของเบราว์เซอร์', 'Could not save. Check your browser storage settings.');
      status.textContent = message;
      if (dialog.open) error.textContent = message;
      return false;
    }
  }

  function paintHighlights() {
    for (const mark of article.querySelectorAll('mark[data-user-highlight]')) {
      mark.replaceWith(...mark.childNodes);
    }
    article.normalize();
    const spans = entries.flatMap(entry => {
      const start = position(entry.anchor);
      return start < 0 ? [] : [{start, end:start + entry.anchor.quote.length, id:entry.id}];
    });
    if (!spans.length) return;

    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let offset = 0;
    for (const node of nodes) {
      const text = node.data;
      const start = offset;
      offset += text.length;
      const matches = spans.filter(span => span.start < offset && span.end > start);
      if (!matches.length) continue;
      const cuts = new Set([0, text.length]);
      for (const span of matches) {
        cuts.add(Math.max(0, span.start - start));
        cuts.add(Math.min(text.length, span.end - start));
      }
      const sorted = [...cuts].sort((a,b) => a-b);
      const fragment = document.createDocumentFragment();
      for (let i = 1; i < sorted.length; i++) {
        const from = sorted[i-1];
        const value = text.slice(from, sorted[i]);
        const covering = matches.filter(span => span.start <= start + from && span.end > start + from);
        if (!covering.length) fragment.append(value);
        else {
          const mark = document.createElement('mark');
          mark.dataset.userHighlight = covering.map(span => span.id).join(' ');
          mark.textContent = value;
          fragment.append(mark);
        }
      }
      node.replaceWith(fragment);
    }
  }

  function action(label, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', handler);
    return button;
  }

  function openEditor(entry) {
    draft = entry;
    previousFocus = document.activeElement;
    quoteBox.textContent = entry.anchor?.quote || '';
    quoteBox.hidden = !entry.anchor;
    textarea.value = entry.note;
    error.textContent = '';
    toolbar.hidden = true;
    dialog.showModal();
    textarea.focus();
  }

  function render() {
    paintHighlights();
    list.replaceChildren();
    panel.querySelector('[data-empty-notes]').hidden = entries.length > 0;
    for (const entry of entries) {
      const row = document.createElement('li');
      if (entry.anchor) {
        const quote = document.createElement('blockquote');
        quote.textContent = entry.anchor.quote;
        row.append(quote);
      }
      if (entry.note) {
        const note = document.createElement('p');
        note.textContent = entry.note;
        row.append(note);
      }

      const actions = document.createElement('div');
      actions.className = 'annotation-actions';
      if (position(entry.anchor) >= 0) {
        actions.append(action(say('ไปที่ข้อความ', 'Go to text'), () => {
          const mark = article.querySelector(`mark[data-user-highlight~="${CSS.escape(entry.id)}"]`);
          if (!mark) return;
          mark.tabIndex = -1;
          mark.focus({preventScroll:true});
          mark.scrollIntoView({block:'center', behavior:'auto'});
        }));
      } else if (entry.anchor) {
        const missing = document.createElement('small');
        missing.textContent = say('หาตำแหน่งข้อความเดิมไม่พบ', 'Original text location unavailable');
        row.append(missing);
      }
      actions.append(
        action(entry.note ? say('แก้โน้ต', 'Edit note') : say('เพิ่มโน้ต', 'Add note'), () => openEditor(entry)),
        action(say('ลบ', 'Delete'), () => {
          if (persist(saved => saved.filter(item => item.id !== entry.id))) {
            panel.querySelector('[data-new-note]').focus();
          }
        })
      );
      row.append(actions);
      list.append(row);
    }
  }

  function capture(note) {
    if (!selected) return;
    const anchor = selected;
    const existing = entries.find(entry => entry.anchor?.quote === anchor.quote && position(entry.anchor) === anchor.start);
    const entry = existing || {id:crypto.randomUUID(), anchor, note:''};
    if (note) {
      openEditor(entry);
      window.getSelection().removeAllRanges();
    } else if (existing || persist(saved => [...saved, entry])) {
      window.getSelection().removeAllRanges();
      toolbar.hidden = true;
      status.textContent = say('บันทึกไฮไลต์แล้ว', 'Highlight saved');
    }
  }

  document.addEventListener('selectionchange', refreshSelection);
  toolbar.addEventListener('pointerdown', event => event.preventDefault());
  toolbar.querySelector('[data-highlight]').addEventListener('click', () => capture(false));
  toolbar.querySelector('[data-selection-note]').addEventListener('click', () => capture(true));
  toolbar.querySelector('[data-clear-selection]').addEventListener('click', () => {
    window.getSelection().removeAllRanges();
    toolbar.hidden = true;
  });
  panel.querySelector('[data-new-note]').addEventListener('click', () => {
    openEditor({id:crypto.randomUUID(), anchor:null, note:''});
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const note = textarea.value.trim();
    if (!note) {
      error.textContent = say('พิมพ์ข้อความโน้ตก่อนบันทึก', 'Enter a note before saving.');
      return;
    }
    const item = {...draft, note};
    if (persist(saved => saved.some(entry => entry.id === item.id)
      ? saved.map(entry => entry.id === item.id ? item : entry)
      : [...saved, item])) dialog.close();
  });
  dialog.addEventListener('close', () => {
    (previousFocus?.isConnected && !previousFocus.closest('[hidden]')
      ? previousFocus : panel.querySelector('[data-new-note]')).focus();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      entries = readEntries();
      render();
    }
  });
  render();
  panel.hidden = false;
  document.querySelector('[data-personal-notes-link]').hidden = false;
})();
