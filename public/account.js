import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm';

const SUPABASE_URL = 'https://cobuiispbwqilatkukbp.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_9pGk6MRO_UjN3kwrpyXdcA_xQE-snTQ';
const TURNSTILE_SITE_KEY = '0x4AAAAAAHGzHbBeHSjmO4q_';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, experimental: { passkey: true } }
});

const root = document.documentElement;
const basePath = root.dataset.basePath || '/Maryna-Coazt-Portfolio/';
const locale = root.lang || 'en';
const accountBase = basePath + (locale === 'en' ? '' : locale + '/') + 'account/';
const accountUrl = (view = '') => accountBase + (view ? view + '/' : '');
const $ = (selector, scope = document) => scope.querySelector(selector);

const messages = {
  en: { generic:'Something went wrong. Please try again.', checkEmail:'Check your inbox for the confirmation link. You can sign in after confirming your email.', resetSent:'If an account exists for that email, a recovery link will be sent.', passwordMismatch:'The passwords do not match.', passwordShort:'Use at least 8 characters.', saved:'Your changes have been saved.', emailSent:'A confirmation link has been sent to your new email address.', avatarInvalid:'Choose a PNG, JPG or WebP image no larger than 2 MB.', signedOut:'You have been signed out.', captchaRequired:'Complete the security check before continuing.' },
  ms: { generic:'Ralat berlaku. Sila cuba lagi.', checkEmail:'Semak peti masuk anda untuk pautan pengesahan. Anda boleh log masuk selepas mengesahkan e-mel.', resetSent:'Jika akaun wujud untuk e-mel tersebut, pautan pemulihan akan dihantar.', passwordMismatch:'Kata laluan tidak sepadan.', passwordShort:'Gunakan sekurang-kurangnya 8 aksara.', saved:'Perubahan anda telah disimpan.', emailSent:'Pautan pengesahan telah dihantar ke alamat e-mel baharu anda.', avatarInvalid:'Pilih imej PNG, JPG atau WebP yang tidak melebihi 2 MB.', signedOut:'Anda telah log keluar.', captchaRequired:'Selesaikan pengesahan keselamatan sebelum meneruskan.' },
  hi: { generic:'कुछ गलत हुआ। कृपया फिर से प्रयास करें।', checkEmail:'पुष्टि लिंक के लिए अपना इनबॉक्स देखें। ईमेल की पुष्टि के बाद आप साइन इन कर सकते हैं।', resetSent:'यदि उस ईमेल के लिए खाता मौजूद है, तो रिकवरी लिंक भेजा जाएगा।', passwordMismatch:'पासवर्ड मेल नहीं खाते।', passwordShort:'कम से कम 8 अक्षरों का उपयोग करें।', saved:'आपके परिवर्तन सहेज लिए गए हैं।', emailSent:'आपके नए ईमेल पते पर पुष्टि लिंक भेज दिया गया है।', avatarInvalid:'2 MB से छोटी PNG, JPG या WebP छवि चुनें।', signedOut:'आप साइन आउट हो गए हैं।', captchaRequired:'आगे बढ़ने से पहले सुरक्षा जाँच पूरी करें।' },
  ar: { generic:'حدث خطأ. يرجى المحاولة مرة أخرى.', checkEmail:'تحقق من بريدك الوارد للحصول على رابط التأكيد. يمكنك تسجيل الدخول بعد تأكيد بريدك الإلكتروني.', resetSent:'إذا كان هناك حساب بهذا البريد، فسيتم إرسال رابط الاسترداد.', passwordMismatch:'كلمتا المرور غير متطابقتين.', passwordShort:'استخدم 8 أحرف على الأقل.', saved:'تم حفظ التغييرات.', emailSent:'تم إرسال رابط تأكيد إلى بريدك الإلكتروني الجديد.', avatarInvalid:'اختر صورة PNG أو JPG أو WebP لا يتجاوز حجمها 2 ميغابايت.', signedOut:'تم تسجيل خروجك.', captchaRequired:'أكمل التحقق الأمني قبل المتابعة.' },
  zh: { generic:'发生错误，请重试。', checkEmail:'请检查收件箱中的确认链接。确认邮箱后即可登录。', resetSent:'如果该邮箱存在账户，系统将发送恢复链接。', passwordMismatch:'两次输入的密码不一致。', passwordShort:'请至少使用 8 个字符。', saved:'更改已保存。', emailSent:'确认链接已发送到你的新邮箱。', avatarInvalid:'请选择不超过 2 MB 的 PNG、JPG 或 WebP 图片。', signedOut:'你已退出登录。', captchaRequired:'请先完成安全验证。' }
};
const t = messages[locale] || messages.en;
let authListenerBound = false;
let turnstilePromise = null;

