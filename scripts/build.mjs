import { readdir, readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, {defaultSchema} from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';
import { toString } from 'hast-util-to-string';
import { parse } from 'yaml';
import remarkCloze from './remark-cloze.mjs';

const out = path.resolve('docs');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const node = (tagName, properties, children = []) => ({type:'element', tagName, properties, children});
const text = value => ({type:'text', value});
const examWeeks = [6, 7, 8, 9, 10, 11, 12, 13];
const notes = [];
for (const file of (await readdir('content')).filter(f => /^w\d+.*\.md$/.test(f)).sort()) {
  const raw = await readFile(`content/${file}`, 'utf8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) throw new Error(`Missing metadata: ${file}`);
  const meta = parse(fm[1]);
  if (!examWeeks.includes(meta.week)) continue;
  notes.push({file, slug:file.slice(0,-3), week:meta.week, title:meta.title, date:meta.date, lang:file.endsWith('.en.md')?'en':'th', markdown:raw.slice(fm[0].length)});
}
for (const week of examWeeks) {
  for (const lang of ['th', 'en']) {
    if (notes.filter(n => n.week === week && n.lang === lang).length !== 1) {
      throw new Error(`Expected one ${lang} exam note for week ${week}`);
    }
  }
}
const find = (week,lang) => notes.find(n => n.week === week && n.lang === lang);
const href = n => `notes/${n.slug}.html`;
const t = (lang,th,en) => lang === 'en' ? en : th;
const gallery = [];
const search = [];

function decorate(note) {
  return () => tree => {
    visit(tree, 'element', (el,index,parent) => {
      if (el.tagName === 'h2') note.headings.push({id:el.properties.id, title:toString(el)});
      if (el.tagName === 'img') {
        const src = String(el.properties.src);
        if (!src.startsWith('./assets/')) throw new Error(`Unexpected image URL: ${src}`);
        el.properties.src = `../${src.slice(2)}`;
        el.properties.loading = 'lazy';
        el.properties.decoding = 'async';
      }
      if (el.tagName === 'a' && !String(el.properties.href).startsWith('../assets/')) {
        const url = String(el.properties.href ?? '');
        if (url && !/^(https?:|mailto:|#)/.test(url)) {
          const targetWeek = Number(url.match(/[wW](?:eek)?0?(\d+)/)?.[1]);
          const target = find(targetWeek,note.lang);
          if (target) el.properties.href = `${target.slug}.html`;
          else { el.tagName = 'span'; el.properties = {}; }
        }
      }
      if (el.tagName === 'p' && el.children.length === 1 && el.children[0].tagName === 'img') {
        const img = el.children[0];
        const caption = String(img.properties.alt || '');
        const asset = String(img.properties.src).replace(/^\.\.?\//,'');
        el.tagName = 'figure';
        el.properties = {className:['figure']};
        el.children = [node('a',{href:`../${asset}`, target:'_blank', rel:'noopener', className:['diagram-link'], 'aria-label':t(note.lang,`ขยายภาพ: ${caption}`,`Enlarge image: ${caption}`)},[img]), node('figcaption',{},[text(caption),node('a',{href:`../${asset}`,target:'_blank',rel:'noopener',className:['diagram-link','figure-open']},[text(t(note.lang,'ขยายภาพ ↗','Enlarge ↗'))])])];
        if (note.lang === 'th' && img.properties.src.endsWith('.svg')) gallery.push({src:asset,caption,week:note.week,link:href(note)});
      }
      if (el.tagName === 'table' && parent?.tagName !== 'div') {
        parent.children[index] = node('div',{className:['table-scroll'],tabIndex:0,role:'region','aria-label':t(note.lang,'ตาราง เลื่อนแนวนอนได้','Table, scroll horizontally')},[el]);
        return index + 1;
      }
    });
    note.plain = toString(tree);
  };
}

function shell({lang,title,base='./',toggle,body,page='home'}) {
  const en = lang === 'en';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${esc(t(lang,'สรุปเฉพาะหัวข้อสอบปลายภาค INT182','Study notes for the announced INT182 final exam topics'))}"><meta name="theme-color" content="#f7f6f3"><title>${esc(title)} · INT182</title><link rel="icon" href="${base}favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${base}style.css"><script src="${base}app.js" defer></script></head>
<body data-base="${base}" data-page="${page}"><a class="skip" href="#main">${t(lang,'ข้ามไปเนื้อหา','Skip to content')}</a>
<header class="topbar"><div class="topbar-inner"><a class="brand" href="${base}${en?'en.html':'index.html'}"><span class="brand-mark">182</span><span>INT182 <small>Study notes</small></span></a><nav aria-label="${t(lang,'เมนูหลัก','Main menu')}"><button class="search-trigger" data-search-open aria-haspopup="dialog">${t(lang,'ค้นหาเนื้อหา','Search notes')} <kbd>/</kbd></button><a class="lang" href="${toggle}" lang="${en?'th':'en'}">${en?'ภาษาไทย':'English'}</a></nav></div></header>
${body}
<footer class="site-footer"><span>INT182 · Data Science & AI<br>${t(lang,'สรุปเพื่อทบทวนจากเอกสารประกอบการเรียน','Study summaries based on course materials')}</span><a href="https://github.com/Phakinza007/int182-study-notes">GitHub ↗</a></footer>
<dialog id="search-dialog" aria-labelledby="search-title"><div class="dialog-heading"><h2 id="search-title">${t(lang,'ค้นหาในสรุป','Search the notes')}</h2><button data-close-dialog aria-label="${t(lang,'ปิดการค้นหา','Close search')}">×</button></div><label for="search-input">${t(lang,'คำค้น เช่น precision, PEAS, kNN','Keyword, e.g. precision, PEAS, kNN')}</label><input id="search-input" type="search" autocomplete="off"><p id="search-status" role="status">${t(lang,'พิมพ์คำเพื่อเริ่มค้นหา','Type a keyword to start')}</p><ul id="search-results"></ul></dialog>
<dialog id="image-dialog" aria-labelledby="image-title"><div class="dialog-heading"><h2 id="image-title">${t(lang,'ภาพประกอบ','Diagram')}</h2><button data-close-dialog aria-label="${t(lang,'ปิดภาพ','Close image')}">×</button></div><div class="image-controls"><button data-zoom="out" aria-label="${t(lang,'ย่อภาพ','Zoom out')}">−</button><button data-zoom="in" aria-label="${t(lang,'ขยายภาพ','Zoom in')}">+</button><button data-zoom="reset">${t(lang,'พอดีจอ','Fit')}</button><a id="image-original" target="_blank" rel="noopener">${t(lang,'เปิดภาพต้นฉบับ ↗','Open original ↗')}</a></div><div class="image-stage"><img id="zoom-image" alt=""></div><p id="image-caption"></p></dialog>
</body></html>`;
}

await rm(out,{recursive:true,force:true});
await mkdir(`${out}/notes`,{recursive:true});
await cp('public',out,{recursive:true});
await cp('content/assets',`${out}/assets`,{recursive:true});
await writeFile(`${out}/.nojekyll`,'');

function personalNotes(note) {
  const lang = note.lang;
  return `<section class="personal-notes" id="personal-notes" data-personal-notes="${esc(note.slug)}" aria-labelledby="personal-notes-title" hidden>
    <header><div><h2 id="personal-notes-title">${t(lang,'ไฮไลต์และโน้ตของฉัน','My highlights and notes')}</h2>
    <p>${t(lang,'เลือกข้อความในบทเพื่อไฮไลต์หรือจดโน้ต · บันทึกในเบราว์เซอร์นี้','Select text to highlight it or attach a note · Saved in this browser')}</p></div>
    <button type="button" data-new-note>${t(lang,'จดโน้ต','Add note')}</button></header>
    <p data-empty-notes>${t(lang,'ยังไม่มีไฮไลต์หรือโน้ตในบทนี้','No highlights or notes in this lesson yet.')}</p>
    <ul data-notes-list></ul>
    <p data-notes-status role="status"></p>
  </section>
  <div class="selection-tools" aria-label="${t(lang,'เครื่องมือสำหรับข้อความที่เลือก','Selected text actions')}" role="group" hidden>
    <button type="button" data-highlight>${t(lang,'ไฮไลต์','Highlight')}</button>
    <button type="button" data-selection-note>${t(lang,'จดโน้ต','Add note')}</button>
    <button type="button" data-clear-selection aria-label="${t(lang,'ปิดเครื่องมือเลือกข้อความ','Dismiss selection actions')}">×</button>
  </div>
  <dialog class="annotation-dialog" aria-labelledby="annotation-title">
    <form>
      <div class="dialog-heading"><h2 id="annotation-title">${t(lang,'จดโน้ต','Your note')}</h2><button type="button" data-close-dialog aria-label="${t(lang,'ปิด','Close')}">×</button></div>
      <blockquote data-note-quote hidden></blockquote>
      <label for="annotation-text">${t(lang,'ข้อความโน้ต','Note text')}</label>
      <textarea id="annotation-text" rows="4" maxlength="4000" required></textarea>
      <p data-note-error role="alert"></p>
      <div class="annotation-actions"><button type="button" data-close-dialog>${t(lang,'ยกเลิก','Cancel')}</button><button type="submit">${t(lang,'บันทึกโน้ต','Save note')}</button></div>
    </form>
  </dialog>
  <script src="../annotations.js" defer></script>`;
}

for (const note of notes) {
  note.headings = [];
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkCloze).use(remarkRehype,{allowDangerousHtml:true}).use(rehypeRaw).use(rehypeSanitize,{...defaultSchema,tagNames:[...defaultSchema.tagNames,'mark']}).use(rehypeSlug).use(decorate(note)).use(rehypeStringify);
  const html = String(await processor.process(note.markdown));
  const lang = note.lang;
  const sidebar = `<details class="week-menu" open><summary>${t(lang,'ทุกสัปดาห์','All weeks')}</summary><nav aria-label="${t(lang,'เลือกสัปดาห์','Choose a week')}">${notes.filter(n=>n.lang===lang).map(n=>`<a href="${n.slug}.html" ${n.week===note.week?'aria-current="page"':''}><span class="week-no">${String(n.week).padStart(2,'0')}</span><span>${esc(n.title)}</span></a>`).join('')}</nav></details>`;
  const toc = `<nav class="toc" aria-label="${t(lang,'สารบัญบทนี้','On this page')}"><strong>${t(lang,'ในบทนี้','On this page')}</strong>${note.headings.map(h=>`<a href="#${esc(h.id)}">${esc(h.title)}</a>`).join('')}</nav>`;
  const prev = find(note.week-1,lang), next = find(note.week+1,lang);
  const body = `<div class="reader-layout"><aside class="reader-sidebar">${sidebar}</aside><main id="main" class="reader"><div class="note-meta">${note.week===13?'DATA VISUALIZATION':`WEEK ${String(note.week).padStart(2,'0')}`} <span>${esc(note.date)}</span></div><h1>${esc(note.title)}</h1><div class="reader-actions"><button data-read-week="${note.week}" aria-pressed="false">${t(lang,'ทำเครื่องหมายว่าอ่านแล้ว','Mark as read')}</button><button data-print>${t(lang,'พิมพ์บทนี้','Print this note')}</button><a href="#personal-notes" data-personal-notes-link hidden>${t(lang,'ไฮไลต์และโน้ต','Highlights &amp; notes')}</a></div><article class="prose">${html}</article>${personalNotes(note)}<nav class="pagination" aria-label="${t(lang,'บทก่อนหน้าและถัดไป','Previous and next notes')}">${prev?`<a href="${prev.slug}.html"><small>← ${t(lang,'บทก่อนหน้า','Previous')}</small>${esc(prev.title)}</a>`:'<span></span>'}${next?`<a href="${next.slug}.html"><small>${t(lang,'บทถัดไป','Next')} →</small>${esc(next.title)}</a>`:'<span></span>'}</nav></main><aside class="toc-sidebar">${toc}</aside></div>`;
  await writeFile(`${out}/notes/${note.slug}.html`,shell({lang,title:note.title,base:'../',toggle:`${find(note.week,lang==='th'?'en':'th').slug}.html`,body,page:'note'}));
  search.push({title:note.title,week:note.week,lang:note.lang,url:href(note),body:note.plain});
}

const outlineTopics = {
  6: ['k-NN, Decision Tree, Naive Bayes, Logistic Regression, SVM · Clustering และ K-means', 'k-NN, Decision Tree, Naive Bayes, Logistic Regression, SVM · Clustering and K-means'],
  7: ['Confusion Matrix, Precision / Recall / F1, ROC–AUC, การแบ่งข้อมูล', 'Confusion Matrix, Precision / Recall / F1, ROC–AUC, data splits'],
  8: ['นิยาม AI, Rational Agent, PEAS, ชนิดของ Environment', 'AI definitions, Rational Agent, PEAS, environment types'],
  9: ['State และ Path Cost, DFS / BFS, Greedy / A*, Minimax, พื้นฐาน k-NN', 'States and path cost, DFS / BFS, Greedy / A*, Minimax, k-NN foundations'],
  10: ['Supervised Learning, Classification vs. Regression, Train / Validation / Test', 'Supervised learning, Classification vs. Regression, Train / Validation / Test'],
  11: ['Perceptron, Activation, Backpropagation, Gradient Descent, CNN', 'Perceptron, Activation, Backpropagation, Gradient Descent, CNN'],
  12: ['Generative AI, LLM, Agentic AI, ART, Bias, Fairness, Privacy', 'Generative AI, LLM, Agentic AI, ART, Bias, Fairness, Privacy'],
  13: ['เลือกกราฟตามคำถาม, อ่านการกระจายและความสัมพันธ์, สีและแกน', 'Chart selection, distributions and relationships, color and axes']
};

function examOutline(lang, groups) {
  const branches = groups.map(group => {
    const cards = group.weeks.map(week => {
      const note = find(week, lang);
      const summary = t(lang, ...outlineTopics[week]);
      return `<li class="outline-node">
        <a href="${href(note)}">${esc(note.title)} <span aria-hidden="true">↗</span></a>
        <p>${esc(summary)}</p>
        <button type="button" data-read-week="${week}" aria-pressed="false" aria-label="${esc(t(lang,`อัปเดตสถานะ: ${note.title}`,`Update reading status: ${note.title}`))}" hidden>${t(lang,'ทำเครื่องหมายว่าอ่านแล้ว','Mark as read')}</button>
      </li>`;
    }).join('');
    return `<section class="outline-branch"><h3>${group.title}</h3><ul>${cards}</ul></section>`;
  }).join('');
  return `<section id="weeks" class="exam-outline" aria-labelledby="outline-title">
    <div class="outline-root"><h2 id="outline-title">${t(lang,'แผนผังหัวข้อสอบทั้งหมด','Final exam topic map')}</h2>
      <div class="outline-progress" data-outline-progress hidden>
        <span data-progress-text aria-live="polite"></span>
        <progress max="${examWeeks.length}" value="0" aria-label="${t(lang,'ความคืบหน้าในการอ่าน','Reading progress')}"></progress>
        <small>${t(lang,'กดที่สถานะใต้แต่ละหัวข้อเพื่ออัปเดต · บันทึกในเบราว์เซอร์นี้','Use the status button under each topic to update progress · Saved in this browser')}</small>
      </div>
    </div>
    <div class="outline-branches">${branches}</div>
  </section>`;
}

for (const lang of ['th','en']) {
  const en = lang==='en';
  const topics = [
    {title:t(lang,'อ.ชาคริดา · 50 ข้อ','Chakarida · 50 questions'),weeks:[7,8,9,10,11,12]},
    {title:t(lang,'อ.พรชัย · 10 ข้อ','Pornchai · 10 questions'),weeks:[6,13]}
  ];

  const body = `<main id="main" class="home"><section class="hero"><div><p class="eyebrow">DATA SCIENCE & ARTIFICIAL INTELLIGENCE</p><h1>${t(lang,'สรุปสอบปลายภาค<br>INT182','INT182<br>Final exam review')}</h1><p class="hero-copy">${t(lang,'เฉพาะหัวข้อในประกาศสอบปลายภาค 60 ข้อ เวลา 2 ชั่วโมง','Announced final exam topics. 60 multiple-choice questions in 2 hours.')}</p><a class="primary" href="#weeks">${t(lang,'ดูแผนผังข้อสอบ','View topic map')} <span>↗</span></a><a class="secondary" href="#diagrams">${t(lang,'ดูไดอะแกรม','Browse diagrams')} ↓</a></div><figure class="hero-visual"><span>08 / RATIONAL AGENT</span><a class="diagram-link" href="assets/w08-introduction-to-ai-and-agents/w8-agent-loop.svg" target="_blank" rel="noopener" aria-label="${t(lang,'ขยายวงจร AI Agent','Enlarge AI agent loop')}"><img src="assets/w08-introduction-to-ai-and-agents/w8-agent-loop.svg" alt="${t(lang,'วงจรการรับรู้และการกระทำของ AI Agent','AI agent perception and action loop')}"></a><figcaption>${t(lang,'มองภาพรวม แล้วค่อยลงรายละเอียด','Start with the big picture.')}</figcaption></figure></section>
${examOutline(lang, topics)}
<section id="diagrams" class="diagrams-section"><h2>${t(lang,'ทบทวนด้วยไดอะแกรม','Review with diagrams')}</h2><p class="section-intro">${t(lang,'กดภาพเพื่อขยาย แล้วเลือกอ่านคำอธิบายในบทเรียน','Enlarge a diagram or read its explanation in the note.')}</p><div class="diagram-filters" role="group" aria-label="${t(lang,'กรองไดอะแกรมตามสัปดาห์','Filter diagrams by week')}">${['all','6','7','8','9'].map((w,i)=>`<button data-filter="${w}" aria-pressed="${i===0}">${w==='all'?t(lang,'ทั้งหมด','All'):`Week ${w}`}</button>`).join('')}</div><div class="diagram-grid">${gallery.map(g=>`<figure data-diagram-week="${g.week}"><a class="diagram-link diagram-thumb" href="${g.src}" target="_blank" rel="noopener" aria-label="${esc(t(lang,`ขยายภาพ: ${g.caption}`,`Enlarge Week ${g.week} diagram`))}"><img src="${g.src}" alt="${esc(en?path.basename(g.src,'.svg').replace(/^w\d+-/,'').replaceAll('-',' '):g.caption)}" loading="lazy"></a><figcaption><span>WEEK ${g.week}</span><a href="${href(find(g.week,lang))}">${esc(en?path.basename(g.src,'.svg').replace(/^w\d+-/,'').replaceAll('-',' '):g.caption)} ↗</a></figcaption></figure>`).join('')}</div></section>
<section class="source-note"><h2>${t(lang,'เกี่ยวกับสรุปนี้','About these notes')}</h2><p>${t(lang,'อิงขอบเขตจากประกาศรายวิชา Classification & Clustering ใช้เนื้อหาหลัง Exam#1 และ Data Visualization ใช้ขอบเขตคาบ 11/13 พ.ย.','The course announcement limits Classification & Clustering to material after Exam 1 and Data Visualization to the 11/13 November classes.')}</p></section></main>`;
  await writeFile(`${out}/${en?'en':'index'}.html`,shell({lang,title:t(lang,'สรุปบทเรียน','Study notes'),toggle:en?'index.html':'en.html',body}));
}
await writeFile(`${out}/search.json`,JSON.stringify(search));
await writeFile(`${out}/404.html`,shell({lang:'th',title:'ไม่พบหน้า',base:'/int182-study-notes/',toggle:'/int182-study-notes/en.html',body:'<main id="main" class="home"><h1>ไม่พบหน้านี้</h1><p><a href="/int182-study-notes/">กลับหน้ารวมบทเรียน</a></p></main>'}));
console.log(`Built ${notes.length} notes, 2 homepages and ${gallery.length} study diagrams in docs/`);
