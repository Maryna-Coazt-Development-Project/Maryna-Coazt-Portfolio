/* Delegated language control survives page swaps and late-rendered settings markup. */
if (!window.__mcdpLanguageControlBound) {
  window.__mcdpLanguageControlBound = true;
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-lang-choice]');
    if (!button) return;
    event.preventDefault();
    if (typeof window.mcdpApplyLanguage === 'function') {
      window.mcdpApplyLanguage(button.dataset.langChoice);
    }
  });
}

/* Global appearance preference controller: restore, validate and sync across tabs. */
(function(){
  const themeKey='mcdp-theme';
  const backgroundKey='mcdp-background-style';
  const readTheme=()=>{try{return localStorage.getItem(themeKey)==='light'?'light':'dark';}catch{return 'dark';}};
  const readBackground=()=>{try{const value=localStorage.getItem(backgroundKey);return ['midnight','daylight','evergreen','amethyst'].includes(value)?value:'midnight';}catch{return 'midnight';}};
  const save=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
  function updateThemeColor(){
    const theme=document.documentElement.dataset.theme==='light'?'light':'dark';
    const style=document.documentElement.dataset.backgroundStyle||'midnight';
    const colors={
      midnight:{light:'#f4f6f9',dark:'#10151e'},
      daylight:{light:'#f3f6fb',dark:'#111d2d'},
      evergreen:{light:'#eff6f1',dark:'#0d1b18'},
      amethyst:{light:'#f5f1fa',dark:'#171326'}
    };
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=(colors[style]||colors.midnight)[theme];
  }
  function syncTheme(value){
    const theme=value==='light'?'light':'dark';
    document.documentElement.dataset.theme=theme;
    if(document.body)document.body.classList.toggle('light',theme==='light');
    const themeSwitch=document.querySelector('#theme-switch');
    if(themeSwitch){
      themeSwitch.checked=theme==='light';
      themeSwitch.setAttribute('aria-checked',String(theme==='light'));
      const lang=document.documentElement.lang;
      const labels={ms:theme==='light'?'Tukar ke tema gelap':'Tukar ke tema cerah',hi:theme==='light'?'डार्क थीम पर स्विच करें':'लाइट थीम पर स्विच करें',ar:theme==='light'?'التبديل إلى المظهر الداكن':'التبديل إلى المظهر الفاتح',zh:theme==='light'?'切换到深色主题':'切换到浅色主题'};
      themeSwitch.setAttribute('aria-label',labels[lang]||(theme==='light'?'Switch to dark theme':'Switch to light theme'));
    }
    document.querySelectorAll('[data-theme-choice]').forEach(button=>{
      const active=button.dataset.themeChoice===theme;
      button.classList.toggle('selected',active);
      button.setAttribute('aria-pressed',String(active));
    });
    updateThemeColor();
  }
  document.addEventListener('change',event=>{
    if(event.target?.id!=='theme-switch')return;
    const next=event.target.checked?'light':'dark';
    save(themeKey,next);syncTheme(next);
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-theme-choice]');
    if(!button)return;
    event.preventDefault();
    const next=button.dataset.themeChoice==='light'?'light':'dark';
    save(themeKey,next);syncTheme(next);
  });
  window.addEventListener('storage',event=>{
    if(event.key===themeKey)syncTheme(readTheme());
    if(event.key===backgroundKey)syncTheme(readTheme());
  });
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden){syncTheme(readTheme());}
  });
  document.addEventListener('astro:page-load',()=>syncTheme(readTheme()));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>syncTheme(readTheme()),{once:true});
  else syncTheme(readTheme());
})(); 

