import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm';

const SUPABASE_URL = 'https://cobuiispbwqilatkukbp.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_9pGk6MRO_UjN3kwrpyXdcA_xQE-snTQ';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const root = document.documentElement;
const basePath = root.dataset.basePath || '/Maryna-Coazt-Portfolio/';
const locale = root.lang || 'en';
const accountBase = basePath + (locale === 'en' ? '' : locale + '/') + 'account/';
const accountUrl = (view = '') => accountBase + (view ? view + '/' : '');
const $ = (selector, scope = document) => scope.querySelector(selector);

const messages = {
  en: { generic:'Something went wrong. Please try again.', checkEmail:'Check your inbox for the confirmation link. You can sign in after confirming your email.', resetSent:'If an account exists for that email, a recovery link will be sent.', passwordMismatch:'The passwords do not match.', passwordShort:'Use at least 8 characters.', saved:'Your changes have been saved.', emailSent:'A confirmation link has been sent to your new email address.', avatarInvalid:'Choose a PNG, JPG or WebP image no larger than 2 MB.', signedOut:'You have been signed out.' },
  ms: { generic:'Ralat berlaku. Sila cuba lagi.', checkEmail:'Semak peti masuk anda untuk pautan pengesahan. Anda boleh log masuk selepas mengesahkan e-mel.', resetSent:'Jika akaun wujud untuk e-mel tersebut, pautan pemulihan akan dihantar.', passwordMismatch:'Kata laluan tidak sepadan.', passwordShort:'Gunakan sekurang-kurangnya 8 aksara.', saved:'Perubahan anda telah disimpan.', emailSent:'Pautan pengesahan telah dihantar ke alamat e-mel baharu anda.', avatarInvalid:'Pilih imej PNG, JPG atau WebP yang tidak melebihi 2 MB.', signedOut:'Anda telah log keluar.' },
  hi: { generic:'कुछ गलत हुआ। कृपया फिर से प्रयास करें।', checkEmail:'पुष्टि लिंक के लिए अपना इनबॉक्स देखें। ईमेल की पुष्टि के बाद आप साइन इन कर सकते हैं।', resetSent:'यदि उस ईमेल के लिए खाता मौजूद है, तो रिकवरी लिंक भेजा जाएगा।', passwordMismatch:'पासवर्ड मेल नहीं खाते।', passwordShort:'कम से कम 8 अक्षरों का उपयोग करें।', saved:'आपके परिवर्तन सहेज लिए गए हैं।', emailSent:'आपके नए ईमेल पते पर पुष्टि लिंक भेज दिया गया है।', avatarInvalid:'2 MB से छोटी PNG, JPG या WebP छवि चुनें।', signedOut:'आप साइन आउट हो गए हैं।' },
  ar: { generic:'حدث خطأ. يرجى المحاولة مرة أخرى.', checkEmail:'تحقق من بريدك الوارد للحصول على رابط التأكيد. يمكنك تسجيل الدخول بعد تأكيد بريدك الإلكتروني.', resetSent:'إذا كان هناك حساب بهذا البريد، فسيتم إرسال رابط الاسترداد.', passwordMismatch:'كلمتا المرور غير متطابقتين.', passwordShort:'استخدم 8 أحرف على الأقل.', saved:'تم حفظ التغييرات.', emailSent:'تم إرسال رابط تأكيد إلى بريدك الإلكتروني الجديد.', avatarInvalid:'اختر صورة PNG أو JPG أو WebP لا يتجاوز حجمها 2 ميغابايت.', signedOut:'تم تسجيل خروجك.' },
  zh: { generic:'发生错误，请重试。', checkEmail:'请检查收件箱中的确认链接。确认邮箱后即可登录。', resetSent:'如果该邮箱存在账户，系统将发送恢复链接。', passwordMismatch:'两次输入的密码不一致。', passwordShort:'请至少使用 8 个字符。', saved:'更改已保存。', emailSent:'确认链接已发送到你的新邮箱。', avatarInvalid:'请选择不超过 2 MB 的 PNG、JPG 或 WebP 图片。', signedOut:'你已退出登录。' }
};
const t = messages[locale] || messages.en;
let authListenerBound = false;

