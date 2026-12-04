'use strict';
const $=(q, r=document) => r.querySelector(q),  $$=(q, r=document) => [...r.querySelectorAll(q)];
for(const im of $$('img[data-remote]')) {
  const fallback=() => {
    if(!im.dataset.tried) {
      im.dataset.tried='1';
      im.src=im.dataset.remote;
    } else {
      im.classList.add('missing');
      im.parentElement.title='Original media unavailable; run the media downloader.';
    }
  };
  im.addEventListener('error', fallback);
  if(im.complete&&!im.naturalWidth)fallback();
}
const nav=$('#nav'),  toggle=$('.nav-toggle');

// Match the current page and prefer an exact submenu anchor when present.
function syncCurrentNavigation() {
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href]')];
  const current = window.location;
  const normalizePath = path => path.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  const matches = links.filter(link => link.origin === current.origin &&
    normalizePath(link.pathname) === normalizePath(current.pathname));
  const section = current.hash
    ? matches.find(link => link.hash === current.hash)
    : undefined;
  const page = matches.find(link => !link.hash);
  const active = section || page;
  if (!active) return;
  for (const link of links) link.removeAttribute('aria-current');
  active.setAttribute('aria-current', section ? 'location' : 'page');
}
syncCurrentNavigation();
window.addEventListener('hashchange', syncCurrentNavigation);
window.addEventListener('pageshow', syncCurrentNavigation);

