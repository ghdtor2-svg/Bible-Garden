(() => {
  "use strict";
  const categories = [...joyData, ...comfortData];
  const labels = [
    ["Joy", "기쁨을 나누고 싶을 때"], ["Anticipation", "새로운 시작을 앞둘 때"],
    ["Fear", "마음이 불안할 때"], ["Frustration", "뜻대로 되지 않을 때"],
    ["Failure", "다시 일어서고 싶을 때"], ["Weariness", "잠시 쉬어 가고 싶을 때"]
  ];
  const notes = new Map(categories.flatMap(category => category.verses));
  const icons = {save:'<path d="M6 3h12v18l-6-4-6 4z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'};
  const icon = key => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';
  document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
  const main = document.querySelector("main");
  const esc = text => String(text).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const storeKey = "garden.saved.refs.1";
  let saved=[];
  try {const stored=JSON.parse(localStorage.getItem(storeKey)); if(Array.isArray(stored)) saved=stored.filter(ref=>Object.hasOwn(scripture,ref));} catch {}
  const dailyRefs=Object.keys(scripture).filter(ref=>scripture[ref][0].length>=18 && scripture[ref][0].length<=88);
  const dayNumber = date=>Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
  const savedButton=ref=>'<button type="button" class="save '+(saved.includes(ref)?'saved':'')+'" aria-pressed="'+saved.includes(ref)+'" data-ref="'+esc(ref)+'">'+icon("save")+(saved.includes(ref)?'보관함에 담김':'말씀 담기')+'</button>';
  const art=(i)=>'<canvas aria-hidden="true" data-flower="'+i+'"></canvas>';
  const back=(path,label)=>'<a class="back" href="#'+path+'">'+label+'</a>';
  function versePoster(ref) {
    const verse = scripture[ref][0];
    const size = verse.length > 90 ? 'long' : verse.length > 55 ? 'medium' : 'short';
    const key = [...ref].map(char => char.codePointAt(0).toString(16)).join('-');
    return '<figure class="poster '+size+'"><img src="assets/cards/'+key+'.webp" alt=""><span class="imprint">말씀정원</span><div class="inscription"><blockquote>'+esc(verse)+'</blockquote><figcaption>'+esc(ref)+'</figcaption></div></figure>';
  }
  function home() {
    const today=new Date(), ref=dailyRefs[dayNumber(today)%dailyRefs.length];
    const date=new Intl.DateTimeFormat("ko-KR",{month:"long",day:"numeric",weekday:"long"}).format(today);
    return '<section class="daily-section" aria-label="오늘의 말씀"><div class="poster-meta"><strong>오늘의 말씀</strong><span>'+date+'</span></div>'+versePoster(ref)+'<div class="poster-controls">'+savedButton(ref)+'</div></section><section><div class="intro"><h1>오늘, 어떤 마음인가요?</h1><p>지금 내 마음과 가까운 감정을 골라 말씀을 만나 보세요.</p></div><div class="cards">'+categories.map((c,i)=>'<a class="card c'+i+'" href="#m/'+i+'"><span class="english" lang="en">'+labels[i][0]+'</span><strong>'+c.name+'</strong><small>'+labels[i][1]+'</small>'+art(i)+'</a>').join('')+'</div></section>';
  }
  function library(){
    return '<section class="library"><h1>말씀 보관함</h1><p>이 기기에 담아 둔 말씀 '+saved.length+'개</p>'+(saved.length?saved.map(ref=>'<a class="libitem" href="#read/'+encodeURIComponent(ref)+'"><strong>'+ref+'</strong>'+esc(scripture[ref][0])+'</a>').join(''):'<div class="empty"><h2>다시 읽고 싶은 말씀을 담아 보세요.</h2><p>말씀 아래의 ‘말씀 담기’를 누르면 이곳에서 다시 읽을 수 있어요.</p><a href="#home">오늘의 정원으로</a></div>')+'</section>';
  }
  // Carry the shuffled order in the link so refresh and Back restore the same verse.
  const positions = "abcdefghijklmnopqrst";
  function shuffleOrder(previous) {
    const order = [...positions];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (order[0] === previous) {
      const j = 1 + Math.floor(Math.random() * (order.length - 1));
      [order[0], order[j]] = [order[j], order[0]];
    }
    return order.join("");
  }
  function reading(ref,count,next) {
    const url=scripture[ref][1];
    return '<article class="reading"><span class="kicker">'+(count?'마음에 전하는 말씀 · '+count+' / 20':'보관한 말씀')+'</span>'+versePoster(ref)+'<a href="'+url+'" target="_blank" rel="noopener">'+ref+' · 본문 읽기</a>'+(notes.has(ref)?'<div class="reflection"><strong>묵상을 위한 풀이</strong><p>'+esc(notes.get(ref))+'</p></div>':'')+'<div class="actions">'+savedButton(ref)+(next?'<a class="primary" href="#'+next+'">'+(count===20?'말씀 다시 섞기':'다른 말씀 읽기')+'</a>':'')+'</div></article>';
  }
  function mood(parts){
    const [i,e,s,n]=parts.slice(1,5).map(Number), c=categories[i];
    if(!c || parts.length>6 || parts.slice(1,5).some(x=>!/^\d+$/.test(x)))return home();
    const base='m/'+i, em=c.emotions[e];
    const banner=(title)=>'<div class="subbanner c'+i+'"><span>'+c.name+' · '+labels[i][0]+'</span><h1>'+title+'</h1>'+art(i)+'</div>';
    let body='';
    if(e===undefined)body=back('home','오늘의 정원으로')+banner('어떤 마음에 더 가까운가요?')+'<h2>세부 감정 선택</h2><div class="choices">'+c.emotions.map(([name],j)=>'<a class="choice" href="#'+base+'/'+j+'">'+name+'</a>').join('')+'</div>';
    else if(!em)return home();
    else if(s===undefined)body=back(base,'감정 다시 선택')+banner(em[0])+'<h2>어떤 상황인가요?</h2><div class="choices situations">'+em.slice(1).map((label,j)=>'<a class="choice" href="#'+base+'/'+e+'/'+j+'/0/'+shuffleOrder()+'">'+label+'</a>').join('')+'</div>';
    else {
      if(s>2||n===undefined||n>=20)return home();
      const path = base+'/'+e+'/'+s+'/';
      let order = parts[5];
      if (order === undefined) {
        order = shuffleOrder();
        history.replaceState(history.state, '', '#'+path+n+'/'+order);
      }
      if (!/^[a-t]{20}$/.test(order) || new Set(order).size !== 20) return home();
      const pool = c.pools[e];
      const ref = c.verses[pool[positions.indexOf(order[n])]][0];
      const next = n+1 === pool.length ? path+'0/'+shuffleOrder(order[n]) : path+(n+1)+'/'+order;
      body=back(base+'/'+e,'상황 다시 선택')+banner(em[s+1])+reading(ref,n+1,next);
    }
    return '<section class="sub">'+body+'</section>';
  }
  const paint=()=>{const land=main.querySelector(".land");if(land)drawGarden(land);main.querySelectorAll("[data-flower]").forEach(el=>drawFlower(el,Number(el.dataset.flower)))};
  function render(navigate=false){
    const parts=location.hash.slice(1).split('/'), page=parts[0], isLibrary=page==='saved'||page==='read';
    const nav=document.getElementById(isLibrary?'savedNav':'homeNav');
    document.querySelectorAll('nav a').forEach(a=>{a.classList.toggle('active',a===nav);if(a===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    let ref='';
    try{ref=decodeURIComponent(parts[1]||'')}catch{}
    main.innerHTML=page==='saved'?library():page==='read'&&Object.hasOwn(scripture,ref)?'<section class="sub">'+back('saved','보관함으로')+'<h1>'+esc(ref)+'</h1>'+reading(ref)+'</section>':page==='m'?mood(parts):home();
    paint();
    if(navigate){main.tabIndex=-1;main.focus({preventScroll:true});window.scrollTo(0,0);}
  }
  let notifyTimer;
  main.addEventListener('click',event=>{
    const button=event.target.closest('[data-ref]');if(!button)return;
    const ref=button.dataset.ref, add=!saved.includes(ref);
    saved=add?[ref,...saved]:saved.filter(x=>x!==ref);
    let message=add?'보관함에 말씀을 담았어요.':'보관함에서 말씀을 꺼냈어요.';
    try{localStorage.setItem(storeKey,JSON.stringify(saved))}catch{message='이 브라우저에서는 현재 화면을 닫기 전까지만 보관할 수 있어요.'}
    button.outerHTML=savedButton(ref);
    main.querySelector('[data-ref]').focus({preventScroll:true});
    const notice=document.getElementById('notice');notice.textContent=message;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>notice.textContent='',2200);
  });
  let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(paint,120)});
  window.addEventListener('hashchange',()=>render(true));
  let day=dayNumber(new Date());setInterval(()=>{const now=dayNumber(new Date());if(now!==day){day=now;render()}},30000);
  render();
})();