function setMessage(form, message, success = false) {
  const target = $('[data-account-message]', form);
  if (!target) return;
  target.textContent = message || '';
  target.dataset.state = success ? 'success' : 'error';
}
function setPageMessage(message, success = false) {
  const target = $('[data-account-page-message]');
  if (!target) return;
  target.hidden = !message;
  target.textContent = message || '';
  target.dataset.state = success ? 'success' : 'error';
}
function setBusy(form, busy) {
  const button = $('button[type="submit"]', form);
  if (!button) return;
  if (!button.dataset.label) button.dataset.label = button.textContent || 'Submit';
  button.disabled = busy;
  button.textContent = busy ? 'Please wait…' : button.dataset.label;
}
const DISPLAY_NAME_FONTS = {
  'gg-sans': 'Arial, Helvetica, sans-serif', tempo: 'Trebuchet MS, Arial, sans-serif',
  sakura: 'Georgia, serif', jellybean: 'Verdana, Geneva, sans-serif',
  modern: 'Arial, Helvetica, sans-serif', medieval: 'Georgia, serif',
  '8bit': '"Courier New", monospace', vampyre: 'Georgia, serif',
  'monkey-bars': '"Trebuchet MS", Arial, sans-serif', mainframe: '"Courier New", monospace',
  headbang: 'Impact, Haettenschweiler, sans-serif', journal: 'Georgia, serif'
};
function applyDisplayNameStyle(style = {}) {
  const font = DISPLAY_NAME_FONTS[style.display_name_font] ? style.display_name_font : 'gg-sans';
  const effect = ['solid','gradient','neon','toon','pop','gummy','prism'].includes(style.display_name_effect) ? style.display_name_effect : 'solid';
  const primary = /^#[0-9a-f]{6}$/i.test(style.display_name_color || '') ? style.display_name_color : '#f1f1f1';
  const secondary = /^#[0-9a-f]{6}$/i.test(style.display_name_secondary_color || '') ? style.display_name_secondary_color : '#8b8fff';
  document.querySelectorAll('[data-edit-name-style-preview], [data-profile-name], [data-profile-editor-name]').forEach(node => {
    node.dataset.nameFont = font;
    node.dataset.nameEffect = effect;
    node.style.setProperty('--name-color', primary);
    node.style.setProperty('--name-secondary-color', secondary);
    node.style.fontFamily = DISPLAY_NAME_FONTS[font];
  });
  const secondaryGroup = $('[data-name-secondary-group]');
  if (secondaryGroup) secondaryGroup.hidden = effect !== 'gradient';
  document.querySelectorAll('[data-name-color]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.nameColor.toLowerCase() === primary.toLowerCase()));
  });
}
function bindDisplayNameStylePreview() {
  const form = $('[data-account-form="profile-details"]');
  if (!form || form.dataset.nameStyleReady === 'true') return;
  form.dataset.nameStyleReady = 'true';
  const font = $('[name="display_name_font"]', form);
  const effect = $('[name="display_name_effect"]', form);
  const color = $('[name="display_name_color"]', form);
  const secondary = $('[name="display_name_secondary_color"]', form);
  const name = $('[name="display_name"]', form);
  const update = () => applyDisplayNameStyle({
    display_name_font: font?.value, display_name_effect: effect?.value,
    display_name_color: color?.value, display_name_secondary_color: secondary?.value
  });
  [font,effect,color,secondary].forEach(field => field?.addEventListener('input', update));
  name?.addEventListener('input', () => {
    const sample = $('[data-edit-name-style-preview]');
    if (sample) sample.textContent = name.value.trim() || 'Your Display Name';
  });
  form.querySelectorAll('[data-name-color]').forEach(button => button.addEventListener('click', () => {
    if (color) color.value = button.dataset.nameColor;
    update();
  }));
  update();
}
const PROFILE_FRAMES = ['none','orbit','halo','laurel','circuit','floral','crown','celestial'];
const PROFILE_EFFECTS = ['none','aurora','stardust','ember','ocean','sakura','electric','eclipse'];
function applyProfileDecoration(profile = {}) {
  const frame = PROFILE_FRAMES.includes(profile.profile_frame) ? profile.profile_frame : 'none';
  const effect = PROFILE_EFFECTS.includes(profile.profile_effect) ? profile.profile_effect : 'none';
  document.querySelectorAll('.account-profile-avatar, .account-edit-avatar-preview, [data-decoration-frame-preview]').forEach(node => {
    node.dataset.profileFrame = frame;
  });
  document.querySelectorAll('[data-profile-cover], .account-edit-banner-preview, [data-decoration-effect-preview]').forEach(node => {
    node.dataset.profileEffect = effect;
  });
  const frameSelect = $('[data-profile-frame-select]');
  const effectSelect = $('[data-profile-effect-select]');
  const frameLabel = $('[data-frame-preview-label]');
  const effectLabel = $('[data-effect-preview-label]');
  if (frameSelect && frameSelect.value !== frame) frameSelect.value = frame;
  if (effectSelect && effectSelect.value !== effect) effectSelect.value = effect;
  if (frameLabel) frameLabel.textContent = frame === 'none' ? 'Default frame' : frame.charAt(0).toUpperCase() + frame.slice(1) + ' frame';
  if (effectLabel) effectLabel.textContent = effect === 'none' ? 'Default effect' : effect.charAt(0).toUpperCase() + effect.slice(1) + ' effect';
}
function bindProfileDecorationPreview() {
  const form = $('[data-account-form="profile-details"]');
  if (!form || form.dataset.decorationReady === 'true') return;
  form.dataset.decorationReady = 'true';
  const frame = $('[name="profile_frame"]', form);
  const effect = $('[name="profile_effect"]', form);
  const update = () => applyProfileDecoration({ profile_frame: frame?.value, profile_effect: effect?.value });
  frame?.addEventListener('change', update);
  effect?.addEventListener('change', update);
  update();
}
const PROFILE_PALETTES = ['midnight','daylight','evergreen','amethyst'];
function applyProfilePalettes(profile = {}) {
  const avatarFields = [...document.querySelectorAll('[data-account-form="profile-details"] [name="avatar_background"]')];
  const bannerFields = [...document.querySelectorAll('[data-account-form="profile-details"] [name="banner_background"]')];
  const avatar = PROFILE_PALETTES.includes(profile.avatar_background) ? profile.avatar_background : (avatarFields[0]?.value || 'midnight');
  const banner = PROFILE_PALETTES.includes(profile.banner_background) ? profile.banner_background : (bannerFields[0]?.value || 'midnight');
  avatarFields.forEach(field => { field.value = avatar; });
  bannerFields.forEach(field => { field.value = banner; });
  if (Object.hasOwn(profile, 'avatar_background')) {
    document.querySelectorAll('[data-avatar-background]').forEach(node => { node.dataset.avatarBackground = avatar; });
  }
  if (Object.hasOwn(profile, 'banner_background')) {
    document.querySelectorAll('[data-banner-background]').forEach(node => { node.dataset.bannerBackground = banner; });
  }
}
function bindImageCropper() {
  const forms = [...document.querySelectorAll('form[data-account-form="avatar"],form[data-account-form="banner"]')];
  forms.forEach(form => {
    const input = form.querySelector('input[type="file"]');
    if (!input || input.dataset.cropReady === 'true') return;
    input.dataset.cropReady = 'true';
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024) {
        setMessage(form, 'Choose a PNG, JPG or WebP image under 12 MB.', false); input.value = ''; return;
      }
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        const banner = form.dataset.accountForm === 'banner';
        const ratio = banner ? 3 : 1;
        const width = 600, height = Math.round(width / ratio);
        const dialog = document.createElement('dialog');
        dialog.className = 'account-crop-dialog';
        dialog.innerHTML = '<form method="dialog" class="account-crop-panel"><header><h2 id="account-crop-title">Crop '+(banner?'banner':'profile picture')+'</h2><button value="cancel" aria-label="Cancel">×</button></header><canvas width="'+width+'" height="'+height+'"></canvas><label>Zoom <input type="range" min="1" max="3" step=".01" value="1" data-crop-zoom></label><footer><button value="cancel">Cancel</button><button value="confirm" class="button button-primary">Use cropped image</button></footer></form>';
        dialog.setAttribute('aria-labelledby', 'account-crop-title');
        document.body.append(dialog);
        const canvas = dialog.querySelector('canvas'), ctx = canvas.getContext('2d'), zoom = dialog.querySelector('[data-crop-zoom]');
        const draw = () => {
          const scale = Math.max(width/image.width,height/image.height)*Number(zoom.value);
          const w=image.width*scale,h=image.height*scale;
          ctx.clearRect(0,0,width,height);ctx.drawImage(image,(width-w)/2,(height-h)/2,w,h);
        };
        zoom.addEventListener('input',draw);draw();
        dialog.addEventListener('close',async()=>{
          if(dialog.returnValue==='confirm'){
            const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.9));
            if(blob){const cropped=new File([blob],(banner?'banner':'avatar')+'.webp',{type:'image/webp'});const transfer=new DataTransfer();transfer.items.add(cropped);input.files=transfer.files;form.requestSubmit();}
          } else input.value='';
          URL.revokeObjectURL(url);dialog.remove();
        },{once:true});
        dialog.showModal();
      };
      image.onerror=()=>{URL.revokeObjectURL(url);setMessage(form,'That image could not be opened.',false);};
      image.src=url;
    });
  });
}
function getFormValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function validatePasswordPolicy(password) {
  const allowedSymbols = "!@#$%^&*()_+-=[]{};':\"|<>?,./`~";
  if (password.length < 8) throw new Error(t.passwordShort);
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || ![...password].some(char => allowedSymbols.includes(char))) {
    throw new Error('Password must include an uppercase letter, a lowercase letter, a number and a symbol.');
  }
}
function getAvatarUrl(path) {
  if (!path) return Promise.resolve(null);
  return supabase.storage.from('avatars').createSignedUrl(path, 3600)
    .then(({ data, error }) => error ? null : data?.signedUrl || null);
}
async function getProfile(user) {
  const { data, error } = await supabase.from('profiles')
    .select('display_name, username, username_changed_at, bio, pronouns, avatar_path, banner_path, created_at, display_name_font, display_name_effect, display_name_color, display_name_secondary_color, profile_frame, profile_effect, avatar_background, banner_background')
    .eq('id', user.id)
    .maybeSingle();
  if (error) throw error;
  return data || { display_name: user.user_metadata?.display_name || 'Member', username: null, username_changed_at: null, bio: null, pronouns: null, avatar_path: null, banner_path: null, created_at: user.created_at, display_name_font: 'gg-sans', display_name_effect: 'solid', display_name_color: '#f1f1f1', display_name_secondary_color: '#8b8fff', profile_frame: 'none', profile_effect: 'none', avatar_background: 'midnight', banner_background: 'midnight' };
}
async function renderHeader(session) {
  const widget = $('[data-account-widget]');
  if (!widget) return;
  const signedOutLinks = widget.querySelectorAll('[data-account-signed-out]');
  const signedInLinks = widget.querySelectorAll('[data-account-signed-in]');
  const userPanel = $('[data-account-user]', widget);
  const name = $('[data-account-name]', widget);
  const email = $('[data-account-email]', widget);
  const avatar = $('[data-account-avatar]', widget);
  signedOutLinks.forEach(el => { el.hidden = Boolean(session); });
  signedInLinks.forEach(el => { el.hidden = !session; });
  if (userPanel) userPanel.hidden = !session;
  if (!session) {
    if (avatar) avatar.textContent = 'M';
    return;
  }
  if (email) email.textContent = session.user.email || '';
  try {
    const profile = await getProfile(session.user);
    if (name) name.textContent = profile.display_name;
    if (avatar) {
      const url = await getAvatarUrl(profile.avatar_path);
      avatar.innerHTML = '';
      if (url) {
        const image = document.createElement('img');
        image.src = url;
        image.alt = '';
        avatar.append(image);
      } else avatar.textContent = (profile.display_name || 'M').trim().charAt(0).toUpperCase();
    }
  } catch {
    if (name) name.textContent = session.user.email || 'Member';
  }
}
function initializeAccountWidget() {
  const widget = $('[data-account-widget]');
  if (!widget || widget.dataset.ready === 'true') return;
  widget.dataset.ready = 'true';
  const trigger = $('[data-account-trigger]', widget);
  const menu = $('[data-account-menu]', widget);
  const close = () => {
    if (!trigger || !menu) return;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  };
  trigger?.addEventListener('click', () => {
    const open = trigger.getAttribute('aria-expanded') !== 'true';
    trigger.setAttribute('aria-expanded', String(open));
    if (menu) menu.hidden = !open;
  });
  document.addEventListener('pointerdown', event => {
    if (menu && !widget.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
  $('[data-account-signout]', widget)?.addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();
    if (error) return;
    window.location.assign(basePath + (root.lang === 'en' ? '' : root.lang + '/'));
  });
}
function setLifecycleAccountView(statusValue, deletionDeadline = null) {
  const disabled = statusValue === 'disabled';
  const pending = statusValue === 'pending_deletion';
  const processing = statusValue === 'deletion_processing';
  const deleted = statusValue === 'deleted';
  const status = $('[data-lifecycle-status]');
  const disableButton = $('[data-lifecycle-disable]');
  const restoreButton = $('[data-lifecycle-restore]');
  const disabledNotice = $('[data-lifecycle-disabled-notice]');
  const deleteButton = $('[data-lifecycle-delete-request]');
  const cancelDeleteButton = $('[data-lifecycle-cancel-deletion]');
  const pendingNotice = $('[data-lifecycle-pending-notice]');
  if (status) {
    status.textContent = disabled ? 'Disabled' : pending ? 'Deletion pending' : processing ? 'Deletion processing' : deleted ? 'Deleted' : 'Active';
    status.dataset.lifecycleStatus = statusValue;
    status.classList.toggle('security-state-active', statusValue === 'active');
  }
  if (disableButton) disableButton.hidden = disabled || pending || processing || deleted;
  if (restoreButton) restoreButton.hidden = !disabled;
  if (disabledNotice) disabledNotice.hidden = !disabled;
  if (deleteButton) deleteButton.hidden = pending || disabled || processing || deleted;
  if (cancelDeleteButton) cancelDeleteButton.hidden = !pending;
  if (pendingNotice) {
    pendingNotice.hidden = !pending && !processing;
    if (pending && deletionDeadline) {
      const deadline = new Date(deletionDeadline);
      pendingNotice.textContent = 'Deletion requested. You can cancel before ' + new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'short', timeZoneName: 'short' }).format(deadline) + '. If you do not cancel before the deadline, permanent deletion will begin.';
    } else if (processing) {
      pendingNotice.textContent = 'Permanent deletion is being processed. This account can no longer be restored or cancelled.';
    }
  }
  const cover = $('[data-profile-cover]');
  const actions = $('.account-profile-actions');
  const mainPanel = $('[data-account-panel="main"]');
  if (cover) cover.hidden = disabled || processing || deleted;
  if (actions) actions.hidden = disabled || processing || deleted;
  if (mainPanel) mainPanel.hidden = disabled || processing || deleted;
  document.querySelectorAll('.security-group').forEach((group, index) => { group.hidden = disabled && index < 2; });
  if (disabled) $('[data-account-tab="security"]')?.click();
}

