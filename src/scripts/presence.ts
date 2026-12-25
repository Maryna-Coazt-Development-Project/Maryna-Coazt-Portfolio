import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://ulkxudwcxzrvmgjkusdu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ObTT4yRluTNmGCVQn8ONTw_pXcNX6a-';
let supabase = null;

function createPresenceClient() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
}

let channel = null;
let currentUser = null;
let settings = { presence_mode: 'online', custom_status: '', custom_emoji: '' };
let activityState = 'active';
let lastActivityAt = Date.now();
let lastTrackedSignature = '';
let initialized = false;
let connectionVersion = 0;

function currentPayload() {
  return {
    user_id: currentUser.id,
    presence_mode: settings.presence_mode,
    activity_state: activityState,
    custom_status: settings.custom_status,
    custom_emoji: settings.custom_emoji,
    active_at: new Date().toISOString()
  };
}

async function publishPresence(force = false) {
  if (!channel || !currentUser || settings.presence_mode === 'invisible') return;
  const payload = currentPayload();
  const signature = JSON.stringify({ ...payload, active_at: '' });
  if (!force && signature === lastTrackedSignature) return;
  try {
    const result = await channel.track(payload);
    if (result === 'ok') lastTrackedSignature = signature;
  } catch (error) {
    const message = document.querySelector('#activity-save-status');
    if (message) message.textContent = 'Presence could not be published. Check your connection and sign-in security level.';
    console.error('MCDP presence publish failed:', error);
  }
}

function renderMemberPresence() {
  const nodes = document.querySelectorAll('[data-presence-user]');
  if (!nodes.length || !channel) return;
  const state = channel.presenceState();
  nodes.forEach(node => {
    const userId = node.dataset.presenceUser;
    const entries = Object.values(state).flat().filter(item => item.user_id === userId);
    node.className = 'member-presence';
    if (!entries.length) {
      node.textContent = document.documentElement.lang === 'ms' ? 'Luar talian' : document.documentElement.lang === 'hi' ? 'ऑफ़लाइन' : document.documentElement.lang === 'ar' ? 'غير متصل' : document.documentElement.lang === 'zh' ? '离线' : 'Offline';
      node.classList.add('presence-offline');
      node.hidden = false;
      return;
    }
    const preferred = entries.find(item => item.activity_state === 'active') || entries[0];
    const mode = preferred.presence_mode === 'dnd' ? 'dnd'
      : entries.some(item => item.activity_state === 'active') ? 'online' : 'idle';
    node.classList.add('presence-' + mode);
    const isMalay = document.documentElement.lang === 'ms';
    const isHindi = document.documentElement.lang === 'hi';
    const isArabic = document.documentElement.lang === 'ar';
    const isChinese = document.documentElement.lang === 'zh';
    const labels = isMalay ? { online: 'Dalam talian', idle: 'Tidak aktif', dnd: 'Jangan ganggu' } : isHindi ? { online: 'ऑनलाइन', idle: 'निष्क्रिय', dnd: 'परेशान न करें' } : isArabic ? { online: 'متصل', idle: 'غير نشط', dnd: 'عدم الإزعاج' } : isChinese ? { online: '在线', idle: '空闲', dnd: '请勿打扰' } : { online: 'Online', idle: 'Idle', dnd: 'Do Not Disturb' };
    const message = preferred.custom_status ? ' · ' + preferred.custom_status : '';
    node.textContent = (preferred.custom_emoji ? preferred.custom_emoji + ' ' : '') + labels[mode] + message;
    node.hidden = false;
  });
}

async function loadSettings() {
  if (!currentUser) return;
  const { data, error } = await supabase.from('member_activity_settings')
    .select('presence_mode,custom_status,custom_emoji')
    .eq('id', currentUser.id).maybeSingle();
  if (error) {
    const message = document.querySelector('#activity-save-status');
    if (message) message.textContent = 'Could not load activity settings: ' + error.message;
    console.error('MCDP activity settings load failed:', error);
  }
  settings = {
    presence_mode: data?.presence_mode || 'online',
    custom_status: data?.custom_status || '',
    custom_emoji: data?.custom_emoji || ''
  };
  const mode = document.querySelector('#activity-presence-mode');
  const status = document.querySelector('#activity-custom-status');
  const emoji = document.querySelector('#activity-custom-emoji');
  if (mode) mode.value = settings.presence_mode;
  if (status) status.value = settings.custom_status;
  if (emoji) emoji.value = settings.custom_emoji;
  updateSaveButton();
}

function updateSaveButton() {
  const button = document.querySelector('#activity-save-button');
  if (!button || !currentUser) return;
  const changed = (document.querySelector('#activity-presence-mode')?.value || 'online') !== settings.presence_mode
    || (document.querySelector('#activity-custom-status')?.value || '') !== settings.custom_status
    || (document.querySelector('#activity-custom-emoji')?.value || '') !== settings.custom_emoji;
  button.disabled = !changed;
  button.hidden = !changed;
}