function initializeSite() {
  const pageRoot = document.querySelector('main') || document.body;
  if (pageRoot.dataset.mcdpInitialized === 'true') return;
  pageRoot.dataset.mcdpInitialized = 'true';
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
    }), {threshold:.01,rootMargin:'0px 0px -4% 0px'});
    Array.from(document.querySelectorAll('.section, .page-hero, .hero-content, .member, .destination-card, .division-card, .role-card, .game-panel, .setting-card, .contact-panel'))
      // A history section containing the full 30-entry timeline is too tall to
      // use as one reveal target. Keep that parent visible; its cards animate
      // independently through the timeline CSS instead.
      .filter(el => !el.querySelector('.timeline'))
      .forEach((el,i) => {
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
    navigationButton:'Butang kembali ke atas',navigationDesc:'Paparkan butang terapung selepas menatal untuk kembali ke bahagian atas.',
    footerExplore:'Terokai MCDP',footerOrganization:'Organisasi',footerPlatforms:'Platform rasmi'
  }};
  const additionalTranslations = {
    ms: {
      home:'Utama',games:'Permainan',discord:'Discord',development:'Pembangunan',settings:'Tetapan',about:'Mengenai Kami',history:'Sejarah Kami',
      footerExplore:'Terokai MCDP',footerOrganization:'Organisasi',footerPlatforms:'Platform rasmi'
    },
    hi: {
      home:'होम',games:'खेल',discord:'डिस्कॉर्ड',development:'विकास',settings:'सेटिंग्स',about:'हमारे बारे में',history:'हमारा इतिहास',
      footerExplore:'MCDP देखें',footerOrganization:'संगठन',footerPlatforms:'आधिकारिक प्लेटफ़ॉर्म'
    },
    ar: {
      home:'الرئيسية',games:'الألعاب',discord:'ديسكورد',development:'التطوير',settings:'الإعدادات',about:'معلومات عنا',history:'تاريخنا',
      footerExplore:'استكشف MCDP',footerOrganization:'المنظمة',footerPlatforms:'المنصات الرسمية'
    },
    zh: {
      home:'首页',games:'游戏',discord:'Discord',development:'开发',settings:'设置',about:'关于我们',history:'发展历程',
      footerExplore:'探索 MCDP',footerOrganization:'组织',footerPlatforms:'官方平台'
    }
  };
  Object.keys(additionalTranslations).forEach(locale => { translations[locale] = { ...(translations[locale] || {}), ...additionalTranslations[locale] }; });
  const localizedTextTranslations = {"hi":{"Home":"होम","Setting":"सेटिंग्स","Settings":"सेटिंग्स","About Us":"हमारे बारे में","Our History":"हमारा इतिहास","Development":"विकास","Discord Server":"Discord सर्वर","General Preferences":"सामान्य प्राथमिकताएँ","Language":"भाषा","Appearance":"दिखावट","Accessibility":"सुलभता","Choose the language used across the website.":"पूरी वेबसाइट में उपयोग की जाने वाली भाषा चुनें।","Choose your preferred website language.":"अपनी पसंदीदा वेबसाइट भाषा चुनें।","Select your preferred website language. Your choice is saved automatically on this device. English and Malay have existing translation coverage; Hindi, Arabic and Chinese translations still need to be completed.":"अपनी पसंदीदा वेबसाइट भाषा चुनें। आपका चयन इस डिवाइस पर अपने आप सहेजा जाता है।","Customize the way the website looks on your device.":"अपने डिवाइस पर वेबसाइट का रूप अनुकूलित करें।","Explore options that make the website easier to use.":"वे विकल्प देखें जो वेबसाइट का उपयोग आसान बनाते हैं।","Settings coming later":"सेटिंग्स जल्द उपलब्ध होंगी","Not configured yet":"अभी कॉन्फ़िगर नहीं किया गया","Your selection is saved automatically. Some language translations are still in development.":"आपका चयन अपने आप सहेजा जाता है। कुछ भाषाओं का अनुवाद अभी विकसित किया जा रहा है।","English":"अंग्रेज़ी","Malay":"मलय","Hindi":"हिंदी","Arabic":"अरबी","Chinese (Simplified)":"चीनी (सरलीकृत)","One project.":"एक परियोजना।","Many possibilities.":"अनेक संभावनाएँ।","People behind":"वे लोग जो MCDP के पीछे हैं","MCDP.":"MCDP।","The community,":"समुदाय,","in motion.":"सक्रिय रूप में।","Connect with":"जुड़ें","The community":"समुदाय","community.":"समुदाय।","Our development":"हमारी विकास","teams.":"टीमें।","Who ":"कौन ","we are.":"हम हैं।","What we ":"हम क्या ","do.":"करते हैं।","Ideas into":"विचारों को","projects.":"परियोजनाओं में।","Our focus.":"हमारा लक्ष्य।","Organizational":"संगठनात्मक","structure.":"संरचना।","Where the journey":"जहाँ यात्रा","began.":"शुरू हुई।","The journey,":"यात्रा,","step by step.":"कदम दर कदम।","How decisions are":"निर्णय कैसे","managed.":"प्रबंधित होते हैं।","Preserving our":"हमारे अभिलेखों को","records.":"सुरक्षित रखना।","The story":"यह कहानी","continues.":"जारी है।","Department":"विभाग","overview.":"का अवलोकन।","Overview":"अवलोकन","Purpose":"उद्देश्य","Responsibilities":"ज़िम्मेदारियाँ","Expand all":"सभी खोलें","Collapse all":"सभी बंद करें","Join our Discord ↗":"हमारे Discord से जुड़ें ↗","Official Discord Server ↗":"आधिकारिक Discord सर्वर ↗","GitHub Organization ↗":"GitHub संगठन ↗","Explore MCDP":"MCDP देखें","Organization":"संगठन","Official platforms":"आधिकारिक प्लेटफ़ॉर्म","Maryna Coazt is the support server for every project under Maryna Coazt Development Project (MCDP). MCDP operates as both a Discord community and a GitHub organization.":"Maryna Coazt, Maryna Coazt Development Project (MCDP) की प्रत्येक परियोजना का सहायता सर्वर है। MCDP एक Discord समुदाय और GitHub संगठन दोनों के रूप में कार्य करता है।","Our community is a place to support our work, contribute ideas, participate in project events and giveaways, explore staff recruitment and collaboration opportunities, and take part in Council discussions.":"हमारा समुदाय हमारे काम का समर्थन करने, विचार साझा करने, परियोजना कार्यक्रमों और उपहारों में भाग लेने, भर्ती और सहयोग के अवसरों को जानने तथा परिषद की चर्चाओं में शामिल होने का स्थान है।","Explore activity, friendly competition, quests and community insights powered by CommunityOne.":"CommunityOne द्वारा संचालित गतिविधियों, मैत्रीपूर्ण प्रतियोगिताओं, क्वेस्ट और समुदाय की जानकारी देखें।","Engagement and community performance metrics, refreshed from CommunityOne analytics.":"CommunityOne विश्लेषण से अपडेट किए गए सहभागिता और समुदाय प्रदर्शन के आँकड़े।","Highlight active members and celebrate the people contributing to our community.":"सक्रिय सदस्यों को सामने लाएँ और समुदाय में योगदान देने वालों का सम्मान करें।","Discover community quests and opportunities to participate and earn rewards.":"समुदाय के क्वेस्ट और भाग लेने तथा पुरस्कार अर्जित करने के अवसर खोजें।","Understand member activity and engagement patterns through CommunityOne insights.":"CommunityOne की जानकारी से सदस्य गतिविधि और सहभागिता के रुझान समझें।","Join our support community or explore the GitHub organization behind our projects.":"हमारे सहायता समुदाय से जुड़ें या हमारी परियोजनाओं के पीछे के GitHub संगठन को देखें।","Meet the leadership team supporting the organization.":"संगठन का समर्थन करने वाली नेतृत्व टीम से मिलें।","Explore each department, its purpose, responsibilities and the people serving within it.":"प्रत्येक विभाग, उसके उद्देश्य, ज़िम्मेदारियों और उसमें कार्यरत लोगों के बारे में जानें।","All three divisions are currently under development.":"तीनों विभागों का विकास अभी जारी है।","Build and maintain Discord automation.":"Discord स्वचालन का निर्माण और रखरखाव करें।","Operates, maintains and improves the official website.":"आधिकारिक वेबसाइट का संचालन, रखरखाव और सुधार करता है।"},"ar":{"Home":"الرئيسية","Setting":"الإعدادات","Settings":"الإعدادات","About Us":"معلومات عنا","Our History":"تاريخنا","Development":"التطوير","Discord Server":"خادم Discord","General Preferences":"التفضيلات العامة","Language":"اللغة","Appearance":"المظهر","Accessibility":"إمكانية الوصول","Choose the language used across the website.":"اختر اللغة المستخدمة في جميع أنحاء الموقع.","Choose your preferred website language.":"اختر لغة الموقع المفضلة لديك.","Select your preferred website language. Your choice is saved automatically on this device. English and Malay have existing translation coverage; Hindi, Arabic and Chinese translations still need to be completed.":"اختر لغة الموقع المفضلة لديك. يتم حفظ اختيارك تلقائياً على هذا الجهاز.","Customize the way the website looks on your device.":"خصّص مظهر الموقع على جهازك.","Explore options that make the website easier to use.":"استكشف الخيارات التي تجعل استخدام الموقع أسهل.","Settings coming later":"الإعدادات ستتوفر لاحقاً","Not configured yet":"لم يتم الإعداد بعد","Your selection is saved automatically. Some language translations are still in development.":"يتم حفظ اختيارك تلقائياً. لا تزال بعض الترجمات قيد التطوير.","English":"الإنجليزية","Malay":"الملايوية","Hindi":"الهندية","Arabic":"العربية","Chinese (Simplified)":"الصينية (المبسطة)","One project.":"مشروع واحد.","Many possibilities.":"إمكانات متعددة.","People behind":"الأشخاص وراء","MCDP.":"MCDP.","The community,":"المجتمع،","in motion.":"في حركة.","Connect with":"تواصل مع","The community":"المجتمع","community.":"المجتمع.","Our development":"فرق التطوير","teams.":"لدينا.","Who ":"من ","we are.":"نحن.","What we ":"ماذا ","do.":"نفعل.","Ideas into":"تحويل الأفكار إلى","projects.":"مشاريع.","Our focus.":"تركيزنا.","Organizational":"الهيكل","structure.":"التنظيمي.","Where the journey":"حيث بدأت","began.":"الرحلة.","The journey,":"الرحلة،","step by step.":"خطوة بخطوة.","How decisions are":"كيف تتم","managed.":"إدارة القرارات.","Preserving our":"الحفاظ على","records.":"سجلاتنا.","The story":"القصة","continues.":"مستمرة.","Department":"القسم","overview.":"نظرة عامة.","Overview":"نظرة عامة","Purpose":"الهدف","Responsibilities":"المسؤوليات","Expand all":"توسيع الكل","Collapse all":"طي الكل","Join our Discord ↗":"انضم إلى Discord ↗","Official Discord Server ↗":"خادم Discord الرسمي ↗","GitHub Organization ↗":"منظمة GitHub ↗","Explore MCDP":"استكشف MCDP","Organization":"المنظمة","Official platforms":"المنصات الرسمية","Maryna Coazt is the support server for every project under Maryna Coazt Development Project (MCDP). MCDP operates as both a Discord community and a GitHub organization.":"يُعد Maryna Coazt خادم الدعم لكل مشروع ضمن Maryna Coazt Development Project (MCDP). وتعمل MCDP كمجتمع على Discord ومنظمة على GitHub.","Our community is a place to support our work, contribute ideas, participate in project events and giveaways, explore staff recruitment and collaboration opportunities, and take part in Council discussions.":"مجتمعنا مساحة لدعم أعمالنا وتقديم الأفكار والمشاركة في فعاليات المشاريع والهدايا واستكشاف فرص التوظيف والتعاون والمشاركة في مناقشات المجلس.","Explore activity, friendly competition, quests and community insights powered by CommunityOne.":"استكشف الأنشطة والمنافسات الودية والمهام ورؤى المجتمع المدعومة من CommunityOne.","Engagement and community performance metrics, refreshed from CommunityOne analytics.":"مقاييس التفاعل وأداء المجتمع، ويتم تحديثها من تحليلات CommunityOne.","Highlight active members and celebrate the people contributing to our community.":"أبرز الأعضاء النشطين واحتفِ بالأشخاص الذين يساهمون في مجتمعنا.","Discover community quests and opportunities to participate and earn rewards.":"اكتشف مهام المجتمع وفرص المشاركة وكسب المكافآت.","Understand member activity and engagement patterns through CommunityOne insights.":"افهم أنشطة الأعضاء وأنماط التفاعل من خلال رؤى CommunityOne.","Join our support community or explore the GitHub organization behind our projects.":"انضم إلى مجتمع الدعم أو استكشف منظمة GitHub التي تقف وراء مشاريعنا.","Meet the leadership team supporting the organization.":"تعرّف على فريق القيادة الذي يدعم المنظمة.","Explore each department, its purpose, responsibilities and the people serving within it.":"استكشف كل قسم وأهدافه ومسؤولياته والأشخاص العاملين فيه.","All three divisions are currently under development.":"الأقسام الثلاثة قيد التطوير حالياً.","Build and maintain Discord automation.":"إنشاء وصيانة أنظمة أتمتة Discord.","Operates, maintains and improves the official website.":"تشغيل الموقع الرسمي وصيانته وتحسينه."},"zh":{"Home":"首页","Setting":"设置","Settings":"设置","About Us":"关于我们","Our History":"发展历程","Development":"开发","Discord Server":"Discord 服务器","General Preferences":"常规偏好设置","Language":"语言","Appearance":"外观","Accessibility":"无障碍","Choose the language used across the website.":"选择整个网站使用的语言。","Choose your preferred website language.":"选择您偏好的网站语言。","Select your preferred website language. Your choice is saved automatically on this device. English and Malay have existing translation coverage; Hindi, Arabic and Chinese translations still need to be completed.":"选择您偏好的网站语言。您的选择会自动保存在此设备上。","Customize the way the website looks on your device.":"自定义网站在您设备上的显示方式。","Explore options that make the website easier to use.":"查看让网站更易于使用的选项。","Settings coming later":"设置即将推出","Not configured yet":"尚未配置","Your selection is saved automatically. Some language translations are still in development.":"您的选择会自动保存。部分语言翻译仍在开发中。","English":"英语","Malay":"马来语","Hindi":"印地语","Arabic":"阿拉伯语","Chinese (Simplified)":"简体中文","One project.":"一个项目。","Many possibilities.":"无限可能。","People behind":"MCDP 背后的团队","MCDP.":"MCDP。","The community,":"社区，","in motion.":"持续活跃。","Connect with":"联系","The community":"社区","community.":"社区。","Our development":"我们的开发","teams.":"团队。","Who ":"我们","we are.":"是谁。","What we ":"我们","do.":"做什么。","Ideas into":"将创意变成","projects.":"项目。","Our focus.":"我们的重点。","Organizational":"组织","structure.":"架构。","Where the journey":"旅程开始","began.":"的地方。","The journey,":"发展历程，","step by step.":"一步一步。","How decisions are":"决策如何","managed.":"管理。","Preserving our":"保存我们的","records.":"记录。","The story":"故事","continues.":"仍在继续。","Department":"部门","overview.":"概览。","Overview":"概览","Purpose":"目的","Responsibilities":"职责","Expand all":"全部展开","Collapse all":"全部收起","Join our Discord ↗":"加入我们的 Discord ↗","Official Discord Server ↗":"官方 Discord 服务器 ↗","GitHub Organization ↗":"GitHub 组织 ↗","Explore MCDP":"探索 MCDP","Organization":"组织","Official platforms":"官方平台","Maryna Coazt is the support server for every project under Maryna Coazt Development Project (MCDP). MCDP operates as both a Discord community and a GitHub organization.":"Maryna Coazt 是 Maryna Coazt Development Project (MCDP) 旗下所有项目的支持服务器。MCDP 同时作为 Discord 社区和 GitHub 组织运营。","Our community is a place to support our work, contribute ideas, participate in project events and giveaways, explore staff recruitment and collaboration opportunities, and take part in Council discussions.":"我们的社区用于支持项目、分享想法、参与项目活动和赠礼、了解人员招募与合作机会，并参与委员会讨论。","Explore activity, friendly competition, quests and community insights powered by CommunityOne.":"探索由 CommunityOne 提供支持的社区活动、友好竞赛、任务和社区洞察。","Engagement and community performance metrics, refreshed from CommunityOne analytics.":"来自 CommunityOne 分析数据的互动和社区表现指标。","Highlight active members and celebrate the people contributing to our community.":"展示活跃成员，并感谢为社区作出贡献的人。","Discover community quests and opportunities to participate and earn rewards.":"发现社区任务以及参与活动、赢取奖励的机会。","Understand member activity and engagement patterns through CommunityOne insights.":"通过 CommunityOne 洞察了解成员活动和参与趋势。","Join our support community or explore the GitHub organization behind our projects.":"加入我们的支持社区，或查看负责项目的 GitHub 组织。","Meet the leadership team supporting the organization.":"认识支持该组织的领导团队。","Explore each department, its purpose, responsibilities and the people serving within it.":"了解各部门、部门目标、职责以及团队成员。","All three divisions are currently under development.":"三个部门目前均在开发中。","Build and maintain Discord automation.":"构建并维护 Discord 自动化系统。","Operates, maintains and improves the official website.":"运营、维护并改进官方网站。"}};

  // Extended site-wide localization for all primary public sections.
  const extendedLocalizedTranslations = {
    hi: {
      "More than a":"इससे कहीं अधिक","community.":"एक समुदाय।","One organization.":"एक संगठन।","Connected projects.":"आपस में जुड़े प्रोजेक्ट।","Three specialist":"तीन विशेषज्ञ","divisions.":"विभाग।","Each division contributes a different capability to the wider MCDP organization.":"प्रत्येक विभाग MCDP संगठन में अपनी विशिष्ट क्षमता का योगदान देता है।",
      "Maryna Coazt is the support server for every project under Maryna Coazt Development Project (MCDP) — an organization with a presence on Discord and GitHub.":"Maryna Coazt, Maryna Coazt Development Project (MCDP) के प्रत्येक प्रोजेक्ट का सहायता सर्वर है। यह संगठन Discord और GitHub दोनों पर मौजूद है।",
      "Maryna Coazt is the support community for every project under Maryna Coazt Development Project.":"Maryna Coazt, Maryna Coazt Development Project के प्रत्येक प्रोजेक्ट का सहायता समुदाय है।",
      "MCDP is not limited to a Discord community. It is also an organization on GitHub, where our projects and development work are organized. The Discord server brings people together to support our work, contribute ideas and participate in community activities.":"MCDP केवल Discord समुदाय तक सीमित नहीं है। यह GitHub पर भी एक संगठन है, जहाँ हमारे प्रोजेक्ट और विकास कार्य व्यवस्थित हैं। Discord सर्वर लोगों को हमारे काम का समर्थन करने, विचार साझा करने और सामुदायिक गतिविधियों में भाग लेने के लिए जोड़ता है।",
      "A team that develops and creates games for websites and Roblox Studio.":"वेबसाइटों और Roblox Studio के लिए गेम विकसित करने और बनाने वाली टीम।",
      "A team that manages website operations, support and related website services.":"वेबसाइट संचालन, सहायता और संबंधित सेवाओं का प्रबंधन करने वाली टीम।",
      "A team that develops and manages the bot used to support our Discord server.":"हमारे Discord सर्वर को सहायता देने वाले बॉट का विकास और प्रबंधन करने वाली टीम।",
      "Ways to":"योगदान के","contribute.":"तरीके।","Community events":"सामुदायिक कार्यक्रम","Take part in community activities, project events and giveaways.":"सामुदायिक गतिविधियों, प्रोजेक्ट कार्यक्रमों और उपहार अभियानों में भाग लें।",
      "Staff & collaboration":"स्टाफ और सहयोग","Follow staff recruitment opportunities and collaboration availability.":"स्टाफ भर्ती और सहयोग के अवसरों की जानकारी प्राप्त करें।",
      "Council enrollment":"परिषद में भागीदारी","Participate in Council enrollment, discussions and decisions about upcoming agendas and updates.":"परिषद में शामिल हों और आगामी एजेंडा तथा अपडेट पर चर्चा व निर्णयों में भाग लें।",
      "Ideas & suggestions":"विचार और सुझाव","Support our projects by sharing ideas and suggestions for improvement.":"सुधार के लिए विचार और सुझाव साझा करके हमारे प्रोजेक्ट का समर्थन करें।",
      "A respectful place to":"सम्मानजनक भागीदारी का","participate.":"स्थान।","Be civil and respectful":"सभ्य और सम्मानजनक रहें","Disagree respectfully. Discuss ideas rather than attacking people. Harassment, hate speech and threats are not permitted in text, voice or direct messages.":"असहमति भी सम्मानपूर्वक व्यक्त करें। लोगों पर हमला करने के बजाय विचारों पर चर्चा करें। टेक्स्ट, वॉइस या निजी संदेशों में उत्पीड़न, घृणास्पद भाषा और धमकियाँ प्रतिबंधित हैं।",
      "Keep sensitive topics out":"संवेदनशील विषयों से बचें","Religious, faith-related and political discussions or activities are not permitted in the server.":"इस सर्वर में धार्मिक, आस्था-संबंधी या राजनीतिक चर्चाएँ और गतिविधियाँ अनुमत नहीं हैं।",
      "No NSFW association or sharing":"NSFW सामग्री साझा न करें","NSFW content sharing is not tolerated in any form.":"किसी भी रूप में NSFW सामग्री साझा करना स्वीकार्य नहीं है।",
      "Use the proper report channels":"उचित रिपोर्ट चैनलों का उपयोग करें","Submit problems through a Report Centre support ticket. If you disagree with a moderation decision, submit a Staff Complaint privately and follow moderator directions.":"समस्याएँ Report Centre सहायता टिकट के माध्यम से भेजें। मॉडरेशन निर्णय से असहमत होने पर निजी Staff Complaint जमा करें और मॉडरेटर के निर्देशों का पालन करें।",
      "A place to support,":"समर्थन, भागीदारी और","participate and contribute.":"योगदान का स्थान।","Organizational":"संगठनात्मक","structure.":"संरचना।","Search the organizational chart and departments":"संगठन चार्ट और विभाग खोजें","Select any branch to explore its positions, teams and assigned personnel. Use the search field to find a role or department.":"पदों, टीमों और नियुक्त सदस्यों को देखने के लिए किसी शाखा को चुनें। भूमिका या विभाग खोजने के लिए खोज फ़ील्ड का उपयोग करें।",
      "Expand all":"सभी विस्तृत करें","Collapse all":"सभी संक्षिप्त करें","Position currently unassigned.":"यह पद अभी रिक्त है।","Department":"विभाग","overview.":"का परिचय।","Overview":"अवलोकन","Purpose":"उद्देश्य","Responsibilities":"ज़िम्मेदारियाँ","Leadership and management roles":"नेतृत्व और प्रबंधन भूमिकाएँ","Teams and assigned members":"टीमें और नियुक्त सदस्य","Server":"सर्वर","rules.":"नियम।","These standards apply to text channels, voice channels and direct messages connected to the community.":"ये मानक समुदाय से जुड़े टेक्स्ट चैनलों, वॉइस चैनलों और निजी संदेशों पर लागू होते हैं।",
      "One project.":"एक प्रोजेक्ट।","Many possibilities.":"अनेक संभावनाएँ।","Meet the leadership team supporting the organization.":"संगठन का समर्थन करने वाली नेतृत्व टीम से मिलें।","Explore our organizational structure ↗":"हमारी संगठनात्मक संरचना देखें ↗",
      "Community Statistics":"समुदाय के आँकड़े","Community Leaderboard":"समुदाय लीडरबोर्ड","Featured Quests":"विशेष क्वेस्ट","Community Intelligence":"समुदाय विश्लेषण","Live data connection pending":"लाइव डेटा कनेक्शन लंबित","Engagement and community performance metrics, refreshed from CommunityOne analytics.":"CommunityOne विश्लेषण से अपडेट किए गए सहभागिता और समुदाय प्रदर्शन के आँकड़े।","The support server for every project under Maryna Coazt Development Project — a place for community interaction, gaming and development support.":"Maryna Coazt Development Project के प्रत्येक प्रोजेक्ट का सहायता सर्वर—सामुदायिक बातचीत, गेमिंग और विकास सहायता का स्थान।",
      "Founder":"संस्थापक","Owner":"मालिक","Co-Owner":"सह-मालिक","Supervisor":"पर्यवेक्षक","HR Manager":"मानव संसाधन प्रबंधक","Manager":"प्रबंधक","Scripter":"स्क्रिप्टर","Builder":"निर्माता","Head Mod":"मुख्य मॉडरेटर","Senior Mod":"वरिष्ठ मॉडरेटर","Junior Mod":"कनिष्ठ मॉडरेटर","Moderation":"मॉडरेशन","Entertainment":"मनोरंजन","Development":"विकास","Home":"होम","About Us":"हमारे बारे में","Our History":"हमारा इतिहास","General Preferences":"सामान्य प्राथमिकताएँ","Language":"भाषा","Appearance":"दिखावट","Accessibility":"सुलभता","Personalize how the MCDP website works on this device. Your choices are saved in this browser.":"इस डिवाइस पर MCDP वेबसाइट के अनुभव को अपनी पसंद के अनुसार बनाएँ। आपकी पसंद इस ब्राउज़र में सहेजी जाती है।","Choose the language used across the website.":"पूरी वेबसाइट में उपयोग की जाने वाली भाषा चुनें।","Customize the way the website looks on your device.":"अपने डिवाइस पर वेबसाइट का रूप अनुकूलित करें।","Explore options that make the website easier to use.":"वे विकल्प देखें जो वेबसाइट का उपयोग आसान बनाते हैं।","Settings coming later":"सेटिंग्स जल्द उपलब्ध होंगी","Not configured yet":"अभी कॉन्फ़िगर नहीं किया गया","← General Preferences":"← सामान्य प्राथमिकताएँ","Select your preferred website language. Your choice is saved automatically on this device.":"अपनी पसंदीदा वेबसाइट भाषा चुनें। आपका चयन इस डिवाइस पर अपने आप सहेजा जाता है।","Your selection is saved automatically.":"आपका चयन अपने आप सहेजा जाता है।","Malay":"मलय","English":"अंग्रेज़ी","Hindi":"हिंदी","Arabic":"अरबी","Chinese (Simplified)":"सरलीकृत चीनी",
      "Access":"पहुँच","restricted.":"प्रतिबंधित।","This resource is not available with the current access permissions. If you believe this is an error, contact the MCDP team through an official channel.":"यह संसाधन वर्तमान अनुमति के साथ उपलब्ध नहीं है। यदि आपको लगता है कि यह त्रुटि है, तो आधिकारिक माध्यम से MCDP टीम से संपर्क करें।","Return home":"होम पर लौटें","Contact MCDP":"MCDP से संपर्क करें","Page not":"पृष्ठ","found.":"नहीं मिला।","The page may have moved, been renamed, or no longer exists. Check the address or return to the MCDP homepage.":"हो सकता है कि पृष्ठ स्थानांतरित हो गया हो, उसका नाम बदल गया हो या वह अब मौजूद न हो। पता जाँचें या MCDP होमपेज पर लौटें।","About MCDP":"MCDP के बारे में","We’ll be":"हम जल्द","right back.":"वापस आएँगे।","The website is temporarily undergoing maintenance while improvements are being applied. Please check again shortly.":"सुधार लागू किए जाने के दौरान वेबसाइट अस्थायी रूप से रखरखाव में है। कृपया थोड़ी देर बाद फिर देखें।","Official Discord":"आधिकारिक Discord","Loading member profile…":"सदस्य प्रोफ़ाइल लोड हो रही है…","Profile":"प्रोफ़ाइल","unavailable.":"उपलब्ध नहीं।","This profile is private, has been unpublished, or the link is invalid.":"यह प्रोफ़ाइल निजी है, अप्रकाशित है या लिंक अमान्य है।","Return to MCDP":"MCDP पर लौटें","Visit website":"वेबसाइट पर जाएँ","Published by a member of Maryna Coazt Development Project.":"Maryna Coazt Development Project के एक सदस्य द्वारा प्रकाशित।","Our development work is organised into three divisions, each with its own focus and responsibilities.":"हमारा विकास कार्य तीन विभागों में व्यवस्थित है, जिनमें से प्रत्येक का अपना विशेष ध्यान और ज़िम्मेदारियाँ हैं।","Visit GitHub Organization ↗":"GitHub संगठन देखें ↗","All three divisions are currently under development.":"तीनों विभागों का विकास अभी जारी है।","Develops and creates games for websites and Roblox Studio.":"वेबसाइटों और Roblox Studio के लिए गेम विकसित और बनाता है।","Manages website operations, support and other services delivered through the official website.":"आधिकारिक वेबसाइट के माध्यम से वेबसाइट संचालन, सहायता और अन्य सेवाओं का प्रबंधन करता है।","Develops and manages the bot that supports the MCDP Discord server.":"MCDP Discord सर्वर को सहायता देने वाले बॉट का विकास और प्रबंधन करता है।",
      "Access":"الوصول","restricted.":"مقيّد.","This resource is not available with the current access permissions. If you believe this is an error, contact the MCDP team through an official channel.":"هذا المورد غير متاح وفق أذونات الوصول الحالية. إذا كنت تعتقد أن هذا خطأ، فتواصل مع فريق MCDP عبر قناة رسمية.","Return home":"العودة إلى الرئيسية","Contact MCDP":"تواصل مع MCDP","Page not":"الصفحة","found.":"غير موجودة.","The page may have moved, been renamed, or no longer exists. Check the address or return to the MCDP homepage.":"ربما نُقلت الصفحة أو تغير اسمها أو لم تعد موجودة. تحقق من العنوان أو عُد إلى الصفحة الرئيسية لـ MCDP.","About MCDP":"حول MCDP","We’ll be":"سنعود","right back.":"بعد قليل.","The website is temporarily undergoing maintenance while improvements are being applied. Please check again shortly.":"يخضع الموقع للصيانة مؤقتاً أثناء تطبيق التحسينات. يرجى التحقق مرة أخرى بعد قليل.","Official Discord":"Discord الرسمي","Loading member profile…":"جارٍ تحميل ملف العضو…","Profile":"الملف الشخصي","unavailable.":"غير متاح.","This profile is private, has been unpublished, or the link is invalid.":"هذا الملف الشخصي خاص أو تم إلغاء نشره أو أن الرابط غير صالح.","Return to MCDP":"العودة إلى MCDP","Visit website":"زيارة الموقع","Published by a member of Maryna Coazt Development Project.":"نُشر بواسطة أحد أعضاء Maryna Coazt Development Project.","Our development work is organised into three divisions, each with its own focus and responsibilities.":"يُنظّم عملنا التطويري ضمن ثلاثة أقسام، لكل منها مجال تركيز ومسؤوليات خاصة.","Visit GitHub Organization ↗":"زيارة منظمة GitHub ↗","All three divisions are currently under development.":"الأقسام الثلاثة قيد التطوير حالياً.","Develops and creates games for websites and Roblox Studio.":"يطوّر وينشئ ألعاباً للمواقع الإلكترونية وRoblox Studio.","Manages website operations, support and other services delivered through the official website.":"يدير تشغيل الموقع الإلكتروني ودعمه والخدمات الأخرى المقدمة عبر الموقع الرسمي.","Develops and manages the bot that supports the MCDP Discord server.":"يطوّر ويدير الروبوت الذي يدعم خادم MCDP على Discord."
    },
    ar: {
      "More than a":"أكثر من","community.":"مجتمع.","One organization.":"منظمة واحدة.","Connected projects.":"مشاريع مترابطة.","Three specialist":"ثلاثة أقسام","divisions.":"متخصصة.","Each division contributes a different capability to the wider MCDP organization.":"يساهم كل قسم بقدرات مختلفة ضمن منظمة MCDP الأوسع.",
      "Maryna Coazt is the support server for every project under Maryna Coazt Development Project (MCDP) — an organization with a presence on Discord and GitHub.":"يُعد Maryna Coazt خادم الدعم لكل مشروع ضمن Maryna Coazt Development Project (MCDP)، وهي منظمة لها حضور على Discord وGitHub.",
      "Maryna Coazt is the support community for every project under Maryna Coazt Development Project.":"يُعد Maryna Coazt مجتمع الدعم لكل مشروع ضمن Maryna Coazt Development Project.",
      "MCDP is not limited to a Discord community. It is also an organization on GitHub, where our projects and development work are organized. The Discord server brings people together to support our work, contribute ideas and participate in community activities.":"لا تقتصر MCDP على مجتمع Discord، بل هي أيضاً منظمة على GitHub تُنظّم فيها مشاريعنا وأعمال التطوير. ويجمع خادم Discord الأشخاص لدعم أعمالنا وتقديم الأفكار والمشاركة في الأنشطة المجتمعية.",
      "A team that develops and creates games for websites and Roblox Studio.":"فريق يطوّر وينشئ ألعاباً للمواقع الإلكترونية وRoblox Studio.",
      "A team that manages website operations, support and related website services.":"فريق يدير تشغيل الموقع الإلكتروني ودعمه والخدمات المرتبطة به.",
      "A team that develops and manages the bot used to support our Discord server.":"فريق يطوّر ويدير الروبوت المستخدم لدعم خادم Discord.",
      "Ways to":"طرق","contribute.":"المساهمة.","Community events":"فعاليات المجتمع","Take part in community activities, project events and giveaways.":"شارك في أنشطة المجتمع وفعاليات المشاريع والهدايا.",
      "Staff & collaboration":"التوظيف والتعاون","Follow staff recruitment opportunities and collaboration availability.":"تابع فرص التوظيف وإمكانيات التعاون.",
      "Council enrollment":"الانضمام إلى المجلس","Participate in Council enrollment, discussions and decisions about upcoming agendas and updates.":"شارك في الانضمام إلى المجلس ومناقشة القرارات المتعلقة بالخطط والتحديثات القادمة.",
      "Ideas & suggestions":"الأفكار والاقتراحات","Support our projects by sharing ideas and suggestions for improvement.":"ادعم مشاريعنا من خلال مشاركة الأفكار والاقتراحات للتحسين.",
      "A respectful place to":"مساحة محترمة","participate.":"للمشاركة.","Be civil and respectful":"تحلَّ باللباقة والاحترام","Disagree respectfully. Discuss ideas rather than attacking people. Harassment, hate speech and threats are not permitted in text, voice or direct messages.":"اختلف باحترام وناقش الأفكار بدلاً من مهاجمة الأشخاص. يُحظر التحرش وخطاب الكراهية والتهديدات في النصوص والمحادثات الصوتية والرسائل الخاصة.",
      "Keep sensitive topics out":"تجنب المواضيع الحساسة","Religious, faith-related and political discussions or activities are not permitted in the server.":"لا يُسمح بالمناقشات أو الأنشطة الدينية أو المتعلقة بالمعتقدات أو السياسة في الخادم.",
      "No NSFW association or sharing":"يُحظر محتوى NSFW","NSFW content sharing is not tolerated in any form.":"لا يُسمح بمشاركة محتوى NSFW بأي شكل.",
      "Use the proper report channels":"استخدم قنوات الإبلاغ المناسبة","Submit problems through a Report Centre support ticket. If you disagree with a moderation decision, submit a Staff Complaint privately and follow moderator directions.":"أرسل المشكلات عبر تذكرة دعم مركز البلاغات. إذا كنت لا توافق على قرار الإشراف، فأرسل شكوى موظف بشكل خاص واتبع توجيهات المشرفين.",
      "A place to support,":"مساحة للدعم","participate and contribute.":"والمشاركة والمساهمة.","Organizational":"الهيكل","structure.":"التنظيمي.","Search the organizational chart and departments":"ابحث في المخطط التنظيمي والأقسام","Select any branch to explore its positions, teams and assigned personnel. Use the search field to find a role or department.":"اختر أي فرع لاستكشاف المناصب والفرق والأفراد المعيّنين. استخدم حقل البحث للعثور على دور أو قسم.",
      "Expand all":"توسيع الكل","Collapse all":"طي الكل","Position currently unassigned.":"هذا المنصب شاغر حالياً.","Department":"القسم","overview.":"نظرة عامة.","Overview":"نظرة عامة","Purpose":"الهدف","Responsibilities":"المسؤوليات","Leadership and management roles":"أدوار القيادة والإدارة","Teams and assigned members":"الفرق والأعضاء المعيّنون","Server":"الخادم","rules.":"القواعد.","These standards apply to text channels, voice channels and direct messages connected to the community.":"تنطبق هذه المعايير على القنوات النصية والصوتية والرسائل الخاصة المرتبطة بالمجتمع.",
      "One project.":"مشروع واحد.","Many possibilities.":"إمكانات متعددة.","Meet the leadership team supporting the organization.":"تعرّف على فريق القيادة الذي يدعم المنظمة.","Explore our organizational structure ↗":"استكشف هيكلنا التنظيمي ↗",
      "Community Statistics":"إحصاءات المجتمع","Community Leaderboard":"قائمة متصدري المجتمع","Featured Quests":"المهام المميزة","Community Intelligence":"رؤى المجتمع","Live data connection pending":"اتصال البيانات المباشرة قيد الانتظار","Engagement and community performance metrics, refreshed from CommunityOne analytics.":"مقاييس التفاعل وأداء المجتمع، ويتم تحديثها من تحليلات CommunityOne.","The support server for every project under Maryna Coazt Development Project — a place for community interaction, gaming and development support.":"خادم الدعم لكل مشروع ضمن Maryna Coazt Development Project، ومساحة للتفاعل المجتمعي والألعاب ودعم التطوير.",
      "Founder":"المؤسس","Owner":"المالك","Co-Owner":"المالك المشارك","Supervisor":"المشرف","HR Manager":"مدير الموارد البشرية","Manager":"المدير","Scripter":"مبرمج","Builder":"البنّاء","Head Mod":"رئيس الإشراف","Senior Mod":"مشرف أول","Junior Mod":"مشرف مبتدئ","Moderation":"الإشراف","Entertainment":"الترفيه","Development":"التطوير","Home":"الرئيسية","About Us":"معلومات عنا","Our History":"تاريخنا","General Preferences":"التفضيلات العامة","Language":"اللغة","Appearance":"المظهر","Accessibility":"إمكانية الوصول","Personalize how the MCDP website works on this device. Your choices are saved in this browser.":"خصّص طريقة عمل موقع MCDP على هذا الجهاز. تُحفظ اختياراتك في هذا المتصفح.","Choose the language used across the website.":"اختر اللغة المستخدمة في جميع أنحاء الموقع.","Customize the way the website looks on your device.":"خصّص مظهر الموقع على جهازك.","Explore options that make the website easier to use.":"استكشف الخيارات التي تجعل استخدام الموقع أسهل.","Settings coming later":"الإعدادات ستتوفر لاحقاً","Not configured yet":"لم يتم الإعداد بعد","← General Preferences":"← التفضيلات العامة","Select your preferred website language. Your choice is saved automatically on this device.":"اختر لغة الموقع المفضلة لديك. يتم حفظ اختيارك تلقائياً على هذا الجهاز.","Your selection is saved automatically.":"يتم حفظ اختيارك تلقائياً.","Malay":"الملايوية","English":"الإنجليزية","Hindi":"الهندية","Arabic":"العربية","Chinese (Simplified)":"الصينية المبسطة",
      "Access":"访问","restricted.":"受限。","This resource is not available with the current access permissions. If you believe this is an error, contact the MCDP team through an official channel.":"当前访问权限无法使用此资源。如果您认为这是错误，请通过官方渠道联系 MCDP 团队。","Return home":"返回首页","Contact MCDP":"联系 MCDP","Page not":"页面","found.":"未找到。","The page may have moved, been renamed, or no longer exists. Check the address or return to the MCDP homepage.":"该页面可能已移动、更名或不再存在。请检查地址或返回 MCDP 首页。","About MCDP":"关于 MCDP","We’ll be":"我们很快","right back.":"回来。","The website is temporarily undergoing maintenance while improvements are being applied. Please check again shortly.":"网站正在进行临时维护和改进，请稍后再访问。","Official Discord":"官方 Discord","Loading member profile…":"正在加载成员资料…","Profile":"资料","unavailable.":"不可用。","This profile is private, has been unpublished, or the link is invalid.":"此资料为私密、已取消发布，或链接无效。","Return to MCDP":"返回 MCDP","Visit website":"访问网站","Published by a member of Maryna Coazt Development Project.":"由 Maryna Coazt Development Project 成员发布。","Our development work is organised into three divisions, each with its own focus and responsibilities.":"我们的开发工作分为三个部门，每个部门都有自己的重点和职责。","Visit GitHub Organization ↗":"访问 GitHub 组织 ↗","All three divisions are currently under development.":"三个部门目前均在开发中。","Develops and creates games for websites and Roblox Studio.":"为网站和 Roblox Studio 开发及制作游戏。","Manages website operations, support and other services delivered through the official website.":"管理官方网站的运营、支持及其他相关服务。","Develops and manages the bot that supports the MCDP Discord server.":"开发和管理用于支持 MCDP Discord 服务器的机器人。"
    },
    zh: {
      "More than a":"不只是一个","community.":"社区。","One organization.":"一个组织。","Connected projects.":"连接各个项目。","Three specialist":"三个专业","divisions.":"部门。","Each division contributes a different capability to the wider MCDP organization.":"每个部门都为 MCDP 整体组织贡献不同的专业能力。",
      "Maryna Coazt is the support server for every project under Maryna Coazt Development Project (MCDP) — an organization with a presence on Discord and GitHub.":"Maryna Coazt 是 Maryna Coazt Development Project (MCDP) 旗下所有项目的支持服务器。该组织同时活跃于 Discord 和 GitHub。",
      "Maryna Coazt is the support community for every project under Maryna Coazt Development Project.":"Maryna Coazt 是 Maryna Coazt Development Project 旗下所有项目的支持社区。",
      "MCDP is not limited to a Discord community. It is also an organization on GitHub, where our projects and development work are organized. The Discord server brings people together to support our work, contribute ideas and participate in community activities.":"MCDP 不仅是一个 Discord 社区，也是 GitHub 上的组织，我们在此管理项目和开发工作。Discord 服务器汇聚成员，共同支持我们的工作、分享想法并参与社区活动。",
      "A team that develops and creates games for websites and Roblox Studio.":"为网站和 Roblox Studio 开发及制作游戏的团队。","A team that manages website operations, support and related website services.":"负责网站运营、支持及相关网站服务的团队。","A team that develops and manages the bot used to support our Discord server.":"负责开发和管理用于支持 Discord 服务器的机器人的团队。",
      "Ways to":"参与","contribute.":"贡献的方式。","Community events":"社区活动","Take part in community activities, project events and giveaways.":"参与社区活动、项目活动和赠礼活动。","Staff & collaboration":"人员招募与合作","Follow staff recruitment opportunities and collaboration availability.":"关注人员招募机会和合作安排。","Council enrollment":"加入理事会","Participate in Council enrollment, discussions and decisions about upcoming agendas and updates.":"参与理事会招募，并讨论和决定即将开展的议程与更新。","Ideas & suggestions":"想法与建议","Support our projects by sharing ideas and suggestions for improvement.":"分享改进想法和建议，以支持我们的项目。",
      "A respectful place to":"一个相互尊重的","participate.":"参与空间。","Be civil and respectful":"保持文明与尊重","Disagree respectfully. Discuss ideas rather than attacking people. Harassment, hate speech and threats are not permitted in text, voice or direct messages.":"请以尊重的方式表达不同意见，讨论观点而非攻击他人。禁止在文字、语音或私信中骚扰他人、发表仇恨言论或进行威胁。","Keep sensitive topics out":"避免敏感话题","Religious, faith-related and political discussions or activities are not permitted in the server.":"服务器内不允许进行宗教、信仰相关或政治讨论及活动。","No NSFW association or sharing":"禁止涉及或分享 NSFW 内容","NSFW content sharing is not tolerated in any form.":"任何形式的 NSFW 内容分享均不被允许。","Use the proper report channels":"使用正确的举报渠道","Submit problems through a Report Centre support ticket. If you disagree with a moderation decision, submit a Staff Complaint privately and follow moderator directions.":"请通过举报中心支持工单提交问题。如不同意管理决定，请私下提交工作人员投诉，并遵循版主指示。",
      "A place to support,":"支持、参与和","participate and contribute.":"贡献的空间。","Organizational":"组织","structure.":"架构。","Search the organizational chart and departments":"搜索组织架构图和部门","Select any branch to explore its positions, teams and assigned personnel. Use the search field to find a role or department.":"选择任一分支以查看职位、团队和任命人员。使用搜索框查找角色或部门。",
      "Expand all":"全部展开","Collapse all":"全部收起","Position currently unassigned.":"该职位目前空缺。","Department":"部门","overview.":"概览。","Overview":"概览","Purpose":"目的","Responsibilities":"职责","Leadership and management roles":"领导与管理职位","Teams and assigned members":"团队与成员","Server":"服务器","rules.":"规则。","These standards apply to text channels, voice channels and direct messages connected to the community.":"这些规范适用于与社区相关的文字频道、语音频道和私信。",
      "One project.":"一个项目。","Many possibilities.":"多种可能。","Meet the leadership team supporting the organization.":"认识支持该组织的领导团队。","Explore our organizational structure ↗":"查看我们的组织架构 ↗",
      "Community Statistics":"社区统计","Community Leaderboard":"社区排行榜","Featured Quests":"精选任务","Community Intelligence":"社区洞察","Live data connection pending":"实时数据连接待接入","Engagement and community performance metrics, refreshed from CommunityOne analytics.":"来自 CommunityOne 分析数据的互动和社区表现指标。","The support server for every project under Maryna Coazt Development Project — a place for community interaction, gaming and development support.":"Maryna Coazt Development Project 旗下所有项目的支持服务器，也是社区交流、游戏和开发支持的空间。",
      "Founder":"创始人","Owner":"所有者","Co-Owner":"共同所有者","Supervisor":"主管","HR Manager":"人力资源经理","Manager":"经理","Scripter":"脚本开发者","Builder":"建造者","Head Mod":"首席版主","Senior Mod":"高级版主","Junior Mod":"初级版主","Moderation":"管理","Entertainment":"娱乐","Development":"开发","Home":"首页","About Us":"关于我们","Our History":"发展历程","General Preferences":"常规偏好设置","Language":"语言","Appearance":"外观","Accessibility":"无障碍","Personalize how the MCDP website works on this device. Your choices are saved in this browser.":"自定义 MCDP 网站在此设备上的使用体验。您的选择将保存在此浏览器中。","Choose the language used across the website.":"选择整个网站使用的语言。","Customize the way the website looks on your device.":"自定义网站在您设备上的显示方式。","Explore options that make the website easier to use.":"查看让网站更易于使用的选项。","Settings coming later":"设置即将推出","Not configured yet":"尚未配置","← General Preferences":"← 常规偏好设置","Select your preferred website language. Your choice is saved automatically on this device.":"选择您偏好的网站语言。您的选择会自动保存在此设备上。","Your selection is saved automatically.":"您的选择会自动保存。","Malay":"马来语","English":"英语","Hindi":"印地语","Arabic":"阿拉伯语","Chinese (Simplified)":"简体中文"
    }
  };
  Object.keys(extendedLocalizedTranslations).forEach(locale => Object.assign(localizedTextTranslations[locale], extendedLocalizedTranslations[locale]));
  const localizedDisplayNames = {
    hi:{Alti:'अल्टी',Unbreakilo:'अनब्रेकिलो',Subaru:'सुबारू',RayGaming:'रे गेमिंग',Captain:'कैप्टन',Dark:'डार्क',Zach:'ज़ैक'},
    ar:{Alti:'ألتي',Unbreakilo:'أونبريكيلو',Subaru:'سوبارو',RayGaming:'راي جيمنغ',Captain:'كابتن',Dark:'دارك',Zach:'زاك'},
    zh:{Alti:'阿尔蒂',Unbreakilo:'安布雷基洛',Subaru:'斯巴鲁',RayGaming:'雷伊游戏',Captain:'队长',Dark:'达克',Zach:'扎克'}
  };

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
    'Join our Discord ↗':'Sertai Discord kami ↗',
    "Where the journey":"Permulaan perjalanan",
    "began.":"bermula.",
    "The story of the communities, decisions and development that shaped Maryna Coazt Development Project.":"Kisah komuniti, keputusan dan pembangunan yang membentuk Maryna Coazt Development Project.",
    "Maryna Coazt Development Project (MCDP) is the current chapter in an evolving community and development journey. This page documents the transitions that led to MCDP, the way the organization is governed, and the milestones that shape its continuing story. The record will grow as further verified information and historical materials become available.":"Maryna Coazt Development Project (MCDP) ialah bab terkini dalam perjalanan komuniti dan pembangunan yang terus berkembang. Halaman ini mendokumentasikan peralihan yang membawa kepada MCDP, cara organisasi ditadbir serta pencapaian yang membentuk kisahnya. Rekod ini akan dikembangkan apabila maklumat yang disahkan dan bahan sejarah tambahan tersedia.",
    "The journey,":"Perjalanan ini,",
    "step by step.":"selangkah demi selangkah.",
    "Earlier community":"Komuniti terdahulu",
    "ChillHub Community was one of the earlier community projects in this journey. It was dissolved at around 10pm UTC+8 on Thursday, 1 October 2026.":"ChillHub Community merupakan salah satu projek komuniti terdahulu dalam perjalanan ini. Komuniti tersebut dibubarkan sekitar jam 10 malam UTC+8 pada Khamis, 1 Oktober 2026.",
    "Transition":"Peralihan",
    "Following the dissolution of ChillHub Community, Astryne Odyssey took its place for a period as the next iteration of the community project.":"Selepas pembubaran ChillHub Community, Astryne Odyssey mengambil alih untuk suatu tempoh sebagai kesinambungan projek komuniti tersebut.",
    "Current project":"Projek semasa",
    "Maryna Coazt officially replaced Astryne Odyssey and became the current project, bringing its community and development activities together under the Maryna Coazt name.":"Maryna Coazt secara rasmi menggantikan Astryne Odyssey sebagai projek semasa, dengan menyatukan aktiviti komuniti dan pembangunan di bawah nama Maryna Coazt.",
    "How decisions are":"Bagaimana keputusan",
    "managed.":"diuruskan.",
    "Official decisions concerning the Maryna Coazt Discord server are authorized and discussed by":"Keputusan rasmi berkaitan pelayan Discord Maryna Coazt diberi kuasa dan dibincangkan oleh",
    ", consisting of the Founder, Owner and Co-Owner.":", yang terdiri daripada Pengasas, Pemilik dan Pemilik Bersama.",
    "The Maryna Coazt GitHub organization is under":"Organisasi GitHub Maryna Coazt berada di bawah",
    "Founder control":"kawalan Pengasas",
    ", while other matters are decided by":", manakala perkara lain diputuskan oleh",
    "Preserving our":"Memelihara",
    "records.":"rekod kami.",
    "Historical names, logos and visual identities from earlier stages of the community.":"Nama, logo dan identiti visual sejarah daripada peringkat awal komuniti.",
    "Important public announcements and organizational decisions that help document MCDP's development.":"Pengumuman awam penting dan keputusan organisasi yang mendokumentasikan pembangunan MCDP.",
    "Past department structures, role arrangements and other verified organizational records.":"Struktur jabatan terdahulu, susunan peranan dan rekod organisasi lain yang telah disahkan.",
    "Selected screenshots, releases and completed work from MCDP's development activities.":"Tangkapan skrin terpilih, keluaran dan hasil kerja yang disiapkan daripada aktiviti pembangunan MCDP.",
    "Records to be added":"Rekod akan ditambah",
    "The story":"Kisah ini",
    "continues.":"berterusan.",
    "MCDP's history is an ongoing record. As the organization develops, this page will document meaningful achievements, new initiatives and important changes. Future milestones will be added with verified dates and descriptions so visitors can follow the organization's progress over time.":"Sejarah MCDP ialah rekod yang sentiasa berkembang. Seiring perkembangan organisasi, halaman ini akan mendokumentasikan pencapaian penting, inisiatif baharu dan perubahan utama. Pencapaian akan datang akan ditambah bersama tarikh dan penerangan yang disahkan supaya pengunjung dapat mengikuti kemajuan organisasi dari semasa ke semasa.",
    "Our Discord":"Komuniti Discord",
    "community.":"kami.",
    "Explore the departments, leadership and teams supporting Maryna Coazt Interaction Production.":"Terokai jabatan, kepimpinan dan pasukan yang menyokong Maryna Coazt Development Project.",
    "Organizational":"Struktur",
    "structure.":"organisasi.",
    "An overview of MCIP leadership and the departments carrying out its operations.":"Gambaran keseluruhan kepimpinan MCDP dan jabatan yang menjalankan operasinya.",
    "Search the organizational chart":"Cari carta organisasi",
    "Expand all":"Kembangkan semua",
    "Collapse all":"Runtuhkan semua",
    "Select any branch to explore its positions, teams and assigned personnel. Use the search field to find a role or department.":"Pilih mana-mana cabang untuk meneroka jawatan, pasukan dan anggota yang ditugaskan. Gunakan ruangan carian untuk mencari peranan atau jabatan.",
    "Provides organizational leadership, direction and oversight.":"Menyediakan kepimpinan, hala tuju dan penyeliaan organisasi.",
    "Organization":"Organisasi",
    "LEADERSHIP & MANAGEMENT":"KEPIMPINAN & PENGURUSAN",
    "Establishes the organization and its entities.":"Menubuhkan organisasi dan entiti-entitinya.",
    "The official founder of Maryna Coazt Development Project and the entities established under it.":"Pengasas rasmi Maryna Coazt Development Project dan entiti yang ditubuhkan di bawahnya.",
    "Oversees the Discord server and its operations.":"Menyelia pelayan Discord dan operasinya.",
    "The owner of the Discord server, responsible for managing its operations and matters connected to Maryna Coazt.":"Pemilik pelayan Discord yang bertanggungjawab mengurus operasinya serta perkara berkaitan Maryna Coazt.",
    "Supports ownership and day-to-day server operations.":"Membantu pemilikan dan operasi harian pelayan.",
    "Assists the Owner and helps manage the server's day-to-day operations.":"Membantu Pemilik mengurus operasi harian pelayan.",
    "Oversees server operations and escalates relevant matters.":"Menyelia operasi pelayan dan membawa perkara berkaitan kepada pihak atasan.",
    "Oversees server operations and reports relevant matters to the Owner or Co-Owner.":"Menyelia operasi pelayan dan melaporkan perkara berkaitan kepada Pemilik atau Pemilik Bersama.",
    "Coordinates staff promotions and personnel matters.":"Menyelaraskan kenaikan pangkat kakitangan dan hal ehwal personel.",
    "Manages staff promotions, qualifications and related personnel matters.":"Mengurus kenaikan pangkat kakitangan, kelayakan dan hal ehwal personel berkaitan.",
    "OPERATIONAL DEPARTMENTS":"JABATAN OPERASI",
    "Builds and maintains MCIP projects, digital services and technical systems.":"Membangunkan dan menyelenggara projek MCDP, perkhidmatan digital serta sistem teknikal.",
    "Development teams create, operate and improve MCIP projects, digital services and technical systems.":"Pasukan pembangunan mencipta, mengendalikan dan menambah baik projek MCDP, perkhidmatan digital serta sistem teknikal.",
    "Interactive experiences and production projects.":"Pengalaman interaktif dan projek produksi.",
    "Operates, maintains and improves the official website.":"Mengendalikan, menyelenggara dan menambah baik laman web rasmi.",
    "Builds and maintains Discord automation.":"Membangunkan dan menyelenggara automasi Discord.",
    "Supports community safety, standards and member assistance.":"Menyokong keselamatan komuniti, pematuhan peraturan dan bantuan ahli.",
    "Helps maintain a safe, respectful and organized Discord community.":"Membantu mengekalkan komuniti Discord yang selamat, saling menghormati dan teratur.",
    "Position currently unassigned.":"Jawatan belum diisi buat masa ini.",
    "Plans community activities and events.":"Merancang aktiviti dan acara komuniti.",
    "Plans and supports activities that bring the Discord community together.":"Merancang dan menyokong aktiviti yang menyatukan komuniti Discord.",
    "Department":"Jabatan",
    "overview.":"secara keseluruhan.",
    "Explore each department, its purpose, responsibilities and the people serving within it.":"Terokai setiap jabatan, tujuan, tanggungjawab dan individu yang berkhidmat di dalamnya.",
    "Overview":"Gambaran keseluruhan",
    "Purpose":"Tujuan",
    "Responsibilities":"Tanggungjawab",
    "Management provides leadership and direction for the organization and oversees its major operations.":"Pengurusan menyediakan kepimpinan dan hala tuju organisasi serta menyelia operasi utamanya.",
    "Maintain organizational direction, coordination and accountability across departments.":"Mengekalkan hala tuju, penyelarasan dan akauntabiliti organisasi merentasi jabatan.",
    "Set organizational priorities":"Menetapkan keutamaan organisasi",
    "Oversee department operations":"Menyelia operasi jabatan",
    "Coordinate leadership decisions":"Menyelaraskan keputusan kepimpinan",
    "Address major organizational matters":"Menangani perkara utama organisasi",
    "Leadership and management roles":"Peranan kepimpinan dan pengurusan",
    "Turn organizational ideas into reliable digital products and experiences.":"Menterjemahkan idea organisasi kepada produk dan pengalaman digital yang boleh dipercayai.",
    "Develop and maintain projects":"Membangunkan dan menyelenggara projek",
    "Operate the official website":"Mengendalikan laman web rasmi",
    "Build and maintain Discord automation":"Membangunkan dan menyelenggara automasi Discord",
    "Improve technical systems and user experiences":"Menambah baik sistem teknikal dan pengalaman pengguna",
    "Teams and assigned members":"Pasukan dan ahli yang ditugaskan",
    "Maryna Coazt Interaction Production team members who manage and contribute to interactive experiences and production projects.":"Ahli pasukan Maryna Coazt Interaction Production yang mengurus dan menyumbang kepada pengalaman interaktif serta projek produksi.",
    "Maryna Coazt Website Operation team members who operate, maintain and improve the official website.":"Ahli pasukan Maryna Coazt Website Operation yang mengendalikan, menyelenggara dan menambah baik laman web rasmi.",
    "Maryna Coazt Discord Automation team members who build and maintain Discord automation.":"Ahli pasukan Maryna Coazt Discord Automation yang membangunkan dan menyelenggara automasi Discord.",
    "The Moderation Department helps maintain a safe, respectful and organized Discord community.":"Jabatan Moderasi membantu mengekalkan komuniti Discord yang selamat, saling menghormati dan teratur.",
    "Support community standards and ensure members can participate constructively.":"Menyokong piawaian komuniti dan memastikan ahli dapat mengambil bahagian secara membina.",
    "Monitor community activity":"Memantau aktiviti komuniti",
    "Respond to rule violations":"Mengambil tindakan terhadap pelanggaran peraturan",
    "Assist members with server concerns":"Membantu ahli menangani isu berkaitan pelayan",
    "Escalate serious issues to Management":"Merujuk isu serius kepada pihak Pengurusan",
    "Moderation roles":"Peranan moderasi",
    "The Entertainment Department plans and supports activities that bring the Discord community together.":"Jabatan Hiburan merancang dan menyokong aktiviti yang menyatukan komuniti Discord.",
    "Create engaging community experiences and encourage member participation.":"Mewujudkan pengalaman komuniti yang menarik dan menggalakkan penyertaan ahli.",
    "Plan and coordinate community events":"Merancang dan menyelaraskan acara komuniti",
    "Organize event staff and schedules":"Mengatur petugas dan jadual acara",
    "Support event activities":"Menyokong aktiviti acara",
    "Gather feedback to improve future events":"Mengumpulkan maklum balas untuk menambah baik acara akan datang",
    "Entertainment roles":"Peranan hiburan",
    "Who ":"Siapa ",
    "we are.":"kami.",
    "What we ":"Apa yang kami ",
    "do.":"lakukan.",
    "We bring people and ideas together through digital projects, interactive experiences and community-focused platforms.":"Kami menghubungkan individu dan idea melalui projek digital, pengalaman interaktif dan platform berteraskan komuniti.",
    "People behind":"Individu di sebalik",
    "focus.":"kami.",
    "Entertainment":"Hiburan",
    "Professionalism":"Profesionalisme",
    "Moderation":"Moderasi",
    "Collaboration":"Kerjasama",
    "Ideas into":"Idea menjadi",
    "projects.":"projek.",
    "Our development work is organised into three divisions, each with its own focus and responsibilities.":"Kerja pembangunan kami dibahagikan kepada tiga bahagian, setiap satunya mempunyai fokus dan tanggungjawab tersendiri.",
    "Our development":"Pasukan pembangunan",
    "teams.":"",
    "All three divisions are currently under development.":"Ketiga-tiga bahagian kini sedang dibangunkan.",
    "INTERACTION PRODUCTION":"PRODUKSI INTERAKTIF",
    "WEBSITE OPERATION":"OPERASI LAMAN WEB",
    "DISCORD AUTOMATION":"AUTOMASI DISCORD",
    "Developing interactive experiences and production projects for the Maryna Coazt community.":"Membangunkan pengalaman interaktif dan projek produksi untuk komuniti Maryna Coazt.",
    "Operating, maintaining and improving the official Maryna Coazt website.":"Mengendalikan, menyelenggara dan menambah baik laman web rasmi Maryna Coazt.",
    "Building and maintaining Discord automation to support server operations and community functionality.":"Membangunkan dan menyelenggara automasi Discord untuk menyokong operasi pelayan dan fungsi komuniti.",
    "DEVELOPMENT TEAM":"PASUKAN PEMBANGUNAN",
    "Manager":"Pengurus",
    "Scripter":"Pengatur cara",
    "Builder":"Pembina",
    "Founder":"Pengasas",
    "Owner":"Pemilik",
    "Co-Owner":"Pemilik Bersama",
    "Supervisor":"Penyelia",
    "HR Manager":"Pengurus Sumber Manusia",
    "Head Mod":"Ketua Moderator",
    "Senior Mod":"Moderator Kanan",
    "Junior Mod":"Moderator Junior",
    "Join our Discord ↗":"Sertai Discord kami ↗",
    'Maryna Coazt is the support server for every project under Maryna Coazt Development Project (MCDP). MCDP operates as both a Discord community and a GitHub organization.':'Maryna Coazt ialah pelayan sokongan untuk setiap projek di bawah Maryna Coazt Development Project (MCDP). MCDP beroperasi sebagai komuniti Discord dan organisasi GitHub.',
    'Our community is a place to support our work, contribute ideas, participate in project events and giveaways, explore staff recruitment and collaboration opportunities, and take part in Council discussions.':'Komuniti kami ialah tempat untuk menyokong kerja kami, menyumbang idea, menyertai acara dan hadiah projek, meneroka peluang pengambilan kakitangan dan kerjasama, serta mengambil bahagian dalam perbincangan Majlis.',
    'Develops and creates games for websites and Roblox Studio.':'Membangunkan dan menghasilkan permainan untuk laman web dan Roblox Studio.',
    'Manages website operations, support and the ongoing improvement of our online platform.':'Mengurus operasi laman web, sokongan dan penambahbaikan berterusan platform dalam talian kami.',
    'Develops and manages the bot systems that support our Discord server.':'Membangunkan dan mengurus sistem bot yang menyokong pelayan Discord kami.',
    'An earlier friendship and interaction community, dissolved after its name became associated with unwanted activity.':'Komuniti persahabatan dan interaksi terdahulu yang dibubarkan selepas namanya dikaitkan dengan aktiviti yang tidak diingini.',
    'Announced immediately after ChillHub Community dissolved as a temporary successor community.':'Diumumkan sejurus selepas ChillHub Community dibubarkan sebagai komuniti pengganti sementara.',
    'The official replacement, supporting both community life and every project under MCDP.':'Pengganti rasmi yang menyokong aktiviti komuniti dan setiap projek di bawah MCDP.',
    'The support server for every project under Maryna Coazt Development Project — a place for community interaction, gaming and development support.':'Pelayan sokongan untuk setiap projek di bawah Maryna Coazt Development Project — ruang untuk interaksi komuniti, permainan dan sokongan pembangunan.',
    'Join to support MCDP or take a more active role in the development of our projects.':'Sertai untuk menyokong MCDP atau mengambil peranan lebih aktif dalam pembangunan projek kami.',
    'Contribute to community activities, project events and giveaways.':'Sertai aktiviti komuniti, acara projek dan pemberian hadiah.',
    'Find information about staff recruitment and collaboration availability.':'Dapatkan maklumat tentang pengambilan kakitangan dan peluang kerjasama.',
    'Participate in Council enrollment, discussions and decisions about future agendas and updates.':'Sertai pendaftaran Majlis, perbincangan dan keputusan tentang agenda serta kemas kini akan datang.',
    'Share ideas and suggestions to help improve our projects.':'Kongsikan idea dan cadangan untuk menambah baik projek kami.',
    'Disagree respectfully and discuss ideas rather than attacking people.':'Berselisih pendapat secara hormat dan bincangkan idea, bukan menyerang individu.',
    'Harassment, hate speech and threats are not permitted in text, voice or direct messages.':'Gangguan, ucapan kebencian dan ugutan tidak dibenarkan dalam teks, suara atau mesej langsung.',
    'Religious, belief-related and faith discussions or activities are not permitted in this server.':'Perbincangan atau aktiviti berkaitan agama, kepercayaan dan pegangan tidak dibenarkan dalam pelayan ini.',
    'Political, protest-related and activist discussions or activities are not permitted in this server.':'Perbincangan atau aktiviti politik, protes dan aktivisme tidak dibenarkan dalam pelayan ini.',
    'NSFW content sharing is not tolerated in any form.':'Perkongsian kandungan NSFW tidak akan ditoleransi dalam apa jua bentuk.',
    'Report problems through a Report Centre support ticket instead of arguing publicly.':'Laporkan masalah melalui tiket sokongan Pusat Laporan dan bukannya bertengkar secara terbuka.',
    'Follow moderator directions.':'Ikuti arahan moderator.',
    'If you disagree with a moderation decision, submit a Staff Complaint through a support ticket privately.':'Jika anda tidak bersetuju dengan keputusan moderasi, hantar Aduan Kakitangan secara peribadi melalui tiket sokongan.',
  };

  Object.assign(textTranslations, {
    'More than a':'Lebih daripada sebuah','community.':'komuniti.','One organization.':'Satu organisasi.','Connected projects.':'Projek yang saling berkaitan.','Three specialist':'Tiga bahagian','divisions.':'khusus.','Each division contributes a different capability to the wider MCDP organization.':'Setiap bahagian menyumbang keupayaan yang berbeza kepada organisasi MCDP yang lebih luas.',
    'Maryna Coazt is the support server for every project under Maryna Coazt Development Project (MCDP) — an organization with a presence on Discord and GitHub.':'Maryna Coazt ialah pelayan sokongan bagi setiap projek di bawah Maryna Coazt Development Project (MCDP), sebuah organisasi yang hadir di Discord dan GitHub.',
    'Maryna Coazt is the support community for every project under Maryna Coazt Development Project.':'Maryna Coazt ialah komuniti sokongan bagi setiap projek di bawah Maryna Coazt Development Project.',
    'MCDP is not limited to a Discord community. It is also an organization on GitHub, where our projects and development work are organized. The Discord server brings people together to support our work, contribute ideas and participate in community activities.':'MCDP bukan sekadar komuniti Discord. Ia juga merupakan organisasi di GitHub, tempat projek dan kerja pembangunan kami disusun. Pelayan Discord menghimpunkan orang ramai untuk menyokong kerja kami, menyumbang idea dan menyertai aktiviti komuniti.',
    'A team that develops and creates games for websites and Roblox Studio.':'Pasukan yang membangunkan dan menghasilkan permainan untuk laman web dan Roblox Studio.',
    'A team that manages website operations, support and related website services.':'Pasukan yang mengurus operasi laman web, sokongan dan perkhidmatan berkaitan laman web.',
    'A team that develops and manages the bot used to support our Discord server.':'Pasukan yang membangunkan dan mengurus bot untuk menyokong pelayan Discord kami.',
    'Ways to':'Cara untuk','contribute.':'menyumbang.','Community events':'Acara komuniti','Take part in community activities, project events and giveaways.':'Sertai aktiviti komuniti, acara projek dan pemberian hadiah.',
    'Staff & collaboration':'Pengambilan kakitangan & kerjasama','Follow staff recruitment opportunities and collaboration availability.':'Ikuti peluang pengambilan kakitangan dan ketersediaan kerjasama.',
    'Council enrollment':'Penyertaan Majlis','Participate in Council enrollment, discussions and decisions about upcoming agendas and updates.':'Sertai penyertaan Majlis, perbincangan dan keputusan berkaitan agenda serta kemas kini akan datang.',
    'Ideas & suggestions':'Idea & cadangan','Support our projects by sharing ideas and suggestions for improvement.':'Sokong projek kami dengan berkongsi idea dan cadangan penambahbaikan.',
    'A respectful place to':'Tempat yang saling menghormati untuk','participate.':'mengambil bahagian.','Be civil and respectful':'Bersopan dan saling menghormati',
    'Disagree respectfully. Discuss ideas rather than attacking people. Harassment, hate speech and threats are not permitted in text, voice or direct messages.':'Berbeza pendapat secara hormat. Bincangkan idea dan bukannya menyerang individu. Gangguan, ucapan kebencian dan ugutan tidak dibenarkan dalam teks, suara atau mesej langsung.',
    'Keep sensitive topics out':'Elakkan topik sensitif','Religious, faith-related and political discussions or activities are not permitted in the server.':'Perbincangan atau aktiviti berkaitan agama, kepercayaan dan politik tidak dibenarkan dalam pelayan ini.',
    'No NSFW association or sharing':'Jangan berkongsi kandungan NSFW','NSFW content sharing is not tolerated in any form.':'Perkongsian kandungan NSFW tidak diterima dalam apa jua bentuk.',
    'Use the proper report channels':'Gunakan saluran laporan yang betul','Submit problems through a Report Centre support ticket. If you disagree with a moderation decision, submit a Staff Complaint privately and follow moderator directions.':'Hantar masalah melalui tiket sokongan Pusat Laporan. Jika anda tidak bersetuju dengan keputusan moderasi, hantar Aduan Kakitangan secara peribadi dan ikuti arahan moderator.',
    'Search the organizational chart and departments':'Cari carta organisasi dan jabatan','Select any branch to explore its positions, teams and assigned personnel. Use the search field to find a role or department.':'Pilih mana-mana cabang untuk meneroka jawatan, pasukan dan kakitangan yang ditugaskan. Gunakan ruangan carian untuk mencari peranan atau jabatan.',
    'Position currently unassigned.':'Jawatan ini masih belum diisi.','Leadership and management roles':'Peranan kepimpinan dan pengurusan','Teams and assigned members':'Pasukan dan ahli yang ditugaskan','These standards apply to text channels, voice channels and direct messages connected to the community.':'Piawaian ini terpakai pada saluran teks, suara dan mesej langsung yang berkaitan dengan komuniti.',
    'Community Statistics':'Statistik Komuniti','Community Leaderboard':'Papan Pendahulu Komuniti','Featured Quests':'Misi Pilihan','Community Intelligence':'Analisis Komuniti','Live data connection pending':'Sambungan data langsung belum tersedia',
    'Personalize how the MCDP website works on this device. Your choices are saved in this browser.':'Peribadikan cara laman web MCDP berfungsi pada peranti ini. Pilihan anda disimpan dalam pelayar ini.',
    'Select your preferred website language. Your choice is saved automatically on this device.':'Pilih bahasa laman web pilihan anda. Pilihan anda disimpan secara automatik pada peranti ini.',
    'Your selection is saved automatically.':'Pilihan anda disimpan secara automatik.','Not configured yet':'Belum dikonfigurasikan','Settings coming later':'Tetapan akan tersedia kemudian'
  });

  $('[data-i18n]').forEach(el => { if(!el.dataset.english) el.dataset.english = el.innerHTML; });

  // Complete Bahasa Melayu coverage for public pages, settings, footer and controls.
  Object.assign(textTranslations, {
    'MARYNA COAZT':'MARYNA COAZT','DEVELOPMENT PROJECT':'PROJEK PEMBANGUNAN',
    'Official website of Maryna Coazt Development Project':'Laman web rasmi Maryna Coazt Development Project',
    'Maryna Coazt is the support community for every project under Maryna Coazt Development Project (MCDP), which operates as both a Discord community and a GitHub organization.':'Maryna Coazt ialah komuniti sokongan bagi setiap projek di bawah Maryna Coazt Development Project (MCDP), yang beroperasi sebagai komuniti Discord dan organisasi GitHub.',
    'Explore MCDP':'Terokai MCDP','Organization':'Organisasi','Official platforms':'Platform rasmi',
    'Home':'Utama','About Us':'Mengenai Kami','Our History':'Sejarah Kami','Discord Server':'Pelayan Discord','Development':'Pembangunan','Settings':'Tetapan',
    'Join Maryna Coazt ↗':'Sertai Maryna Coazt ↗','Official Discord ↗':'Discord Rasmi ↗','GitHub Organization ↗':'Organisasi GitHub ↗',
    'Visit GitHub Organization ↗':'Lawati Organisasi GitHub ↗','Explore our organizational structure ↗':'Terokai struktur organisasi kami ↗',
    'One project.':'Satu projek.','Many possibilities.':'Pelbagai kemungkinan.','People behind':'Individu di sebalik','MCDP.':'MCDP.',
    'Meet the leadership team supporting the organization.':'Kenali pasukan kepimpinan yang menyokong organisasi ini.',
    'Explore our organizational structure ↗':'Terokai struktur organisasi kami ↗',
    'The support server for every project under Maryna Coazt Development Project — a place for community interaction, gaming and development support.':'Pelayan sokongan bagi setiap projek di bawah Maryna Coazt Development Project — ruang untuk interaksi komuniti, permainan dan sokongan pembangunan.',
    'A place to support,':'Tempat untuk menyokong,','participate and contribute.':'menyertai dan menyumbang.',
    'Join to support MCDP or take a more active role in the development of our projects.':'Sertai untuk menyokong MCDP atau memainkan peranan yang lebih aktif dalam pembangunan projek kami.',
    'Community events':'Acara komuniti','Contribute to community activities, project events and giveaways.':'Sumbang kepada aktiviti komuniti, acara projek dan pemberian hadiah.',
    'Recruitment & collaboration':'Pengambilan ahli & kerjasama','Find information about staff recruitment and collaboration availability.':'Dapatkan maklumat tentang pengambilan kakitangan dan peluang kerjasama.',
    'Council enrollment':'Penyertaan Majlis','Participate in Council enrollment, discussions and decisions about future agendas and updates.':'Sertai proses penyertaan Majlis, perbincangan dan keputusan berkaitan agenda serta kemas kini akan datang.',
    'Ideas & suggestions':'Idea & cadangan','Share ideas and suggestions to help improve our projects.':'Kongsikan idea dan cadangan untuk membantu menambah baik projek kami.',
    'An overview of the MCDP community structure and the teams supporting its projects.':'Gambaran keseluruhan struktur komuniti MCDP dan pasukan yang menyokong projeknya.',
    'Search positions, departments or people...':'Cari jawatan, jabatan atau individu...',
    'Search the organizational chart and departments':'Cari carta organisasi dan jabatan',
    'Select any branch to explore its positions, teams and assigned personnel. Use the search field to find a role or department.':'Pilih mana-mana cabang untuk meneroka jawatan, pasukan dan anggota yang ditugaskan. Gunakan ruangan carian untuk mencari peranan atau jabatan.',
    'MANAGEMENT':'PENGURUSAN','LEADERSHIP & MANAGEMENT':'KEPIMPINAN & PENGURUSAN','OPERATIONAL DEPARTMENTS':'JABATAN OPERASI',
    'Founder':'Pengasas','Owner':'Pemilik','Co-Owner':'Pemilik Bersama','Supervisor':'Penyelia','HR Manager':'Pengurus Sumber Manusia',
    'Head Mod':'Ketua Moderator','Senior Mod':'Moderator Kanan','Junior Mod':'Moderator Junior',
    'DEVELOPMENT':'PEMBANGUNAN','MODERATION':'MODERASI','ENTERTAINMENT':'HIBURAN',
    'Ideas into':'Idea menjadi','projects.':'projek.','Our development':'Pasukan pembangunan','teams.':'kami.',
    'Our development work is organised into three divisions, each with its own focus and responsibilities.':'Kerja pembangunan kami dibahagikan kepada tiga bahagian, setiap satunya mempunyai fokus dan tanggungjawab tersendiri.',
    'Each division contributes a different capability to the wider MCDP organization.':'Setiap bahagian menyumbang keupayaan yang berbeza kepada organisasi MCDP secara keseluruhan.',
    'Three specialist':'Tiga bahagian','divisions.':'khusus.',
    'A team that develops and creates games for websites and Roblox Studio.':'Pasukan yang membangunkan dan menghasilkan permainan untuk laman web dan Roblox Studio.',
    'A team that manages website operations, support and related website services.':'Pasukan yang mengurus operasi laman web, sokongan dan perkhidmatan berkaitan laman web.',
    'A team that develops and manages the bot used to support our Discord server.':'Pasukan yang membangunkan dan mengurus bot untuk menyokong pelayan Discord kami.',
    'INTERACTION PRODUCTION':'PRODUKSI INTERAKTIF','WEBSITE OPERATION':'OPERASI LAMAN WEB','DISCORD AUTOMATION':'AUTOMASI DISCORD',
    'DEVELOPMENT TEAM':'PASUKAN PEMBANGUNAN','Manager':'Pengurus','Scripter':'Pengatur cara','Builder':'Pembina',
    'The history of':'Sejarah','Maryna Coazt.':'Maryna Coazt.',
    'A RECORD OF OUR EVOLUTION':'REKOD PERKEMBANGAN KAMI',
    'One community. Multiple identities. One evolving vision. Explore the milestones, transitions and decisions that shaped Maryna Coazt and the Maryna Coazt Development Project.':'Satu komuniti. Pelbagai identiti. Satu visi yang terus berkembang. Terokai pencapaian, peralihan dan keputusan yang membentuk Maryna Coazt serta Maryna Coazt Development Project.',
    'Explore the timeline':'Terokai garis masa','Discover MCDP':'Kenali MCDP','FOUNDATION':'ASAS PENUBUHAN','ARCHIVE SCOPE':'SKOP ARKIB','ARCHIVE':'ARKIB',
    'The history of Maryna Coazt and the Maryna Coazt Development Project (MCDP) is a story of rapid community building, organizational experiments, security-focused partnerships and evolving identity.':'Sejarah Maryna Coazt dan Maryna Coazt Development Project (MCDP) ialah kisah pembinaan komuniti yang pesat, percubaan organisasi, kerjasama berfokuskan keselamatan dan identiti yang terus berkembang.',
    'The history of Maryna Coazt and the Maryna Coazt Development Project (MCDP) is a story of rapid community building, organizational experiments, security-focused partnerships and evolving identity.':'Sejarah Maryna Coazt dan Maryna Coazt Development Project (MCDP) ialah kisah pembinaan komuniti yang pesat, percubaan organisasi, kerjasama berfokuskan keselamatan dan identiti yang terus berkembang.',
    'General Preferences':'Keutamaan Umum','Personalize how the MCDP website works on this device. Your choices are saved in this browser.':'Peribadikan cara laman web MCDP berfungsi pada peranti ini. Pilihan anda disimpan dalam pelayar ini.',
    'Choose the language used across the website.':'Pilih bahasa yang digunakan di seluruh laman web.','Choose your preferred website language.':'Pilih bahasa laman web pilihan anda.',
    'Customize the way the website looks on your device.':'Sesuaikan penampilan laman web pada peranti anda.',
    'Explore options that make the website easier to use.':'Terokai pilihan yang menjadikan laman web lebih mudah digunakan.',
    'Settings coming later':'Tetapan akan disediakan kemudian','Not configured yet':'Belum dikonfigurasikan',
    'Select your preferred website language. Your choice is saved automatically on this device.':'Pilih bahasa laman web pilihan anda. Pilihan anda disimpan secara automatik pada peranti ini.',
    'Your selection is saved automatically.':'Pilihan anda disimpan secara automatik.',
    'Language preference saved on this device.':'Pilihan bahasa telah disimpan pada peranti ini.',
    'English':'Bahasa Inggeris','Malay':'Bahasa Melayu','Hindi':'Bahasa Hindi','Arabic':'Bahasa Arab','Chinese (Simplified)':'Bahasa Cina (Ringkas)',
    'Appearance':'Penampilan','Accessibility':'Kebolehcapaian','Language':'Bahasa','General Preferences':'Keutamaan Umum',
    '← General Preferences':'← Keutamaan Umum','Back to top':'Kembali ke atas','Return home':'Kembali ke laman utama','Contact MCDP':'Hubungi MCDP',
    'Official Discord':'Discord Rasmi','Access restricted.':'Akses disekat.','Page not found.':'Halaman tidak ditemui.',
    'This resource is not available with the current access permissions. If you believe this is an error, contact the MCDP team through an official channel.':'Sumber ini tidak tersedia dengan kebenaran akses semasa. Jika anda percaya perkara ini satu kesilapan, hubungi pasukan MCDP melalui saluran rasmi.',
    'The page may have moved, been renamed, or no longer exists. Check the address or return to the MCDP homepage.':'Halaman ini mungkin telah dipindahkan, dinamakan semula atau tidak lagi wujud. Semak alamat atau kembali ke laman utama MCDP.',
    'We’ll be':'Kami akan kembali','right back.':'sebentar lagi.',
    'The website is temporarily undergoing maintenance while improvements are being applied. Please check again shortly.':'Laman web sedang menjalani penyelenggaraan sementara bagi melaksanakan penambahbaikan. Sila cuba lagi sebentar nanti.',
    'Official website of Maryna Coazt Development Project':'Laman web rasmi Maryna Coazt Development Project',
    '© Maryna Coazt Development Project':'© Maryna Coazt Development Project',
    'Loading page':'Halaman sedang dimuatkan','Open navigation menu':'Buka menu navigasi','Close navigation menu':'Tutup menu navigasi','Available languages':'Bahasa yang tersedia',
    'Search positions, departments or people...':'Cari jawatan, jabatan atau individu...',
    'Expand all':'Kembangkan semua','Collapse all':'Runtuhkan semua',
    'Explore MCDP':'Terokai MCDP','Organization':'Organisasi','Official platforms':'Platform rasmi',
    'Join our Discord ↗':'Sertai Discord kami ↗','Visit GitHub Organization ↗':'Lawati Organisasi GitHub ↗'
  });


  Object.assign(textTranslations, {
    'Discover Maryna Coazt Development Project (MCDP), its development divisions, leadership team, project history and official Discord community.':'Kenali Maryna Coazt Development Project (MCDP), bahagian pembangunan, pasukan kepimpinan, sejarah projek dan komuniti Discord rasminya.',
    'Learn about Maryna Coazt Development Project, its Discord support community, GitHub organization and three development divisions.':'Ketahui tentang Maryna Coazt Development Project, komuniti sokongan Discord, organisasi GitHub dan tiga bahagian pembangunannya.',
    'The history of Maryna Coazt and the Maryna Coazt Development Project, from its 2026 community foundations through the ChillHub era and MCDP restructuring.':'Sejarah Maryna Coazt dan Maryna Coazt Development Project, daripada asas komuniti pada tahun 2026, era ChillHub hingga penstrukturan semula MCDP.',
    'Join Maryna Coazt, the official support community for every project under Maryna Coazt Development Project (MCDP). Read our community standards and explore our divisions.':'Sertai Maryna Coazt, komuniti sokongan rasmi bagi setiap projek di bawah Maryna Coazt Development Project (MCDP). Baca piawaian komuniti dan terokai bahagian kami.',
    'Explore the digital development work of Maryna Coazt Development Project (MCDP), including website development, game projects and bot development.':'Terokai kerja pembangunan digital Maryna Coazt Development Project (MCDP), termasuk pembangunan laman web, projek permainan dan pembangunan bot.',
    'Manage language, appearance and accessibility preferences for the MCDP website.':'Urus keutamaan bahasa, penampilan dan kebolehcapaian untuk laman web MCDP.',
    'Choose your preferred language for the MCDP website.':'Pilih bahasa pilihan anda untuk laman web MCDP.',
    'Customize the visual presentation of the MCDP website when these settings are defined.':'Sesuaikan paparan visual laman web MCDP apabila tetapan ini tersedia.',
    'Explore accessibility options when the available controls are defined.':'Terokai pilihan kebolehcapaian apabila kawalan yang tersedia ditetapkan.'
  });


  Object.assign(textTranslations, {
    'MARYNA COAZT DEVELOPMENT PROJECT':'MARYNA COAZT DEVELOPMENT PROJECT',
    'Maryna Coazt is the support community for every project under MCDP — connecting people, ideas and development across our Discord server and GitHub organization.':'Maryna Coazt ialah komuniti sokongan bagi setiap projek di bawah MCDP — menghubungkan individu, idea dan pembangunan melalui pelayan Discord serta organisasi GitHub kami.',
    'COMMUNITY · DEVELOPMENT · COLLABORATION':'KOMUNITI · PEMBANGUNAN · KERJASAMA',
    'Each MCDP division has a distinct role in creating, operating and supporting our projects.':'Setiap bahagian MCDP mempunyai peranan tersendiri dalam mencipta, mengendalikan dan menyokong projek kami.',
    'Develops and creates games for the web and Roblox Studio.':'Membangunkan dan menghasilkan permainan untuk web dan Roblox Studio.',
    'From community roots to':'Daripada asal-usul komuniti kepada',
    'The three community identities that shaped Maryna Coazt.':'Tiga identiti komuniti yang membentuk Maryna Coazt.',
    'DISSOLVED · 1 OCTOBER 2026':'DIBUBARKAN · 1 OKTOBER 2026',
    'An earlier friendship community, later dissolved after unwanted activity.':'Komuniti persahabatan terdahulu yang kemudiannya dibubarkan selepas berlakunya aktiviti yang tidak diingini.',
    'A temporary successor community following ChillHub\'s dissolution.':'Komuniti pengganti sementara selepas pembubaran ChillHub.',
    'The current support community for members and MCDP projects.':'Komuniti sokongan semasa untuk ahli dan projek MCDP.',
    'Explore the full history ↗':'Terokai sejarah penuh ↗',
    'Our identity and purpose':'Identiti dan tujuan kami','Our divisions and teams':'Bahagian dan pasukan kami',
    'Milestones and records':'Pencapaian dan rekod','Organization and community':'Organisasi dan komuniti',
    'Development divisions':'Bahagian pembangunan',
    'Maryna Coazt Interaction Production':'Maryna Coazt Produksi Interaktif',
    'Maryna Coazt Website Operation':'Maryna Coazt Operasi Laman Web',
    'Maryna Coazt Discord Automation':'Maryna Coazt Automasi Discord',
    '03 / COMMUNITY PARTICIPATION':'03 / PENYERTAAN KOMUNITI',
    '04 / OUR COMMUNITY STANDARDS':'04 / PIAWAIAN KOMUNITI KAMI',
    'Read the community rules ↗':'Baca peraturan komuniti ↗',
    'MCDP / HISTORICAL ARCHIVE':'MCDP / ARKIB SEJARAH',
    'The history of Maryna Coazt and the Maryna Coazt Development Project (MCDP) is a story of rapid community building, organizational experiments, security-focused partnerships and evolving identities throughout 2026. What began as a community foundation grew through the ChillHub era, before returning to Maryna Coazt as the official support hub for MCDP.':'Sejarah Maryna Coazt dan Maryna Coazt Development Project (MCDP) ialah kisah pembinaan komuniti yang pesat, percubaan organisasi, kerjasama berfokuskan keselamatan dan identiti yang berkembang sepanjang tahun 2026. Bermula sebagai asas komuniti, ia berkembang melalui era ChillHub sebelum kembali kepada Maryna Coazt sebagai pusat sokongan rasmi MCDP.',
    '02 / IDENTITY ARCHIVE':'02 / ARKIB IDENTITI',
    'Each name represents a distinct chapter in the community\'s development. Explore the role, operating period and transition associated with each identity.':'Setiap nama mewakili bab yang tersendiri dalam perkembangan komuniti. Terokai peranan, tempoh operasi dan peralihan yang berkaitan dengan setiap identiti.',
    'Early foundation · Returned in late 2026':'Asas awal · Kembali pada penghujung 2026',
    'The original community identity and the public-facing support community later re-established as the home for MCDP members, social interaction and gaming.':'Identiti komuniti asal dan komuniti sokongan untuk orang ramai yang kemudiannya diwujudkan semula sebagai tempat ahli MCDP berinteraksi dan bermain.',
    '02 / ORGANIZATIONAL ERA':'02 / ERA ORGANISASI',
    'February – 1 October 2026':'Februari – 1 Oktober 2026',
    'An evolving community era shaped by early server collaborations, the April SecEra reformation, societies, moderation programmes, community systems and the ChillHubWeb project.':'Era komuniti yang berkembang melalui kerjasama pelayan awal, pembaharuan SecEra pada bulan April, persatuan, program moderasi, sistem komuniti dan projek ChillHubWeb.',
    'Explore the ChillHub era':'Terokai era ChillHub',
    'October – December 2026':'Oktober – Disember 2026',
    'The temporary successor community following ChillHub\'s dissolution, serving as a bridge while leadership prepared the next identity and structure.':'Komuniti pengganti sementara selepas pembubaran ChillHub, sebagai penghubung sementara pihak kepimpinan menyediakan identiti dan struktur seterusnya.',
    '04 / DEVELOPMENT PROJECT':'04 / PROJEK PEMBANGUNAN',
    'The wider development organization coordinating its Council and specialized divisions: MCIP, MCWO and MCDA.':'Organisasi pembangunan yang lebih luas, menyelaraskan Majlis dan bahagian khususnya: MCIP, MCWO dan MCDA.',
    'Discover the organization':'Kenali organisasi',
    'Maryna Coazt and MCDP are related but distinct: Maryna Coazt is the community identity; MCDP is the wider development organization. The current Maryna Coazt logo is used for both cards pending a separate community mark.':'Maryna Coazt dan MCDP saling berkaitan tetapi berbeza: Maryna Coazt ialah identiti komuniti; MCDP ialah organisasi pembangunan yang lebih luas. Logo Maryna Coazt semasa digunakan pada kedua-dua kad sementara menunggu logo komuniti yang berasingan.',
    'Governance & leadership':'Tadbir urus & kepimpinan','Community & events':'Komuniti & acara',
    'Projects & development':'Projek & pembangunan','Identity & transitions':'Identiti & peralihan',
    'Showing all 30 recorded milestones.':'Memaparkan kesemua 30 pencapaian yang direkodkan.',
    'SELECT A MILESTONE TO JUMP THROUGH THE RECORD':'PILIH PENCAPAIAN UNTUK MELIHAT REKOD',
    'Explore this milestone':'Terokai pencapaian ini','Explore this milestone & view evidence':'Terokai pencapaian ini & lihat bukti',
    '13 February 2026 · 9:07 AM · founding':'13 Februari 2026 · 9:07 pagi · penubuhan',
    'Server Creation & Early Foundations':'Penciptaan Pelayan & Asas Awal',
    'The Discord server was created at 9:07 a.m., as recorded on Discadia. This established the early foundation associated with Alti and the identities 1ts_alticraft, Alticraft and 1ts_alexander. Public directory snapshots later preserved records of the community\'s reach, including an approximate historical footprint of 178 members.':'Pelayan Discord dicipta pada jam 9:07 pagi seperti yang direkodkan di Discadia. Ini membentuk asas awal yang dikaitkan dengan Alti serta identiti 1ts_alticraft, Alticraft dan 1ts_alexander. Rekod direktori awam kemudiannya menyimpan maklumat capaian komuniti, termasuk anggaran sejarah seramai 178 ahli.',
    'Monday, 16 February 2026 · collaboration':'Isnin, 16 Februari 2026 · kerjasama',
    'Minecraft Collaboration with Outlast Network SMP':'Kerjasama Minecraft dengan Outlast Network SMP',
    'ChillHub began its documented Minecraft collaboration with Outlast Network SMP, establishing an early cross-community relationship.':'ChillHub memulakan kerjasama Minecraft yang direkodkan dengan Outlast Network SMP, sekali gus membentuk hubungan awal antara komuniti.',
    'Wednesday, 18 February 2026 · community announcement':'Rabu, 18 Februari 2026 · pengumuman komuniti',
    'ChillHub published a community announcement for Ramadan, marking the occasion for its members.':'ChillHub menerbitkan pengumuman komuniti sempena Ramadan untuk ahli-ahlinya.',
    'Monday, 23 February 2026 · collaboration':'Isnin, 23 Februari 2026 · kerjasama',
    'Server Collaboration with RS Clan Gaming':'Kerjasama Pelayan dengan RS Clan Gaming',
    'ChillHub established a server collaboration with RS Clan Gaming, expanding its external community relationships.':'ChillHub menjalin kerjasama pelayan dengan RS Clan Gaming, memperluas hubungan dengan komuniti luar.',
    'Saturday, 28 February 2026 · expanded partnership':'Sabtu, 28 Februari 2026 · peluasan kerjasama',
    'Enhanced Collaboration with Outlast Network SMP':'Kerjasama Dipertingkat dengan Outlast Network SMP',
    'The existing Outlast Network SMP partnership was expanded through an enhanced collaboration.':'Kerjasama sedia ada dengan Outlast Network SMP diperluas melalui kerjasama yang dipertingkat.',
    'Thursday, 5 March 2026 · society formation':'Khamis, 5 Mac 2026 · penubuhan persatuan',
    'Minecraft Society Established':'Persatuan Minecraft Ditubuhkan',
    'A dedicated Minecraft Society was established specifically to support the Outlast Network SMP collaboration and its related activities.':'Persatuan Minecraft khusus ditubuhkan untuk menyokong kerjasama Outlast Network SMP dan aktiviti yang berkaitan.',
    'Wednesday, 11 March 2026 · moderation cooperation':'Rabu, 11 Mac 2026 · kerjasama moderasi',
    'Moderation Collaboration with RS Clan Gaming':'Kerjasama Moderasi dengan RS Clan Gaming',
    'The RS Clan Gaming relationship expanded to include moderation cooperation between the communities.':'Hubungan dengan RS Clan Gaming diperluas untuk merangkumi kerjasama moderasi antara komuniti.',
    'Friday, 17 April 2026 · organizational reformation':'Jumaat, 17 April 2026 · pembaharuan organisasi',
    'ChillHub SecEra 2026 Reformed':'ChillHub SecEra 2026 Diperbaharui',
    'ChillHub SecEra underwent a major reformation and introduced a new society and engagement framework. The societies were Gaming Society (Minecraft, Roblox and Among Us), Academy Society (Chess, STEM and Debate), and AltiFans Society (YouTube and TikTok community interaction). The engagement framework separated cross-server competitions and collaborations into Programmes, society-based activities and highlights into Events, and informal member participation into Activities.':'ChillHub SecEra melalui pembaharuan besar dengan memperkenalkan rangka persatuan dan penglibatan yang baharu. Persatuan tersebut ialah Persatuan Permainan (Minecraft, Roblox dan Among Us), Persatuan Akademi (Catur, STEM dan Debat), serta Persatuan AltiFans (interaksi komuniti YouTube dan TikTok). Rangka penglibatan membahagikan pertandingan dan kerjasama antara pelayan kepada Program, aktiviti serta sorotan persatuan kepada Acara, dan penyertaan ahli secara tidak formal kepada Aktiviti.',
    'Sunday, 19 April 2026 · moderation structure':'Ahad, 19 April 2026 · struktur moderasi',
    'Moderator Recruitment & Hierarchy Introduction':'Pengambilan Moderator & Pengenalan Hierarki',
    'Moderator recruitment was announced alongside a defined moderation hierarchy: HMOD, SMOD, MOD and TMOD.':'Pengambilan moderator diumumkan bersama hierarki moderasi yang ditetapkan: HMOD, SMOD, MOD dan TMOD.',
    'Thursday, 23 April 2026 · community recognition':'Khamis, 23 April 2026 · penghargaan komuniti',
    'Outlast Network SMP Collaboration Appreciation':'Penghargaan Kerjasama Outlast Network SMP',
    'ChillHub published an appreciation notice recognizing Outlast Network SMP\'s contribution, which was credited with approximately 10% of the server\'s growth.':'ChillHub menerbitkan notis penghargaan atas sumbangan Outlast Network SMP, yang dikaitkan dengan kira-kira 10% pertumbuhan pelayan.',
    'Sunday, 26 April 2026 · security response':'Ahad, 26 April 2026 · tindak balas keselamatan',
    'Lockdown & Chatter Bot Security Awareness':'Sekatan Pelayan & Kesedaran Keselamatan Chatter Bot',
    'A lockdown and security-awareness notice was issued after a compromised account was involved in a breach affecting Chatter Bot. The notice alerted members to the incident and the resulting precautions.':'Notis sekatan pelayan dan kesedaran keselamatan dikeluarkan selepas akaun yang terjejas terlibat dalam pencerobohan yang menjejaskan Chatter Bot. Notis tersebut memaklumkan ahli tentang insiden dan langkah berjaga-jaga yang perlu diambil.',
    'Tuesday, 28 April 2026 · committee formation':'Selasa, 28 April 2026 · penubuhan jawatankuasa',
    'Anime Art Committee Established':'Jawatankuasa Seni Anime Ditubuhkan',
    'The Anime Art Committee was established under the leadership of Casting.':'Jawatankuasa Seni Anime ditubuhkan di bawah kepimpinan Casting.',
    'Thursday, 30 April 2026 · society restructuring':'Khamis, 30 April 2026 · penstrukturan semula persatuan',
    'Anime Art Society Restructured into Art Academy Society':'Persatuan Seni Anime Disusun Semula menjadi Persatuan Akademi Seni',
    'An announcement confirmed the restructuring of Anime Art Society into Art Academy Society, led by the Art Academy Committee.':'Pengumuman mengesahkan penstrukturan semula Persatuan Seni Anime kepada Persatuan Akademi Seni, yang dipimpin oleh Jawatankuasa Akademi Seni.',
    'Monday, 11 May 2026 · society expansion':'Isnin, 11 Mei 2026 · peluasan persatuan',
    'ChillHubSMP Established':'ChillHubSMP Ditubuhkan',
    'ChillHubSMP was established as an additional community initiative.':'ChillHubSMP ditubuhkan sebagai inisiatif komuniti tambahan.',
    'Sunday, 14 June 2026 · security awareness':'Ahad, 14 Jun 2026 · kesedaran keselamatan',
    'MrBeast Crypto Scam Awareness':'Kesedaran Penipuan Kripto MrBeast',
    'ChillHub shared a scam-awareness notice concerning a MrBeast-themed cryptocurrency scam circulated through a compromised account.':'ChillHub berkongsi notis kesedaran penipuan berkaitan penipuan mata wang kripto bertemakan MrBeast yang disebarkan melalui akaun yang terjejas.',
    'Wednesday, 17 June 2026 · community celebration':'Rabu, 17 Jun 2026 · sambutan komuniti',
    'Islamic New Year 1448H Celebration':'Sambutan Tahun Baharu Islam 1448H',
    'The community marked the beginning of 1448H with an Islamic New Year celebration.':'Komuniti menyambut permulaan 1448H dengan sambutan Tahun Baharu Islam.',
    'Monday, 6 July 2026 · digital development':'Isnin, 6 Julai 2026 · pembangunan digital',
    'ChillHubWeb Project Established':'Projek ChillHubWeb Ditubuhkan',
    'The ChillHubWeb project was established as a digital platform for the community. Its planned features brought together Rules, Policies and Guidelines, announcements, WhatsApp channel links and browser-based mini-games. The project was developed under the ChillHub development function.':'Projek ChillHubWeb ditubuhkan sebagai platform digital untuk komuniti. Ciri yang dirancang menghimpunkan Peraturan, Dasar dan Garis Panduan, pengumuman, pautan saluran WhatsApp serta permainan mini berasaskan pelayar. Projek ini dibangunkan di bawah fungsi pembangunan ChillHub.',
    'Monday, 10 August 2026 · management discussions':'Isnin, 10 Ogos 2026 · perbincangan pengurusan',
    'ChillHub SecEra Development Discussions':'Perbincangan Pembangunan ChillHub SecEra',
    'The ChillHub Management Team held development discussions concerning the direction and continued development of ChillHub SecEra.':'Pasukan Pengurusan ChillHub mengadakan perbincangan pembangunan berkaitan hala tuju dan pembangunan berterusan ChillHub SecEra.',
    'Tuesday, 11 August 2026 · cooperation':'Selasa, 11 Ogos 2026 · kerjasama',
    'Cooperation with Phantom Hangout':'Kerjasama dengan Phantom Hangout',
    'Explore this milestone & view evidence':'Terokai pencapaian ini & lihat bukti',
    'Original cooperation agreement · 11 August 2026 ·':'Perjanjian kerjasama asal · 11 Ogos 2026 ·',
    'On 11 August 2026, ChillHub Community formalized server and moderation cooperation with Phantom Hangout. The agreement records the commitment to assist one another with serious violations, raids, scams, security threats and other major incidents when necessary. The document identifies phantom021668 as the owner representative and records authorization by 1ts_alexander and approval by the ChillHub Management Team (CMaT).':'Pada 11 Ogos 2026, ChillHub Community memformalkan kerjasama pelayan dan moderasi dengan Phantom Hangout. Perjanjian tersebut merekodkan komitmen untuk saling membantu dalam menangani pelanggaran serius, serangan, penipuan, ancaman keselamatan dan insiden besar lain apabila diperlukan. Dokumen itu mengenal pasti phantom021668 sebagai wakil pemilik serta merekodkan kebenaran oleh 1ts_alexander dan kelulusan Pasukan Pengurusan ChillHub (CMaT).',
    'Saturday, 15 August 2026 · organizational change':'Sabtu, 15 Ogos 2026 · perubahan organisasi',
    'Chess Academy Dissolved':'Akademi Catur Dibubarkan',
    'The Chess Academy was dissolved as part of changes to the Academy structure.':'Akademi Catur dibubarkan sebagai sebahagian daripada perubahan struktur Akademi.',
    'Cooperation with The Heavenly Empire':'Kerjasama dengan The Heavenly Empire',
    'Original cooperation agreement · 15 August 2026 ·':'Perjanjian kerjasama asal · 15 Ogos 2026 ·',
    'On 15 August 2026, ChillHub Community formalized server and moderation cooperation with The Heavenly Empire. The agreement records the commitment to assist one another with serious violations, raids, scams, security threats and other major incidents when necessary. The document identifies heavenlyguy1 as the owner representative and records authorization by 1ts_alexander and approval by the ChillHub Management Team (CMaT).':'Pada 15 Ogos 2026, ChillHub Community memformalkan kerjasama pelayan dan moderasi dengan The Heavenly Empire. Perjanjian tersebut merekodkan komitmen untuk saling membantu dalam menangani pelanggaran serius, serangan, penipuan, ancaman keselamatan dan insiden besar lain apabila diperlukan. Dokumen itu mengenal pasti heavenlyguy1 sebagai wakil pemilik serta merekodkan kebenaran oleh 1ts_alexander dan kelulusan Pasukan Pengurusan ChillHub (CMaT).',
    'Thursday, 27 August 2026 · community programme':'Khamis, 27 Ogos 2026 · program komuniti',
    'Booster Programme Introduced':'Program Booster Diperkenalkan',
    'The Booster Programme was introduced to recognize and provide benefits for community boosters.':'Program Booster diperkenalkan untuk mengiktiraf dan memberikan manfaat kepada penyokong komuniti.',
    'Sunday, 30 August 2026 · national celebration':'Ahad, 30 Ogos 2026 · sambutan kebangsaan',
    'Malaysia Independence Day Celebration':'Sambutan Hari Kemerdekaan Malaysia',
    'ChillHub hosted a celebration marking Malaysia\'s Independence Day.':'ChillHub menganjurkan sambutan sempena Hari Kemerdekaan Malaysia.',
    'Monday, 31 August 2026 · economy system':'Isnin, 31 Ogos 2026 · sistem ekonomi',
    'ChillHub Economy Introduced':'Ekonomi ChillHub Diperkenalkan',
    'The ChillHub economy system was introduced, creating an additional layer of community engagement and progression.':'Sistem ekonomi ChillHub diperkenalkan, mewujudkan lapisan tambahan untuk penglibatan dan kemajuan komuniti.',
    'Sunday, 6 September 2026 · organizational restructuring':'Ahad, 6 September 2026 · penstrukturan semula organisasi',
    'Community Override: Society Dissolutions':'Arahan Komuniti: Pembubaran Persatuan',
    'A Community Override resulted in the dissolution of Gaming Academy Society and Art Academy Society. This entry records the societies explicitly identified in the announcement; it does not assume that every committee or team was dissolved.':'Arahan Komuniti menyebabkan pembubaran Persatuan Akademi Permainan dan Persatuan Akademi Seni. Entri ini merekodkan persatuan yang dinyatakan secara jelas dalam pengumuman; ia tidak menganggap bahawa setiap jawatankuasa atau pasukan turut dibubarkan.',
    'Friday, 18 September 2026 · moderation development':'Jumaat, 18 September 2026 · pembangunan moderasi',
    'CMoT Public Training Programme':'Program Latihan Awam CMoT',
    'The ChillHub Moderation Team (CMoT) conducted a public training programme as part of its moderation and community-safety activities.':'Pasukan Moderasi ChillHub (CMoT) menjalankan program latihan awam sebagai sebahagian daripada aktiviti moderasi dan keselamatan komuniti.',
    '1 October 2026 · 10:00 PM (UTC+8) · dissolution':'1 Oktober 2026 · 10:00 malam (UTC+8) · pembubaran',
    'ChillHub Community Dissolved':'ChillHub Community Dibubarkan',
    'ChillHub Community was formally dissolved after its name became associated with unwanted activity. Leadership announced Astryne Odyssey as a temporary successor community during the transition. This marked the end of the ChillHub identity.':'ChillHub Community dibubarkan secara rasmi selepas namanya dikaitkan dengan aktiviti yang tidak diingini. Pihak kepimpinan mengumumkan Astryne Odyssey sebagai komuniti pengganti sementara sepanjang peralihan. Ini menandakan berakhirnya identiti ChillHub.',
    'October–December 2026 · temporary successor':'Oktober–Disember 2026 · pengganti sementara',
    'Astryne Odyssey served as the temporary successor to ChillHub Community while leadership prepared the next identity and organizational direction. Its estimated official dissolution time was 10:00 PM (UTC+8) on Friday, 11 December 2026.':'Astryne Odyssey berfungsi sebagai pengganti sementara ChillHub Community sementara pihak kepimpinan menyediakan identiti dan hala tuju organisasi seterusnya. Anggaran masa pembubarannya secara rasmi ialah 10:00 malam (UTC+8), Jumaat, 11 Disember 2026.',
    'Late 2026 · community identity':'Penghujung 2026 · identiti komuniti',
    'Return to Maryna Coazt':'Kembali kepada Maryna Coazt',
    'The community transitioned back to Maryna Coazt as the official support hub for the Maryna Coazt Development Project (MCDP), combining social interaction and gaming with support for the wider project\'s development work.':'Komuniti kembali kepada Maryna Coazt sebagai pusat sokongan rasmi Maryna Coazt Development Project (MCDP), menggabungkan interaksi sosial dan permainan dengan sokongan terhadap kerja pembangunan projek yang lebih luas.',
    'Late 2026 · organizational restructuring':'Penghujung 2026 · penstrukturan semula organisasi',
    'MCDP Council & Specialized Divisions':'Majlis MCDP & Bahagian Khusus',
    'The MCDP Council was documented as comprising Alti, Unbreakilo, Subaru and RayGaming. Project responsibilities were organized into three specialized divisions: MCIP (web and Roblox Studio games), MCWO (website operations), and MCDA (Discord bot automation).':'Majlis MCDP direkodkan terdiri daripada Alti, Unbreakilo, Subaru dan RayGaming. Tanggungjawab projek disusun kepada tiga bahagian khusus: MCIP (permainan web dan Roblox Studio), MCWO (operasi laman web) dan MCDA (automasi bot Discord).',
    'This timeline is based on historical information supplied by MCDP and the public directory records identified by its leadership. The 178-member figure is approximate. The Astryne Odyssey dissolution time was described as an estimate; directory snapshots may reflect different points in the community\'s history.':'Garis masa ini berdasarkan maklumat sejarah yang diberikan oleh MCDP dan rekod direktori awam yang dikenal pasti oleh pihak kepimpinannya. Angka 178 ahli ialah anggaran. Masa pembubaran Astryne Odyssey dinyatakan sebagai anggaran; tangkapan direktori mungkin menggambarkan tempoh yang berbeza dalam sejarah komuniti.',
    'This section is reserved for future settings. No inactive controls are displayed.':'Bahagian ini dikhaskan untuk tetapan akan datang. Tiada kawalan yang tidak aktif dipaparkan.',
    'MCDP / GENERAL PREFERENCES':'MCDP / KEUTAMAAN UMUM',
    '01 / ABOUT THE SERVER':'01 / MENGENAI PELAYAN','02 / SERVER STRUCTURE':'02 / STRUKTUR PELAYAN',
    'LEADERSHIP & MANAGEMENT':'KEPIMPINAN & PENGURUSAN',
    'Development teams create games, manage website operations and build Discord automation across MCDP.':'Pasukan pembangunan menghasilkan permainan, mengurus operasi laman web dan membangunkan automasi Discord di seluruh MCDP.',
    'MCIP — Interaction Production':'MCIP — Produksi Interaktif','Games for websites and Roblox Studio.':'Permainan untuk laman web dan Roblox Studio.',
    'Captain · Dark · Zach':'Captain · Dark · Zach',
    'MCWO — Website Operation':'MCWO — Operasi Laman Web','Manages website operations, support and other website services.':'Mengurus operasi laman web, sokongan dan perkhidmatan laman web yang lain.',
    'MCDA — Discord Automation':'MCDA — Automasi Discord','Develops and manages the Discord server bot.':'Membangunkan dan mengurus bot pelayan Discord.',
    'The official founder of Maryna Coazt Development Project and all the entities established under it.':'Pengasas rasmi Maryna Coazt Development Project dan semua entiti yang ditubuhkan di bawahnya.',
    'MCIP develops and creates games for websites and Roblox Studio.':'MCIP membangunkan dan menghasilkan permainan untuk laman web dan Roblox Studio.',
    'MCWO manages website operations, support and related services.':'MCWO mengurus operasi laman web, sokongan dan perkhidmatan berkaitan.',
    'MCDA develops and manages the bot used by the MCDP Discord server.':'MCDA membangunkan dan mengurus bot yang digunakan oleh pelayan Discord MCDP.',
    '03 / COMMUNITY STANDARDS':'03 / PIAWAIAN KOMUNITI','BE CIVIL AND RESPECTFUL':'BERSIKAP SOPAN DAN SALING MENGHORMATI',
    'CONTROVERSIAL CONTENT':'KANDUNGAN KONTROVERSI','ARGUMENT INTERVENTION & REPORTING':'CAMPUR TANGAN PERTIKAIAN & PELAPORAN',
    '01 / DEVELOPMENT DIVISIONS':'01 / BAHAGIAN PEMBANGUNAN',
    'This section is reserved for future settings. No inactive controls are displayed.':'Bahagian ini dikhaskan untuk tetapan akan datang. Tiada kawalan yang tidak aktif dipaparkan.'
  });


  Object.assign(textTranslations, {
    'Governance & leadership':'Tadbir urus & kepimpinan','Community & events':'Komuniti & acara',
    'Projects & development':'Projek & pembangunan','Identity & transitions':'Identiti & peralihan',
    'Explore this milestone & view evidence':'Terokai pencapaian ini & lihat bukti',
    'Saturday, 15 August 2026 · cooperation':'Sabtu, 15 Ogos 2026 · kerjasama',
    '04 / THE ARCHIVE IN NUMBERS':'04 / ARKIB DALAM ANGKA',
    'A concise snapshot of the documented community and organizational record. These figures describe the archive, not necessarily current live membership or activity.':'Ringkasan rekod komuniti dan organisasi yang didokumenkan. Angka ini menerangkan kandungan arkib dan tidak semestinya menggambarkan jumlah ahli atau aktiviti semasa.',
    'Chronological entries spanning the original foundation, ChillHub era and MCDP structure.':'Entri mengikut kronologi yang merangkumi penubuhan asal, era ChillHub dan struktur MCDP.',
    'Maryna Coazt, ChillHub Community, Astryne Odyssey and MCDP.':'Maryna Coazt, ChillHub Community, Astryne Odyssey dan MCDP.',
    'ChillHub organizational groups':'Kumpulan organisasi ChillHub',
    'Four Team Authority teams and three committees documented during ChillHub SecEra.':'Empat pasukan Team Authority dan tiga jawatankuasa yang direkodkan semasa ChillHub SecEra.',
    'Alti, Unbreakilo, Subaru and RayGaming in the documented MCDP Council.':'Alti, Unbreakilo, Subaru dan RayGaming dalam Majlis MCDP yang direkodkan.',
    'Specialized divisions':'Bahagian khusus','MCIP, MCWO and MCDA coordinate distinct project responsibilities.':'MCIP, MCWO dan MCDA menyelaraskan tanggungjawab projek yang berbeza.',
    '06 / HISTORICAL SNAPSHOT':'06 / GAMBARAN SEJARAH',
    'Approximate community footprint':'Anggaran saiz komuniti',
    'A historical scale reference preserved in public directory snapshots. This is not a verified current member count.':'Rujukan skala sejarah yang disimpan dalam rekod direktori awam. Ini bukan jumlah ahli semasa yang telah disahkan.',
    'How to read these figures.':'Cara memahami angka ini.',
    'Milestone, identity, organizational-group, Council and division counts describe the documented archive. The approximately 178-member figure is an estimate from historical public directory records and may represent a different point in the community\'s history.':'Bilangan pencapaian, identiti, kumpulan organisasi, Majlis dan bahagian menerangkan arkib yang didokumenkan. Angka kira-kira 178 ahli ialah anggaran daripada rekod direktori awam bersejarah dan mungkin merujuk kepada tempoh yang berbeza dalam sejarah komuniti.',
    '05 / HISTORICAL DOCUMENTATION':'05 / DOKUMENTASI SEJARAH',
    'The archive separates published historical summaries from original evidence. Each record is classified by source type and verification status so that future additions can be traced without presenting recollections as original documents.':'Arkib ini memisahkan ringkasan sejarah yang diterbitkan daripada bukti asal. Setiap rekod dikelaskan mengikut jenis sumber dan status pengesahan supaya penambahan pada masa hadapan boleh dijejaki tanpa menganggap ingatan sebagai dokumen asal.',
    'Records currently referenced':'Rekod yang dirujuk pada masa ini',
    'Discadia — server creation record':'Discadia — rekod penciptaan pelayan',
    'Referenced for the recorded Discord server creation date and time. The original directory listing or capture is not yet deposited in this archive.':'Dirujuk bagi tarikh dan masa penciptaan pelayan Discord yang direkodkan. Senarai direktori asal atau tangkapan skrin belum dimasukkan ke dalam arkib ini.',
    'Referenced in timeline · Original capture pending':'Dirujuk dalam garis masa · Menunggu tangkapan asal',
    'CommunityOne — community listing':'CommunityOne — senarai komuniti',
    'Identified as a public directory record used as historical context for the ChillHub community\'s approximate scale. It should not be interpreted as a live member count.':'Dikenal pasti sebagai rekod direktori awam yang digunakan sebagai konteks sejarah bagi anggaran saiz komuniti ChillHub. Ia tidak sepatutnya dianggap sebagai jumlah ahli semasa.',
    'Referenced in timeline · Snapshot date and capture pending':'Dirujuk dalam garis masa · Menunggu tarikh dan tangkapan rekod',
    'Top.gg — community listing':'Top.gg — senarai komuniti',
    'Identified as an additional public directory record preserving information about the former ChillHub community. The original listing capture is not yet deposited here.':'Dikenal pasti sebagai rekod direktori awam tambahan yang menyimpan maklumat tentang komuniti ChillHub terdahulu. Tangkapan senarai asal belum dimasukkan di sini.',
    'Referenced in timeline · Snapshot date and capture pending':'Dirujuk dalam garis masa · Menunggu tarikh dan tangkapan rekod',
    'MCDP historical account':'Catatan sejarah MCDP',
    'The historical narrative supplied by MCDP leadership, used to describe organizational decisions, partnerships, transitions, committees and divisions.':'Naratif sejarah yang diberikan oleh pihak kepimpinan MCDP untuk menerangkan keputusan organisasi, kerjasama, peralihan, jawatankuasa dan bahagian.',
    'Summary published · Supporting primary artifacts pending':'Ringkasan diterbitkan · Menunggu bahan bukti utama',
    'These collections define what the archive is prepared to preserve. An item is marked pending until its original file or a traceable capture is added.':'Koleksi ini menetapkan perkara yang akan dipelihara oleh arkib. Sesuatu item ditandakan sebagai belum tersedia sehingga fail asal atau tangkapan yang boleh dijejaki ditambahkan.',
    'Announcements & leadership notices':'Pengumuman & notis kepimpinan',
    'Official launch posts, policy announcements, partnership notices, dissolution statements and Council updates.':'Hantaran pelancaran rasmi, pengumuman dasar, notis kerjasama, kenyataan pembubaran dan kemas kini Majlis.',
    'AWAITING ORIGINAL POSTS':'MENUNGGU HANTARAN ASAL',
    'Rules, policies & guidelines':'Peraturan, dasar & garis panduan',
    'Historical ChillHub RPG versions, moderation guidance, security procedures and dated policy revisions.':'Versi RPG ChillHub terdahulu, panduan moderasi, prosedur keselamatan dan semakan dasar bertarikh.',
    'AWAITING DOCUMENT VERSIONS':'MENUNGGU VERSI DOKUMEN',
    'Server identities & visual assets':'Identiti pelayan & aset visual',
    'Original server icons, logos, banners and dated identity artwork for Maryna Coazt, ChillHub Community and Astryne Odyssey.':'Ikon pelayan, logo, sepanduk dan karya identiti asal berserta tarikh untuk Maryna Coazt, ChillHub Community dan Astryne Odyssey.',
    'PARTIAL · CURRENT PROFILE ASSETS':'SEBAHAGIAN · ASET PROFIL SEMASA',
    'Historical screenshots':'Tangkapan skrin sejarah',
    'Verifiable captures of server layouts, directory listings, community events, platform launches and organizational announcements.':'Tangkapan yang boleh disahkan bagi susun atur pelayan, senarai direktori, acara komuniti, pelancaran platform dan pengumuman organisasi.',
    'AWAITING SOURCE CAPTURES':'MENUNGGU TANGKAPAN SUMBER',
    'Website & platform releases':'Keluaran laman web & platform',
    'ChillHubWeb releases, archived page captures, MCDP website milestones and version-specific interface records.':'Keluaran ChillHubWeb, tangkapan halaman arkib, pencapaian laman web MCDP dan rekod antara muka mengikut versi.',
    'AWAITING RELEASE ARTIFACTS':'MENUNGGU BAHAN KELUARAN',
    'Organization & project records':'Rekod organisasi & projek',
    'Committee structures, Council notices, MCIP/MCWO/MCDA announcements and project documentation.':'Struktur jawatankuasa, notis Majlis, pengumuman MCIP/MCWO/MCDA dan dokumentasi projek.',
    'AWAITING PRIMARY RECORDS':'MENUNGGU REKOD UTAMA',
    'Archive integrity standard':'Piawaian integriti arkib',
    'Future entries should include a title, original date (or clearly marked estimated date), source or author, source classification, and an original file or traceable URL. Preserve original filenames and avoid editing source screenshots. Redactions must be disclosed. If a date or claim cannot be confirmed, label it as approximate or unverified rather than silently treating it as fact.':'Entri akan datang hendaklah mengandungi tajuk, tarikh asal (atau tarikh anggaran yang ditandakan dengan jelas), sumber atau pengarang, klasifikasi sumber serta fail asal atau URL yang boleh dijejaki. Kekalkan nama fail asal dan elakkan mengubah tangkapan skrin sumber. Sebarang penyuntingan atau pemadaman maklumat mesti dinyatakan. Jika tarikh atau dakwaan tidak dapat disahkan, tandakannya sebagai anggaran atau belum disahkan dan bukannya menganggapnya sebagai fakta.',
    'Availability note: this section is an archive index and collection framework, not a claim that all original announcements, screenshots or policy files have already been recovered. No source links or document downloads are shown until the corresponding original record is available for verification.':'Nota ketersediaan: bahagian ini ialah indeks dan rangka pengumpulan arkib, bukannya dakwaan bahawa semua pengumuman, tangkapan skrin atau fail dasar asal telah diperoleh. Tiada pautan sumber atau muat turun dokumen dipaparkan sehingga rekod asal yang berkaitan tersedia untuk pengesahan.',
    '06 / LEADERSHIP EVOLUTION':'06 / PERKEMBANGAN KEPIMPINAN',
    'ChillHub\'s organizational structure had two distinct layers: Team Authority and Committees. These groups served the community during the ChillHub era and should not be confused with the later MCDP Council or its specialized divisions.':'Struktur organisasi ChillHub mempunyai dua lapisan yang berbeza: Team Authority dan Jawatankuasa. Kumpulan ini berkhidmat untuk komuniti semasa era ChillHub dan tidak boleh dikelirukan dengan Majlis MCDP atau bahagian khusus yang diwujudkan kemudian.',
    'CHILLHUB · TEAM AUTHORITY':'CHILLHUB · TEAM AUTHORITY',
    'Four operational teams':'Empat pasukan operasi',
    'Team Authority covered management, moderation, entertainment and development functions.':'Team Authority merangkumi fungsi pengurusan, moderasi, hiburan dan pembangunan.',
    'ChillHub Management Team':'Pasukan Pengurusan ChillHub','ChillHub Moderation Team':'Pasukan Moderasi ChillHub',
    'ChillHub Entertainment Team':'Pasukan Hiburan ChillHub','ChillHub Development Team':'Pasukan Pembangunan ChillHub',
    'Committees supported specific academy and interest areas.':'Jawatankuasa menyokong bidang akademi dan minat tertentu.',
    'Art Academy Committee':'Jawatankuasa Akademi Seni','Gamer Academy Committee':'Jawatankuasa Akademi Permainan',
    'Chess Academy Committee':'Jawatankuasa Akademi Catur','Council-led organization':'Organisasi diterajui Majlis',
    'The wider development project is coordinated by a Council and supported by specialized divisions.':'Projek pembangunan yang lebih luas diselaraskan oleh Majlis dan disokong oleh bahagian khusus.',
    'Web & Roblox Studio games':'Permainan Web & Roblox Studio','Discord bot automation':'Automasi bot Discord',
    'Organizational distinction.':'Perbezaan organisasi.',
    'Team Authority teams, committees, societies and the later MCDP divisions are different organizational categories. The dissolution of a society does not by itself establish that its committee or a Team Authority team was dissolved.':'Pasukan Team Authority, jawatankuasa, persatuan dan bahagian MCDP yang diwujudkan kemudian ialah kategori organisasi yang berbeza. Pembubaran sesebuah persatuan tidak bermakna jawatankuasa atau pasukan Team Authority yang berkaitan turut dibubarkan.',
    '07 / THE ORGANIZATION':'07 / ORGANISASI',
    'Maryna Coazt is the official support community for the wider Maryna Coazt Development Project.':'Maryna Coazt ialah komuniti sokongan rasmi untuk Maryna Coazt Development Project yang lebih luas.',
    'MCDP operates through a Council and three specialized divisions: MCIP for web and Roblox Studio game development, MCWO for website operations, and MCDA for Discord bot automation. Together, these divisions coordinate the project\'s technical and community-facing work.':'MCDP beroperasi melalui Majlis dan tiga bahagian khusus: MCIP untuk pembangunan permainan web dan Roblox Studio, MCWO untuk operasi laman web, dan MCDA untuk automasi bot Discord. Bahagian ini bersama-sama menyelaraskan kerja teknikal dan urusan komuniti projek.',
    '08 / CONTINUING THE JOURNEY':'08 / MENERUSKAN PERJALANAN',
    'Future milestones will be added as MCDP completes projects, introduces new initiatives and records significant community developments. The timeline will continue to distinguish confirmed milestones from estimates and directory snapshots.':'Pencapaian akan datang akan ditambah apabila MCDP menyiapkan projek, memperkenalkan inisiatif baharu dan merekodkan perkembangan penting komuniti. Garis masa ini akan terus membezakan pencapaian yang disahkan daripada anggaran dan rekod direktori.'
  });


  Object.assign(textTranslations, {
    'MCDP / COMMUNITY':'MCDP / KOMUNITI','02 / ORGANIZATION':'02 / ORGANISASI',
    'LEADERSHIP & MANAGEMENT':'KEPIMPINAN & PENGURUSAN',
    'Event Team Leader':'Ketua Pasukan Acara','Event Team Manager':'Pengurus Pasukan Acara',
    'Event Team Staff':'Petugas Pasukan Acara','SENSITIVE CONTENT':'KANDUNGAN SENSITIF',
    'Our community standards':'Piawaian komuniti kami',
    'Please follow these standards to help keep the community safe, respectful and welcoming.':'Sila patuhi piawaian ini untuk membantu memastikan komuniti kekal selamat, saling menghormati dan mesra.',
    'Community participation':'Penyertaan komuniti'
  });

  Object.assign(textTranslations, {
    '06 / STAY CONNECTED':'06 / KEKAL BERHUBUNG',
    '01 / COMMUNITY ROOTS':'01 / ASAS KOMUNITI',
    'Late 2026 – Ongoing':'Penghujung 2026 – Kini',
    'Feb · Collaborations':'Feb · Kerjasama',
    'Apr · SecEra reform':'Apr · Pembaharuan SecEra',
    'Ramadan Announcement':'Pengumuman Ramadan',
    '01 / ARCHIVE RECORD':'01 / REKOD ARKIB',
    'Recorded milestones':'Pencapaian yang direkodkan',
    'DOCUMENT COLLECTIONS':'KOLEKSI DOKUMEN',
    'From ChillHub teams':'Daripada pasukan ChillHub',
    'to an MCDP Council.':'kepada Majlis MCDP.',
    'MCDP / MEMBER PROFILE':'MCDP / PROFIL AHLI',
    'Join our community ↗':'Sertai komuniti kami ↗',
    'SCROLL TO EXPLORE ↓':'SKROL UNTUK MENEROKAI ↓',
    'SUCCESSOR COMMUNITY':'KOMUNITI PENGGANTI',
    'Leadership profiles':'Profil kepimpinan'
  });

  function applyLanguage(language) {
    const selected = ['en','ms','hi','ar','zh'].includes(language) ? language : 'en';
    if(document.documentElement.dataset.mcdpEnglishTitle===undefined)document.documentElement.dataset.mcdpEnglishTitle=document.title;
    $$('h1,h2,h3').forEach(el=>{if(el.dataset.mcdpEnglishHeading===undefined){el.dataset.mcdpEnglishHeading=el.textContent.replace(/\s+/g,' ').trim();el.dataset.mcdpEnglishMarkup=el.innerHTML;}});
    writePreference('mcdp-language',selected);
    document.documentElement.lang = selected;
    document.documentElement.dir = selected === 'ar' ? 'rtl' : 'ltr';
    const currentPath = window.location.pathname.replace(/\/+$/, '');
    const preserveEnglishBody = /(?:^|\/)(?:403(?:\.html)?|404(?:\.html)?|maintenance(?:\.html)?)(?:\/index\.html)?$/.test(currentPath);
    if (preserveEnglishBody) {
      window.mcdpApplyLanguage = applyLanguage;
      return;
    }
    $$('[data-i18n]').forEach(el => {
      const key=el.dataset.i18n;
      el.innerHTML=(translations[selected] && translations[selected][key]) ? translations[selected][key] : (selected==='ms' && translations.ms[key] ? translations.ms[key] : el.dataset.english);
    });
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      if(node.parentElement?.closest('script,style,noscript'))return;
      if(node.__mcdpEnglishText===undefined)node.__mcdpEnglishText=node.nodeValue;
      const source=node.__mcdpEnglishText||'';
      const key=source.trim();
      const nameNode = localizedDisplayNames[selected]?.[key];
      const translated=(selected==='ms'?textTranslations[key]:(nameNode || localizedTextTranslations[selected]?.[key]));
      if(translated)node.nodeValue=source.replace(key,translated);
      else node.nodeValue=source;
    });

    // Translate interface attributes as well as visible text (labels, hints and accessibility text).
    const attributeTranslations = {
      'Open navigation menu':'Buka menu navigasi','Close navigation menu':'Tutup menu navigasi',
      'Main navigation':'Navigasi utama','Official MCDP footer':'Pengaki rasmi MCDP',
      'Maryna Coazt Development Project home':'Laman utama Maryna Coazt Development Project',
      'MCDP logo':'Logo MCDP','Alti profile picture':'Gambar profil Alti',
      'Unbreakilo profile picture':'Gambar profil Unbreakilo','Subaru profile picture':'Gambar profil Subaru',
      'RayGaming profile picture':'Gambar profil RayGaming',
      'Search positions, departments or people...':'Cari jawatan, jabatan atau individu...',
      'Search the organizational chart and departments':'Cari carta organisasi dan jabatan',
      'Back to top':'Kembali ke atas','Show back-to-top button':'Tunjukkan butang kembali ke atas',
      'Access to this resource is restricted.':'Akses kepada sumber ini disekat.',
      'The requested page could not be found on the official MCDP website.':'Halaman yang diminta tidak ditemui di laman web rasmi MCDP.',
      'The MCDP website is temporarily undergoing maintenance.':'Laman web MCDP sedang menjalani penyelenggaraan sementara.'
    };
    const hindiAttributeTranslations = {
      'Open navigation menu':'नेविगेशन मेनू खोलें','Close navigation menu':'नेविगेशन मेनू बंद करें',
      'Main navigation':'मुख्य नेविगेशन','Official MCDP footer':'MCDP का आधिकारिक फ़ुटर',
      'Maryna Coazt Development Project home':'Maryna Coazt Development Project का होम पेज',
      'MCDP logo':'MCDP लोगो','Alti profile picture':'Alti की प्रोफ़ाइल तस्वीर',
      'Unbreakilo profile picture':'Unbreakilo की प्रोफ़ाइल तस्वीर','Subaru profile picture':'Subaru की प्रोफ़ाइल तस्वीर',
      'RayGaming profile picture':'RayGaming की प्रोफ़ाइल तस्वीर',
      'Search positions, departments or people...':'पद, विभाग या व्यक्ति खोजें...',
      'Search the organizational chart and departments':'संगठन चार्ट और विभाग खोजें',
      'Back to top':'ऊपर जाएँ','Show back-to-top button':'ऊपर जाने का बटन दिखाएँ'
    };
    const arabicAttributeTranslations = {
      'Open navigation menu':'فتح قائمة التنقل','Close navigation menu':'إغلاق قائمة التنقل',
      'Main navigation':'التنقل الرئيسي','Official MCDP footer':'تذييل MCDP الرسمي',
      'Maryna Coazt Development Project home':'الصفحة الرئيسية لمشروع Maryna Coazt للتطوير',
      'MCDP logo':'شعار MCDP','Alti profile picture':'الصورة الشخصية لـ Alti',
      'Unbreakilo profile picture':'الصورة الشخصية لـ Unbreakilo','Subaru profile picture':'الصورة الشخصية لـ Subaru',
      'RayGaming profile picture':'الصورة الشخصية لـ RayGaming',
      'Search positions, departments or people...':'ابحث عن المناصب أو الأقسام أو الأشخاص...',
      'Search the organizational chart and departments':'ابحث في الهيكل التنظيمي والأقسام',
      'Back to top':'العودة إلى الأعلى','Show back-to-top button':'إظهار زر العودة إلى الأعلى'
    };
    const chineseAttributeTranslations = {
      'Open navigation menu':'打开导航菜单','Close navigation menu':'关闭导航菜单',
      'Main navigation':'主导航','Official MCDP footer':'MCDP 官方页脚',
      'Maryna Coazt Development Project home':'Maryna Coazt Development Project 首页',
      'MCDP logo':'MCDP 标志','Alti profile picture':'Alti 的头像',
      'Unbreakilo profile picture':'Unbreakilo 的头像','Subaru profile picture':'Subaru 的头像',
      'RayGaming profile picture':'RayGaming 的头像',
      'Search positions, departments or people...':'搜索职位、部门或人员...',
      'Search the organizational chart and departments':'搜索组织架构和部门',
      'Back to top':'返回顶部','Show back-to-top button':'显示返回顶部按钮'
    };
    $('[aria-label],[title],[placeholder],img[alt]').forEach(el=>{
      ['aria-label','title','placeholder','alt'].forEach(attribute=>{
        const current=el.getAttribute(attribute);
        if(!current)return;
        const sourceKey='mcdpEnglish'+attribute.replace(/[^a-z]/gi,'').replace(/^./,c=>c.toUpperCase());
        if(el.dataset[sourceKey]===undefined)el.dataset[sourceKey]=current;
        const original=el.dataset[sourceKey];
        const translated=selected==='ms'?(attributeTranslations[original]||textTranslations[original]):selected==='hi'?(hindiAttributeTranslations[original]||localizedTextTranslations.hi?.[original]):selected==='ar'?(arabicAttributeTranslations[original]||localizedTextTranslations.ar?.[original]):selected==='zh'?(chineseAttributeTranslations[original]||localizedTextTranslations.zh?.[original]):null;
        el.setAttribute(attribute,translated||original);
      });
    });
    const descriptionMeta=document.querySelector('meta[name="description"]');
    if(descriptionMeta){
      if(descriptionMeta.dataset.mcdpEnglish===undefined)descriptionMeta.dataset.mcdpEnglish=descriptionMeta.content;
      descriptionMeta.content=selected==='ms'?(textTranslations[descriptionMeta.dataset.mcdpEnglish]||descriptionMeta.dataset.mcdpEnglish):descriptionMeta.dataset.mcdpEnglish;
    }
    const ogDescription=document.querySelector('meta[property="og:description"]');
    if(ogDescription){
      if(ogDescription.dataset.mcdpEnglish===undefined)ogDescription.dataset.mcdpEnglish=ogDescription.content;
      ogDescription.content=selected==='ms'?(textTranslations[ogDescription.dataset.mcdpEnglish]||ogDescription.dataset.mcdpEnglish):ogDescription.dataset.mcdpEnglish;
    }

    const headingTranslations = {
      'A community. Three divisions.':'Satu komuniti. Tiga bahagian.',
      'One project. Many possibilities.':'Satu projek. Pelbagai kemungkinan.',
      'More than a community.':'Lebih daripada sebuah komuniti.',
      'One organization. Connected projects.':'Satu organisasi. Projek yang saling berkaitan.',
      'Three specialist divisions.':'Tiga bahagian khusus.',
      'Ways to contribute.':'Cara untuk menyumbang.',
      'A respectful place to participate.':'Ruang penyertaan yang saling menghormati.',
      'Our community journey.':'Perjalanan komuniti kami.',
      'How Maryna Coazt began.':'Bagaimana Maryna Coazt bermula.',
      'The transition, in order.':'Peralihan mengikut urutan.',
      'Beyond the Discord server.':'Lebih daripada pelayan Discord.',
      'Server rules.':'Peraturan pelayan.',
      'Our development teams.':'Pasukan pembangunan kami.',
      'Our journey.':'Perjalanan kami.',
      'Where the journey began.':'Di sinilah perjalanan bermula.',
      'The journey, step by step.':'Perjalanan ini, selangkah demi selangkah.',
      'How decisions are managed.':'Bagaimana keputusan diuruskan.',
      'Preserving our records.':'Memelihara rekod kami.',
      'The story continues.':'Kisah ini berterusan.',
      'Our Discord community.':'Komuniti Discord kami.',
      'Organizational structure.':'Struktur organisasi.',
      'Department overview.':'Gambaran keseluruhan jabatan.',
      'Who we are.':'Siapa kami.',
      'What we do.':'Apa yang kami lakukan.',
      'People behind MCDP.':'Individu di sebalik MCDP.',
      'Our focus.':'Fokus kami.',
      'Ideas into projects.':'Idea menjadi projek.',
      'Our development teams.':'Pasukan pembangunan kami.',
      'Website settings.':'Tetapan laman web.'
    };
    $$('h1,h2,h3').forEach(el=>{
      if(el.dataset.mcdpEnglishHeading===undefined)el.dataset.mcdpEnglishHeading=el.textContent.replace(/\s+/g,' ').trim();
      const original=el.dataset.mcdpEnglishHeading;
      const translated=selected==='ms'?headingTranslations[original]:localizedTextTranslations[selected]?.[original];
      if(selected!=='en'&&translated){
        if(el.dataset.mcdpEnglishMarkup===undefined)el.dataset.mcdpEnglishMarkup=el.innerHTML;
        el.textContent=translated;
      }else if(selected==='en'&&el.dataset.mcdpEnglishMarkup!==undefined){
        el.innerHTML=el.dataset.mcdpEnglishMarkup;
      }
    });
    $$('[data-lang-choice]').forEach(b=>{
      const active=b.dataset.langChoice===selected;
      b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));
    });
    window.mcdpApplyLanguage = applyLanguage;
    // Keep late-arriving presence, profile and community data localized after page load.
    if (!window.__mcdpLocalizationObserver && 'MutationObserver' in window) {
      window.__mcdpLocalizationObserver = new MutationObserver(records => {
        const locale = document.documentElement.lang || 'en';
        const translateNode = node => {
          if (node.nodeType !== Node.TEXT_NODE || node.parentElement?.closest('script,style,noscript')) return;
          if (node.__mcdpEnglishText === undefined) node.__mcdpEnglishText = node.nodeValue;
          const source = node.__mcdpEnglishText || '';
          const key = source.trim();
          const alias = localizedDisplayNames[locale]?.[key];
          const translated = locale === 'ms' ? textTranslations[key] : (alias || localizedTextTranslations[locale]?.[key]);
          node.nodeValue = translated ? source.replace(key, translated) : source;
        };
        records.forEach(record => record.addedNodes.forEach(added => {
          if (added.nodeType === Node.TEXT_NODE) translateNode(added);
          else if (added.nodeType === Node.ELEMENT_NODE) {
            const walker = document.createTreeWalker(added, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) translateNode(walker.currentNode);
          }
        }));
      });
      window.__mcdpLocalizationObserver.observe(document.body, {childList:true,subtree:true});
    }
    const navToggle=$('#navigation-toggle');
    if(navToggle)navToggle.setAttribute('aria-label',selected==='ms'?'Tunjukkan butang kembali ke atas':selected==='hi'?'ऊपर जाने का बटन दिखाएँ':selected==='ar'?'إظهار زر العودة إلى الأعلى':selected==='zh'?'显示返回顶部按钮':'Show back-to-top button');
    const floatButton=$('#navigation-float');
    if(floatButton){const label=selected==='ms'?'Kembali ke atas':selected==='hi'?'ऊपर जाएँ':selected==='ar'?'العودة إلى الأعلى':selected==='zh'?'返回顶部':'Back to top';floatButton.setAttribute('aria-label',label);floatButton.title=label;}
    const titleLabels={
      en:{Settings:'Settings','About Us':'About Us','Our History':'Our History',Development:'Development','Discord Server':'Discord Server','General Preferences':'General Preferences',Language:'Language',Appearance:'Appearance',Accessibility:'Accessibility'},
      ms:{Settings:'Tetapan','About Us':'Mengenai Kami','Our History':'Sejarah Kami',Development:'Pembangunan','Discord Server':'Pelayan Discord','General Preferences':'Keutamaan Umum',Language:'Bahasa',Appearance:'Penampilan',Accessibility:'Kebolehcapaian'},
      hi:{Settings:'सेटिंग्स','About Us':'हमारे बारे में','Our History':'हमारा इतिहास',Development:'विकास','Discord Server':'Discord सर्वर','General Preferences':'सामान्य प्राथमिकताएँ',Language:'भाषा',Appearance:'दिखावट',Accessibility:'सुलभता'},
      ar:{Settings:'الإعدادات','About Us':'معلومات عنا','Our History':'تاريخنا',Development:'التطوير','Discord Server':'خادم Discord','General Preferences':'التفضيلات العامة',Language:'اللغة',Appearance:'المظهر',Accessibility:'إمكانية الوصول'},
      zh:{Settings:'设置','About Us':'关于我们','Our History':'发展历程',Development:'开发','Discord Server':'Discord 服务器','General Preferences':'常规偏好设置',Language:'语言',Appearance:'外观',Accessibility:'无障碍'}
    };
    Object.keys(titleLabels.en).forEach(key=>{
      const target=titleLabels[selected]?.[key]||titleLabels.en[key];
      Object.values(titleLabels).map(locale=>locale[key]).forEach(term=>{
        document.title=document.title.split(term).join(target);
      });
    });
    const pageTitles = {
      'Maryna Coazt Development Project | Official Website':'Maryna Coazt Development Project | Laman Web Rasmi',
      'About Us | MCDP':'Mengenai Kami | MCDP',
      'Our History | MCDP':'Sejarah Kami | MCDP',
      'About Us | MCDP — Maryna Coazt Development Project':'Mengenai Kami | MCDP — Maryna Coazt Development Project',
      'Our History | MCDP — Maryna Coazt Development Project':'Sejarah Kami | MCDP — Maryna Coazt Development Project',
      'Discord Server | MCDP':'Pelayan Discord | MCDP',
      'Development | MCDP':'Pembangunan | MCDP',
      'General Preferences | MCDP — Maryna Coazt Development Project':'Keutamaan Umum | MCDP — Maryna Coazt Development Project',
      'Language | MCDP — Maryna Coazt Development Project':'Bahasa | MCDP — Maryna Coazt Development Project',
      'Appearance | MCDP — Maryna Coazt Development Project':'Penampilan | MCDP — Maryna Coazt Development Project',
      'Accessibility | MCDP — Maryna Coazt Development Project':'Kebolehcapaian | MCDP — Maryna Coazt Development Project',
      'Access Restricted | MCDP':'Akses Disekat | MCDP','Page Not Found | MCDP':'Halaman Tidak Ditemui | MCDP',
      'Under Maintenance | MCDP':'Dalam Penyelenggaraan | MCDP'
    };
    const originalTitle=document.documentElement.dataset.mcdpEnglishTitle;
    document.title=selected==='ms'?(pageTitles[originalTitle]||originalTitle):originalTitle;
  }
  function applyTheme(theme) {
    const selected=theme==='light'?'light':'dark';
    document.body.classList.toggle('light',selected==='light');
    const themeSwitch=$('#theme-switch');if(themeSwitch){themeSwitch.checked=selected==='light';themeSwitch.setAttribute('aria-checked',String(selected==='light'));}
    document.documentElement.dataset.theme=selected;
    writePreference('mcdp-theme',selected);
    $$('[data-theme-choice]').forEach(b=>{
      const active=b.dataset.themeChoice===selected;
      b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));
    });
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=selected==='light'?'#f4f6f9':'#10151e';
  }
  const readPreference=(key,fallback)=>{try{return window.localStorage.getItem(key)??fallback;}catch{return fallback;}};
  const writePreference=(key,value)=>{try{window.localStorage.setItem(key,value);}catch{ /* Preferences remain usable for this page view. */ }};
  const routeLanguage=document.documentElement.lang;
  const savedLanguage=['en','ms','hi','ar','zh'].includes(routeLanguage)?routeLanguage:readPreference('mcdp-language','en');
  const savedTheme=readPreference('mcdp-theme','dark');
  applyLanguage(savedLanguage);applyTheme(savedTheme);
  $$('[data-theme-choice]').forEach(b=>{
    if(b.dataset.settingsBound==='true')return;b.dataset.settingsBound='true';
    b.addEventListener('click',()=>applyTheme(b.dataset.themeChoice));
  });
  // Language selection is handled by the persistent delegated listener above.

  // One persistent back-to-top control; avoid duplicates during Astro client navigation.
  const navigationToggle=$('#navigation-toggle');
  let navigationEnabled=readPreference('mcdp-navigation','true')!=='false';
  if(navigationToggle){
    navigationToggle.checked=navigationEnabled;
    navigationToggle.setAttribute('aria-label',document.documentElement.lang==='ms'?'Tunjukkan butang kembali ke atas':document.documentElement.lang==='hi'?'ऊपर जाने का बटन दिखाएँ':document.documentElement.lang==='ar'?'إظهار زر العودة إلى الأعلى':document.documentElement.lang==='zh'?'显示返回顶部按钮':'Show back-to-top button');
    if(navigationToggle.dataset.settingsBound!=='true'){
      navigationToggle.dataset.settingsBound='true';
      navigationToggle.addEventListener('change',()=>{
        navigationEnabled=navigationToggle.checked;
        writePreference('mcdp-navigation',String(navigationEnabled));
        const button=$('#navigation-float');
        if(button){button.hidden=!navigationEnabled;button.classList.toggle('visible',navigationEnabled&&scrollY>260);}
      });
    }
  }
  let topButton=$('#navigation-float');
  if(!topButton){
    topButton=document.createElement('button');
    topButton.id='navigation-float';topButton.className='navigation-float';topButton.type='button';
    topButton.textContent='↑';const topLabel=document.documentElement.lang==='ms'?'Kembali ke atas':document.documentElement.lang==='hi'?'ऊपर जाएँ':document.documentElement.lang==='ar'?'العودة إلى الأعلى':document.documentElement.lang==='zh'?'返回顶部':'Back to top';topButton.setAttribute('aria-label',topLabel);topButton.title=topLabel;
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

  // Discord page: searchable, accessible organization and department explorer.
  const orgTree=$('#org-tree');
  if(orgTree){
    const searchInput=$('#org-tree-search');
    const nodes=$('#org-tree [data-org-node]');
    const departments=$('#org-department-explorer [data-org-department]');
    const root=orgTree.querySelector('.org-node-root');
    const resultStatus=$('#org-tree-results');
    const normalize=value=>(value||'').toLocaleLowerCase().replace(/\s+/g,' ').trim();
    const ownNodeText=node=>[
      node.querySelector(':scope > summary')?.textContent,
      node.querySelector(':scope > .org-node-panel')?.textContent
    ].filter(Boolean).join(' ');
    const applySearch=()=>{
      const term=normalize(searchInput?.value);
      const matchingNodes=new Set(nodes.filter(node=>
        !term||normalize(node.dataset.search).includes(term)||normalize(ownNodeText(node)).includes(term)
      ));
      const matchingDepartments=departments.filter(card=>!term||normalize(card.textContent).includes(term));
      nodes.forEach(node=>{
        const hasMatchingDescendant=[...node.querySelectorAll('details[data-org-node]')].some(child=>matchingNodes.has(child));
        const visible=!term||matchingNodes.has(node)||hasMatchingDescendant;
        node.hidden=!visible;
        if(term&&visible)node.open=true;
      });
      departments.forEach(card=>{card.hidden=Boolean(term)&&!matchingDepartments.includes(card);});
      if(root&&!term)root.open=true;
      if(resultStatus){
        if(!term)resultStatus.textContent='';
        else {
          const lang=document.documentElement.lang;
          const messages={
            ms:{none:'Tiada jawatan, individu atau jabatan yang sepadan.',some:' hasil ditemui dalam carta dan jabatan.'},
            hi:{none:'कोई मेल खाती भूमिका, व्यक्ति या विभाग नहीं मिला।',some:' परिणाम चार्ट और विभागों में मिले।'},
            ar:{none:'لم يتم العثور على أدوار أو أشخاص أو أقسام مطابقة.',some:' نتيجة عُثر عليها في المخطط والأقسام.'},
            zh:{none:'未找到匹配的职位、人员或部门。',some:' 个结果在架构图和部门中找到。'}
          };
          const msg=messages[lang];
          if(!matchingNodes.size&&!matchingDepartments.length)resultStatus.textContent=msg?.none||'No matching roles, people or departments.';
          else resultStatus.textContent=(matchingNodes.size+matchingDepartments.length)+(msg?.some||' results found across the chart and departments.');
        }
      }
    };
    searchInput?.addEventListener('input',applySearch);
    searchInput?.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&searchInput.value){searchInput.value='';applySearch();}
    });
    orgTree.querySelector('[data-org-expand]')?.addEventListener('click',()=>nodes.forEach(node=>{if(!node.hidden)node.open=true;}));
    orgTree.querySelector('[data-org-collapse]')?.addEventListener('click',()=>nodes.forEach(node=>{node.open=false;}));
    applySearch();
  }
}

