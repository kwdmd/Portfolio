import { html, escapeHTML, sanitizeImageURL } from './dom-utils.js?v=20261203-knight-dialogue';

export function renderProjectMedia(project) {
  const supplied = project.previewMedia?.length ? project.previewMedia : [{src:project.detailImage || project.image,alt:project.detailImageAlt || project.imageAlt || project.title}];
  const items = supplied.filter(item => item.type !== 'video' && sanitizeImageURL(item.src));
  if (!items.length) return '';
  return html`<section class="case-gallery" data-project="${escapeHTML(project.id)}" aria-label="${escapeHTML(project.title)} 이미지 갤러리" tabindex="0">
    <div class="case-gallery-stage"><div class="case-gallery-frames">
      ${items.map((item,index)=>html`<figure class="case-gallery-slide" data-fit="${item.fit === 'contain' ? 'contain' : 'default'}" ${index ? 'hidden' : ''}><img src="${sanitizeImageURL(item.src)}" alt="${escapeHTML(item.alt || project.title + ' 화면 ' + (index+1))}" />${item.caption ? html`<figcaption>${escapeHTML(item.caption)}</figcaption>` : ''}</figure>`).join('')}
      </div><button type="button" class="gallery-previous" aria-label="이전 이미지" ${items.length<2?'disabled':''}>‹</button>
      <button type="button" class="gallery-next" aria-label="다음 이미지" ${items.length<2?'disabled':''}>›</button>
    </div>
    <div class="case-gallery-thumbnails" aria-label="이미지 선택">
      ${items.map((item,index)=>html`<button type="button" class="gallery-thumbnail" data-slide="${index}" aria-label="${index+1}번 이미지 보기" aria-pressed="${index===0}"><img src="${sanitizeImageURL(item.src)}" alt="" /></button>`).join('')}
    </div><p class="gallery-count" aria-live="polite">1 / ${items.length}</p>
  </section>`;
}

export function initProjectMedia(root) {
 const gallery=root.querySelector('.case-gallery');
 if(!gallery) return;
 const slides=[...gallery.querySelectorAll('.case-gallery-slide')];
 const thumbs=[...gallery.querySelectorAll('.gallery-thumbnail')];
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let current=0, displayed=0, requestedDirection=1, running=false;
 async function transition() {
   if(running) return;
   running=true;
   try {
     while(displayed!==current && gallery.isConnected) {
       const next=current, direction=requestedDirection;
       try { await slides[next].querySelector('img').decode(); } catch { /* Use native image fallback. */ }
       if(next!==current) continue;
       const outgoing=slides[displayed], incoming=slides[next];
       incoming.hidden=false;
       outgoing.setAttribute('aria-hidden','true');
       if(!reducedMotion.matches) {
         const options={duration:420,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'};
         const animations=[
           outgoing.animate([{transform:'translateX(0)'},{transform:`translateX(${-direction*100}%)`}],options),
           incoming.animate([{transform:`translateX(${direction*100}%)`},{transform:'translateX(0)'}],options)
         ];
         try { await Promise.all(animations.map(animation=>animation.finished)); } catch { /* Navigation can interrupt playback. */ }
         outgoing.hidden=true;
         animations.forEach(animation=>animation.cancel());
       } else outgoing.hidden=true;
       outgoing.removeAttribute('aria-hidden');
       displayed=next;
       gallery.querySelector('.gallery-count').textContent=(next+1)+' / '+slides.length;
     }
   } finally { running=false; }
 }
 function show(index) {
   const next=(index+slides.length)%slides.length;
   if(next===current) return;
   requestedDirection=index>current?1:-1;
   current=next;
   thumbs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
   const strip=gallery.querySelector('.case-gallery-thumbnails');
   const thumb=thumbs[current];
   if(thumb.offsetLeft<strip.scrollLeft || thumb.offsetLeft+thumb.offsetWidth>strip.scrollLeft+strip.clientWidth) strip.scrollTo({left:thumb.offsetLeft,behavior:reducedMotion.matches?'instant':'smooth'});
   void transition();
 }
 gallery.querySelector('.gallery-previous').addEventListener('click',()=>show(current-1));
 gallery.querySelector('.gallery-next').addEventListener('click',()=>show(current+1));
 thumbs.forEach((button,index)=>button.addEventListener('click',()=>show(index)));
 gallery.addEventListener('keydown',event=>{
   if(event.key==='ArrowLeft'||event.key==='ArrowRight') {event.preventDefault();show(current+(event.key==='ArrowRight'?1:-1));}
 });
}