async function saveSettings() {
  if (!currentUser) return;
  const button = document.querySelector('#activity-save-button');
  const message = document.querySelector('#activity-save-status');
  const next = {
    id: currentUser.id,
    presence_mode: document.querySelector('#activity-presence-mode').value,
    custom_status: document.querySelector('#activity-custom-status').value.trim().slice(0, 80),
    custom_emoji: [...document.querySelector('#activity-custom-emoji').value.trim()].slice(0, 8).join('')
  };
  button.disabled = true;
  message.textContent = 'Saving your activity status…';
  const { error } = await supabase.from('member_activity_settings').upsert(next, { onConflict: 'id' });
  if (error) {
    message.textContent = 'Could not save status: ' + error.message;
    updateSaveButton();
    return;
  }
  settings = { presence_mode: next.presence_mode, custom_status: next.custom_status, custom_emoji: next.custom_emoji };
  lastTrackedSignature = '';
  if (settings.presence_mode === 'invisible') await channel?.untrack();
  else await publishPresence(true);
  message.textContent = settings.presence_mode === 'invisible'
    ? 'Invisible mode is active. Your live presence is no longer published.'
    : 'Your activity status has been saved.';
  updateSaveButton();
}

async function connectPresence(user) {
  const version = ++connectionVersion;
  if (channel) {
    await supabase.removeChannel(channel);
    channel = null;
  }
  currentUser = user || null;
  lastTrackedSignature = '';
  if (!currentUser) return;
  await loadSettings();
  if (version !== connectionVersion || !currentUser) return;
  const clientKey = currentUser.id + ':' + crypto.randomUUID();
  channel = supabase.channel('mcdp:presence', {
    config: { private: true, presence: { key: clientKey } }
  });
  channel.on('presence', { event: 'sync' }, renderMemberPresence);
  channel.on('presence', { event: 'join' }, renderMemberPresence);
  channel.on('presence', { event: 'leave' }, renderMemberPresence);
  channel.subscribe(async status => {
    if (status === 'SUBSCRIBED') {
      if (settings.presence_mode !== 'invisible') await publishPresence(true);
      await attachHomepagePresenceTargets();
      renderMemberPresence();
    } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
      const message = document.querySelector('#activity-save-status');
      if (message) message.textContent = 'Live presence is unavailable. Check Realtime authorization and your MFA verification.';
      console.error('MCDP presence channel status:', status);
    }
  });
}

async function attachHomepagePresenceTargets() {
  if (!channel) return;
  const nodes = [...document.querySelectorAll('[data-presence-username]')];
  if (!nodes.length) return;
  const usernames = [...new Set(nodes.map(node => node.dataset.presenceUsername).filter(Boolean))];
  if (!usernames.length) return;
  const { data, error } = await supabase.from('member_public_profiles')
    .select('id,username')
    .in('username', usernames);
  if (error) {
    console.error('MCDP homepage presence lookup failed:', error);
    return;
  }
  const ids = new Map((data || []).map(profile => [String(profile.username).toLowerCase(), profile.id]));
  nodes.forEach(node => {
    const id = ids.get(String(node.dataset.presenceUsername || '').toLowerCase());
    if (id) {
      node.dataset.presenceUser = id;
      delete node.dataset.presenceUsername;
    }
  });
  renderMemberPresence();
}

function markActive() {
  lastActivityAt = Date.now();
  if (activityState !== 'active') {
    activityState = 'active';
    publishPresence(true);
  }
}

function initializeActivityControls() {
  const mode = document.querySelector('#activity-presence-mode');
  const status = document.querySelector('#activity-custom-status');
  const emoji = document.querySelector('#activity-custom-emoji');
  const save = document.querySelector('#activity-save-button');
  if (!mode || mode.dataset.bound === 'true') return;
  [mode, status, emoji].forEach(input => {
    input.dataset.bound = 'true';
    input.addEventListener('input', updateSaveButton);
    input.addEventListener('change', updateSaveButton);
  });
  save?.addEventListener('click', saveSettings);
}

async function initialize() {
  if (initialized) {
    initializeActivityControls();
    return;
  }
  initialized = true;
  initializeActivityControls();
  const { data: { session } } = await supabase.auth.getSession();
  await connectPresence(session?.user || null);
  supabase.auth.onAuthStateChange((_event, session) => {
    queueMicrotask(() => connectPresence(session?.user || null));
  });
  const activityEvents = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
  activityEvents.forEach(name => window.addEventListener(name, markActive, { passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) markActive();
  });
  window.setInterval(() => {
    const shouldIdle = document.hidden || Date.now() - lastActivityAt > 5 * 60 * 1000;
    const next = shouldIdle ? 'idle' : 'active';
    if (activityState !== next) {
      activityState = next;
      publishPresence(true);
    }
  }, 30000);
  const observer = new MutationObserver(renderMemberPresence);
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-presence-user'] });
  document.addEventListener('astro:page-load', () => {
    initializeActivityControls();
    attachHomepagePresenceTargets();
    renderMemberPresence();
  });
}

function startPresenceWithClient(client) {
  if (initialized || !client) return;
  supabase = client;
  initialize();
}

const sharedClient = window.__MCDP_SUPABASE_CLIENT__;
if (sharedClient) {
  startPresenceWithClient(sharedClient);
} else if (document.querySelector('#account-signed-out')) {
  window.addEventListener('mcdp:supabase-ready', () => {
    startPresenceWithClient(window.__MCDP_SUPABASE_CLIENT__);
  }, { once: true });
} else {
  startPresenceWithClient(createPresenceClient());
}