toggle?.addEventListener('click', () => {
  const open=nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
for(const d of $$('nav details'))d.addEventListener('toggle', () => {
  if(d.open)for(const other of $$('nav details'))if(other!==d)other.open=false;
});
document.addEventListener('keydown', e => {
  if(e.key==='Escape') {
    for(const d of $$('nav details'))d.open=false;
  }
});
const dlg=$('#lightbox');
for(const b of $$('.image-open'))b.addEventListener('click', () => {
  const i=$('img', b);
  if(!i.naturalWidth)return;
  const big=$('img', dlg);
  big.src=i.currentSrc||i.src;
  big.alt=i.alt;
  $('p', dlg).textContent=i.alt;
  dlg.showModal();
});
$('.close', dlg)?.addEventListener('click', () => dlg.close());
dlg?.addEventListener('click', e => {
  if(e.target===dlg)dlg.close();
});
for(const g of $$('[data-gallery]')) {
  const t=$('.gallery-track', g),  count=$('[data-gallery-count]', g),  figures=$$('figure', g);
  function sync() {
    const i=Math.min(figures.length-1, Math.round(t.scrollLeft/Math.max(t.clientWidth, 1)));
    count.textContent=String(i+1).padStart(2, '0')+' / '+String(figures.length).padStart(2, '0');
  }
  for(const [k, delta] of [['[data-prev]', -1], ['[data-next]', 1]])$(k, g).addEventListener('click', () => {
    t.scrollBy( {
      left:delta*t.clientWidth, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
    });
  });
  t.addEventListener('scroll', sync, {
    passive:true
  });
  t.tabIndex=0;
  t.setAttribute('aria-label', 'Product image gallery');
  sync();
}
const calc=$('#calc');
if(calc) {
  const run=() => {
    if(!calc.checkValidity()) {
      $('#hours').textContent='—';
      $('#money').textContent='—';
      return;
    }
    const d=new FormData(calc), n=k => Number(d.get(k));
    const h=n('count')*n('cycles')*(n('manual')-n('system'))/60;
    $('#hours').textContent=h.toLocaleString('en-US', {
      maximumFractionDigits:2
    })+' h';
    $('#money').textContent=(h*n('rate')).toLocaleString('en-US', {
      style:'currency', currency:'USD'
    });
  };
  calc.addEventListener('input', run);
  calc.addEventListener('submit', e => e.preventDefault());
  run();
}
function requestForm(id, formatter) {
  const form=$('#'+id);
  if(!form)return;
  const out=$('#'+id+'-result'), copy=$('#copy-'+id), dl=$('#download-'+id), status=$('#'+id+'-status');
  let current='';
  form.addEventListener('input', () => {
    current='';
    copy.disabled=dl.disabled=true;
    out.textContent='Update the request to reflect your changes.';
    status.textContent='';
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if(!form.reportValidity())return;
    current=formatter(Object.fromEntries(new FormData(form)));
    out.textContent=current;
    out.hidden=false;
    copy.disabled=dl.disabled=false;
    status.textContent='Request prepared. Nothing has been sent.';
  });
  copy.addEventListener('click', async() => {
    try {
      await navigator.clipboard.writeText(current);
      status.textContent='Copied.';
    } catch {
      const r=document.createRange();
      r.selectNodeContents(out);
      const sel=window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      status.textContent='Text selected. Use Ctrl/Cmd+C to copy.';
    }
  });
  dl.addEventListener('click', () => {
    const u=URL.createObjectURL(new Blob([current], {
      type:'text/plain;charset=utf-8'
    }));
    const a=document.createElement('a');
    a.href=u;
    a.download='globexx-'+id+'.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  });
}
requestForm('finder', d => `GLOBEXX / VALVE COMPATIBILITY REQUEST\nEquipment: ${d.equipment}\nBattery manufacturer: ${d.manufacturer}\nModel: ${d.model}\nVoltage: ${d.voltage||'Not provided'}\nCells: ${d.cells||'Not provided'}\nConnection: ${d.closure}\nNotes: ${d.notes||'None'}\n\nPlease confirm the applicable valve and kit. No compatibility has been verified.`);
requestForm('quote', d => `GLOBEXX / COMMERCIAL INQUIRY\nCompany/contact: ${d.company}\nEmail: ${d.email}\nProduct: ${d.product}\nRequest: ${d.request}`);
const boxes=$$('[data-step]');
if(boxes.length) {
  const update=() => {
    const n=boxes.filter(x => x.checked).length;
    $('#manual-count').textContent=n+' / '+boxes.length+' reviewed';
    $('#manual-progress').value=n;
  };
  boxes.forEach(b => b.addEventListener('change', update));
  $('#manual-reset').addEventListener('click', () => {
    boxes.forEach(b => b.checked=false);
    update();
  });
  $('#print-manual').addEventListener('click', () => window.print());
  update();
}
for(const b of $$('[data-sensor]'))b.addEventListener('click', () => {
  const off=b.dataset.sensor==='off';
  $('.sensor-display').classList.toggle('off', off);
  for(const x of $$('[data-sensor]'))x.setAttribute('aria-pressed', String(x===b));
  $('#sensor-heading').textContent=off?'Watering reminder':'Indicator illuminated';
  $('#sensor-status').textContent=off?'When the light is out, the product literature indicates that it is time to water.':'In this product’s described indication scheme, the light is on when watering is not requested.';
});
const v=$('#rail-video'), play=$('#rail-play');
if(v&&play) {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const sources=[v.dataset.mp4, v.dataset.webm, v.dataset.remote].filter(Boolean);
  let index=-1, wanted=false, failed=false, attempt=0, timer;
  const clear=() => clearTimeout(timer);
  function label() {
    play.textContent=failed?'Film unavailable — retry':v.paused?'Play background film':'Pause background film';
    play.setAttribute('aria-pressed', String(!v.paused));
  }
  function next() {
    clear();
    if(!wanted)return;
    index++;
    if(index>=sources.length) {
      failed=true;
      wanted=false;
      label();
      return;
    }
    failed=false;
    v.muted=true;
    v.defaultMuted=true;
    v.src=sources[index];
    v.load();
    requestPlay();
  }
  function requestPlay() {
    clear();
    const token=++attempt;
    v.muted=true;
    v.defaultMuted=true;
    timer=setTimeout(() => {
      if(wanted&&token===attempt&&v.readyState<2)next();
    }, 9000);
    v.play().catch(e => {
      if(token!==attempt||!wanted)return;
      if(e.name==='NotAllowedError') {
        clear();
        wanted=false;
        label();
      } else if(e.name!=='AbortError')next();
    });
  }
  v.addEventListener('error', () => {
    if(wanted)next();
  });
  v.addEventListener('playing', () => {
    clear();
    v.classList.add('is-playing');
    label();
  });
  v.addEventListener('pause', label);
  v.addEventListener('emptied', () => v.classList.remove('is-playing'));
  v.addEventListener('loadeddata', () => {
    clear();
    v.classList.add('is-playing');
  });
  play.addEventListener('click', () => {
    if(!v.paused) {
      wanted=false;
      clear();
      ++attempt;
      v.pause();
    } else {
      wanted=true;
      if(failed||index<0) {
        index=-1;
        next();
      } else requestPlay();
    }
  });
  motion.addEventListener?.('change', e => {
    if(e.matches) {
      wanted=false;
      clear();
      ++attempt;
      v.pause();
    }
  });
  if(!motion.matches&&!navigator.connection?.saveData) {
    wanted=true;
    next();
  } else label();
}
