import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const pages = [
{route:'index.html',label:'homepage',required:['एक समुदाय।','तीन विभाग।','हम कौन हैं','संस्थापक','समुदाय केंद्र']},
{route:'about.html/index.html',label:'about',required:['एक','समुदाय से बढ़कर।','हमारी पहचान','इंटरैक्टिव निर्माण','सामुदायिक भागीदारी']},
{route:'history.html/index.html',label:'history',required:['ऐतिहासिक अभिलेख','Maryna Coazt.','समयरेखा देखें','चार अध्याय।','सर्वर की स्थापना और प्रारंभिक आधार']},
{route:'discord.html/index.html',label:'Discord',required:['Discord सर्वर','सर्वर के बारे में','संगठनात्मक','संस्थापक','विवादास्पद सामग्री'],requiredAttributes:['placeholder="पद, विभाग या व्यक्ति खोजें..."']},
{route:'github.html/index.html',label:'development',required:['विकास','विचारों से','विकास विभाग','वेबसाइट संचालन']},
{route:'member.html/index.html',label:'member profile',required:['सदस्य प्रोफ़ाइल','प्रोफ़ाइल','उपलब्ध नहीं है।','सदस्य द्वारा प्रकाशित']},
{route:'settings/index.html',label:'settings',required:['सेटिंग्स','सामान्य प्राथमिकताएँ','रूप-रंग','सुगम्यता','हिन्दी']},
{route:'settings/language/index.html',label:'language settings',required:['अपनी पसंदीदा भाषा चुनें'],requiredAttributes:['aria-label="उपलब्ध भाषाएँ"']},
{route:'settings/appearance/index.html',label:'appearance settings',required:['रूप-रंग','अभी कॉन्फ़िगर नहीं किया गया']},
{route:'settings/accessibility/index.html',label:'accessibility settings',required:['सुगम्यता','अभी कॉन्फ़िगर नहीं किया गया']}
];
const forbidden=['Official website of Maryna Coazt Development Project','Explore MCDP','Back to General Preferences','Loading member profile','Profile unavailable.','This profile is private, has been unpublished, or the link is invalid.','Late 2026 – Ongoing','Position currently unassigned.'];
function visibleText(html){return html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();}
for(const page of pages){const file=join('dist','hi',page.route);assert.ok(existsSync(file),`Missing generated Hindi ${page.label} page: ${file}`);const html=readFileSync(file,'utf8');assert.match(html,/<html[^>]*lang=["']hi["']/, `Hindi document language missing on ${page.label}`);const text=visibleText(html);for(const phrase of page.required)assert.ok(text.includes(phrase),`Hindi ${page.label} page is missing rendered text: ${phrase}`);for(const attr of page.requiredAttributes??[])assert.ok(html.includes(attr),`Hindi ${page.label} page is missing localized control text: ${attr}`);for(const phrase of forbidden)assert.ok(!text.includes(phrase),`English fallback remains visible on Hindi ${page.label} page: ${phrase}`);}
console.log(`Rendered Hindi coverage passed: ${pages.length} generated public and settings pages checked for actual visible text.`);