async function loadManagementPage(session) {
  const panel = $('[data-account-management]') || $('[data-account-edit-page]');
  if (!panel) return;
  if (!session) {
    window.location.replace(accountUrl('sign-in'));
    return;
  }
  panel.hidden = false;
  const statusResponse = await supabase.functions.invoke('mcdp-account-lifecycle', { body: { action: 'status' } });
  if (statusResponse.error || !statusResponse.data?.success) {
    throw statusResponse.error || new Error(statusResponse.data?.error || 'Account status could not be checked.');
  }
  const lifecycleStatus = statusResponse.data.status || 'active';
  if (lifecycleStatus === 'disabled') {
    if ($('[data-account-edit-page]')) { window.location.replace(accountUrl('')); return; }
    setLifecycleAccountView('disabled');
    return;
  }
  if (lifecycleStatus === 'deletion_processing' || lifecycleStatus === 'deleted') {
    setLifecycleAccountView(lifecycleStatus);
    return;
  }
  setLifecycleAccountView(lifecycleStatus, statusResponse.data.deletion_scheduled_for);
  const user = session.user;
  const profile = await getProfile(user);
  const nameInput = $('[data-account-form="profile"] [name="display_name"]');
  if (nameInput) nameInput.value = profile.display_name || '';
  const emailInput = $('[data-account-form="email"] [name="email"]');
  if (emailInput) emailInput.value = user.email || '';
  const editName = $('[data-account-form="profile-details"] [name="display_name"]');
  const usernameInput = $('[data-username-change-form] [name="username"]');
  const usernameCooldown = $('[data-username-cooldown]');
  const editBio = $('[data-account-form="profile-details"] [name="bio"]');
  const editPronouns = $('[data-account-form="profile-details"] [name="pronouns"]');
  const customPronounsField = $('[data-account-form="profile-details"] [name="pronouns_custom"]');
  const customPronounsLabel = $('[data-pronouns-custom-field]');
  if (editName) editName.value = profile.display_name || '';
  if (usernameInput) usernameInput.value = profile.username || '';
  if (usernameCooldown) {
    if (profile.username_changed_at) {
      const availableAt = new Date(new Date(profile.username_changed_at).getTime() + 7 * 24 * 60 * 60 * 1000);
      const locked = availableAt.getTime() > Date.now();
      usernameCooldown.textContent = locked ? 'Username changes are available again ' + new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(availableAt) + '.' : 'Your seven-day username change waiting period has ended.';
      const trigger = $('[data-username-change-trigger]');
      if (trigger) trigger.disabled = locked;
    } else usernameCooldown.textContent = 'You can change your username. A seven-day waiting period begins after the change.';
  }
  if (editBio) editBio.value = profile.bio || '';
  const standardPronouns = ['He/Him','She/Her','They/Them','He/They','She/They','He/She','They/He','They/She'];
  const isStandardPronoun = standardPronouns.includes(profile.pronouns);
  if (editPronouns) editPronouns.value = !profile.pronouns ? '' : isStandardPronoun ? profile.pronouns : '__custom';
  if (customPronounsField) customPronounsField.value = profile.pronouns && !isStandardPronoun ? profile.pronouns : '';
  if (customPronounsLabel) customPronounsLabel.hidden = editPronouns?.value !== '__custom';
  const styleForm = $('[data-account-form="profile-details"]');
  if (styleForm) {
    const stylePreview = $('[data-edit-name-style-preview]');
    if (stylePreview) stylePreview.textContent = profile.display_name || 'Your Display Name';
    const fontField = $('[name="display_name_font"]', styleForm);
    const effectField = $('[name="display_name_effect"]', styleForm);
    const colorField = $('[name="display_name_color"]', styleForm);
    const secondaryField = $('[name="display_name_secondary_color"]', styleForm);
    if (fontField) fontField.value = profile.display_name_font || 'gg-sans';
    if (effectField) effectField.value = profile.display_name_effect || 'solid';
    if (colorField) colorField.value = profile.display_name_color || '#f1f1f1';
    if (secondaryField) secondaryField.value = profile.display_name_secondary_color || '#8b8fff';
    const frameField = $('[name="profile_frame"]', styleForm);
    const profileEffectField = $('[name="profile_effect"]', styleForm);
    if (frameField) frameField.value = profile.profile_frame || 'none';
    if (profileEffectField) profileEffectField.value = profile.profile_effect || 'none';
  }
  applyDisplayNameStyle(profile);
  applyProfileDecoration(profile);
  const profileName = $('[data-profile-name]');
  const editorName = $('[data-profile-editor-name]');
  const editorHandle = $('[data-profile-editor-handle]');
  const profileEmail = $('[data-profile-email]');
  const username = $('[data-profile-username]');
  const bio = $('[data-profile-bio]');
  const memberSince = $('[data-profile-member-since]');
  if (profileName) profileName.textContent = profile.display_name || 'Member';
  if (editorName) editorName.textContent = profile.display_name || 'Member';
  if (editorHandle) editorHandle.textContent = profile.username ? '@' + profile.username : '@username';
  if (profileEmail) profileEmail.textContent = user.email || '';
  if (username) username.textContent = profile.username ? '@' + profile.username : '@username not set';
  const profilePronouns = $('[data-profile-pronouns]');
  if (profilePronouns) {
    profilePronouns.textContent = profile.pronouns || '';
    profilePronouns.hidden = !profile.pronouns;
  }
  if (bio) bio.textContent = profile.bio || 'No biography added yet.';
  if (memberSince) {
    const joined = profile.created_at || user.created_at;
    if (joined) {
      const date = new Date(joined);
      memberSince.dateTime = date.toISOString();
      memberSince.textContent = new Intl.DateTimeFormat(locale, { day:'numeric', month:'short', year:'numeric' }).format(date);
    }
  }
  applyProfilePalettes(profile);
  const avatarUrl = await getAvatarUrl(profile.avatar_path);
  document.querySelectorAll('[data-profile-avatar], [data-profile-avatar-preview]').forEach(avatar => {
    if (avatarUrl) { avatar.src = avatarUrl; avatar.hidden = false; }
    else { avatar.removeAttribute('src'); avatar.hidden = true; }
  });
  const fallback = $('[data-profile-avatar-fallback]');
  if (fallback) fallback.textContent = (profile.display_name || 'M').trim().charAt(0).toUpperCase();
  const editAvatar = $('[data-edit-avatar-preview]');
  const editFallback = $('[data-edit-avatar-fallback]');
  if (editAvatar) { editAvatar.src = avatarUrl || ''; editAvatar.hidden = !avatarUrl; }
  if (editFallback) editFallback.hidden = Boolean(avatarUrl);
  const banner = $('[data-profile-banner]');
  const bannerUrl = await getAvatarUrl(profile.banner_path);
  if (banner) {
    if (bannerUrl) { banner.src = bannerUrl; banner.hidden = false; }
    else { banner.removeAttribute('src'); banner.hidden = true; }
  }
  const editBanner = $('[data-edit-banner-preview]');
  if (editBanner) { editBanner.src = bannerUrl || ''; editBanner.hidden = !bannerUrl; }
  const bioCount = $('[data-bio-count]');
  const bioInput = $('[data-account-form="profile-details"] [name="bio"]');
  if (bioCount && bioInput) bioCount.textContent = String(bioInput.value.length);
}
function bindAccountTabs() {
  const tabs = [...document.querySelectorAll('[data-account-tab]')];
  const panels = [...document.querySelectorAll('[data-account-panel]')];
  if (!tabs.length) return;
  const activateTab = tab => {
    const selected = tab.dataset.accountTab;
    tabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = panel.dataset.accountPanel !== selected; });
  };
  tabs.forEach((tab, index) => {
    if (tab.dataset.ready === 'true') return;
    tab.dataset.ready = 'true';
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      const rtl = document.documentElement.dir === 'rtl';
      let nextIndex = null;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      if (event.key === 'ArrowRight') nextIndex = (index + (rtl ? -1 : 1) + tabs.length) % tabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index + (rtl ? 1 : -1) + tabs.length) % tabs.length;
      if (nextIndex === null) return;
      event.preventDefault();
      tabs[nextIndex].focus();
      activateTab(tabs[nextIndex]);
    });
  });
}
function bindProfileEditor() {
  const editor = $('[data-profile-editor]');
  const open = $('[data-profile-edit-toggle]');
  const close = $('[data-profile-edit-close]');
  if (!editor || !open || open.dataset.ready === 'true') return;
  open.dataset.ready = 'true';
  const setOpen = value => {
    editor.hidden = !value;
    open.setAttribute('aria-expanded', String(value));
    if (value) editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  open.addEventListener('click', () => setOpen(editor.hidden));
  close?.addEventListener('click', () => setOpen(false));
}

function lifecycleVerificationMessage(error) {
  const code = error?.code || error?.error_code || '';
  if (error?.name === 'NotAllowedError' || error?.name === 'AbortError' || code === 'ERROR_CEREMONY_ABORTED') return 'The passkey request was cancelled or timed out. Try again.';
  if (code === 'webauthn_credential_not_found') return 'No registered passkey was found for this account.';
  if (/invalid|expired|incorrect/i.test(error?.message || '')) return 'The password or authenticator code is incorrect or expired.';
  return error?.message || t.generic;
}
function bindLifecycleVerification() {
  const trigger = $('[data-lifecycle-verify]');
  const disableTrigger = $('[data-lifecycle-disable]');
  const restoreTrigger = $('[data-lifecycle-restore]');
  const deleteTrigger = $('[data-lifecycle-delete-request]');
  const cancelDeleteTrigger = $('[data-lifecycle-cancel-deletion]');
  const dialog = $('[data-lifecycle-dialog]');
  if ((!trigger && !disableTrigger && !restoreTrigger && !deleteTrigger && !cancelDeleteTrigger) || !dialog || dialog.dataset.ready === 'true') return;
  dialog.dataset.ready = 'true';
  const closeButton = $('[data-lifecycle-close]', dialog);
  const passwordForm = $('[data-lifecycle-password-form]', dialog);
  const emailInput = $('[data-lifecycle-email]', dialog);
  const passwordInput = $('[data-lifecycle-password]', dialog);
  const passkeyButton = $('[data-lifecycle-passkey]', dialog);
  const totpPanel = $('[data-lifecycle-totp]', dialog);
  const factorSelect = $('[data-lifecycle-factor]', dialog);
  const codeInput = $('[data-lifecycle-code]', dialog);
  const totpButton = $('[data-lifecycle-totp-submit]', dialog);
  const message = $('[data-lifecycle-dialog-message]', dialog);
  const verifiedNote = $('[data-lifecycle-verified]', dialog);
  const usernameTrigger = $('[data-username-change-trigger]');
  const usernameInput = $('[data-username-change-form] [name="username"]');
  const usernameMessage = $('[data-username-change-message]');
  let expectedUserId = null;
  let pendingAction = 'verify';
  let verifiedFactors = [];
  let selectedFactor = null;
  let previousFocus = null;
  const say = (value, success = false) => {
    message.textContent = value || '';
    message.dataset.state = success ? 'success' : 'error';
  };
  const close = () => {
    dialog.hidden = true;
    passwordInput.value = '';
    codeInput.value = '';
    say('');
    previousFocus?.focus();
  };
  const open = async (action = 'verify') => {
    pendingAction = action;
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw new Error('Sign in again before verifying your identity.');
    expectedUserId = data.session.user.id;
    previousFocus = document.activeElement;
    verifiedNote.hidden = true;
    totpPanel.hidden = true;
    codeInput.value = '';
    const identities = data.session.user.identities || [];
    const canUsePassword = Boolean(data.session.user.email && identities.some(identity => identity.provider === 'email'));
    emailInput.value = data.session.user.email || '';
    passwordForm.hidden = !canUsePassword;
    passkeyButton.hidden = true;
    if (passkeySupportMessage()) {
      passkeyButton.hidden = true;
    } else {
      try {
        const { data: passkeys, error } = await supabase.auth.passkey.list();
        if (error) throw error;
        passkeyButton.hidden = !Array.isArray(passkeys) || passkeys.length === 0;
      } catch {
        passkeyButton.hidden = true;
      }
    }
    const factors = await listTotpFactors();
    verifiedFactors = factors.filter(factor => factor.status === 'verified');
    if (!canUsePassword && passkeyButton.hidden) throw new Error('This account has no supported registered sign-in method available on this device.');
    dialog.hidden = false;
    (canUsePassword ? passwordInput : passkeyButton).focus();
  };
  const verifyServerSide = async () => {
    const { data, error } = await supabase.functions.invoke('mcdp-account-lifecycle', { body: { action: 'verify' } });
    if (error) throw error;
    if (!data?.success || data.status !== 'verified') throw new Error(data?.error || 'The server could not verify your identity.');
    const until = data.verified_until ? new Date(data.verified_until) : null;
    verifiedNote.textContent = 'Identity verified by the server' + (until && !Number.isNaN(until.getTime()) ? ' until ' + new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(until) : '') + '. This verification expires after five minutes.';
    verifiedNote.hidden = false;
    if (['disable', 'restore', 'request_delete', 'cancel_delete'].includes(pendingAction)) {
      const action = pendingAction;
      const confirmations = { disable: 'DISABLE', restore: 'RESTORE', request_delete: 'DELETE', cancel_delete: 'CANCEL_DELETE' };
      const confirmation = confirmations[action];
      const { data: result, error: actionError } = await supabase.functions.invoke('mcdp-account-lifecycle', {
        body: { action, confirmation },
      });
      if (actionError) throw actionError;
      if (!result?.success) throw new Error(result?.error || 'The account status could not be changed.');
      if (action === 'disable') {
        say('Your account is disabled. You will be signed out now. Sign in again to restore it.', true);
        await supabase.auth.signOut({ scope: 'local' });
        window.location.assign(accountUrl('sign-in'));
        return;
      }
      if (action === 'request_delete') {
        const deadline = result.deletion_scheduled_for ? new Date(result.deletion_scheduled_for) : null;
        say('Your seven-day deletion period has started' + (deadline ? '. Cancellation is available until ' + new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZoneName: 'short' }).format(deadline) + '.' : '.'), true);
        window.setTimeout(() => window.location.reload(), 1200);
        return;
      }
      say(action === 'cancel_delete' ? 'Your deletion request has been cancelled. Reloading your account…' : 'Your account has been restored. Reloading your profile…', true);
      window.setTimeout(() => window.location.reload(), 700);
      return;
    }
    if (pendingAction === 'change_username') {
      const username = (usernameInput?.value || '').trim();
      if (!/^[a-z][a-z0-9_]{2,23}$/.test(username)) throw new Error('Enter a valid username: 3–24 lowercase letters, numbers or underscores, starting with a letter.');
      const { data: result, error: changeError } = await supabase.functions.invoke('mcdp-account-lifecycle', { body: { action: 'change_username', username } });
      if (changeError) throw changeError;
      if (!result?.success) {
        const error = new Error(result?.message || 'The username could not be changed.');
        error.status = result?.status;
        throw error;
      }
      if (usernameMessage) { usernameMessage.textContent = 'Username updated successfully. You can change it again after ' + new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(result.available_at)) + '.'; usernameMessage.dataset.state = 'success'; }
      say('Your username has been changed to @' + result.username + '.', true);
      usernameInput.value = result.username;
      window.setTimeout(() => window.location.reload(), 1000);
      return;
    }
    say('Your identity has been verified by the server. This verification expires after five minutes.', true);
    passwordForm.hidden = true;
    passkeyButton.hidden = true;
    totpPanel.hidden = true;
  };
  const finishFirstFactor = async response => {
    const user = response?.data?.user || response?.data?.session?.user;
    if (!user?.id) throw new Error('Sign-in did not return a verified account session.');
    if (user.id !== expectedUserId) {
      await supabase.auth.signOut();
      throw new Error('That sign-in method belongs to a different account. You have been signed out; sign in to the original account and try again.');
    }
    if (verifiedFactors.length) {
      factorSelect.replaceChildren();
      verifiedFactors.forEach(factor => {
        const option = document.createElement('option');
        option.value = factor.id;
        option.textContent = factor.friendly_name || 'Authenticator app';
        factorSelect.append(option);
      });
      selectedFactor = verifiedFactors[0];
      factorSelect.hidden = verifiedFactors.length < 2;
      factorSelect.addEventListener('change', () => {
        selectedFactor = verifiedFactors.find(factor => factor.id === factorSelect.value) || verifiedFactors[0];
      });
      passwordForm.hidden = true;
      passkeyButton.hidden = true;
      totpPanel.hidden = false;
      codeInput.focus();
      say('First factor accepted. Enter a current six-digit code from your authenticator app.');
      return;
    }
    await verifyServerSide();
  };
  passwordForm.addEventListener('submit', async event => {
    event.preventDefault();
    const password = passwordInput.value;
    if (!password) { say('Enter your account password.'); return; }
    const submit = $('button[type="submit"]', passwordForm);
    submit.disabled = true;
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: emailInput.value, password });
      if (error) throw error;
      await finishFirstFactor({ data });
    } catch (error) { say(lifecycleVerificationMessage(error)); }
    finally { submit.disabled = false; }
  });
  passkeyButton.addEventListener('click', async () => {
    passkeyButton.disabled = true;
    try {
      const { data, error } = await supabase.auth.signInWithPasskey();
      if (error) throw error;
      await finishFirstFactor({ data });
    } catch (error) { say(lifecycleVerificationMessage(error)); }
    finally { passkeyButton.disabled = false; }
  });
  totpButton.addEventListener('click', async () => {
    const code = codeInput.value.trim();
    if (!selectedFactor || !/^\d{6}$/.test(code)) { say('Enter exactly six digits from your authenticator app.'); codeInput.focus(); return; }
    totpButton.disabled = true;
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: selectedFactor.id });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({ factorId: selectedFactor.id, challengeId: challenge.id, code });
      if (verifyError) throw verifyError;
      await supabase.auth.refreshSession();
      await verifyServerSide();
    } catch (error) { say(lifecycleVerificationMessage(error)); codeInput.select(); }
    finally { totpButton.disabled = false; }
  });
  codeInput.addEventListener('input', () => { codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 6); });
  const launchVerification = async (button, action) => {
    if (!button) return;
    button.disabled = true;
    say('');
    try { await open(action); }
    catch (error) { say(lifecycleVerificationMessage(error)); }
    finally { button.disabled = false; }
  };
  trigger?.addEventListener('click', () => launchVerification(trigger, 'verify'));
  usernameTrigger?.addEventListener('click', () => {
    const username = (usernameInput?.value || '').trim();
    if (!/^[a-z][a-z0-9_]{2,23}$/.test(username)) {
      if (usernameMessage) { usernameMessage.textContent = 'Enter a valid username: 3–24 lowercase letters, numbers or underscores, starting with a letter.'; usernameMessage.dataset.state = 'error'; }
      usernameInput?.focus();
      return;
    }
    if (usernameMessage) { usernameMessage.textContent = ''; usernameMessage.dataset.state = ''; }
    launchVerification(usernameTrigger, 'change_username');
  });
  disableTrigger?.addEventListener('click', () => launchVerification(disableTrigger, 'disable'));
  restoreTrigger?.addEventListener('click', () => launchVerification(restoreTrigger, 'restore'));
  deleteTrigger?.addEventListener('click', () => {
    if (window.confirm('Request permanent account deletion? Your account will remain recoverable for exactly seven days. You can cancel before the deadline.')) launchVerification(deleteTrigger, 'request_delete');
  });
  cancelDeleteTrigger?.addEventListener('click', () => {
    if (window.confirm('Cancel your pending account deletion request? Your account will remain active.')) launchVerification(cancelDeleteTrigger, 'cancel_delete');
  });
  closeButton.addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  document.addEventListener('keydown', event => { if (!dialog.hidden && event.key === 'Escape') close(); });
}

