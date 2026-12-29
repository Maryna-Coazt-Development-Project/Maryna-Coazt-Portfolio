import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const pages = [
{route:'index.html',label:'homepage',title:'Maryna Coazt Development Project | आधिकारिक वेबसाइट',description:'इसके विकास विभागों, नेतृत्व टीम, परियोजना इतिहास और आधिकारिक Discord समुदाय के बारे में जानें',required:['परियोजनाओं का निर्माण','एक परियोजना।','अनेक संभावनाएँ।','हम कौन हैं','तीन विभाग।','एक संगठन।','हमारा समुदाय','Alti','Unbreakilo','Sameer','RayGaming','1ts_alticraft','unbreakilo','ng.whoknowsme','raygaming0729']},
{route:'about.html/index.html',label:'about',title:'हमारे बारे में | MCDP',description:'Maryna Coazt की Discord सर्वर सूची, मानकों और सिद्धांतों, सहयोग तथा समुदाय की वृद्धि के बारे में जानें।',required:['हमारी Discord सर्वर निर्देशिका','हमारे बारे में','हमारे मानक और सिद्धांत','हमारा दृष्टिकोण','हमारा मिशन']},
{route:'history.html/index.html',label:'history',title:'हमारा इतिहास | MCDP',description:'Maryna Coazt और Maryna Coazt Development Project का इतिहास—2026 में समुदाय की शुरुआत से लेकर ChillHub युग और MCDP के पुनर्गठन तक।',required:['MCDP / ऐतिहासिक अभिलेख','हमारे विकास का अभिलेख','एक समुदाय। अनेक पहचानें।','समयरेखा देखें','स्थापना 2026']},
{route:'discord.html/index.html',label:'Discord',title:'Discord सर्वर | MCDP',description:'Maryna Coazt से जुड़ें, जो Maryna Coazt Development Project (MCDP) की सभी परियोजनाओं का आधिकारिक सहायता समुदाय है। सामुदायिक नियम पढ़ें और विभागों को जानें।',required:['MCDP / समुदाय','आधिकारिक समुदाय','सहायता सर्वर','हमारे Discord समुदाय से जुड़ें']},
{route:'github.html/index.html',label:'development',title:'विकास | MCDP',description:'Maryna Coazt Development Project (MCDP) के डिजिटल विकास कार्यों को देखें, जिनमें वेबसाइट, गेम परियोजनाएँ और बॉट विकास शामिल हैं।',required:['कोड संगठन','इंटरैक्टिव निर्माण','वेबसाइट संचालन','Discord स्वचालन']},
{route:'settings/index.html',label:'settings',title:'सामान्य प्राथमिकताएँ',description:'इस डिवाइस पर MCDP वेबसाइट की सामान्य प्राथमिकताओं और विकल्पों को प्रबंधित करें।',required:['सेटिंग्स','सामान्य प्राथमिकताएँ','रूप-रंग','सुगम्यता','हिन्दी']},
{route:'settings/language/index.html',label:'language settings',title:'भाषा',description:'MCDP वेबसाइट के सभी पृष्ठों में उपयोग की जाने वाली भाषा चुनें।',required:['अपनी पसंदीदा भाषा चुनें'],requiredAttributes:['aria-label="उपलब्ध भाषाएँ"']},
{route:'settings/appearance/index.html',label:'appearance settings',title:'रूप-रंग',description:'अपने डिवाइस पर MCDP वेबसाइट का रूप अनुकूलित करें।',required:['रूप-रंग','पृष्ठभूमि शैली','Midnight','Daylight','Evergreen','Amethyst']},
{route:'settings/accessibility/index.html',label:'accessibility settings',title:'सुगम्यता',description:'MCDP वेबसाइट को उपयोग में आसान बनाने वाले सुगम्यता विकल्प देखें।',required:['सुगम्यता','अभी कॉन्फ़िगर नहीं किया गया']},
  {route:'account/index.html',label:'account management',title:'खाता प्रबंधन | MCDP',description:'अपने MCDP खाते और प्रोफ़ाइल का प्रबंधन करें।',required:['खाता प्रबंधन','प्रदर्शित नाम','ईमेल पता','सुरक्षा']},
  {route:'account/sign-in/index.html',label:'account sign-in',title:'साइन इन | MCDP',description:'अपने MCDP खाते और प्रोफ़ाइल का प्रबंधन करें।',required:['साइन इन','ईमेल पता','पासवर्ड','पासवर्ड भूल गए?']},
  {route:'account/sign-up/index.html',label:'account sign-up',title:'खाता बनाएँ | MCDP',description:'अपने MCDP खाते और प्रोफ़ाइल का प्रबंधन करें।',required:['खाता बनाएँ','प्रदर्शित नाम','पासवर्ड की पुष्टि करें']},
  {route:'account/forgot-password/index.html',label:'account recovery',title:'पासवर्ड रीसेट करें | MCDP',description:'अपने MCDP खाते और प्रोफ़ाइल का प्रबंधन करें।',required:['पासवर्ड रीसेट करें','रिकवरी लिंक भेजें']},
  {route:'account/reset-password/index.html',label:'account password reset',title:'नया पासवर्ड चुनें | MCDP',description:'अपने MCDP खाते और प्रोफ़ाइल का प्रबंधन करें।',required:['नया पासवर्ड चुनें','नया पासवर्ड']},
];
const forbidden=['Official website of Maryna Coazt Development Project','Explore MCDP','Back to General Preferences','Loading member profile','Profile unavailable.','This profile is private, has been unpublished, or the link is invalid.','Late 2026 – Ongoing','Position currently unassigned.','The community, in motion.','Connect with','Explore the ChillHub era','View transition','Explore this milestone','Download PNG','view evidence','Original cooperation agreement','Open the original The Heavenly Empire cooperation agreement','Main navigation','Official MCDP footer','Back to top','Close navigation menu','Open navigation menu','Search positions, departments or people...','Expand all','Collapse all','Community events','Recruitment & collaboration','Council enrollment'];
function visibleText(html){return html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();}
for(const page of pages){const file=join('dist','hi',page.route);assert.ok(existsSync(file),`Missing generated Hindi ${page.label} page: ${file}`);const html=readFileSync(file,'utf8');assert.match(html,/<html[^>]*lang=["']hi["']/, `Hindi document language missing on ${page.label}`);const title=html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]??'';const description=html.match(/<meta name=[\"']description[\"'] content=[\"']([^\"']*)[\"']/i)?.[1]??'';assert.ok(title.includes(page.title),`Hindi ${page.label} title is missing localized metadata: ${page.title}`);if (page.route.startsWith('account/')) assert.ok(description.includes(page.description),`Hindi ${page.label} description is missing localized metadata: ${page.description}`);const text=visibleText(html);for(const phrase of page.required)assert.ok(text.includes(phrase),`Hindi ${page.label} page is missing rendered text: ${phrase}`);for(const attr of page.requiredAttributes??[])assert.ok(html.includes(attr),`Hindi ${page.label} page is missing localized control text: ${attr}`);for(const phrase of forbidden)assert.ok(!text.includes(phrase),`English fallback remains visible on Hindi ${page.label} page: ${phrase}`);}


const excludedMetadata = [
  { route: '403.html/index.html', title: 'पहुँच प्रतिबंधित | MCDP', description: 'वर्तमान अनुमति के साथ इस संसाधन तक पहुँचना उपलब्ध नहीं है।' },
  { route: '404.html/index.html', title: 'पृष्ठ नहीं मिला | MCDP', description: 'MCDP की आधिकारिक वेबसाइट पर अनुरोधित पृष्ठ नहीं मिला।' },
  { route: 'maintenance.html/index.html', title: 'रखरखाव जारी | MCDP', description: 'MCDP वेबसाइट पर अस्थायी रूप से रखरखाव किया जा रहा है।' }
];
for (const page of excludedMetadata) {
  const html = readFileSync(join('dist', 'hi', page.route), 'utf8');
  const title = html.split('<title>')[1]?.split('</title>')[0] ?? '';
  const description = html.match(/<meta name=["']description["'] content=["']([^"']*)["']/i)?.[1] ?? '';
  assert.ok(title.includes(page.title), `Hindi ${page.route} title metadata is not localized.`);
  assert.ok(description.includes(page.description), `Hindi ${page.route} description metadata is not localized.`);
}

const typography = readFileSync('public/responsive.css', 'utf8');
assert.ok(typography.includes('html[lang="hi"] body'), 'Hindi-specific typography rules are missing.');
assert.ok(typography.includes('"Noto Sans Devanagari"'), 'Devanagari font fallback stack is missing.');
const navigation = readFileSync('src/scripts/navigation.ts', 'utf8');
assert.ok(navigation.includes('नेविगेशन मेनू खोलें') && navigation.includes('नेविगेशन मेनू बंद करें'), 'Hindi navigation accessibility labels are missing.');
const presence = readFileSync('src/scripts/presence.ts', 'utf8');
assert.ok(presence.includes('ऑनलाइन') && presence.includes('ऑफ़लाइन'), 'Hindi presence labels are missing.');

console.log(`Rendered Hindi coverage passed: ${pages.length} generated public and settings pages checked for actual visible text.`);