document.addEventListener('astro:page-load', initializeSite);
// Run on the initial document as well; ClientRouter page-load handles later navigations.
initializeSite();


// MCDP ambient background and pointer-aware interactive surfaces.
function initializeMcdpAtmosphere() {
  if (document.documentElement.dataset.mcdpAtmosphereBound === 'true') return;
  document.documentElement.dataset.mcdpAtmosphereBound = 'true';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;
  let frame = 0;
  let latestX = window.innerWidth / 2;
  let latestY = window.innerHeight / 3;
  const paintBackground = () => {
    frame = 0;
    document.body.style.setProperty('--pointer-x', latestX + 'px');
    document.body.style.setProperty('--pointer-y', latestY + 'px');
  };
  window.addEventListener('pointermove', event => {
    latestX = event.clientX;
    latestY = event.clientY;
    if (!frame) frame = window.requestAnimationFrame(paintBackground);
  }, { passive: true });

  const interactiveCard = '.member,.destination-card,.division-card,.role-card,.game-panel,.setting-card,.governance-card,.milestone-preview,.announcement-state,.org-card,.department-card,.timeline-item,.discord-department,.archive-card,.future-panel';
  document.addEventListener('pointermove', event => {
    const card = event.target.closest?.(interactiveCard);
    if (!card || event.pointerType === 'touch') return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--spot-x', (event.clientX - bounds.left) + 'px');
    card.style.setProperty('--spot-y', (event.clientY - bounds.top) + 'px');
  }, { passive: true });
}
document.addEventListener('astro:page-load', initializeMcdpAtmosphere);
initializeMcdpAtmosphere();