function bindPageSignOut() {
  const button = $('[data-account-page-signout]');
  if (!button || button.dataset.ready === 'true') return;
  button.dataset.ready = 'true';
  button.addEventListener('click', async () => {
    button.disabled = true;
    const { error } = await supabase.auth.signOut();
    if (error) {
      button.disabled = false;
      setPageMessage(error.message, false);
      return;
    }
    window.location.assign(basePath + (root.lang === 'en' ? '' : root.lang + '/'));
  });
}

function passkeySupportMessage() {
  if (!window.isSecureContext) return 'Passkeys require a secure HTTPS connection.';
  if (!window.PublicKeyCredential || !navigator.credentials) return 'This browser or device does not support WebAuthn passkeys.';
  return '';
}
function passkeyErrorMessage(error) {
  const name = error?.name || '';
  const code = error?.code || error?.error_code || '';
  if (name === 'NotAllowedError' || name === 'AbortError' || code === 'ERROR_CEREMONY_ABORTED') return 'Passkey request cancelled or timed out. Try again when ready.';
  if (code === 'webauthn_credential_exists') return 'This passkey is already registered to your account.';
  if (code === 'too_many_passkeys') return 'Your account has reached its passkey limit.';
  if (code === 'passkey_disabled') return 'Passkey authentication is not enabled for this project.';
  if (code === 'webauthn_credential_not_found') return 'No matching passkey was found for this account.';
  return error?.message || t.generic;
}
async function loadPasskeys() {
  const list = $('[data-passkey-list]');
  const empty = $('[data-passkey-empty]');
  const support = $('[data-passkey-support]');
  if (!list) return;
  const unsupported = passkeySupportMessage();
  if (support) support.textContent = unsupported || 'Use a supported browser on HTTPS. You can use device biometrics, a device PIN, a password manager or a compatible hardware security key.';
  if (unsupported) {
    list.replaceChildren();
    if (empty) { empty.hidden = false; empty.textContent = unsupported; }
    return;
  }
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return;
  const { data, error } = await supabase.auth.passkey.list();
  if (error) throw error;
  list.replaceChildren();
  const passkeys = Array.isArray(data) ? data : [];
  if (empty) empty.hidden = passkeys.length > 0;
  passkeys.forEach(passkey => {
    const item = document.createElement('article');
    item.className = 'security-passkey-item';
    const details = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = passkey.friendly_name || 'Passkey';
    const meta = document.createElement('small');
    const created = passkey.created_at ? new Date(passkey.created_at) : null;
    meta.textContent = created && !Number.isNaN(created.getTime()) ? 'Added ' + new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(created) : 'Registered passkey';
    details.append(name, meta);
    const actions = document.createElement('div');
    actions.className = 'security-passkey-actions';
    const rename = document.createElement('button');
    rename.type = 'button'; rename.className = 'security-text-action'; rename.textContent = 'Rename';
    rename.addEventListener('click', async () => {
      const nextName = window.prompt('Name this passkey (up to 120 characters):', passkey.friendly_name || '');
      if (nextName === null) return;
      const friendlyName = nextName.trim();
      if (!friendlyName || friendlyName.length > 120) { setPageMessage('Enter a name between 1 and 120 characters.', false); return; }
      rename.disabled = true;
      try {
        const { error: updateError } = await supabase.auth.passkey.update({ passkeyId: passkey.id, friendlyName });
        if (updateError) throw updateError;
        setPageMessage('Passkey renamed.', true);
        await loadPasskeys();
      } catch (err) { setPageMessage(passkeyErrorMessage(err), false); }
      finally { rename.disabled = false; }
    });
    const remove = document.createElement('button');
    remove.type = 'button'; remove.className = 'security-text-action security-text-danger'; remove.textContent = 'Remove';
    remove.addEventListener('click', async () => {
      if (!window.confirm('Remove this passkey from your account? This device will no longer be able to use it to sign in.')) return;
      remove.disabled = true;
      try {
        const { error: deleteError } = await supabase.auth.passkey.delete({ passkeyId: passkey.id });
        if (deleteError) throw deleteError;
        setPageMessage('Passkey removed.', true);
        await loadPasskeys();
      } catch (err) { setPageMessage(passkeyErrorMessage(err), false); }
      finally { remove.disabled = false; }
    });
    actions.append(rename, remove);
    item.append(details, actions);
    list.append(item);
  });
}
function bindPasskeyControls() {
  const register = $('[data-passkey-register]');
  if (register && register.dataset.ready !== 'true') {
    register.dataset.ready = 'true';
    register.addEventListener('click', async () => {
      const support = passkeySupportMessage();
      if (support) { setPageMessage(support, false); return; }
      register.disabled = true;
      setPageMessage('Follow your browser or device prompt to create a passkey.', true);
      try {
        const { data, error } = await supabase.auth.registerPasskey();
        if (error) throw error;
        setPageMessage('Passkey registered successfully.', true);
        await loadPasskeys();
      } catch (error) { setPageMessage(passkeyErrorMessage(error), false); }
      finally { register.disabled = false; }
    });
  }
  const signIn = $('[data-passkey-signin]');
  if (signIn && signIn.dataset.ready !== 'true') {
    signIn.dataset.ready = 'true';
    signIn.addEventListener('click', async () => {
      const support = passkeySupportMessage();
      const form = signIn.closest('form');
      if (support) { setMessage(form, support, false); return; }
      signIn.disabled = true;
      setMessage(form, 'Follow your browser or device prompt to sign in.', true);
      try {
        const { data, error } = await supabase.auth.signInWithPasskey();
        if (error) throw error;
        if (!data?.session || !data?.user) throw new Error('Passkey sign-in did not return an authenticated session.');
        const needsMfa = await completePasswordSignInMfa(form);
        if (!needsMfa) window.location.assign(accountUrl());
      } catch (error) { setMessage(form, passkeyErrorMessage(error), false); }
      finally { signIn.disabled = false; }
    });
  }
}


