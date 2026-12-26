/* Zutere public landing — reads site data; never writes to the API. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stock = /assets\.mixkit\.co|^assets\/images\/(hero_cinema_camera|hero_concert_stage|project_commercial_car|project_drone_aerial|reels_behind_the_scenes|reels_concert_cut)\.png/i;
  const fallbackImage = 'assets/images/hero_cinema_camera.png';
  const defaultHero = [
    {type:'photo',mediaUrl:fallbackImage,badge:'Direção & produção',title:'',description:'',reference:true},
    {type:'photo',mediaUrl:'assets/images/hero_concert_stage.png',badge:'Eventos & cultura',reference:true},
    {type:'photo',mediaUrl:'assets/images/project_drone_aerial.png',badge:'Novas perspectivas',reference:true}
  ];
  const defaultSettings = {instagramUrl:'https://instagram.com/zutereprodutora',youtubeUrl:'https://youtube.com/@zutereprodutora',tiktokUrl:'https://tiktok.com/@zutereprodutora',email:'contato@zutere.com.br'};
  function safeURL(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try { const url=new URL(value,location.href); return ['http:','https:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
  }
  function text(v) { if (typeof v !== 'string') return ''; return new DOMParser().parseFromString(v,'text/html').body.textContent.trim(); }
  function set(id,value) { if (text(value)) $('#'+id).textContent=text(value); }
  function image(src,alt,loading='lazy') {
    const i=document.createElement('img'); i.src=safeURL(src)||fallbackImage;i.alt=alt||'';i.loading=loading;
    i.onerror=()=>{i.onerror=null;i.src=fallbackImage};return i;
  }
  function media(value) {
    const url=safeURL(value);
    if(!url)return {type:'none'};
    const x=new URL(url),host=x.hostname.toLowerCase();
    if(['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(host)){
      const id=host==='youtu.be'?x.pathname.slice(1):x.searchParams.get('v')||x.pathname.split('/').filter(Boolean).at(-1);
      if(/^[\w-]{11}$/.test(id||''))return {type:'youtube',id,url};
    }
    if(/\.(mp4|webm|mov)(?:[?#]|$)/i.test(url))return {type:'video',url};
    if(/\.(jpe?g|png|webp|avif|gif)(?:[?#]|$)/i.test(url))return {type:'photo',url};
    return {type:'url',url};
  }
  function player(value,background=false) {
    const m=media(value);
    if(m.type==='youtube'){
      const f=document.createElement('iframe');f.title=background?'Destaque audiovisual':'Vídeo do projeto';f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=!background;
      f.src='https://www.youtube-nocookie.com/embed/'+m.id+(background?'?autoplay=1&mute=1&loop=1&playlist='+m.id+'&controls=0':'?autoplay=1&rel=0');
      if(background){f.tabIndex=-1;f.style.pointerEvents='none'}return f;
    }
    if(m.type==='video'){const v=document.createElement('video');v.src=m.url;v.playsInline=true;v.controls=!background;v.muted=background;v.loop=background;v.autoplay=!background;v.preload='metadata';return v}
    if(m.type==='photo')return image(m.url,'Imagem do projeto');
    return null;
  }
  const menu=$('#navMenu'),toggle=$('#mobileToggle');
  function menuClose(){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menu')}
  toggle.addEventListener('click',()=>{if(menu.classList.contains('open'))menuClose();else{menu.classList.add('open');toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Fechar menu')}});
  $$('a',menu).forEach(a=>a.addEventListener('click',menuClose));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menuClose()});
  let ticking=false;
  function scrollProgress(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{const max=document.documentElement.scrollHeight-innerHeight;$('.reading-progress span').style.transform='scaleX('+(max>0?Math.max(0,Math.min(1,scrollY/max)):0)+')';ticking=false})}
  addEventListener('scroll',scrollProgress,{passive:true});addEventListener('resize',scrollProgress);scrollProgress();
  let observer=null;
  if('IntersectionObserver' in window&&!reducedMotion.matches){
    document.documentElement.classList.add('motion-ready');
    observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -16px'});
    $$('.reveal').forEach(e=>observer.observe(e));
  }

  // Configured hero media stays supported; stock/default examples are illustrative only.
  const frame=$('#heroSlider'),dots=$('#heroSliderControls'),pause=$('#heroPause');
  let heroData=[],active=0,heroTimer=null,playing=!reducedMotion.matches;
  function stopTimer(){clearInterval(heroTimer);heroTimer=null}
  function updatePause(){pause.textContent=playing?'Ⅱ':'▶';pause.setAttribute('aria-label',playing?'Pausar destaques':'Reproduzir destaques')}
  function schedule(){stopTimer();updatePause();if(playing&&!document.hidden&&heroData.length>1)heroTimer=setInterval(()=>go(active+1),6000)}
  function go(index){
    if(!heroData.length)return;active=(index+heroData.length)%heroData.length;
    $$('.hero-slide',frame).forEach((el,i)=>{
      const on=i===active;el.classList.toggle('active',on);el.setAttribute('aria-hidden',String(!on));
      const v=$('video',el);if(v){if(on&&playing&&!reducedMotion.matches&&!document.hidden)v.play().catch(()=>{});else v.pause()}
      const f=$('iframe',el);if(f&&!on)f.remove();else if(on&&playing&&!reducedMotion.matches&&media(heroData[i].mediaUrl).type==='youtube'&&!f){const p=player(heroData[i].mediaUrl,true);if(p)el.prepend(p)}
    });
    $$('.slider-dot',dots).forEach((b,i)=>{b.classList.toggle('active',i===active);b.setAttribute('aria-pressed',String(i===active))});
    const slide=heroData[active];$('#slideNumber').textContent=String(active+1).padStart(2,'0');$('#slideBadge').textContent=text(slide.badge)||'Zutere / Produção';$('#slideCredit').textContent=slide.reference?'Imagem de referência':'Zutere';
  }
  function renderHero(slides){
    stopTimer();
    const custom=Array.isArray(slides)?slides.filter(s=>s&&safeURL(s.mediaUrl)&&!stock.test(s.mediaUrl)):[];
    heroData=custom.length?custom:defaultHero;
    $$('.hero-slide',frame).forEach(e=>e.remove());dots.replaceChildren();
    const marker=$('.frame-corners',frame);
    heroData.forEach((s,i)=>{
      const el=document.createElement('div');el.className='hero-slide';el.setAttribute('aria-hidden','true');
      const m=media(s.mediaUrl);
      const pic=image(s.posterUrl|| (m.type==='photo'||s.type==='photo'?s.mediaUrl:fallbackImage),s.reference?'Imagem de referência':text(s.badge),i===0?'eager':'lazy');el.append(pic);
      if(m.type==='video'&&!reducedMotion.matches){const p=player(s.mediaUrl,true);p.poster=safeURL(s.posterUrl)||fallbackImage;el.prepend(p);pic.hidden=true}
      const shade=document.createElement('div');shade.className='image-shade';el.append(shade);frame.insertBefore(el,marker);
      const d=document.createElement('button');d.className='slider-dot';d.type='button';d.setAttribute('aria-label','Destaque '+(i+1));d.addEventListener('click',()=>{go(i);schedule()});dots.append(d);
    });
    if(custom.length){set('hero-title',custom[0].title);set('hero-description',custom[0].description)}
    $('#slideTotal').textContent=String(heroData.length).padStart(2,'0');
    pause.hidden=heroData.length<2&&!custom.some(s=>media(s.mediaUrl).type==='video');go(0);schedule();
  }
  pause.addEventListener('click',()=>{playing=!playing;if(!playing)$$('iframe',frame).forEach(f=>f.remove());go(active);schedule()});
  document.addEventListener('visibilitychange',()=>{go(active);schedule()});
  reducedMotion.addEventListener?.('change',e=>{playing=!e.matches;go(active);schedule()});

  const labels={comercial:'Publicidade',corporativo:'Institucional',eventos:'Eventos',videoclipe:'Videoclipes',aereo:'Imagens aéreas',fotografia:'Fotografia',documentario:'Documentário'};
  const modal=$('#videoModal'),modalMedia=$('#modalMedia');
  function openProject(p){
    $('#modalVideoTitle').textContent=text(p.title);$('#modalVideoSubtitle').textContent=[text(p.client),text(p.desc)].filter(Boolean).join(' · ');
    modalMedia.replaceChildren();
    const element=player(p.videoUrl||p.mediaUrl)||image(p.thumbUrl,text(p.title));modalMedia.append(element);
    if(media(p.videoUrl||p.mediaUrl).type==='url'){const a=document.createElement('a');a.className='button primary';a.textContent='Abrir conteúdo ↗';a.href=safeURL(p.videoUrl||p.mediaUrl);a.target='_blank';a.rel='noopener';modalMedia.append(a)}
    modal.showModal();
  }
  $('.modal-close',modal).addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  modal.addEventListener('close',()=>modalMedia.replaceChildren());
  const isSample=p=>/^(Titan Motors|Live Nation \/ Groove Fest|Artista \/ Sony Music|Resort & Ecoturismo|TechCorp International|Electric Sound Fest|Resort Horizons|Nova Sound|Nexus Tech Group|Heritage Craft)$/i.test(text(p.client))||/assets\.mixkit\.co/i.test(p.videoUrl||'');
  function renderProjects(projects){
    const actual=Array.isArray(projects)?projects.filter(p=>p&&text(p.title)&&!isSample(p)&&(safeURL(p.videoUrl||p.mediaUrl)||safeURL(p.thumbUrl))):[];
    const grid=$('#projectsGrid'),filters=$('#filters'),empty=$('#portfolioEmpty');grid.replaceChildren();filters.replaceChildren();
    empty.hidden=actual.length>0;filters.hidden=!actual.length;
    if(!actual.length)return;
    const categories=[...new Set(actual.map(p=>text(p.category)||'outros'))];
    const filter=(cat,button)=>{Array.from(grid.children).forEach(c=>c.hidden=cat!=='all'&&c.dataset.category!==cat);Array.from(filters.children).forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))})};
    for(const cat of ['all',...categories]){
      const b=document.createElement('button');b.type='button';b.textContent=cat==='all'?'Todos':labels[cat]||cat.charAt(0).toUpperCase()+cat.slice(1);
      b.addEventListener('click',()=>filter(cat,b));filters.append(b);
    }
    for(const p of actual){
      const b=document.createElement('button');b.type='button';b.className='project-card';b.dataset.category=text(p.category)||'outros';
      const thumb=document.createElement('div');thumb.className='project-image';const m=media(p.videoUrl);const picture=p.thumbUrl||(m.type==='youtube'?'https://img.youtube.com/vi/'+m.id+'/hqdefault.jpg':m.type==='photo'?m.url:fallbackImage);thumb.append(image(picture,text(p.title)));
      const tag=document.createElement('span');tag.className='project-tag';tag.textContent=text(p.badge)||labels[b.dataset.category]||b.dataset.category;thumb.append(tag);
      const info=document.createElement('div');info.className='project-details';const left=document.createElement('div'),h=document.createElement('h3'),sub=document.createElement('p'),arrow=document.createElement('span');h.textContent=text(p.title);sub.textContent=text(p.client)||text(p.tag);arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');left.append(h,sub);info.append(left,arrow);b.append(thumb,info);b.addEventListener('click',()=>openProject(p));grid.append(b);
    }
    filter('all',filters.firstElementChild);
  }
  const oldAbout=/Paixão por Movimento|elevar o patamar das produções visuais/i;
  function renderAbout(a){
    if(!a||oldAbout.test([a.title,a.para1].join(' ')))return;
    set('dynAboutBadge',a.badge);set('dynAboutTitle',a.title);set('dynAboutPara1',a.para1);set('dynAboutPara2',a.para2);
    if(safeURL(a.mainImage)&&!stock.test(a.mainImage)){$('#dynAboutImage').src=safeURL(a.mainImage);$('#dynAboutImage').alt='Zutere Audiovisual'}
    set('dynHighlight1Title',a.highlight1Title);set('dynHighlight1Desc',a.highlight1Desc);set('dynHighlight2Title',a.highlight2Title);set('dynHighlight2Desc',a.highlight2Desc);
  }
  function renderProcess(p){
    if(!p||p.title==='Nosso Processo de Produção')return;
    set('dynProcessBadge',p.badge);set('dynProcessTitle',p.title);set('dynProcessSubtitle',p.subtitle);
    $$('#dynProcessGrid article').forEach((el,i)=>{const n=i+1;if(text(p['step'+n+'Num']))$('span',el).textContent=text(p['step'+n+'Num']);if(text(p['step'+n+'Title']))$('h3',el).textContent=text(p['step'+n+'Title']);if(text(p['step'+n+'Desc']))$('p',el).textContent=text(p['step'+n+'Desc'])});
  }
  let settings=defaultSettings,interest='';
  function renderContact(s){
    settings={...defaultSettings,...s};
    const insta=safeURL(settings.instagramUrl)||defaultSettings.instagramUrl;
    $$('.instagram-link').forEach(a=>a.href=insta);
    $('#youtubeLink').href=safeURL(settings.youtubeUrl)||defaultSettings.youtubeUrl;
    $('#tiktokLink').href=safeURL(settings.tiktokUrl)||defaultSettings.tiktokUrl;
    const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email||'')?settings.email:defaultSettings.email;
    $('#emailBtn').href='mailto:'+email+(interest?'?subject='+encodeURIComponent('Orçamento: '+interest):'');
    const digits=String(settings.whatsappNumber||'').replace(/\D/g,'');
    const valid=/^\d{10,15}$/.test(digits)&&digits!=='5511999999999'&&!/^0+$/.test(digits);
    const cta=$('#mainWhatsappBtn');
    cta.textContent=valid?'Conversar no WhatsApp':'Conversar no Instagram';const arrow=document.createElement('span');arrow.textContent='↗';cta.append(arrow);
    const msg=settings.whatsappMessage||'Olá, Zutere! Vim pelo site e quero conversar sobre um projeto.';
    cta.href=valid?'https://wa.me/'+digits+'?text='+encodeURIComponent(msg+(interest?' Tenho interesse em: '+interest+'.':'')):insta;
    $('#contactText').textContent=interest?'Vamos conversar sobre '+interest.toLowerCase()+'. Conta pra gente o que você tem em mente.':'Conta pra gente o que você tem em mente. A conversa é o primeiro passo.';
  }
  $$('[data-interest]').forEach(a=>a.addEventListener('click',()=>{interest=a.dataset.interest;renderContact(settings)}));
  function renderAll(data){renderHero(data?.heroSlides);renderProjects(data?.projects);renderAbout(data?.about);renderProcess(data?.process);renderContact(data?.settings)}
  function parseLocal(){try{const v=JSON.parse(localStorage.getItem('zutere_site_data')||'null');return v&&typeof v==='object'?v:null}catch{return null}}
  let current=parseLocal();renderAll(current);
  fetch('/api/site-data',{method:'GET',headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():null).then(json=>{
    if(json?.success&&json.data&&typeof json.data==='object'&&((json.data.lastUpdated||0)>=(current?.lastUpdated||0))){
      current=json.data;try{localStorage.setItem('zutere_site_data',JSON.stringify(current))}catch{}renderAll(current)
    }
  }).catch(()=>{});
  addEventListener('storage',e=>{if(e.key==='zutere_site_data'){current=parseLocal();if(current)renderAll(current)}});
});
