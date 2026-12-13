import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.0';

const root = '/Maryna-Coazt-Portfolio/';
const page = document.querySelector('[data-auth-page]');
if (page) {
  const mode = page.dataset.authPage;
  const supabase = createClient('https://ulkxudwcxzrvmgjkusdu.supabase.co', 'sb_publishable_ObTT4yRluTNmGCVQn8ONTw_pXcNX6a-', {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const status = document.querySelector('#auth-status');
  const signinUrl = new URL(root + 'signin/', window.location.origin);
  const signupUrl = new URL(root + 'signup/', window.location.origin);
  const requestedNext = new URLSearchParams(window.location.search).get('next');
  const allowedNext = new Set([root+'settings/',root+'settings/account.html/',root+'settings/privacy/',root+'settings/devices/',root+'settings/appearance/',root+'settings/language/',root+'settings/notifications/']);
  let nextPath = root + 'settings/';
  if (requestedNext) {
    try { const parsed = new URL(requestedNext, window.location.origin); if (parsed.origin === window.location.origin && allowedNext.has(parsed.pathname)) nextPath = parsed.pathname; } catch {}
  }
  signinUrl.searchParams.set('next', nextPath);
  signupUrl.searchParams.set('next', nextPath);
  const setStatus = message => { if (status) status.textContent = message || ''; };
  let hcaptcha = null;
  let captchaWidgets = {};
  let pendingFactorId = null;

  async function loadHCaptcha() {
    if (window.hcaptcha?.render) { hcaptcha = window.hcaptcha; return; }
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://js.hcaptcha.com/1/api.js?render=explicit';
      script.async = true; script.defer = true;
      script.onload = resolve; script.onerror = () => reject(new Error('hCaptcha could not be loaded.'));
      document.head.append(script);
    });
    hcaptcha = window.hcaptcha;
    if (!hcaptcha?.render) throw new Error('hCaptcha did not initialise correctly.');
  }

  async function renderCaptcha(id, statusId, buttonSelector) {
    await loadHCaptcha();
    const host = document.getElementById(id);
    if (!host || captchaWidgets[id]) return;
    const buttons = [...document.querySelectorAll(buttonSelector || 'button[data-provider],button[data-link-provider],#signup-submit')];
    const update = token => {
      captchaWidgets[id].token = token || null;
      buttons.forEach(button => { button.disabled = !token; });
      const label = document.getElementById(statusId);
      if (label) label.textContent = token ? 'Verification complete.' : 'Complete the challenge to continue.';
    };
    const widget = hcaptcha.render(id, {
      sitekey: '76e6cee4-57be-475a-92a4-229ca21eb5c4',
      theme: 'dark',
      callback: token => update(token),
      'expired-callback': () => update(null),
      'error-callback': () => update(null)
    });
    captchaWidgets[id] = { widget, token: null, reset() { this.token = null; hcaptcha.reset(widget); update(null); } };
  }

  async function verifyOAuthCaptcha(id) {
    const item = captchaWidgets[id];
    if (!item?.token) throw new Error('Complete hCaptcha before continuing.');
    const token = item.token;
    item.reset();
    const { data, error } = await supabase.functions.invoke('verify-hcaptcha-oauth', { body: { token } });
    if (error || !data?.success) throw new Error('Human verification failed. Complete a new hCaptcha challenge and try again.');
  }

  function validProviderIdentity(identity, accountEmail) {
    if (!identity || !['google','discord'].includes(identity.provider)) return false;
    const data = identity.identity_data || {};
    const identityEmail = String(data.email || identity.email || '').trim().toLowerCase();
    const verified = identity.provider === 'google'
      ? String(data.email_verified).toLowerCase() === 'true'
      : String(data.verified).toLowerCase() === 'true' || String(data.email_verified).toLowerCase() === 'true';
    return verified && identityEmail && identityEmail === String(accountEmail || '').trim().toLowerCase();
  }

  async function getIdentityVerified(session) {
    const { data, error } = await supabase.auth.getClaims(session.access_token);
    if (error) throw error;
    return data?.claims?.sub === session.user.id && data?.claims?.mcdp_identity_verified === true;
  }

  async function finishAccess() {
    const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError || !refreshed?.session) throw new Error(refreshError?.message || 'Could not refresh your protected session.');
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(refreshed.session.access_token);
    const claims = claimsData?.claims;
    if (claimsError || claims?.sub !== refreshed.session.user.id || claims?.aal !== 'aal2' || claims?.mcdp_identity_verified !== true) {
      throw new Error('Your authenticator was verified, but MCDP could not confirm both security requirements. Please sign in again.');
    }
    if (mode === 'signup') localStorage.removeItem('mcdp-signup-entry');
    setStatus('Account verified. Opening member settings…');
    window.location.replace(nextPath);
  }

  function showTotp(enroll, challenge) {
    const security = document.getElementById(mode === 'signup' ? 'signup-security' : 'auth-security');
    const start = document.getElementById('totp-enroll');
    const challengeForm = document.getElementById('totp-challenge');
    if (security) security.hidden = false;
    if (start) start.hidden = !enroll;
    if (challengeForm) challengeForm.hidden = !challenge;
    if (mode === 'signup') {
      document.getElementById('signup-create').hidden = true;
      document.getElementById('signup-provider-step').hidden = true;
    } else {
      document.getElementById('auth-start').hidden = true;
    }
  }

  async function continueSecurity(session) {
    if (!session?.user) return;
    let verified = false;
    try {
      verified = await getIdentityVerified(session);
      if (!verified) {
        const { data: refreshed } = await supabase.auth.refreshSession();
        if (refreshed?.session) verified = await getIdentityVerified(refreshed.session);
      }
    } catch (error) { setStatus('Could not verify your sign-in identity: ' + error.message); return; }
    if (!verified) {
      if (mode === 'signup') {
        document.getElementById('signup-create').hidden = true;
        document.getElementById('signup-provider-step').hidden = false;
        setStatus('Choose Google or Discord and connect the same verified email address to continue.');
        await renderCaptcha('provider-hcaptcha','provider-captcha-status','button[data-link-provider]');
      } else {
        setStatus('This account does not yet have a verified Google or Discord sign-in method. Complete account setup from the Sign Up page.');
      }
      return;
    }
    const { data: factorData, error: factorError } = await supabase.auth.mfa.listFactors();
    if (factorError) { setStatus('Could not check authenticator status: ' + factorError.message); return; }
    const factors = (factorData?.totp || []).filter(item => item.status === 'verified');
    const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assuranceError) { setStatus('Could not check two-factor status: ' + assuranceError.message); return; }
    if (assurance.currentLevel === 'aal2') { await finishAccess(); return; }
    if (factors.length) {
      pendingFactorId = factors[0].id;
      showTotp(false, true);
      setStatus('Enter the current six-digit code from your authenticator app.');
    } else {
      showTotp(true, false);
      setStatus('Set up a TOTP authenticator before accessing member settings.');
    }
  }

  async function startTotpEnrollment() {
    const button = document.getElementById('totp-start');
    button.disabled = true;
    setStatus('Preparing your authenticator…');
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'MCDP authenticator' });
    button.disabled = false;
    if (error) { setStatus('Could not start authenticator setup: ' + error.message); return; }
    pendingFactorId = data.id;
    document.getElementById('totp-qr').src = data.totp.qr_code;
    document.getElementById('totp-secret').textContent = data.totp.secret;
    document.getElementById('totp-enroll-details').hidden = false;
    button.hidden = true;
    setStatus('Scan the QR code and enter the six-digit code generated by your authenticator.');
  }

  async function verifyTotp(form, isEnrollment) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const input = form.querySelector('input');
      const code = input.value.trim();
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      setStatus('Verifying your authenticator…');
      let factorId = pendingFactorId;
      if (isEnrollment) {
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
        if (challengeError) { button.disabled = false; setStatus('Could not start verification: ' + challengeError.message); return; }
        const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
        if (error) { button.disabled = false; setStatus('Verification failed: ' + error.message); return; }
      } else {
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
        if (challengeError) { button.disabled = false; setStatus('Could not start verification: ' + challengeError.message); return; }
        const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
        if (error) { button.disabled = false; setStatus('Verification failed: ' + error.message); return; }
      }
      input.value = '';
      try { await finishAccess(); } catch (error) { setStatus(error.message); button.disabled = false; }
    });
  }

  async function initSignin() {
    await renderCaptcha('auth-hcaptcha','captcha-status','button[data-provider]');
    document.getElementById('create-account-link').addEventListener('click', event => {
      event.preventDefault();
      localStorage.setItem('mcdp-signup-entry', '1');
      window.location.href = signupUrl.toString();
    });
    document.querySelectorAll('[data-provider]').forEach(button => button.addEventListener('click', async () => {
      const provider = button.dataset.provider;
      button.disabled = true;
      setStatus('Verifying security challenge…');
      try {
        await verifyOAuthCaptcha('auth-hcaptcha');
        setStatus('Redirecting to ' + (provider === 'google' ? 'Google' : 'Discord') + '…');
        const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: signinUrl.toString() } });
        if (error) throw error;
      } catch (error) { setStatus(error.message); button.disabled = false; }
    }));
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) { setStatus('Could not check your session: ' + error.message); return; }
    if (session?.user) await continueSecurity(session);
  }

  async function initSignup() {
    // Email/OAuth callbacks may open in a different browser or device where
    // the Sign In page's localStorage marker does not exist. Allow only a
    // genuine Supabase auth callback to resume the signup route in that case.
    const callbackParams = new URLSearchParams(window.location.search);
    const callbackHash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const isAuthCallback = callbackParams.has('code')
      || callbackHash.has('access_token')
      || callbackHash.has('error')
      || callbackParams.has('error');
    if (localStorage.getItem('mcdp-signup-entry') !== '1' && !isAuthCallback) {
      window.location.replace(signinUrl.toString());
      return;
    }
    await renderCaptcha('auth-hcaptcha','captcha-status','#signup-submit');
    document.getElementById('show-resume').addEventListener('click', () => {
      document.getElementById('resume-form').hidden = !document.getElementById('resume-form').hidden;
    });
    document.getElementById('signup-form').addEventListener('submit', async event => {
      event.preventDefault();
      const email = document.getElementById('signup-email').value.trim().toLowerCase();
      const password = document.getElementById('signup-password').value;
      const confirm = document.getElementById('signup-confirm').value;
      const button = document.getElementById('signup-submit');
      if (!/^[^\s@]+@gmail\.com$/i.test(email)) { setStatus('Only Gmail addresses ending in @gmail.com are accepted.'); return; }
      if (password.length < 8 || password.length > 72) { setStatus('Password must be between 8 and 72 characters.'); return; }
      if (password !== confirm) { setStatus('The passwords do not match.'); document.getElementById('signup-confirm').focus(); return; }
      const captchaToken = captchaWidgets['auth-hcaptcha']?.token;
      if (!captchaToken) { setStatus('Complete hCaptcha before creating your account.'); return; }
      button.disabled = true;
      setStatus('Creating your account and sending an email verification link…');
      const { data, error } = await supabase.auth.signUp({ email, password, options: { captchaToken, emailRedirectTo: signupUrl.toString() } });
      captchaWidgets['auth-hcaptcha']?.reset();
      button.disabled = false;
      if (error) { setStatus('Account registration failed: ' + error.message); return; }
      document.getElementById('signup-password').value = '';
      document.getElementById('signup-confirm').value = '';
      if (data?.session) {
        setStatus('Email registered. Continue by choosing Google or Discord.');
        await continueSecurity(data.session);
      } else {
        setStatus('Check your Gmail inbox and verify the address. Then return here and choose “Already verified your email? Continue setup” if this browser does not sign you in automatically.');
        document.getElementById('show-resume').hidden = false;
      }
    });
    document.getElementById('resume-form').addEventListener('submit', async event => {
      event.preventDefault();
      const email = document.getElementById('resume-email').value.trim().toLowerCase();
      const password = document.getElementById('resume-password').value;
      if (!/^[^\s@]+@gmail\.com$/i.test(email)) { setStatus('Only Gmail addresses ending in @gmail.com are accepted.'); return; }
      const token = captchaWidgets['auth-hcaptcha']?.token;
      if (!token) { setStatus('Complete hCaptcha before continuing.'); return; }
      const button = event.submitter;
      button.disabled = true;
      const { data, error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: token } });
      captchaWidgets['auth-hcaptcha']?.reset();
      button.disabled = false;
      if (error) { setStatus('Could not resume registration: ' + error.message); return; }
      await continueSecurity(data.session);
    });
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) { setStatus('Could not check your registration session: ' + error.message); return; }
    if (session?.user) await continueSecurity(session);
  }

  document.getElementById('totp-start')?.addEventListener('click', startTotpEnrollment);
  const enrollForm = document.getElementById('totp-enroll-form');
  const challengeForm = document.getElementById('totp-challenge');
  if (enrollForm) verifyTotp(enrollForm, true);
  if (challengeForm) verifyTotp(challengeForm, false);

  if (mode === 'signup') {
    document.querySelectorAll('[data-link-provider]').forEach(button => button.addEventListener('click', async () => {
      const provider = button.dataset.linkProvider;
      button.disabled = true;
      setStatus('Verifying security challenge…');
      try {
        await verifyOAuthCaptcha('provider-hcaptcha');
        setStatus('Connecting ' + (provider === 'google' ? 'Google' : 'Discord') + ' to your MCDP account…');
        const { error } = await supabase.auth.linkIdentity({ provider, options: { redirectTo: signupUrl.toString() } });
        if (error) throw error;
      } catch (error) { setStatus('Could not connect provider: ' + error.message); button.disabled = false; }
    }));
  }

  (mode === 'signin' ? initSignin() : initSignup()).catch(error => setStatus('Authentication could not start: ' + error.message));
}
