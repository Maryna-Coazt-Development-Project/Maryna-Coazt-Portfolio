import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const pages = [
  { route: 'index.html', label: 'homepage', title: 'Maryna Coazt Development Project | 官方网站', description: '了解 Maryna Coazt Development Project (MCDP)', required: ['开发项目', '一个项目。', '多种可能。', '我们是谁', '三个部门。', '一个组织。', '我们的社区', 'Alti', 'Unbreakilo', 'Sameer', 'RayGaming', '1ts_alticraft', 'unbreakilo', 'ng.whoknowsme', 'raygaming0729'] },
  { route: 'about.html/index.html', label: 'about', title: '关于我们 | MCDP', description: '了解 Maryna Coazt Development Project', required: ['不只是一个', '社区。', '一个组织。', '连接各个项目。', '三个专业', '部门。', '社区参与', '社区规范', '互动产品开发', '网站运营', 'Discord 自动化'] },
  { route: 'history.html/index.html', label: 'history', title: '发展历程 | MCDP', description: 'Maryna Coazt、ChillHub Community、Astryne Odyssey 和 Maryna Coazt Development Project 的历史记录', required: ['我们的发展记录', '服务器创建与早期基础', '与 Outlast Network SMP 开展 Minecraft 合作', '斋月公告', '与 RS Clan Gaming 开展服务器合作', '深化与 Outlast Network SMP 的合作', 'Minecraft 社团成立', '与 RS Clan Gaming 开展管理合作', 'ChillHub SecEra 2026 重组', '招募版主并引入管理层级', '感谢与 Outlast Network SMP 的合作', 'Chatter Bot 锁定与安全提醒', 'Anime Art 委员会成立', 'Anime Art Society 重组为 Art Academy Society', 'ChillHubSMP 成立', 'MrBeast 加密货币诈骗警示', '庆祝伊斯兰历 1448 年新年', 'ChillHubWeb 项目成立', 'ChillHub SecEra 开发讨论', '与 Phantom Hangout 合作', 'Chess Academy 解散', '与 The Heavenly Empire 合作', '推出 Booster 计划', '庆祝马来西亚独立日', '推出 ChillHub 经济系统', '社区干预：社团解散', 'CMoT 公开培训计划', 'ChillHub Community 解散', 'Astryne Odyssey', '回归 Maryna Coazt', 'MCDP 理事会与专业部门', '档案数据', '来源记录', '证据资料库', '档案完整性标准', '组织架构'], requiredAttributes: ['placeholder="搜索事件、日期、人物或关键词…"'] },
  { route: 'discord.html/index.html', label: 'Discord', title: 'Discord 社区 | MCDP', description: '了解 Maryna Coazt 官方 Discord 社区', required: ['Discord 服务器', '关于服务器', '组织架构', '创始人', '所有者', '共同所有者', '主管', '人力资源经理', '运营部门', '开发', '社区管理', '娱乐活动', '社区规范', '争议性内容', '敏感内容', '争议处理与举报', '全部展开', '全部折叠'], requiredAttributes: ['placeholder="搜索职位、部门或人员..."'] },
  { route: 'github.html/index.html', label: 'development', title: '开发 | MCDP', description: '探索 Maryna Coazt Development Project 的数字开发工作', required: ['将创意转化为', '开发部门', '互动产品开发', '网站运营', 'Discord 自动化'] },
  { route: 'member.html/index.html', label: 'member profile', title: '成员资料 | MCDP', description: '由成员本人在 Maryna Coazt Development Project 发布', required: ['正在加载成员资料', '成员资料', '暂不可用', '由 Maryna Coazt Development Project 的成员发布'], forbidden: ['Loading member profile', 'Profile unavailable.', 'This profile is private, has been unpublished, or the link is invalid.', 'Return to MCDP', 'Visit website'] },
  { route: 'settings/index.html', label: 'settings', title: '设置 | MCDP', description: '管理 MCDP 网站的常规偏好设置', required: ['设置', '常规偏好设置', '外观', '无障碍'] },
  { route: 'settings/language/index.html', label: 'language settings', title: '语言 | MCDP', description: '选择 MCDP 网站各页面使用的语言', required: ['选择您的首选语言'], requiredAttributes: ['aria-label="可用语言"'] },
  { route: 'settings/appearance/index.html', label: 'appearance settings', title: '外观 | MCDP', description: '自定义 MCDP 网站在此设备上的显示方式', required: ['外观', '背景风格', 'Midnight', 'Daylight', 'Evergreen', 'Amethyst'] },
  { route: 'settings/accessibility/index.html', label: 'accessibility settings', title: '无障碍 | MCDP', description: '查看让 MCDP 网站更易于使用的无障碍选项', required: ['无障碍', '尚未配置'] },
];