function mfaErrorMessage(error) {
  const name = error?.name || '';
  if (name === 'AbortError' || name === 'NotAllowedError') return 'The verification was cancelled. Try again.';
  if (/invalid|expired|incorrect|verification code/i.test(error?.message || '')) return 'That six-digit code is invalid or expired. Check your authenticator app and try again.';
  return error?.message || t.generic;
}
async function listTotpFactors() {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw error;
  return data?.totp || [];
}
async function loadMfaFactors() {
  const list = $('[data-mfa-factor-list]');
  const empty = $('[data-mfa-factor-empty]');
  if (!list) return;
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return;
  const factors = await listTotpFactors();
  list.replaceChildren();
  const verified = factors.filter(factor => factor.status === 'verified');
  if (empty) empty.hidden = factors.length > 0;
  factors.forEach(factor => {
    const row = document.createElement('article');
    row.className = 'security-mfa-factor';
    const details = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = factor.friendly_name || 'Authenticator app';
    const meta = document.createElement('small');
    meta.textContent = factor.status === 'verified' ? 'Active · TOTP authenticator' : 'Setup not completed';
    details.append(name, meta);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'security-text-action security-text-danger';
    remove.textContent = 'Remove';
    remove.addEventListener('click', async () => {
      if (!window.confirm('Remove this authenticator from your account? Sign-in will no longer require codes from this authenticator.')) return;
      remove.disabled = true;
      try {
        const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aalError) throw aalError;
        if (factor.status === 'verified' && aal?.currentLevel !== 'aal2') {
          const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id });
          if (challengeError) throw challengeError;
          const code = window.prompt('Enter the current six-digit code from this authenticator to confirm removal:');
          if (code === null) return;
          if (!/^\d{6}$/.test(code.trim())) throw new Error('Enter exactly six digits.');
          const { error: verifyError } = await supabase.auth.mfa.verify({ factorId: factor.id, challengeId: challenge.id, code: code.trim() });
          if (verifyError) throw verifyError;
        }
        const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
        if (removeError) throw removeError;
        await supabase.auth.refreshSession();
        setPageMessage('Authenticator removed.', true);
        await loadMfaFactors();
      } catch (error) {
        setPageMessage(mfaErrorMessage(error), false);
      } finally {
        remove.disabled = false;
      }
    });
    row.append(details, remove);
    list.append(row);
  });
  const state = $('[data-mfa-state]');
  if (state) state.textContent = verified.length ? 'Enabled' : 'Not enabled';
}
function bindMfaControls() {
  const setup = $('[data-mfa-enroll]');
  const panel = $('[data-mfa-setup]');
  const qr = $('[data-mfa-qr]');
  const secret = $('[data-mfa-secret]');
  const codeInput = $('[data-mfa-code]');
  const verify = $('[data-mfa-verify]');
  const cancel = $('[data-mfa-cancel]');
  if (!setup || setup.dataset.ready === 'true') return;
  setup.dataset.ready = 'true';
  let pendingFactorId = null;
  const closeSetup = () => {
    panel.hidden = true;
    if (qr) qr.removeAttribute('src');
    if (secret) secret.textContent = '';
    if (codeInput) codeInput.value = '';
    pendingFactorId = null;
  };
  setup.addEventListener('click', async () => {
    setup.disabled = true;
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) throw new Error('Sign in again before setting up an authenticator.');
      const enteredName = window.prompt('Name this authenticator:', 'Authenticator app');
      if (enteredName === null) return;
      const friendlyName = enteredName.trim();
      if (!friendlyName || friendlyName.length > 80) throw new Error('Enter a name between 1 and 80 characters.');
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName });
      if (error) throw error;
      pendingFactorId = data.id;
      if (qr) qr.src = data.totp.qr_code;
      if (secret) secret.textContent = data.totp.secret;
      if (panel) panel.hidden = false;
      setPageMessage('Scan the QR code or enter the setup key, then verify the six-digit code.', true);
      codeInput?.focus();
    } catch (error) {
      setPageMessage(mfaErrorMessage(error), false);
    } finally {
      setup.disabled = false;
    }
  });
  cancel?.addEventListener('click', async () => {
    if (pendingFactorId && window.confirm('Cancel this authenticator setup?')) {
      try {
        await supabase.auth.mfa.unenroll({ factorId: pendingFactorId });
      } catch {}
    }
    closeSetup();
    setPageMessage('', true);
    loadMfaFactors().catch(error => setPageMessage(mfaErrorMessage(error), false));
  });
  verify?.addEventListener('click', async () => {
    const code = (codeInput?.value || '').trim();
    if (!pendingFactorId) { setPageMessage('Start authenticator setup first.', false); return; }
    if (!/^\d{6}$/.test(code)) { setPageMessage('Enter exactly six digits from your authenticator app.', false); codeInput?.focus(); return; }
    verify.disabled = true;
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: pendingFactorId });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({ factorId: pendingFactorId, challengeId: challenge.id, code });
      if (verifyError) throw verifyError;
      await supabase.auth.refreshSession();
      closeSetup();
      setPageMessage('Authenticator enabled. Your account now has two-factor authentication.', true);
      await loadMfaFactors();
    } catch (error) {
      setPageMessage(mfaErrorMessage(error), false);
      codeInput?.select();
    } finally {
      verify.disabled = false;
    }
  });
  codeInput?.addEventListener('input', () => { codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 6); });
}
async function showSignInMfaChallenge(form, factors) {
  const challengeHost = document.createElement('section');
  challengeHost.className = 'account-mfa-challenge';
  challengeHost.setAttribute('aria-label', 'Two-factor authentication');
  const heading = document.createElement('h2');
  heading.textContent = 'Two-factor authentication';
  const help = document.createElement('p');
  help.textContent = 'Enter the six-digit code from your authenticator app to finish signing in.';
  let selectedFactor = factors[0];
  let factorPicker = null;
  if (factors.length > 1) {
    factorPicker = document.createElement('select');
    factorPicker.setAttribute('aria-label', 'Choose authenticator');
    factors.forEach(factor => {
      const option = document.createElement('option');
      option.value = factor.id;
      option.textContent = factor.friendly_name || 'Authenticator app';
      factorPicker.append(option);
    });
    factorPicker.addEventListener('change', () => { selectedFactor = factors.find(factor => factor.id === factorPicker.value) || factors[0]; });
  }
  const input = document.createElement('input');
  input.type = 'text'; input.inputMode = 'numeric'; input.autocomplete = 'one-time-code';
  input.pattern = '[0-9]{6}'; input.maxLength = 6; input.required = true;
  input.setAttribute('aria-label', 'Six-digit authenticator code');
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'button button-primary'; button.textContent = 'Verify and sign in';
  const message = document.createElement('p');
  message.className = 'account-message'; message.setAttribute('role', 'status'); message.setAttribute('aria-live', 'polite');
  if (factorPicker) challengeHost.append(factorPicker);
  challengeHost.append(heading, help, input, button, message);
  form.append(challengeHost);
  input.focus();
  input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, '').slice(0, 6); });
  button.addEventListener('click', async () => {
    const code = input.value.trim();
    if (!/^\d{6}$/.test(code)) { message.textContent = 'Enter exactly six digits.'; input.focus(); return; }
    button.disabled = true;
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: selectedFactor.id });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({ factorId: selectedFactor.id, challengeId: challenge.id, code });
      if (verifyError) throw verifyError;
      window.location.assign(accountUrl());
    } catch (error) {
      message.textContent = mfaErrorMessage(error);
      input.select();
    } finally {
      button.disabled = false;
    }
  });
}
async function completePasswordSignInMfa(form) {
  const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assuranceError) throw assuranceError;
  if (assurance?.nextLevel !== 'aal2' || assurance?.currentLevel === 'aal2') return false;
  const factors = (await listTotpFactors()).filter(factor => factor.status === 'verified');
  if (!factors.length) throw new Error('Your account requires an additional verification factor that this sign-in page cannot currently process. Contact support or use another registered authenticator method.');
  await showSignInMfaChallenge(form, factors);
  return true;
}

