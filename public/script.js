function initializeSite() {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  // Mobile navigation is managed by the typed navigation module.
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  $$('.main-nav a').forEach(link => {
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
      link.setAttribute('aria-current','page');
    }
  });

  // Smooth reveal on scroll, with a graceful fallback.
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }), {threshold:.12});
    $$('.section, .page-hero, .hero-content, .member, .destination-card, .division-card, .role-card, .game-panel, .setting-card, .contact-panel').forEach((el,i) => {
      el.classList.add('reveal');
      if (el.matches('.member, .destination-card, .division-card, .role-card')) el.style.setProperty('--reveal-delay', `${(i%4)*65}ms`);
      revealObserver.observe(el);
    });
  } else $$('.reveal').forEach(el => el.classList.add('is-visible'));

  // Short visual transition indicator without delaying navigation.
  const transition = document.createElement('div');
  transition.className = 'page-progress';
  document.body.appendChild(transition);
  $$('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (href && !href.startsWith('#') && !href.startsWith('http') && !link.hasAttribute('target')) {
      link.addEventListener('click', () => {
        if (!reducedMotion) transition.classList.add('active');
      });
    }
  });

  const translations = {ms:{
    home:'Utama',games:'Permainan',discord:'Discord',development:'Pembangunan',settings:'Tetapan',
    about:'Mengenai Kami',history:'Sejarah Kami',
    org:'ORGANISASI PEMBANGUNAN BEBAS',heroCopy:'Tempat idea berkembang melalui komuniti, kreativiti dan pembangunan.',
    explore:'Terokai Pembangunan ↗',visitDiscord:'Lawati Discord Kami',motto:'MEMBINA IDEA. MEMBANGUNKAN PELUANG.',
    scroll:'TATAL UNTUK TEROKAI ↓',introduction:'PENGENALAN',built:'Berteraskan <span>pembangunan.</span>',
    introText:'Maryna Coazt Development Project (MCDP) ialah organisasi pembangunan bebas yang memberi tumpuan kepada penciptaan pengalaman digital, platform berguna dan projek berasaskan komuniti.',
    introNote:'Kerja kami disusun mengikut bahagian pembangunan khusus yang mempunyai bidang penciptaan tersendiri.',
    organization:'ORGANISASI',leadership:'Kepimpinan <span>& hala tuju.</span>',exploreMcdp:'TEROKAI MCDP',
    discover:'Kenali apa yang kami <span>lakukan.</span>',gamesDesc:'Main permainan pelayar yang tersedia di laman web.',
    discordDesc:'Kenali komuniti dan peranan pelayan kami.',devDesc:'Kenali bahagian pembangunan dan projek kami.',
    contactText:'Untuk pertanyaan, kemas kini komuniti dan maklumat pembangunan, gunakan saluran rasmi kami.',
    gamesHero:'Permainan <span>& rekreasi.</span>',gamesIntro:'Koleksi ringkas permainan pelayar. Pilih permainan dan cuba cabaran.',
    xoIntro:'Dua pemain bergilir-gilir. Susun tiga tanda sebaris untuk menang.',draws:'SERI',
    newGame:'Permainan Baharu',resetScore:'Set Semula Markah',
    scoreRules:'Menang: +1 mata · Kalah: −1 mata · Seri: 0 mata. Markah disimpan pada peranti ini.',
    snakeIntro:'Kutip titik emas. Elakkan dinding dan badan sendiri.',
    snakeHelp:'Gunakan kekunci anak panah atau butang arah pada telefon.',
    discordHero:'Komuniti <span>Discord kami.</span>',discordIntro:'Ruang komuniti untuk komunikasi, moderasi, sokongan dan hiburan.',
    serverHierarchy:'Hierarki <span>pelayan.</span>',hierarchyNote:'Panduan ringkas tanggungjawab bagi setiap peranan pelayan.',
    discordCallout:'Lawati pelayan Discord rasmi MCDP untuk pengumuman, perbincangan dan sokongan.',
    devHero:'Idea menjadi <span>projek.</span>',devIntro:'Kerja pembangunan kami disusun kepada tiga bahagian dengan fokus dan tanggungjawab tersendiri.',
    devTeams:'Pasukan <span>pembangunan.</span>',underDev:'Ketiga-tiga bahagian kini dalam pembangunan.',
    settingsTitle:'Tetapan <span>laman web.</span>',settingsIntro:'Sesuaikan paparan dan fungsi laman web ini. Pilihan anda disimpan pada peranti ini.',
    theme:'Tema paparan',themeDesc:'Pilih penampilan laman web.',language:'Bahasa',languageDesc:'Pilih bahasa pilihan anda.',
    navigationButton:'Butang kembali ke atas',navigationDesc:'Paparkan butang terapung selepas menatal untuk kembali ke bahagian atas.'
  }};
  const textTranslations = {
    'Home':'Utama','Setting':'Tetapan','Settings':'Tetapan','About Us':'Mengenai Kami','Our History':'Sejarah Kami','Development':'Pembangunan','Discord Server':'Pelayan Discord',
    'Who ':'Siapa ','we are.':'kami.','What we ':'Apa yang kami ','do.':'lakukan.','Our ':'Fokus ','focus.':'kami.','Our development ':'Pasukan ','teams.':'pembangunan.','Our development divisions.':'Bahagian pembangunan kami.',
    'Ideas into':'Idea menjadi','projects.':'projek.','Ideas into projects.':'Idea menjadi projek.','Visit GitHub Organization ↗':'Lawati Organisasi GitHub ↗','Explore our divisions ↗':'Terokai bahagian kami ↗','About MCDP':'Mengenai MCDP',
    'Maryna Coazt Development Project is an independent digital and Discord community project focused on entertainment, professionalism and moderation.':'Maryna Coazt Development Project ialah projek komuniti digital dan Discord bebas yang memfokuskan hiburan, profesionalisme dan moderasi.',
    'Maryna Coazt Development Project is an independent digital and Discord community project.':'Maryna Coazt Development Project ialah projek komuniti digital dan Discord bebas.',
    'We bring people and ideas together through digital projects, interactive experiences and community-focused platforms.':'Kami menghubungkan individu dan idea melalui projek digital, pengalaman interaktif dan platform berteraskan komuniti.',
    'Our goal is to develop quality projects while encouraging creativity, teamwork and continuous improvement. Our work includes game development, website development and bot development.':'Matlamat kami adalah membangunkan projek berkualiti sambil menggalakkan kreativiti, kerja berpasukan dan penambahbaikan berterusan. Kerja kami merangkumi pembangunan permainan, laman web dan bot.',
    'Creating projects and experiences that bring enjoyment to our community.':'Menghasilkan projek dan pengalaman yang membawa keseronokan kepada komuniti kami.',
    'Working with responsibility, clear roles and a commitment to quality.':'Bekerja dengan penuh tanggungjawab, peranan yang jelas dan komitmen terhadap kualiti.',
    'Supporting an organized and respectful community environment.':'Menyokong persekitaran komuniti yang teratur dan saling menghormati.',
    'Encouraging teamwork across our development divisions and community.':'Menggalakkan kerja berpasukan merentasi bahagian pembangunan dan komuniti kami.',
    'Our development work is organised into three divisions, each with its own focus and responsibilities.':'Kerja pembangunan kami dibahagikan kepada tiga bahagian, setiap satunya mempunyai fokus dan tanggungjawab tersendiri.',
    'All three divisions are currently under development.':'Ketiga-tiga bahagian kini sedang dibangunkan.',
    'Choose the appearance of the website.':'Pilih penampilan laman web.','Choose your preferred website language.':'Pilih bahasa laman web pilihan anda.',
    'Show a floating button after scrolling to return to the top.':'Paparkan butang terapung selepas menatal untuk kembali ke bahagian atas.',
    'Dark':'Gelap','Light':'Cerah','English':'Bahasa Inggeris','Bahasa Melayu':'Bahasa Melayu',
    'Explore the departments, leadership and teams supporting Maryna Coazt Interaction Production.':'Terokai jabatan, kepimpinan dan pasukan yang menyokong Maryna Coazt Development Project.',
    'Explore the departments, leadership and teams supporting Maryna Coazt Development Project.':'Terokai jabatan, kepimpinan dan pasukan yang menyokong Maryna Coazt Development Project.',
    'An overview of the departments and teams carrying out its operations.':'Gambaran keseluruhan jabatan dan pasukan yang menjalankan operasinya.',
    'Join our Discord ↗':'Sertai Discord kami ↗'
  };
  $$('[data-i18n]').forEach(el => { if(!el.dataset.english) el.dataset.english = el.innerHTML; });
  function applyLanguage(language) {
    const selected = language === 'ms' ? 'ms' : 'en';
    localStorage.setItem('mcdp-language',selected);
    document.documentElement.lang = selected;
    $$('[data-i18n]').forEach(el => {
      const key=el.dataset.i18n;
      el.innerHTML=selected==='ms' && translations.ms[key] ? translations.ms[key] : el.dataset.english;
    });
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      const original=node.parentElement?.dataset?.mcdpEnglishText ?? node.nodeValue;
      if(node.parentElement?.closest('script,style,noscript'))return;
      if(node.parentElement && !node.parentElement.dataset.mcdpEnglishText) node.parentElement.dataset.mcdpEnglishText=original;
      const source=node.parentElement?.dataset?.mcdpEnglishText ?? original;
      const key=source.trim();
      if(selected==='ms' && textTranslations[key]) node.nodeValue=source.replace(key,textTranslations[key]);
      else if(selected==='en') node.nodeValue=source;
    });
    $$('[data-lang-choice]').forEach(b=>{
      const active=b.dataset.langChoice===selected;
      b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));
    });
    document.title=selected==='ms' ? document.title.replace('Settings','Tetapan').replace('About Us','Mengenai Kami').replace('Our History','Sejarah Kami').replace('Development','Pembangunan') : document.title.replace('Tetapan','Settings').replace('Mengenai Kami','About Us').replace('Sejarah Kami','Our History').replace('Pembangunan','Development');
  }
  function applyTheme(theme) {
    const selected=theme==='light'?'light':'dark';
    document.body.classList.toggle('light',selected==='light');
    document.documentElement.dataset.theme=selected;
    localStorage.setItem('mcdp-theme',selected);
    $$('[data-theme-choice]').forEach(b=>{
      const active=b.dataset.themeChoice===selected;
      b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));
    });
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=selected==='light'?'#f4f6f9':'#10151e';
  }
  const savedLanguage=localStorage.getItem('mcdp-language')||'en';
  const savedTheme=localStorage.getItem('mcdp-theme')||'dark';
  applyLanguage(savedLanguage);applyTheme(savedTheme);
  $$('[data-theme-choice]').forEach(b=>{
    if(b.dataset.settingsBound==='true')return;b.dataset.settingsBound='true';
    b.addEventListener('click',()=>applyTheme(b.dataset.themeChoice));
  });
  $$('[data-lang-choice]').forEach(b=>{
    if(b.dataset.settingsBound==='true')return;b.dataset.settingsBound='true';
    b.addEventListener('click',()=>applyLanguage(b.dataset.langChoice));
  });

  // One persistent back-to-top control; avoid duplicates during Astro client navigation.
  const navigationToggle=$('#navigation-toggle');
  let navigationEnabled=localStorage.getItem('mcdp-navigation')!=='false';
  if(navigationToggle){
    navigationToggle.checked=navigationEnabled;
    navigationToggle.setAttribute('aria-label','Show back-to-top button');
    if(navigationToggle.dataset.settingsBound!=='true'){
      navigationToggle.dataset.settingsBound='true';
      navigationToggle.addEventListener('change',()=>{
        navigationEnabled=navigationToggle.checked;
        localStorage.setItem('mcdp-navigation',String(navigationEnabled));
        const button=$('#navigation-float');
        if(button){button.hidden=!navigationEnabled;button.classList.toggle('visible',navigationEnabled&&scrollY>260);}
      });
    }
  }
  let topButton=$('#navigation-float');
  if(!topButton){
    topButton=document.createElement('button');
    topButton.id='navigation-float';topButton.className='navigation-float';topButton.type='button';
    topButton.textContent='↑';topButton.setAttribute('aria-label','Back to top');topButton.title='Back to top';
    document.body.appendChild(topButton);
  }
  topButton.hidden=!navigationEnabled;
  if(topButton.dataset.settingsBound!=='true'){
    topButton.dataset.settingsBound='true';
    topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:reducedMotion?'auto':'smooth'}));
  }
  const updateTop=()=>topButton.classList.toggle('visible',navigationEnabled&&scrollY>260);
  if(!topButton.dataset.scrollBound){
    topButton.dataset.scrollBound='true';
    window.addEventListener('scroll',updateTop,{passive:true});
  }
  updateTop();

  // XO: two-player mode remains the default; Auto Match runs X versus O.
  const cells=$$('.xo-cell');
  if(cells.length){
    const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const status=$('#xo-status');
    let board,player,active,scores,autoTimer=null,mode='manual';
    try{scores=JSON.parse(localStorage.getItem('mcdp-xo-scores'))||{X:0,O:0,draw:0};}catch{scores={X:0,O:0,draw:0};}
    function renderScores(){
      $('#score-x').textContent=scores.X;$('#score-o').textContent=scores.O;$('#score-draw').textContent=scores.draw;
      localStorage.setItem('mcdp-xo-scores',JSON.stringify(scores));
    }
    function stopAuto(){clearTimeout(autoTimer);autoTimer=null;}
    function startGame(){
      stopAuto();board=Array(9).fill('');player='X';active=true;
      cells.forEach(c=>{c.textContent='';c.disabled=false;c.classList.remove('winner');});
      status.textContent=mode==='auto'?'Auto Match ready':'Player X\'s turn';
      if(mode==='auto') scheduleAuto();
    }
    function finishGame(winner,line){
      active=false;stopAuto();
      if(winner){
        scores[winner]++;scores[winner==='X'?'O':'X']--;
        status.textContent=`Player ${winner} wins!`;line.forEach(i=>cells[i].classList.add('winner'));
      }else{scores.draw++;status.textContent="It's a draw!";}
      cells.forEach(c=>c.disabled=true);renderScores();
      if(mode==='auto') autoTimer=setTimeout(startGame,1200);
    }
    function move(index){
      if(!active||board[index])return;
      board[index]=player;cells[index].textContent=player;cells[index].disabled=true;
      cells[index].classList.add(player==='X'?'mark-x':'mark-o');
      const line=wins.find(w=>w.every(i=>board[i]===player));
      if(line)finishGame(player,line);
      else if(board.every(Boolean))finishGame(null,[]);
      else{player=player==='X'?'O':'X';status.textContent=mode==='auto'?`Computer ${player} thinking…`:`Player ${player}'s turn`;if(mode==='auto')scheduleAuto();}
    }
    function scheduleAuto(){
      if(!active||mode!=='auto')return;
      autoTimer=setTimeout(()=>{
        const empty=board.map((v,i)=>v?null:i).filter(v=>v!==null);
        if(!empty.length)return;
        // Prefer a winning move, then block an opponent, then centre/corners.
        let choice=empty.find(i=>{const b=[...board];b[i]=player;return wins.some(w=>w.every(n=>b[n]===player));});
        if(choice===undefined)choice=empty.find(i=>{const b=[...board];b[i]=player==='X'?'O':'X';return wins.some(w=>w.every(n=>b[n]===(player==='X'?'O':'X')));});
        if(choice===undefined&&empty.includes(4))choice=4;
        if(choice===undefined){const preferred=empty.filter(i=>[0,2,6,8].includes(i));choice=preferred.length?preferred[Math.floor(Math.random()*preferred.length)]:empty[Math.floor(Math.random()*empty.length)];}
        move(choice);
      },520);
    }
    cells.forEach(c=>c.addEventListener('click',()=>{if(mode==='manual')move(Number(c.dataset.cell));}));
    $('#xo-reset').addEventListener('click',startGame);
    $('#score-reset').addEventListener('click',()=>{scores={X:0,O:0,draw:0};renderScores();startGame();});
    const autoStop=$('#xo-auto-stop');
    if(autoStop)autoStop.addEventListener('click',()=>{stopAuto();mode='manual';$$('[data-xo-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.xoMode==='manual'));startGame();});
    $$('[data-xo-mode]').forEach(b=>b.addEventListener('click',()=>{
      mode=b.dataset.xoMode;$$('[data-xo-mode]').forEach(x=>x.classList.toggle('selected',x===b));startGame();
    }));
    renderScores();startGame();
  }

  // Snake: canvas-rendered rounded snake, keyboard, D-pad and drag joystick.
  const canvas=$('#snake-canvas');
  if(canvas){
    const ctx=canvas.getContext('2d'),grid=16,tile=20,scoreEl=$('#snake-score'),bestEl=$('#snake-best'),statusEl=$('#snake-status');
    let snake=[],direction={x:1,y:0},nextDirection={x:1,y:0},food={x:11,y:8},score=0,timer=null,running=false,paused=false;
    let best=Number(localStorage.getItem('mcdp-snake-best')||0);bestEl.textContent=best;
    const speed=()=>({easy:190,normal:135,hard:95}[$('#snake-difficulty')?.value||'normal']);
    function placeFood(){
      let p;do{p={x:Math.floor(Math.random()*grid),y:Math.floor(Math.random()*grid)};}while(snake.some(s=>s.x===p.x&&s.y===p.y));return p;
    }
    function roundedRect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
    function draw(){
      ctx.clearRect(0,0,320,320);ctx.fillStyle='#0b1421';ctx.fillRect(0,0,320,320);
      ctx.strokeStyle='rgba(151,180,210,.055)';ctx.lineWidth=1;
      for(let i=0;i<=grid;i++){ctx.beginPath();ctx.moveTo(i*tile,0);ctx.lineTo(i*tile,320);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*tile);ctx.lineTo(320,i*tile);ctx.stroke();}
      // Glowing fruit.
      ctx.save();ctx.shadowColor='#f4c96b';ctx.shadowBlur=15;ctx.fillStyle='#f4c96b';ctx.beginPath();ctx.arc(food.x*tile+10,food.y*tile+10,6,0,Math.PI*2);ctx.fill();ctx.restore();
      // Tail to head; distinct rounded body segments.
      snake.slice(1).forEach((part,i)=>{
        const inset=2.2,alpha=Math.max(.48,.9-i*.025);
        roundedRect(part.x*tile+inset,part.y*tile+inset, tile-inset*2,tile-inset*2,6,`rgba(64,174,190,${alpha})`);
      });
      if(snake[0]){
        const h=snake[0],cx=h.x*tile+10,cy=h.y*tile+10;
        roundedRect(h.x*tile+1,h.y*tile+1,18,18,7,'#72e0cf');
        // Eyes face in the direction of travel.
        const px=-direction.y*4,py=direction.x*4,fx=direction.x*3,fy=direction.y*3;
        ctx.fillStyle='#10212b';
        for(const side of [-1,1]){ctx.beginPath();ctx.arc(cx+fx+px*side,cy+fy+py*side,1.8,0,Math.PI*2);ctx.fill();}
      }
      if(!running&&snake.length){
        ctx.fillStyle='rgba(4,10,18,.38)';ctx.fillRect(0,0,320,320);
      }
    }
    function stop(){clearInterval(timer);timer=null;running=false;}
    function tick(){
      direction=nextDirection;
      const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};
      const eating=head.x===food.x&&head.y===food.y;
      const body=eating?snake:snake.slice(0,-1);
      if(head.x<0||head.x>=grid||head.y<0||head.y>=grid||body.some(p=>p.x===head.x&&p.y===head.y)){
        stop();statusEl.textContent='Game over';draw();return;
      }
      snake.unshift(head);
      if(eating){
        score++;scoreEl.textContent=score;food=placeFood();
        if(score>best){best=score;bestEl.textContent=best;localStorage.setItem('mcdp-snake-best',String(best));}
      }else snake.pop();
      draw();
    }
    function start(){
      stop();snake=[{x:7,y:8},{x:6,y:8},{x:5,y:8},{x:4,y:8}];
      direction={x:1,y:0};nextDirection={x:1,y:0};score=0;scoreEl.textContent='0';
      food=placeFood();running=true;paused=false;statusEl.textContent='Playing';$('#snake-pause').textContent='Pause';
      draw();timer=setInterval(tick,speed());
    }
    function change(name){
      const map={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
      const d=map[name];if(running&&d&&(d.x!==-direction.x||d.y!==-direction.y))nextDirection=d;
    }
    $('#snake-start').addEventListener('click',start);
    $('#snake-pause').addEventListener('click',()=>{
      if(!snake.length)return;
      if(running){stop();paused=true;statusEl.textContent='Paused';$('#snake-pause').textContent='Resume';draw();}
      else if(paused){running=true;paused=false;statusEl.textContent='Playing';$('#snake-pause').textContent='Pause';timer=setInterval(tick,speed());}
    });
    $('#snake-difficulty').addEventListener('change',()=>{if(running){clearInterval(timer);timer=setInterval(tick,speed());}});
    $$('[data-dir]').forEach(b=>{
      b.addEventListener('click',()=>change(b.dataset.dir));
      b.addEventListener('pointerdown',e=>{e.preventDefault();change(b.dataset.dir);});
    });
    document.addEventListener('keydown',e=>{
      if(!canvas.matches(':focus')&&['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
      const keys={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
      if(keys[e.key]){e.preventDefault();change(keys[e.key]);}
    });
    // Thumb joystick: drag direction from centre; no external library required.
    const joystick=$('#snake-joystick'),knob=joystick?.querySelector('.joystick-knob');
    if(joystick&&knob){
      let dragging=false;
      const steer=e=>{
        const r=joystick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
        const limit=25,len=Math.hypot(dx,dy)||1;
        knob.style.transform=`translate(${dx/len*Math.min(len,limit)}px,${dy/len*Math.min(len,limit)}px)`;
        if(Math.max(Math.abs(dx),Math.abs(dy))>8)change(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
      };
      joystick.addEventListener('pointerdown',e=>{dragging=true;joystick.setPointerCapture(e.pointerId);steer(e);});
      joystick.addEventListener('pointermove',e=>{if(dragging)steer(e);});
      const release=()=>{dragging=false;knob.style.transform='translate(0,0)';};
      joystick.addEventListener('pointerup',release);joystick.addEventListener('pointercancel',release);
    }
    snake=[{x:7,y:8},{x:6,y:8},{x:5,y:8}];food={x:11,y:8};draw();
  }

  // Discord page: accessible expandable organizational chart.
  const orgTree=$('#org-tree');
  if(orgTree){
    const searchInput=$('#org-tree-search');
    const nodes=$$('#org-tree [data-org-node]');
    const root=orgTree.querySelector('.org-node-root');
    const applySearch=()=>{
      const term=(searchInput?.value||'').trim().toLocaleLowerCase();
      nodes.forEach(node=>{node.hidden=Boolean(term)&&!node.textContent.toLocaleLowerCase().includes(term)&&!(node.dataset.search||'').toLocaleLowerCase().includes(term);});
      if(term) nodes.filter(node=>!node.hidden).forEach(node=>{let parent=node.parentElement?.closest('details[data-org-node]');while(parent){parent.hidden=false;parent.open=true;parent=parent.parentElement?.closest('details[data-org-node]');}});
      if(root&&!term)root.open=true;
    };
    searchInput?.addEventListener('input',applySearch);
    orgTree.querySelector('[data-org-expand]')?.addEventListener('click',()=>nodes.forEach(node=>{if(!node.hidden)node.open=true;}));
    orgTree.querySelector('[data-org-collapse]')?.addEventListener('click',()=>nodes.forEach(node=>{node.open=false;}));
    applySearch();
  }
}

document.addEventListener('astro:page-load', initializeSite);