const forbiddenEnglish = [
  'The community, in motion.', 'Explore MCDP', 'Main navigation',
  'Official MCDP footer', 'Back to top', 'Explore this milestone',
  'view evidence', 'Download PNG', 'Original cooperation agreement',
  'Position currently unassigned.', 'Search positions, departments or people...',
  'Expand all', 'Collapse all', 'Search and filter historical milestones',
  'Showing all 30 recorded milestones.', 'About Us', 'Our History',
  'Profile unavailable.'
];

function visibleText(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ').trim();
}

for (const page of pages) {
  const file = join('dist', 'zh', page.route);
  assert.ok(existsSync(file), `Missing generated Chinese ${page.label} page: ${file}`);
  const html = readFileSync(file, 'utf8');
  assert.match(html, /<html[^>]*lang=["']zh["'][^>]*dir=["']ltr["']|<html[^>]*dir=["']ltr["'][^>]*lang=["']zh["']/, `Chinese document language or LTR direction missing on ${page.label}`);
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  const description = html.match(/<meta name=["']description["'] content=["']([^"']*)["']/i)?.[1] ?? '';
  assert.ok(title.includes(page.title), `Chinese ${page.label} title is missing localized metadata: ${page.title}`);
  assert.ok(description.includes(page.description), `Chinese ${page.label} description is missing localized metadata: ${page.description}`);
  const text = visibleText(html);
  for (const phrase of page.required) assert.ok(text.includes(phrase), `Chinese ${page.label} page is missing rendered text: ${phrase}`);
  for (const attribute of page.requiredAttributes ?? []) assert.ok(html.includes(attribute), `Chinese ${page.label} page is missing localized control text: ${attribute}`);
  for (const phrase of [...forbiddenEnglish, ...(page.forbidden ?? [])]) assert.ok(!text.includes(phrase), `English fallback remains visible on Chinese ${page.label} page: ${phrase}`);
}

const typography = readFileSync('public/responsive.css', 'utf8');
assert.ok(typography.includes('html[lang="zh"] body'), 'Simplified Chinese typography rules are missing.');
assert.ok(typography.includes('"Noto Sans SC"'), 'Chinese font fallback stack is missing.');
const sharedScript = readFileSync('public/script.js', 'utf8');
assert.ok(sharedScript.includes('routeLanguage=document.documentElement.lang'), 'Localized route must take priority over stale language preferences.');
for (const phrase of ['chineseAttributeTranslations','返回顶部','显示返回顶部按钮']) {
  assert.ok(sharedScript.includes(phrase), `Shared Chinese browser localization is missing: ${phrase}`);
}
const navigationScript = readFileSync('src/scripts/navigation.ts', 'utf8');
assert.ok(navigationScript.includes('打开导航菜单') && navigationScript.includes('关闭导航菜单'), 'Chinese navigation labels are missing.');
const presenceScript = readFileSync('src/scripts/presence.ts', 'utf8');
assert.ok(presenceScript.includes('在线') && presenceScript.includes('离线'), 'Chinese presence labels are missing.');

console.log(`Rendered Simplified Chinese coverage passed: ${pages.length} public and settings pages checked for visible text, metadata and shared controls.`);
