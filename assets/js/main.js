(() => {
  'use strict';
  const $ = (sel, el = document) => el.querySelector(sel);
  const all = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const fold = value => value.toLocaleLowerCase('tr-TR').replaceAll('ı','i')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const matches = (query, value) => {
    const text = fold(value);
    return fold(query).split(' ').every(q => text.includes(q));
  };
  document.documentElement.classList.replace('no-js','js');
  const nav = $('#site-nav'), menu = $('.open-menu');
  function menuOpen(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    $('use',menu).setAttribute('href',open ? '#close' : '#hamb');
  }
  menu.addEventListener('click',()=>menuOpen(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{
    if (!e.target.closest('.open-menu')) menuOpen(false);
  });
  document.addEventListener('keydown',e=>{
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      menuOpen(false);
      menu.focus();
    }
  });
  const dialog = $('#finder'), input = $('input',dialog), results = $('.matches',dialog);
  const entries = all('a',$('#search-index').content);
  function showResults() {
    results.replaceChildren();
    const q = input.value.trim();
    const items = q ? entries.filter(a=>matches(q,[a.textContent,a.dataset.type,a.dataset.terms].join(' ')))
      .sort((a,b)=>Number(matches(q,b.textContent))-Number(matches(q,a.textContent))) : entries.slice(0,7);
    for (const entry of items) {
      const a = entry.cloneNode(true), label = document.createElement('small');
      label.textContent = a.dataset.type;
      a.prepend(label);
      a.addEventListener('click',()=>{dialog.close(); if (a.hash===location.hash) showPaper();});
      results.append(a);
    }
    if (!items.length) {
      const note = document.createElement('p');
      note.textContent = 'Sonuç bulunamadı. “Kayma” veya “gözlük” gibi kısa bir sözcük deneyin.';
      results.append(note);
    }
    results.scrollTop = 0;
  }
  $('.open-search').addEventListener('click',()=>{
    menuOpen(false);
    input.value = '';
    showResults();
    dialog.showModal();
    input.focus();
  });
  $('.dismiss').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)dialog.close();
  });
  input.addEventListener('input',showResults);
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter') $('a',results)?.click();
    if(e.key==='ArrowDown'){e.preventDefault();$('a',results)?.focus();}
  });
  const faq = $('.faq-list input');
  faq?.addEventListener('input',()=>{
    let visible = 0;
    for (const group of all('.faq-group')) {
      const topic = $('h2',group).textContent+' '+group.dataset.keywords;
      let count = 0;
      for (const row of all('details',group)) {
        row.hidden = !matches(faq.value,topic+' '+row.textContent);
        if (!row.hidden) count++;
      }
      group.hidden = !count;
      visible += count;
    }
    $('.empty').hidden = Boolean(visible);
  });
  $('.print')?.addEventListener('click',()=>window.print());
  $('.reset-check')?.addEventListener('click',()=>all('.checks input').forEach(c=>{c.checked=false;}));
  const catalog = $('.catalog');
  const papers = all('.catalog .pub'), group = $('#konu'), year = $('#yil'), search = $('.filters input'), more = $('.more');
  let limit = 8;
  function applyFilters() {
    let total = 0;
    for (const item of papers) {
      const ok = (!group.value || group.value === item.dataset.group)
        && (!year.value || year.value === item.dataset.year)
        && matches(search.value,item.textContent+' '+item.dataset.group);
      if(ok) total++;
      item.hidden = !ok || total>limit;
    }
    $('.found').textContent = total ? total+' makale' : 'Sonuç bulunamadı. Filtreleri temizleyerek yeniden deneyin.';
    more.hidden = total<=limit;
  }
  function reset() {
    search.value=group.value=year.value='';
    limit=8;
    applyFilters();
  }
  function showPaper() {
    if(!catalog || !/^#makale-\d+$/.test(location.hash))return;
    const item = document.getElementById(location.hash.slice(1));
    if (!item) return;
    reset();
    limit = Math.max(limit,papers.indexOf(item)+1);
    applyFilters();
    requestAnimationFrame(()=>item.scrollIntoView({block:'center'}));
  }
  if (catalog) {
    const years = Array.from(new Set(papers.map(a=>a.dataset.year))).sort().reverse();
    for (const n of years) year.add(new Option(n,n));
    for (const control of [group,year,search]) {
      control.addEventListener('input',()=>{limit=8;applyFilters();});
    }
    $('.clear').addEventListener('click',()=>{reset();search.focus();});
    more.addEventListener('click',()=>{
      const previous = papers.filter(item=>!item.hidden);
      limit+=8;
      applyFilters();
      const first = papers.find(item=>!item.hidden && !previous.includes(item));
      if (first) $('a',first).focus();
    });
    window.addEventListener('hashchange',showPaper);
    applyFilters();
    showPaper();
  }
})();