function bindForms() {
  document.querySelectorAll('form[data-account-form]').forEach(form => {
    if (form.dataset.ready === 'true') return;
    form.dataset.ready = 'true';
    if (form.dataset.accountForm === 'avatar' || form.dataset.accountForm === 'banner') {
      const imageInput = form.querySelector('input[type="file"]');
      if (imageInput && imageInput.dataset.cropReady !== 'true') {
        imageInput.addEventListener('change', () => {
          if (imageInput.files?.length) form.requestSubmit();
        });
      }
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage(form, '');
      setBusy(form, true);
      const values = getFormValues(form);
      const kind = form.dataset.accountForm;
      try {
        if (kind === 'sign-in') {
          const { error } = await supabase.auth.signInWithPassword({ email: values.email, password: values.password });
          if (error) throw error;
          const needsMfa = await completePasswordSignInMfa(form);
          if (!needsMfa) window.location.assign(accountUrl());
          return;
        }
        if (kind === 'sign-up') {
          if (values.password !== values.confirm_password) throw new Error(t.passwordMismatch);
          if (values.password.length < 8) throw new Error(t.passwordShort);
          const { error } = await supabase.auth.signUp({
            email: values.email,
            password: values.password,
            options: {
              data: { display_name: values.display_name.trim() },
              emailRedirectTo: window.location.origin + accountUrl()
            }
          });
          if (error) throw error;
          setMessage(form, t.checkEmail, true);
          return;
        }
        if (kind === 'forgot-password') {
          const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
            redirectTo: window.location.origin + accountUrl('reset-password')
          });
          if (error) throw error;
          setMessage(form, t.resetSent, true);
          return;
        }
        if (kind === 'reset-password') {
          if (values.password !== values.confirm_password) throw new Error(t.passwordMismatch);
          validatePasswordPolicy(values.password);
          const { data: sessionData } = await supabase.auth.getSession();
          if (!sessionData.session) throw new Error('Open the password recovery link from your email first.');
          const { error } = await supabase.auth.updateUser({ password: values.password });
          if (error) throw error;
          setMessage(form, t.saved, true);
          window.setTimeout(() => window.location.assign(accountUrl('sign-in')), 1300);
          return;
        }
        if (kind === 'profile-details') {
          const { data: sessionData } = await supabase.auth.getSession();
          const user = sessionData.session?.user;
          if (!user) throw new Error('Please sign in again.');
          const displayName = values.display_name.trim();
          const currentProfile = await getProfile(user);
          const username = currentProfile.username;
          const bio = values.bio.trim();
          const pronounChoice = values.pronouns || '';
          const customPronouns = (values.pronouns_custom || '').trim();
          const allowedPronouns = ['He/Him','She/Her','They/Them','He/They','She/They','He/She','They/He','They/She'];
          const pronouns = pronounChoice === '__custom' ? customPronouns : pronounChoice || null;
          const font = values.display_name_font || 'gg-sans';
          const effect = values.display_name_effect || 'solid';
          const color = values.display_name_color || '#f1f1f1';
          const secondaryColor = values.display_name_secondary_color || '#8b8fff';
          const profileFrame = values.profile_frame || 'none';
          const profileEffect = values.profile_effect || 'none';
          const avatarBackground = values.avatar_background || 'midnight';
          const bannerBackground = values.banner_background || 'midnight';
          const allowedFonts = Object.keys(DISPLAY_NAME_FONTS);
          const allowedEffects = ['solid','gradient','neon','toon','pop','gummy','prism'];
          const allowedFrames = ['none','orbit','halo','laurel','circuit','floral','crown','celestial'];
          const allowedProfileEffects = ['none','aurora','stardust','ember','ocean','sakura','electric','eclipse'];
          const allowedPalettes = ['midnight','daylight','evergreen','amethyst'];
          if (!displayName || displayName.length > 50) throw new Error('Display name must be between 1 and 50 characters.');
          if (bio.length > 500) throw new Error('Biography must be 500 characters or fewer.');
          if (pronounChoice && pronounChoice !== '__custom' && !allowedPronouns.includes(pronounChoice)) throw new Error('Choose a valid pronoun option.');
          if (pronounChoice === '__custom' && (!customPronouns || customPronouns.length > 40)) throw new Error('Enter custom pronouns using 1–40 characters.');
          if (!allowedFonts.includes(font) || !allowedEffects.includes(effect)) throw new Error('Choose a valid display name font and effect.');
          if (!allowedFrames.includes(profileFrame) || !allowedProfileEffects.includes(profileEffect)) throw new Error('Choose a valid profile frame and effect.');
          if (!allowedPalettes.includes(avatarBackground) || !allowedPalettes.includes(bannerBackground)) throw new Error('Choose a valid background palette.');
          if (!/^#[0-9a-f]{6}$/i.test(color) || !/^#[0-9a-f]{6}$/i.test(secondaryColor)) throw new Error('Choose valid display name colours.');
          const { data: updatedProfile, error } = await supabase.from('profiles')
            .update({ display_name: displayName, username, bio: bio || null, pronouns, display_name_font: font, display_name_effect: effect, display_name_color: color, display_name_secondary_color: secondaryColor, profile_frame: profileFrame, profile_effect: profileEffect, avatar_background: avatarBackground, banner_background: bannerBackground })
            .eq('id', user.id)
            .select('id, display_name, username, bio, pronouns, display_name_font, display_name_effect, display_name_color, display_name_secondary_color, profile_frame, profile_effect, avatar_background, banner_background')
            .single();
          if (error) {
            if (error.code === '23505') throw new Error('That username is already taken. Choose another one.');
            throw error;
          }
          if (!updatedProfile?.id || updatedProfile.id !== user.id) throw new Error('Your profile could not be verified after saving. Refresh and try again.');
          if (updatedProfile.pronouns !== pronouns) throw new Error('Pronoun changes could not be verified. Refresh and try again.');
          await loadManagementPage(sessionData.session);
          await renderHeader(sessionData.session);
          setMessage(form, t.saved, true);
          return;
        }
        if (kind === 'profile') {
          const { data: sessionData } = await supabase.auth.getSession();
          if (!sessionData.session) throw new Error('Please sign in again.');
          const displayName = values.display_name.trim();
          const { error } = await supabase.from('profiles').update({ display_name: displayName })
            .eq('id', sessionData.session.user.id);
          if (error) throw error;
          await renderHeader(sessionData.session);
          const profileName = $('[data-profile-name]');
          const editorName = $('[data-profile-editor-name]');
          if (profileName) profileName.textContent = displayName;
          if (editorName) editorName.textContent = displayName;
          const liveName = $('[data-edit-name-style-preview]');
          if (liveName) liveName.textContent = displayName;
          setMessage(form, t.saved, true);
          return;
        }
        if (kind === 'email' || kind === 'password') {
          const { data: sessionData } = await supabase.auth.getSession();
          const user = sessionData.session?.user;
          if (!user?.email) throw new Error('Please sign in again.');
          if (!values.current_password) throw new Error('Enter your current password to confirm this change.');
          if (kind === 'email') {
            const email = values.email.trim().toLowerCase();
            if (!email || email.length > 254) throw new Error('Enter a valid email address.');
            if (email === (user.email || '').toLowerCase()) throw new Error('This is already your current email address.');
            const { data, error } = await supabase.auth.updateUser({
              email,
              current_password: values.current_password,
            });
            if (error) {
              if (error.message?.toLowerCase().includes('password')) throw new Error('Your current password is incorrect.');
              throw error;
            }
            if (!data?.user?.id || data.user.id !== user.id) throw new Error('The email change request could not be verified. Please try again.');
            form.reset();
            const emailInput = $('[name="email"]', form);
            if (emailInput) emailInput.value = user.email || '';
            setMessage(form, t.emailSent, true);
            return;
          }
          if (values.password !== values.confirm_password) throw new Error(t.passwordMismatch);
          validatePasswordPolicy(values.password);
          if (values.password === values.current_password) throw new Error('Your new password must be different from your current password.');
          const { data, error } = await supabase.auth.updateUser({
            password: values.password,
            current_password: values.current_password,
          });
          if (error) {
            if (error.message?.toLowerCase().includes('password')) throw new Error('Your current password is incorrect or the new password does not meet the security requirements.');
            throw error;
          }
          if (!data?.user?.id || data.user.id !== user.id) throw new Error('The password change could not be verified. Please try again.');
          form.reset();
          setMessage(form, t.saved, true);
          return;
        }
        if (kind === 'avatar' || kind === 'banner') {
          const file = kind === 'banner' ? values.banner : values.avatar;
          if (!(file instanceof File) || !file.size) throw new Error('Choose an image to upload.');
          if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) throw new Error(t.avatarInvalid);
          const { data: sessionData } = await supabase.auth.getSession();
          const user = sessionData.session?.user;
          if (!user) throw new Error('Please sign in again.');
          const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
          const path = user.id + '/' + crypto.randomUUID() + '.' + extension;
          const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, {
            contentType: file.type,
            upsert: false
          });
          if (uploadError) throw uploadError;
          const field = kind === 'banner' ? 'banner_path' : 'avatar_path';
          const { error: profileError } = await supabase.from('profiles').update({ [field]: path }).eq('id', user.id);
          if (profileError) {
            await supabase.storage.from('avatars').remove([path]);
            throw profileError;
          }
          const url = await getAvatarUrl(path);
          if (kind === 'avatar') document.querySelectorAll('[data-profile-avatar], [data-profile-avatar-preview], [data-edit-avatar-preview]').forEach(avatar => { if (url) { avatar.src = url; avatar.hidden = false; } });
          if (kind === 'banner') document.querySelectorAll('[data-profile-banner], [data-edit-banner-preview]').forEach(image => { if (url) { image.src = url; image.hidden = false; } });
          const fallback = $('[data-profile-avatar-fallback]');
          if (fallback && kind === 'avatar') fallback.hidden = Boolean(url);
          const editFallback = $('[data-edit-avatar-fallback]');
          if (editFallback && kind === 'avatar') editFallback.hidden = Boolean(url);
          await renderHeader(sessionData.session);
          form.reset();
          setMessage(form, t.saved, true);
        }
      } catch (error) {
        setMessage(form, error instanceof Error ? error.message : t.generic, false);
      } finally {
        setBusy(form, false);
      }
    });
  });
}
async function initializeAccount() {
  initializeAccountWidget();
  bindPageSignOut();
  bindLifecycleVerification();
  bindAccountTabs();
  bindProfileEditor();
  bindDisplayNameStylePreview();
  bindProfileDecorationPreview();
  bindImageCropper();
  bindForms();
  bindPasskeyControls();
  bindMfaControls();
  const pronounsSelect = $('[data-account-form="profile-details"] [name="pronouns"]');
  const customPronounsLabel = $('[data-pronouns-custom-field]');
  pronounsSelect?.addEventListener('change', () => {
    if (customPronounsLabel) customPronounsLabel.hidden = pronounsSelect.value !== '__custom';
    if (pronounsSelect.value === '__custom') $('[name="pronouns_custom"]')?.focus();
  });
  const bioField = $('[data-account-form="profile-details"] [name="bio"]');
  bioField?.addEventListener('input', () => { const count = $('[data-bio-count]'); if (count) count.textContent = String(bioField.value.length); });
  const { data } = await supabase.auth.getSession();
  await renderHeader(data.session);
  await loadManagementPage(data.session);
  if (data.session && $('[data-passkey-list]')) { try { await loadPasskeys(); } catch (error) { setPageMessage(passkeyErrorMessage(error), false); } }
  if (data.session && $('[data-mfa-factor-list]')) { try { await loadMfaFactors(); } catch (error) { setPageMessage(mfaErrorMessage(error), false); } }
  if (!authListenerBound) {
    supabase.auth.onAuthStateChange((_event, session) => {
      renderHeader(session);
      if (session && $('[data-passkey-list]')) loadPasskeys().catch(error => setPageMessage(passkeyErrorMessage(error), false));
      if (session && $('[data-mfa-factor-list]')) loadMfaFactors().catch(error => setPageMessage(mfaErrorMessage(error), false));
      if (!session && $('[data-account-management]')) {
        window.location.replace(accountUrl('sign-in'));
      }
    });
    authListenerBound = true;
  }
}
document.addEventListener('DOMContentLoaded', initializeAccount, { once: true });
document.addEventListener('astro:page-load', initializeAccount);
if (document.readyState !== 'loading') initializeAccount();