/* MCDP background-style controller — independent from the light/dark theme. */
(function(){
  const allowed=new Set(['midnight','daylight','evergreen','amethyst']);
  const storageKey='mcdp-background-style';
  const read=()=>{try{const value=localStorage.getItem(storageKey);return allowed.has(value)?value:'midnight';}catch{return 'midnight';}};
  const sync=value=>{
    const selected=allowed.has(value)?value:'midnight';
    document.documentElement.dataset.backgroundStyle=selected;
    const theme=document.documentElement.dataset.theme==='light'?'light':'dark';
    const colors={
      midnight:{light:'#f4f6f9',dark:'#10151e'},
      daylight:{light:'#f3f6fb',dark:'#111d2d'},
      evergreen:{light:'#eff6f1',dark:'#0d1b18'},
      amethyst:{light:'#f5f1fa',dark:'#171326'}
    };
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=colors[selected][theme];
    return selected;
  };
  window.mcdpApplyBackgroundStyle=value=>{
    const selected=allowed.has(value)?value:'midnight';
    try{localStorage.setItem(storageKey,selected);}catch{}
    return sync(selected);
  };
  const restore=()=>sync(read());
  window.addEventListener('storage',event=>{if(event.key===storageKey)restore();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)restore();});
  document.addEventListener('astro:page-load',restore);
  document.addEventListener('DOMContentLoaded',restore,{once:true});
  restore();
})();
