// SignQuestAuth — Modular local-first authentication & session layer.
// Stores profiles and session state in IndexedDB + sessionStorage so a hosted
// backend (e.g. Supabase) can replace this module cleanly in the future.
(function (global) {
  'use strict';

  const DB_NAME = 'SignQuestDB_v2';
  const DB_VERSION = 1;
  const STORE_PROFILES = 'profiles';
  const STORE_METADATA = 'metadata';

  const SESSION_KEY = 'signquest_session';
  const SIGNED_IN_KEY = 'signquest_signed_in_user';
  const LOCKOUT_KEY = 'signquest_pin_lockout';
  const SHOW_DEMO_KEY = 'signquest_show_demo';
  const FALLBACK_STORAGE_KEY = 'signquest_db_fallback_v2';

  const MAX_PIN_ATTEMPTS = 5;
  const LOCKOUT_MS = 30000;

  class SignQuestDB {
    constructor() {
      this.db = null;
      this.isIndexedDBAvailable = true;
      this.fallbackCache = null;
    }

    async open() {
      if (this.db) return true;
      if (!global.indexedDB) {
        this.isIndexedDBAvailable = false;
        this.initFallback();
        return false;
      }

      return new Promise((resolve) => {
        try {
          const req = global.indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_PROFILES)) {
              db.createObjectStore(STORE_PROFILES, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains(STORE_METADATA)) {
              db.createObjectStore(STORE_METADATA, { keyPath: 'key' });
            }
          };
          req.onsuccess = (e) => {
            this.db = e.target.result;
            resolve(true);
          };
          req.onerror = () => {
            this.isIndexedDBAvailable = false;
            this.initFallback();
            resolve(false);
          };
        } catch (_err) {
          this.isIndexedDBAvailable = false;
          this.initFallback();
          resolve(false);
        }
      });
    }

    initFallback() {
      try {
        const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
        this.fallbackCache = raw ? JSON.parse(raw) : { profiles: {}, metadata: {} };
      } catch (_e) {
        this.fallbackCache = { profiles: {}, metadata: {} };
      }
    }

    saveFallback() {
      try {
        if (this.fallbackCache) {
          localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(this.fallbackCache));
        }
      } catch (_e) {
        // Storage full or blocked
      }
    }

    async getAllProfiles() {
      if (!this.isIndexedDBAvailable || !this.db) {
        return Object.values(this.fallbackCache?.profiles || {});
      }
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction(STORE_PROFILES, 'readonly');
          const req = tx.objectStore(STORE_PROFILES).getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve(Object.values(this.fallbackCache?.profiles || {}));
        } catch (_e) {
          resolve(Object.values(this.fallbackCache?.profiles || {}));
        }
      });
    }

    async getProfile(id) {
      if (!this.isIndexedDBAvailable || !this.db) {
        return this.fallbackCache?.profiles?.[id] || null;
      }
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction(STORE_PROFILES, 'readonly');
          const req = tx.objectStore(STORE_PROFILES).get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(this.fallbackCache?.profiles?.[id] || null);
        } catch (_e) {
          resolve(this.fallbackCache?.profiles?.[id] || null);
        }
      });
    }

    async saveProfile(profile) {
      if (!this.isIndexedDBAvailable || !this.db) {
        if (!this.fallbackCache) this.initFallback();
        if (!this.fallbackCache.profiles) this.fallbackCache.profiles = {};
        this.fallbackCache.profiles[profile.id] = profile;
        this.saveFallback();
        return profile;
      }
      return new Promise((resolve, reject) => {
        try {
          const tx = this.db.transaction(STORE_PROFILES, 'readwrite');
          const req = tx.objectStore(STORE_PROFILES).put(profile);
          req.onsuccess = () => resolve(profile);
          req.onerror = (e) => reject(e);
        } catch (e) {
          reject(e);
        }
      });
    }

    async deleteProfile(id) {
      if (!this.isIndexedDBAvailable || !this.db) {
        if (this.fallbackCache?.profiles) {
          delete this.fallbackCache.profiles[id];
          this.saveFallback();
        }
        return true;
      }
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction(STORE_PROFILES, 'readwrite');
          const req = tx.objectStore(STORE_PROFILES).delete(id);
          req.onsuccess = () => resolve(true);
          req.onerror = () => resolve(false);
        } catch (_e) {
          resolve(false);
        }
      });
    }

    async clearAllProfiles() {
      if (!this.isIndexedDBAvailable || !this.db) {
        this.fallbackCache = { profiles: {}, metadata: {} };
        try { localStorage.removeItem(FALLBACK_STORAGE_KEY); } catch (_e) {}
        return true;
      }
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction([STORE_PROFILES, STORE_METADATA], 'readwrite');
          tx.objectStore(STORE_PROFILES).clear();
          tx.objectStore(STORE_METADATA).clear();
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_e) {
          resolve(false);
        }
      });
    }

    async getMetadata(key) {
      if (!this.isIndexedDBAvailable || !this.db) {
        return this.fallbackCache?.metadata?.[key]?.value ?? null;
      }
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction(STORE_METADATA, 'readonly');
          const req = tx.objectStore(STORE_METADATA).get(key);
          req.onsuccess = () => resolve(req.result ? req.result.value : null);
          req.onerror = () => resolve(null);
        } catch (_e) {
          resolve(null);
        }
      });
    }

    async setMetadata(key, value) {
      if (!this.isIndexedDBAvailable || !this.db) {
        if (!this.fallbackCache) this.initFallback();
        if (!this.fallbackCache.metadata) this.fallbackCache.metadata = {};
        this.fallbackCache.metadata[key] = { key, value };
        this.saveFallback();
        return true;
      }
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction(STORE_METADATA, 'readwrite');
          const req = tx.objectStore(STORE_METADATA).put({ key, value });
          req.onsuccess = () => resolve(true);
          req.onerror = () => resolve(false);
        } catch (_e) {
          resolve(false);
        }
      });
    }

    async deleteMetadata(key) {
      if (!this.isIndexedDBAvailable || !this.db) {
        if (this.fallbackCache?.metadata) {
          delete this.fallbackCache.metadata[key];
          this.saveFallback();
        }
        return true;
      }
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction(STORE_METADATA, 'readwrite');
          const req = tx.objectStore(STORE_METADATA).delete(key);
          req.onsuccess = () => resolve(true);
          req.onerror = () => resolve(false);
        } catch (_e) {
          resolve(false);
        }
      });
    }
  }

  const db = new SignQuestDB();

  // ---- PBKDF2 PIN Hashing & Legacy Migration ----
  async function hashPinPBKDF2(pin, existingSalt = null) {
    const cleanPin = String(pin).trim();
    let saltBytes;
    let saltHex;

    if (existingSalt) {
      saltHex = existingSalt;
      saltBytes = new Uint8Array(existingSalt.match(/.{1,2}/g).map((b) => parseInt(b, 16)));
    } else {
      saltBytes = new Uint8Array(16);
      if (global.crypto && global.crypto.getRandomValues) {
        global.crypto.getRandomValues(saltBytes);
      } else {
        for (let i = 0; i < 16; i++) saltBytes[i] = Math.floor(Math.random() * 256);
      }
      saltHex = Array.from(saltBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    }

    if (global.crypto && global.crypto.subtle) {
      const enc = new TextEncoder();
      const keyMaterial = await global.crypto.subtle.importKey(
        'raw',
        enc.encode(cleanPin),
        { name: 'PBKDF2' },
        false,
        ['deriveBits']
      );
      const derivedBits = await global.crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: saltBytes,
          iterations: 100000,
          hash: 'SHA-256'
        },
        keyMaterial,
        256
      );
      const hashHex = Array.from(new Uint8Array(derivedBits))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return { hash: 'pbkdf2:' + hashHex, salt: saltHex };
    }

    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    const str = saltHex + ':' + cleanPin;
    for (let round = 0; round < 10000; round++) {
      for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
      }
    }
    const hashHex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
    return { hash: 'pbkdf2:' + hashHex, salt: saltHex };
  }

  async function verifyPin(pin, storedHash, storedSalt, profile = null) {
    if (!storedHash || !storedSalt) return false;
    const cleanPin = String(pin).trim();

    if (storedHash.startsWith('pbkdf2:')) {
      const { hash } = await hashPinPBKDF2(cleanPin, storedSalt);
      return hash === storedHash;
    }

    // Transparent migration from legacy SHA-256 or deterministic hash
    let legacyMatches = false;
    if (global.crypto && global.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(storedSalt + ':' + cleanPin);
      const hashBuffer = await global.crypto.subtle.digest('SHA-256', data);
      const hashHex = Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      legacyMatches = (hashHex === storedHash);
    }

    if (!legacyMatches) {
      let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
      const str = storedSalt + ':' + cleanPin;
      for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      const hashHex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
      legacyMatches = (hashHex === storedHash);
    }

    if (legacyMatches && profile) {
      const upgraded = await hashPinPBKDF2(cleanPin);
      profile.pinHash = upgraded.hash;
      profile.pinSalt = upgraded.salt;
      await db.saveProfile(profile);
    }
    return legacyMatches;
  }

  // ---- Lockout Protection (5 wrong attempts -> 30s lockout) ----
  function getLockoutState() {
    try {
      const raw = localStorage.getItem(LOCKOUT_KEY);
      if (!raw) return { attempts: 0, until: 0 };
      const parsed = JSON.parse(raw);
      if (parsed.until && Date.now() >= parsed.until) {
        localStorage.removeItem(LOCKOUT_KEY);
        return { attempts: 0, until: 0 };
      }
      return { attempts: parsed.attempts || 0, until: parsed.until || 0 };
    } catch (_e) {
      return { attempts: 0, until: 0 };
    }
  }

  function recordFailedPinAttempt() {
    const state = getLockoutState();
    const attempts = state.attempts + 1;
    let until = 0;
    if (attempts >= MAX_PIN_ATTEMPTS) {
      until = Date.now() + LOCKOUT_MS;
    }
    const next = { attempts, until };
    try { localStorage.setItem(LOCKOUT_KEY, JSON.stringify(next)); } catch (_e) {}
    return {
      attempts,
      remainingAttempts: Math.max(0, MAX_PIN_ATTEMPTS - attempts),
      lockedOut: until > Date.now(),
      secondsLeft: until > Date.now() ? Math.ceil((until - Date.now()) / 1000) : 0
    };
  }

  function resetLockout() {
    try { localStorage.removeItem(LOCKOUT_KEY); } catch (_e) {}
  }

  function isLockedOut() {
    const state = getLockoutState();
    if (state.until > Date.now()) {
      return { locked: true, secondsLeft: Math.ceil((state.until - Date.now()) / 1000) };
    }
    return { locked: false, secondsLeft: 0 };
  }

  // ---- Session Management ----
  async function setSession(sessionObj) {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    } catch (_e) {}
    await db.open();
    await db.setMetadata('activeSession', sessionObj);
    if (sessionObj && !sessionObj.isGuest && sessionObj.userId) {
      try { localStorage.setItem(SIGNED_IN_KEY, sessionObj.userId); } catch (_e) {}
    } else {
      try { localStorage.removeItem(SIGNED_IN_KEY); } catch (_e) {}
    }
  }

  async function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.isGuest || parsed.userId)) return parsed;
      }
    } catch (_e) {}

    await db.open();
    const dbSession = await db.getMetadata('activeSession');
    if (dbSession && (dbSession.isGuest || dbSession.userId)) {
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(dbSession)); } catch (_e) {}
      return dbSession;
    }
    return null;
  }

  async function signOut() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SIGNED_IN_KEY);
    } catch (_e) {}
    await db.open();
    await db.deleteMetadata('activeSession');
  }

  async function startGuestSession() {
    const session = {
      isGuest: true,
      userId: 'guest',
      signedInAt: new Date().toISOString()
    };
    await setSession(session);
    return session;
  }

  async function listVisibleProfiles(includeDemo = false) {
    await db.open();
    const all = await db.getAllProfiles();
    const showDemo = includeDemo || localStorage.getItem(SHOW_DEMO_KEY) === 'true';
    return all.filter((p) => showDemo || !p.isSeedDemo);
  }

  async function signInWithPin(profileId, pin) {
    const lock = isLockedOut();
    if (lock.locked) {
      return { ok: false, reason: 'locked', secondsLeft: lock.secondsLeft };
    }

    await db.open();
    const profile = await db.getProfile(profileId);
    if (!profile) {
      return { ok: false, reason: 'not_found' };
    }

    const valid = await verifyPin(pin, profile.pinHash, profile.pinSalt, profile);
    if (!valid) {
      const failInfo = recordFailedPinAttempt();
      return {
        ok: false,
        reason: failInfo.lockedOut ? 'locked' : 'wrong_pin',
        secondsLeft: failInfo.secondsLeft,
        remainingAttempts: failInfo.remainingAttempts
      };
    }

    resetLockout();
    await setSession({
      isGuest: false,
      userId: profile.id,
      role: profile.role || 'learner',
      signedInAt: new Date().toISOString()
    });
    return { ok: true, profile };
  }

  async function signUp({ name, role, ageTag, avatarColor, pin, linkedAdultId, linkedLearnerIds }) {
    await db.open();
    const cleanName = String(name || '').trim();
    if (!cleanName) return { ok: false, reason: 'blank_name', message: 'Please enter a name.' };
    if (!/^[0-9]{4}$/.test(String(pin || '').trim())) {
      return { ok: false, reason: 'invalid_pin', message: 'Please enter a 4-digit PIN using numbers 0–9.' };
    }

    const existing = await db.getAllProfiles();
    const dup = existing.find((p) => !p.isSeedDemo && p.name.trim().toLowerCase() === cleanName.toLowerCase());
    if (dup) {
      return {
        ok: false,
        reason: 'duplicate_name',
        message: `A profile named "${dup.name}" already exists on this device. Choose another name or sign in.`
      };
    }

    const pinData = await hashPinPBKDF2(pin);
    const id = 'user_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const normalizedRole = role === 'educator' || role === 'parent' ? role : 'learner';

    const profile = {
      id,
      name: cleanName,
      role: normalizedRole,
      ageTag: normalizedRole === 'learner'
        ? (ageTag || 'Age 9–11 (Elementary)')
        : (normalizedRole === 'educator' ? 'ASL Educator' : 'Family Account'),
      avatarColor: avatarColor || 'bg-brand-600',
      pinHash: pinData.hash,
      pinSalt: pinData.salt,
      stars: 0,
      streak: 1,
      hearts: 5,
      mastered: [],
      mistakes: [],
      signProgress: {},
      drillScores: {},
      linkedAdultId: normalizedRole === 'learner' ? (linkedAdultId || null) : null,
      linkedLearnerIds: normalizedRole !== 'learner' ? (linkedLearnerIds || []) : [],
      isSeedDemo: false,
      settings: { mirrorCamera: true, showSkeleton: true, soundEnabled: true }
    };

    await db.saveProfile(profile);

    // If learner linked to an adult, also add learner to adult's linkedLearnerIds
    if (normalizedRole === 'learner' && linkedAdultId) {
      const adult = await db.getProfile(linkedAdultId);
      if (adult) {
        if (!Array.isArray(adult.linkedLearnerIds)) adult.linkedLearnerIds = [];
        if (!adult.linkedLearnerIds.includes(id)) {
          adult.linkedLearnerIds.push(id);
          await db.saveProfile(adult);
        }
      }
    }

    // If adult linked learners, set linkedAdultId on those learners
    if (normalizedRole !== 'learner' && Array.isArray(linkedLearnerIds) && linkedLearnerIds.length > 0) {
      for (const lid of linkedLearnerIds) {
        const learner = await db.getProfile(lid);
        if (learner) {
          learner.linkedAdultId = id;
          await db.saveProfile(learner);
        }
      }
    }

    await setSession({
      isGuest: false,
      userId: profile.id,
      role: profile.role,
      signedInAt: new Date().toISOString()
    });

    return { ok: true, profile };
  }

  async function resetLearnerPinWithAdult(learnerId, adultId, adultPin, newPin) {
    if (!/^[0-9]{4}$/.test(String(newPin || '').trim())) {
      return { ok: false, message: 'New PIN must be 4 digits (0–9).' };
    }
    await db.open();
    const learner = await db.getProfile(learnerId);
    const adult = await db.getProfile(adultId);
    if (!learner || !adult) {
      return { ok: false, message: 'Could not find the selected accounts.' };
    }
    const isAdult = adult.role === 'parent' || adult.role === 'educator' || adult.role === 'teacher';
    if (!isAdult) {
      return { ok: false, message: 'Only a parent or educator account can reset a learner PIN.' };
    }
    const valid = await verifyPin(adultPin, adult.pinHash, adult.pinSalt, adult);
    if (!valid) {
      return { ok: false, message: 'That parent/educator PIN did not match. Try again!' };
    }
    const updatedPin = await hashPinPBKDF2(newPin);
    learner.pinHash = updatedPin.hash;
    learner.pinSalt = updatedPin.salt;
    await db.saveProfile(learner);
    resetLockout();
    return { ok: true, learner };
  }

  function getAppUrl() {
    if (global.location.protocol === 'file:' || global.location.pathname.endsWith('.html')) {
      return 'app.html';
    }
    return '/app';
  }

  function getSignInUrl() {
    if (global.location.protocol === 'file:' || global.location.pathname.endsWith('.html')) {
      return 'index.html';
    }
    return '/signin';
  }

  global.SignQuestAuth = {
    db,
    hashPin: hashPinPBKDF2,
    hashPinPBKDF2,
    verifyPin,
    getLockoutState,
    recordFailedPinAttempt,
    resetLockout,
    isLockedOut,
    getSession,
    setSession,
    signOut,
    startGuestSession,
    listVisibleProfiles,
    signInWithPin,
    signUp,
    resetLearnerPinWithAdult,
    getAppUrl,
    getSignInUrl,
    SHOW_DEMO_KEY,
    SIGNED_IN_KEY
  };
})(window);