function loadTurnstileApi() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstilePromise) return turnstilePromise;
  turnstilePromise = new Promise((resolve, reject) => {
    let script = document.querySelector('script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]');
    const created = !script;
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.mcdpAccountTurnstile = 'true';
    }
    script.addEventListener('load', () => window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile did not initialize.')), { once: true });
    script.addEventListener('error', () => reject(new Error('Turnstile could not be loaded.')), { once: true });
    if (created) document.head.append(script);
  });
  return turnstilePromise;
}
function initializeCaptcha() {
  document.querySelectorAll('[data-account-captcha]').forEach(async container => {
    const containingDialog = container.closest('dialog');
    if (containingDialog && !containingDialog.open) return;
    if (container.closest('[hidden]')) return;
    if (container.dataset.widgetId || container.dataset.loading === 'true') return;
    container.dataset.loading = 'true';
    try {
      const api = await loadTurnstileApi();
      const widgetId = api.render(container, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'auto',
        callback: token => { container.dataset.token = token; },
        'expired-callback': () => { container.dataset.token = ''; },
        'error-callback': () => { container.dataset.token = ''; }
      });
      container.dataset.widgetId = String(widgetId);
    } catch {
      container.dataset.loadError = 'true';
    } finally {
      container.dataset.loading = 'false';
    }
  });
}
function getCaptchaToken(form) {
  return $('[data-account-captcha]', form)?.dataset.token || '';
}
function resetCaptcha(form) {
  const container = $('[data-account-captcha]', form);
  if (!container || !container.dataset.widgetId || !window.turnstile) return;
  container.dataset.token = '';
  window.turnstile.reset(container.dataset.widgetId);
}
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
function getFormValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function getAvatarUrl(path) {
  if (!path) return Promise.resolve(null);
  return supabase.storage.from('avatars').createSignedUrl(path, 3600)
    .then(({ data, error }) => error ? null : data?.signedUrl || null);
}
async function getProfile(user) {
  const { data, error } = await supabase.from('profiles')
    .select('username, display_name, avatar_path')
    .eq('id', user.id)
    .maybeSingle();
  if (error) throw error;
  return data || { display_name: user.user_metadata?.display_name || 'Member', avatar_path: null };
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
  const manageEmail = $('[data-manage-account-email]');
  if (manageEmail) manageEmail.textContent = session.user.email || '';
  const manageDialog = $('[data-manage-dialog]');
  manageDialog?.querySelectorAll('[data-manage-section]').forEach(button => button.classList.toggle('is-active', button.dataset.manageSection === 'information'));
  manageDialog?.querySelectorAll('[data-manage-panel]').forEach(panel => { panel.hidden = panel.dataset.managePanel !== 'information'; });
  const manageDetail = $('[data-manage-detail]');
  if (manageDetail) manageDetail.hidden = true;
  manageDialog?.querySelectorAll('[data-manage-edit]').forEach(panel => { panel.hidden = true; });

  try {
    const profile = await getProfile(session.user);
    if (name) name.textContent = profile.display_name;
    const usernameValue = $('[data-manage-value="username"]');
    const displayValue = $('[data-manage-value="display-name"]');
    const emailValue = $('[data-manage-value="email"]');
    if (usernameValue) usernameValue.textContent = profile.username || 'Not set';
    if (displayValue) displayValue.textContent = profile.display_name || 'Member';
    if (emailValue) emailValue.textContent = session.user.email || '—';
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
  const manageDialog = $('[data-manage-dialog]');
  const openManage = $('[data-account-manage-open]', widget);
  openManage?.addEventListener('click', () => {
    close();
    if (manageDialog && typeof manageDialog.showModal === 'function') {
      manageDialog.showModal();
      initializeCaptcha();
    }
  });
  $('[data-manage-close]')?.addEventListener('click', () => manageDialog?.close());
  manageDialog?.addEventListener('click', event => {
    if (event.target === manageDialog) manageDialog.close();
  });
  const detailPanel = $('[data-manage-detail]', manageDialog);
  let activeManageSection = 'information';
  const showSection = section => {
    activeManageSection = section;
    manageDialog?.querySelectorAll('[data-manage-panel]').forEach(panel => { panel.hidden = panel.dataset.managePanel !== section; });
    if (detailPanel) detailPanel.hidden = true;
    manageDialog?.querySelectorAll('[data-manage-section]').forEach(button => button.classList.toggle('is-active', button.dataset.manageSection === section));
  };
  manageDialog?.querySelectorAll('[data-manage-section]').forEach(button => button.addEventListener('click', () => showSection(button.dataset.manageSection)));
  const details = {
    username: ['Username','Choose a unique username using 3–24 lowercase letters, numbers or underscores.'],
    'display-name': ['Display Name','Change the name displayed on your MCDP profile.'],
    email: ['Email','Update the email address associated with your account. A confirmation step is required.'],
    password: ['Password','Change your password after confirming your current password.'],
    passkey: ['Passkey','Register, review and remove passkeys for this account. Supabase project-level WebAuthn configuration is required.'],
    authentication: ['Authentication','Set up or remove an authenticator app and use its time-based codes for additional sign-in verification.'],
    'disable-account': ['Disable Account','Temporarily deactivate your account. This is separate from permanent deletion.'],
    'delete-account': ['Delete Account','Permanently delete your account after identity verification and explicit confirmation.']
  };
  manageDialog?.querySelectorAll('[data-manage-setting]').forEach(button => button.addEventListener('click', () => {
    const detail = details[button.dataset.manageSetting];
    if (!detail || !detailPanel) return;
    $('[data-manage-detail-title]', detailPanel).textContent = detail[0];
    $('[data-manage-detail-description]', detailPanel).textContent = detail[1];
    manageDialog.querySelectorAll('[data-manage-panel]').forEach(panel => { panel.hidden = true; });
    detailPanel.hidden = false;
    manageDialog.querySelectorAll('[data-manage-section]').forEach(nav => nav.classList.remove('is-active'));
  }));
  $('[data-manage-back]', manageDialog)?.addEventListener('click', () => {
    showSection(activeManageSection);
  });
  const manageValues = {
    username: $('[data-manage-value="username"]'),
    displayName: $('[data-manage-value="display-name"]'),
    email: $('[data-manage-value="email"]')
  };
  const setManageFormValues = async session => {
    if (!session) return;
    try {
      const profile = await getProfile(session.user);
      const usernameInput = $('[data-manage-form="username"] [name="username"]');
      const displayInput = $('[data-manage-form="display-name"] [name="display_name"]');
      const emailInput = $('[data-manage-form="email"] [name="email"]');
      if (usernameInput) usernameInput.value = profile.username || '';
      if (displayInput) displayInput.value = profile.display_name || '';
      if (emailInput) emailInput.value = session.user.email || '';
      if (manageValues.username) manageValues.username.textContent = profile.username || 'Not set';
      if (manageValues.displayName) manageValues.displayName.textContent = profile.display_name || 'Member';
      if (manageValues.email) manageValues.email.textContent = session.user.email || '—';
    } catch (error) {
      console.error('Unable to load account information.', error);
    }
  };
  manageDialog?.querySelectorAll('[data-manage-setting]').forEach(button => button.addEventListener('click', async () => {
    const key = button.dataset.manageSetting;
    manageDialog.querySelectorAll('[data-manage-edit]').forEach(panel => { panel.hidden = panel.dataset.manageEdit !== key; });
    initializeCaptcha();
    if (['username', 'display-name', 'email'].includes(key)) {
      const { data } = await supabase.auth.getSession();
      await setManageFormValues(data.session);
    }
  }));
  const passkeyMessage = $('[data-passkey-message]', manageDialog);
  const mfaMessage = $('[data-mfa-message]', manageDialog);
  const setStatus = (node, message, success=false) => {
    if (!node) return;
    node.textContent = message || '';
    node.dataset.state = success ? 'success' : 'error';
  };
  const loadPasskeys = async () => {
    const list = $('[data-passkey-list]', manageDialog);
    if (!list) return;
    list.replaceChildren();
    try {
      const { data, error } = await supabase.auth.passkey.list();
      if (error) throw error;
      const passkeyValue = $('[data-manage-value="passkey"]');
      if (passkeyValue) passkeyValue.textContent = data?.length ? String(data.length) + (data.length === 1 ? ' passkey' : ' passkeys') : 'Not configured';
      if (!data?.length) {
        list.textContent = 'No passkeys registered for this account.';
        return;
      }
      data.forEach(item => {
        const row = document.createElement('div');
        row.className = 'manage-factor-row';
        const label = document.createElement('span');
        label.textContent = item.friendly_name || 'Passkey';
        const date = document.createElement('small');
        date.textContent = item.created_at ? new Date(item.created_at).toLocaleDateString() : '';
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'button button-quiet';
        remove.textContent = 'Remove';
        remove.addEventListener('click', async () => {
          if (!window.confirm('Remove this passkey from your account?')) return;
          remove.disabled = true;
          const result = await supabase.auth.passkey.delete({ passkeyId: item.id });
          if (result.error) {
            setStatus(passkeyMessage, result.error.message);
            remove.disabled = false;
          } else {
            setStatus(passkeyMessage, 'Passkey removed.', true);
            await loadPasskeys();
          }
        });
        const meta = document.createElement('div');
        meta.append(label, date);
        row.append(meta, remove);
        list.append(row);
      });
    } catch (error) {
      list.textContent = 'Passkey information is currently unavailable.';
      setStatus(passkeyMessage, error instanceof Error ? error.message : 'Unable to load passkeys.');
    }
  };
  $('[data-passkey-register]', manageDialog)?.addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    setStatus(passkeyMessage, '');
    try {
      const { data, error } = await supabase.auth.registerPasskey();
      if (error) throw error;
      setStatus(passkeyMessage, 'Passkey registered successfully.', true);
      await loadPasskeys();
    } catch (error) {
      setStatus(passkeyMessage, error instanceof Error ? error.message : 'Passkey registration failed.');
    } finally {
      button.disabled = false;
    }
  });
  const mfaSetup = $('[data-mfa-setup]', manageDialog);
  let pendingMfaFactorId = null;
  const loadMfaFactors = async () => {
    const list = $('[data-mfa-list]', manageDialog);
    if (!list) return;
    list.replaceChildren();
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      const factors = (data?.totp || []).filter(factor => factor.status === 'verified');
      if (!factors.length) {
        list.textContent = 'No authenticator app is currently enabled.';
        return;
      }
      factors.forEach(factor => {
        const row = document.createElement('div');
        row.className = 'manage-factor-row';
        const label = document.createElement('span');
        label.textContent = factor.friendly_name || 'Authenticator app';
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'button button-quiet';
        remove.textContent = 'Remove';
        remove.addEventListener('click', async () => {
          const code = window.prompt('Enter a current 6-digit authenticator code to confirm removal:');
          if (!code || !/^[0-9]{6}$/.test(code)) return;
          remove.disabled = true;
          try {
            const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
            if (challenge.error) throw challenge.error;
            const verified = await supabase.auth.mfa.verify({ factorId: factor.id, challengeId: challenge.data.id, code });
            if (verified.error) throw verified.error;
            const unenrolled = await supabase.auth.mfa.unenroll({ factorId: factor.id });
            if (unenrolled.error) throw unenrolled.error;
            await supabase.auth.refreshSession();
            setStatus(mfaMessage, 'Authenticator removed.', true);
            await loadMfaFactors();
          } catch (error) {
            setStatus(mfaMessage, error instanceof Error ? error.message : 'Unable to remove authenticator.');
            remove.disabled = false;
          }
        });
        row.append(label, remove);
        list.append(row);
      });
    } catch (error) {
      setStatus(mfaMessage, error instanceof Error ? error.message : 'Unable to load authenticators.');
    }
  };
  $('[data-mfa-enroll]', manageDialog)?.addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    setStatus(mfaMessage, '');
    try {
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'MCDP Authenticator' });
      if (error) throw error;
      pendingMfaFactorId = data.id;
      const qr = $('[data-mfa-qr]', manageDialog);
      if (qr) qr.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data.totp.qr_code);
      const secret = $('[data-mfa-secret]', manageDialog);
      if (secret) secret.textContent = data.totp.secret;
      if (mfaSetup) mfaSetup.hidden = false;
      button.hidden = true;
    } catch (error) {
      setStatus(mfaMessage, error instanceof Error ? error.message : 'Unable to begin authenticator setup.');
    } finally {
      button.disabled = false;
    }
  });
  $('[data-mfa-cancel]', manageDialog)?.addEventListener('click', async () => {
    if (pendingMfaFactorId) await supabase.auth.mfa.unenroll({ factorId: pendingMfaFactorId });
    pendingMfaFactorId = null;
    if (mfaSetup) mfaSetup.hidden = true;
    const start = $('[data-mfa-enroll]', manageDialog);
    if (start) start.hidden = false;
  });
  $('[data-mfa-verify]', manageDialog)?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const code = String(new FormData(form).get('code') || '').trim();
    if (!pendingMfaFactorId || !/^[0-9]{6}$/.test(code)) {
      setMessage(form, 'Enter the 6-digit code from your authenticator app.');
      return;
    }
    setBusy(form, true);
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId: pendingMfaFactorId });
      if (challenge.error) throw challenge.error;
      const verify = await supabase.auth.mfa.verify({ factorId: pendingMfaFactorId, challengeId: challenge.data.id, code });
      if (verify.error) throw verify.error;
      await supabase.auth.refreshSession();
      pendingMfaFactorId = null;
      if (mfaSetup) mfaSetup.hidden = true;
      const start = $('[data-mfa-enroll]', manageDialog);
      if (start) start.hidden = false;
      form.reset();
      setStatus(mfaMessage, 'Authenticator successfully enabled.', true);
      await loadMfaFactors();
    } catch (error) {
      setMessage(form, error instanceof Error ? error.message : 'Verification failed.');
    } finally {
      setBusy(form, false);
    }
  });
  manageDialog?.querySelectorAll('[data-manage-setting]').forEach(button => button.addEventListener('click', async () => {
    if (button.dataset.manageSetting === 'passkey') await loadPasskeys();
    if (button.dataset.manageSetting === 'authentication') await loadMfaFactors();
  }));
  manageDialog?.querySelectorAll('[data-manage-form="password"]').forEach(form => form.addEventListener('submit', async event => {
    event.preventDefault();
    setMessage(form, '');
    setBusy(form, true);
    const values = getFormValues(form);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const user = data.session?.user;
      if (!user?.email) throw new Error('Please sign in again.');
      if (values.password !== values.confirm_password) throw new Error(t.passwordMismatch);
      if (String(values.password || '').length < 8) throw new Error(t.passwordShort);
      if (!/[a-z]/.test(values.password) || !/[A-Z]/.test(values.password) || !/[0-9]/.test(values.password) || !/[^A-Za-z0-9]/.test(values.password)) {
        throw new Error('Password must include lowercase, uppercase, a number and a symbol.');
      }
      const captchaToken = getCaptchaToken(form);
      if (!captchaToken) throw new Error(t.captchaRequired);
      const { error: reauthError } = await supabase.auth.signInWithPassword({ email: user.email, password: values.current_password, options: { captchaToken } });
      if (reauthError) throw new Error('Your current password is incorrect.');
      const assurance = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance.error) throw assurance.error;
      if (assurance.data.nextLevel === 'aal2' && assurance.data.currentLevel !== 'aal2') {
        const factors = await supabase.auth.mfa.listFactors();
        if (factors.error) throw factors.error;
        const factor = factors.data.totp.find(item => item.status === 'verified');
        if (!factor) throw new Error('Complete additional account verification before changing your password.');
        const code = window.prompt('Enter your current 6-digit authenticator code to confirm this password change:');
        if (!code || !/^[0-9]{6}$/.test(code)) throw new Error('A valid authenticator code is required.');
        const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
        if (challenge.error) throw challenge.error;
        const verified = await supabase.auth.mfa.verify({ factorId: factor.id, challengeId: challenge.data.id, code });
        if (verified.error) throw verified.error;
      }
      const { error } = await supabase.auth.updateUser({ password: values.password });
      if (error) throw error;
      form.reset();
      resetCaptcha(form);
      setMessage(form, 'Password updated successfully.', true);
    } catch (error) {
      setMessage(form, error instanceof Error ? error.message : t.generic);
      resetCaptcha(form);
    } finally {
      setBusy(form, false);
    }
  }));

  manageDialog?.querySelectorAll('[data-manage-form]').forEach(form => {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage(form, '');
      setBusy(form, true);
      const values = getFormValues(form);
      const kind = form.dataset.manageForm;
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        const session = sessionData.session;
        if (!session?.user) throw new Error('Please sign in again.');
        if (kind === 'username') {
          const username = String(values.username || '').trim().toLowerCase();
          if (!/^[a-z][a-z0-9_]{2,23}$/.test(username)) {
            throw new Error('Use 3–24 characters: start with a lowercase letter and use only lowercase letters, numbers or underscores.');
          }
          const { error } = await supabase.from('profiles').update({ username }).eq('id', session.user.id);
          if (error) {
            if (error.code === '23505') throw new Error('That username is already taken. Choose another one.');
            if (error.code === '23514') throw new Error('That username does not meet the required format.');
            throw error;
          }
          if (manageValues.username) manageValues.username.textContent = username;
          setMessage(form, 'Username saved successfully.', true);
          return;
        }
        if (kind === 'display-name') {
          const displayName = String(values.display_name || '').trim();
          if (!displayName || displayName.length > 50) throw new Error('Display name must contain 1–50 characters.');
          const { error } = await supabase.from('profiles').update({ display_name: displayName }).eq('id', session.user.id);
          if (error) throw error;
          if (manageValues.displayName) manageValues.displayName.textContent = displayName;
          const headerName = $('[data-account-name]');
          if (headerName) headerName.textContent = displayName;
          const avatar = $('[data-account-avatar]');
          if (avatar && !avatar.querySelector('img')) avatar.textContent = displayName.charAt(0).toUpperCase();
          const legacyName = $('[data-profile-name]');
          if (legacyName) legacyName.textContent = displayName;
          setMessage(form, t.saved, true);
          return;
        }
        if (kind === 'disable-account' || kind === 'delete-account') {
          const action = kind === 'disable-account' ? 'disable' : 'delete';
          const expectedConfirmation = action === 'disable' ? 'DISABLE' : 'DELETE';
          if (String(values.confirmation || '').trim() !== expectedConfirmation) {
            throw new Error(`Type ${expectedConfirmation} exactly to confirm this action.`);
          }
          const captchaToken = getCaptchaToken(form);
          if (!captchaToken) throw new Error(t.captchaRequired);
          const { error: reauthError } = await supabase.auth.signInWithPassword({
            email: session.user.email,
            password: values.current_password,
            options: { captchaToken }
          });
          if (reauthError) throw new Error('Your current password is incorrect.');
          const assurance = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
          if (assurance.error) throw assurance.error;
          if (assurance.data.nextLevel === 'aal2' && assurance.data.currentLevel !== 'aal2') {
            const factors = await supabase.auth.mfa.listFactors();
            if (factors.error) throw factors.error;
            const factor = factors.data.totp.find(item => item.status === 'verified');
            if (!factor) throw new Error('Complete additional account verification before continuing.');
            const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
            if (challenge.error) throw challenge.error;
            const code = window.prompt('Enter the 6-digit code from your authenticator app to confirm this action:');
            if (!code || !/^[0-9]{6}$/.test(code)) throw new Error('A valid authenticator code is required.');
            const verified = await supabase.auth.mfa.verify({ factorId: factor.id, challengeId: challenge.data.id, code });
            if (verified.error) throw verified.error;
          }
          const { data: actionData, error: actionError } = await supabase.functions.invoke('mcdp-account-lifecycle', {
            body: { action, confirmation: expectedConfirmation }
          });
          if (actionError) throw actionError;
          if (!actionData?.success) throw new Error(actionData?.error || 'The account action could not be completed.');
          setMessage(form, action === 'disable'
            ? 'Your account has been disabled. An administrator must restore access.'
            : 'Your account has been permanently deleted.', true);
          await supabase.auth.signOut({ scope: 'local' });
          window.setTimeout(() => window.location.assign(basePath + (root.lang === 'en' ? '' : root.lang + '/')), 900);
          return;
        }
        if (kind === 'email') {
          const newEmail = String(values.email || '').trim().toLowerCase();
          if (!newEmail || newEmail.length > 254) throw new Error('Enter a valid email address.');
          if (newEmail === String(session.user.email || '').toLowerCase()) throw new Error('Enter an email address different from your current one.');
          const captchaToken = getCaptchaToken(form);
          if (!captchaToken) throw new Error(t.captchaRequired);
          const { error: reauthError } = await supabase.auth.signInWithPassword({
            email: session.user.email,
            password: values.current_password,
            options: { captchaToken }
          });
          if (reauthError) throw new Error('Your current password is incorrect.');
          const { error } = await supabase.auth.updateUser({ email: newEmail });
          if (error) throw error;
          setMessage(form, t.emailSent, true);
          return;
        }
      } catch (error) {
        setMessage(form, error instanceof Error ? error.message : t.generic, false);
      } finally {
        if (kind === 'email' || kind === 'disable-account' || kind === 'delete-account') resetCaptcha(form);
        setBusy(form, false);
      }
    });
  });
  $('[data-account-signout]', widget)?.addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();
    if (error) return;
    window.location.assign(basePath + (root.lang === 'en' ? '' : root.lang + '/'));
  });
}
async function loadManagementPage(session) {
  const panel = $('[data-account-management]');
  if (!panel) return;
  if (!session) {
    window.location.replace(accountUrl('sign-in'));
    return;
  }
  panel.hidden = false;
  const user = session.user;
  const profile = await getProfile(user);
  const nameInput = $('[data-account-form="profile"] [name="display_name"]');
  if (nameInput) nameInput.value = profile.display_name || '';
  const emailInput = $('[data-account-form="email"] [name="email"]');
  if (emailInput) emailInput.value = user.email || '';
  const profileName = $('[data-profile-name]');
  const profileEmail = $('[data-profile-email]');
  if (profileName) profileName.textContent = profile.display_name || 'Member';
  if (profileEmail) profileEmail.textContent = user.email || '';
  const avatar = $('[data-profile-avatar]');
  const avatarUrl = await getAvatarUrl(profile.avatar_path);
  if (avatar && avatarUrl) avatar.src = avatarUrl;
  else if (avatar) avatar.removeAttribute('src');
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
function bindForms() {
  $('[data-passkey-signin]')?.addEventListener('click', async event => {
    const button = event.currentTarget;
    const form = button.closest('form');
    button.disabled = true;
    setMessage(form, '');
    try {
      const { error } = await supabase.auth.signInWithPasskey();
      if (error) throw error;
      const assurance = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance.error) throw assurance.error;
      if (assurance.data.nextLevel === 'aal2' && assurance.data.currentLevel !== 'aal2') {
        const factors = await supabase.auth.mfa.listFactors();
        if (factors.error) throw factors.error;
        const factor = factors.data.totp.find(item => item.status === 'verified');
        if (!factor) throw new Error('An additional verification factor is required but none is available.');
        form.dataset.pendingMfaFactor = factor.id;
        const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
        if (challenge.error) throw challenge.error;
        form.dataset.pendingMfaChallenge = challenge.data.id;
        const challengePanel = $('[data-signin-mfa]', form);
        if (challengePanel) challengePanel.hidden = false;
        const submit = $('button[type="submit"]', form);
        if (submit) submit.hidden = true;
        setMessage(form, 'Enter the code from your authenticator app to finish signing in.', true);
        return;
      }
      window.location.assign(accountUrl());
    } catch (error) {
      setMessage(form, error instanceof Error ? error.message : 'Passkey sign-in failed.');
    } finally {
      button.disabled = false;
    }
  });
  $('[data-signin-mfa-verify]')?.addEventListener('click', async event => {
    const button = event.currentTarget;
    const form = button.closest('form');
    const code = String($('[name="mfa_code"]', form)?.value || '').trim();
    if (!/^[0-9]{6}$/.test(code)) {
      setMessage(form, 'Enter the 6-digit code from your authenticator app.');
      return;
    }
    button.disabled = true;
    try {
      const factorId = form.dataset.pendingMfaFactor;
      const challengeId = form.dataset.pendingMfaChallenge;
      const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code });
      if (error) throw error;
      window.location.assign(accountUrl());
    } catch (error) {
      setMessage(form, error instanceof Error ? error.message : 'Authenticator verification failed.');
    } finally {
      button.disabled = false;
    }
  });
  document.querySelectorAll('form[data-account-form]').forEach(form => {
    if (form.dataset.ready === 'true') return;
    form.dataset.ready = 'true';
    form.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage(form, '');
      setBusy(form, true);
      const values = getFormValues(form);
      const kind = form.dataset.accountForm;
      try {
        if (kind === 'sign-in') {
          const captchaToken = getCaptchaToken(form);
          if (!captchaToken) throw new Error(t.captchaRequired);
          const { error } = await supabase.auth.signInWithPassword({ email: values.email, password: values.password, options: { captchaToken } });
          if (error) throw error;
          const assurance = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
          if (assurance.error) throw assurance.error;
          if (assurance.data.nextLevel === 'aal2' && assurance.data.currentLevel !== 'aal2') {
            const factors = await supabase.auth.mfa.listFactors();
            if (factors.error) throw factors.error;
            const factor = factors.data.totp.find(item => item.status === 'verified');
            if (!factor) throw new Error('An additional verification factor is required but none is available.');
            form.dataset.pendingMfaFactor = factor.id;
            const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
            if (challenge.error) throw challenge.error;
            form.dataset.pendingMfaChallenge = challenge.data.id;
            const challengePanel = $('[data-signin-mfa]', form);
            if (challengePanel) challengePanel.hidden = false;
            const submit = $('button[type="submit"]', form);
            if (submit) submit.hidden = true;
            setMessage(form, 'Enter the code from your authenticator app to finish signing in.', true);
            return;
          }
          window.location.assign(accountUrl());
          return;
        }
        if (kind === 'sign-up') {
          if (values.password !== values.confirm_password) throw new Error(t.passwordMismatch);
          if (values.password.length < 8) throw new Error(t.passwordShort);
          const captchaToken = getCaptchaToken(form);
          if (!captchaToken) throw new Error(t.captchaRequired);
          const { error } = await supabase.auth.signUp({
            email: values.email,
            password: values.password,
            options: {
              data: { display_name: values.display_name.trim() },
              emailRedirectTo: window.location.origin + accountUrl(),
              captchaToken
            }
          });
          if (error) throw error;
          setMessage(form, t.checkEmail, true);
          return;
        }
        if (kind === 'forgot-password') {
          const captchaToken = getCaptchaToken(form);
          if (!captchaToken) throw new Error(t.captchaRequired);
          const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
            redirectTo: window.location.origin + accountUrl('reset-password'),
            captchaToken
          });
          if (error) throw error;
          setMessage(form, t.resetSent, true);
          return;
        }
        if (kind === 'reset-password') {
          if (values.password !== values.confirm_password) throw new Error(t.passwordMismatch);
          if (values.password.length < 8) throw new Error(t.passwordShort);
          const { data: sessionData } = await supabase.auth.getSession();
          if (!sessionData.session) throw new Error('Open the password recovery link from your email first.');
          const { error } = await supabase.auth.updateUser({ password: values.password });
          if (error) throw error;
          setMessage(form, t.saved, true);
          window.setTimeout(() => window.location.assign(accountUrl('sign-in')), 1300);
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
          if (profileName) profileName.textContent = displayName;
          setMessage(form, t.saved, true);
          return;
        }
        if (kind === 'email' || kind === 'password') {
          const { data: sessionData } = await supabase.auth.getSession();
          const user = sessionData.session?.user;
          if (!user?.email) throw new Error('Please sign in again.');
          const captchaToken = getCaptchaToken(form);
          if (!captchaToken) throw new Error(t.captchaRequired);
          const { error: reauthError } = await supabase.auth.signInWithPassword({
            email: user.email,
            password: values.current_password,
            options: { captchaToken }
          });
          if (reauthError) throw new Error('Your current password is incorrect.');
          if (kind === 'email') {
            const { error } = await supabase.auth.updateUser({ email: values.email });
            if (error) throw error;
            setMessage(form, t.emailSent, true);
            return;
          }
          if (values.password !== values.confirm_password) throw new Error(t.passwordMismatch);
          if (values.password.length < 8) throw new Error(t.passwordShort);
          const { error } = await supabase.auth.updateUser({ password: values.password });
          if (error) throw error;
          form.reset();
          setMessage(form, t.saved, true);
          return;
        }
        if (kind === 'avatar') {
          const file = values.avatar;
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
          const { error: profileError } = await supabase.from('profiles').update({ avatar_path: path }).eq('id', user.id);
          if (profileError) {
            await supabase.storage.from('avatars').remove([path]);
            throw profileError;
          }
          const url = await getAvatarUrl(path);
          const avatar = $('[data-profile-avatar]');
          if (avatar && url) avatar.src = url;
          await renderHeader(sessionData.session);
          form.reset();
          setMessage(form, t.saved, true);
        }
      } catch (error) {
        setMessage(form, error instanceof Error ? error.message : t.generic, false);
      } finally {
        if (['sign-in', 'sign-up', 'forgot-password', 'email', 'password'].includes(kind)) resetCaptcha(form);
        setBusy(form, false);
      }
    });
  });
}
async function initializeAccount() {
  initializeAccountWidget();
  bindPageSignOut();
  bindForms();
  const { data } = await supabase.auth.getSession();
  await renderHeader(data.session);
  await loadManagementPage(data.session);
  initializeCaptcha();
  if (!authListenerBound) {
    supabase.auth.onAuthStateChange((_event, session) => {
      renderHeader(session);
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
