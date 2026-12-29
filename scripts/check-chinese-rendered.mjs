import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const pages = [
  { route: 'index.html', label: 'homepage', title: 'Maryna Coazt Development Project | 官方网站', description: '了解 Maryna Coazt Development Project (MCDP)', required: ['开发项目', '一个项目。', '多种可能。', '我们是谁', '三个部门。', '一个组织。', '我们的社区是支持各项工作的空间', 'Alti', 'Unbreakilo', 'Sameer', 'RayGaming', '1ts_alticraft', 'unbreakilo', 'ng.whoknowsme', 'raygaming0729'] },
  { route: 'about.html/index.html', label: 'about', title: '关于我们 | MCDP', description: '了解 Maryna Coazt Development Project', required: ['了解我们的 Discord 服务器目录', '关于我们', '我们的标准与原则', '我们的愿景', '我们的使命'] },
  { route: 'history.html/index.html', label: 'history', title: '发展历程 | MCDP', description: 'Maryna Coazt、ChillHub Community、Astryne Odyssey 和 Maryna Coazt Development Project 的历史记录', required: ['历史档案','我们的发展记录','浏览时间线','三个篇章。','历史焦点','塑造发展历程的重要转折。','搜索档案','档案索引','选择一个节点以查看相关记录','创立'], requiredAttributes: ['placeholder="搜索事件、日期、人物或关键词…"'] },
  { route: 'discord.html/index.html', label: 'Discord', title: 'Discord 社区 | MCDP', description: '了解 Maryna Coazt 官方 Discord 社区', required: ['Discord 服务器', '关于服务器', '组织架构', '创始人', '所有者', '共同所有者', '主管', '人力资源经理', '运营部门', '开发', '社区管理', '娱乐活动', '社区规范', '争议性内容', '敏感内容', '争议处理与举报', '全部展开', '全部折叠'], requiredAttributes: ['placeholder="搜索职位、部门或人员..."'] },
  { route: 'github.html/index.html', label: 'development', title: '开发 | MCDP', description: '探索 Maryna Coazt Development Project 的数字开发工作', required: ['将创意转化为', '开发部门', '互动产品开发', '网站运营', 'Discord 自动化'] },
  { route: 'member.html/index.html', label: 'member profile', title: '成员资料 | MCDP', description: '由成员本人在 Maryna Coazt Development Project 发布', required: ['正在加载成员资料', '成员资料', '暂不可用', '由 Maryna Coazt Development Project 的成员发布'], forbidden: ['Loading member profile', 'Profile unavailable.', 'Our community is a place to support our work', 'This profile is private, has been unpublished, or the link is invalid.', 'Return to MCDP', 'Visit website'] },
  { route: 'settings/index.html', label: 'settings', title: '设置 | MCDP', description: '管理 MCDP 网站的常规偏好设置', required: ['设置', '常规偏好设置', '外观', '无障碍'] },
  { route: 'settings/language/index.html', label: 'language settings', title: '语言 | MCDP', description: '选择 MCDP 网站各页面使用的语言', required: ['选择您的首选语言'], requiredAttributes: ['aria-label="可用语言"'] },
  { route: 'settings/appearance/index.html', label: 'appearance settings', title: '外观 | MCDP', description: '自定义 MCDP 网站在此设备上的显示方式', required: ['外观', '背景风格', 'Midnight', 'Daylight', 'Evergreen', 'Amethyst'] },
  { route: 'settings/accessibility/index.html', label: 'accessibility settings', title: '无障碍 | MCDP', description: '查看让 MCDP 网站更易于使用的无障碍选项', required: ['无障碍', '尚未配置'] },

  { route: 'account/index.html', label: 'account management', required: ['账户管理', '显示名称', '电子邮箱', '安全'] },
  { route: 'account/sign-in/index.html', label: 'account sign-in', required: ['登录', '电子邮箱', '密码', '忘记密码？'] },
  { route: 'account/sign-up/index.html', label: 'account sign-up', required: ['创建账户', '显示名称', '确认密码'] },
  { route: 'account/forgot-password/index.html', label: 'account recovery', required: ['重置密码', '发送恢复链接'] },
  { route: 'account/reset-password/index.html', label: 'account password reset', required: ['设置新密码', '新密码'] },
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
