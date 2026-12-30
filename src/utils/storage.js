// Local authentication & per-user persistence layer (browser localStorage).
// Structured cleanly so it can be swapped for a real backend (e.g., FastAPI / Supabase) later.

const USERS_KEY = "lifeos_users_v1";
const SESSION_KEY = "lifeos_session_v1";
const DATA_PREFIX = "lifeos_data_v1_";

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function generateSalt() {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Fallback deterministic hash for non-secure contexts where SubtleCrypto is unavailable.
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fb_${(hash >>> 0).toString(16)}`;
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getUsers() {
  return readJson(USERS_KEY, {});
}

export function getSession() {
  const session = readJson(SESSION_KEY, null);
  if (!session || !session.email) return null;
  const users = getUsers();
  const record = users[normalizeEmail(session.email)];
  if (!record) return null;
  return { name: record.name, email: record.email };
}

export async function signUp({ name, email, password }) {
  const cleanName = String(name || "").trim();
  const cleanEmail = normalizeEmail(email);

  if (!cleanName) {
    throw new Error("Please enter your name.");
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (String(password || "").length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const users = getUsers();
  if (users[cleanEmail]) {
    throw new Error("An account with this email already exists. Try logging in.");
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const createdAt = new Date().toISOString();

  users[cleanEmail] = {
    name: cleanName,
    email: cleanEmail,
    salt,
    passwordHash,
    createdAt
  };

  writeJson(USERS_KEY, users);
  writeJson(SESSION_KEY, { email: cleanEmail });

  return { name: cleanName, email: cleanEmail };
}

export async function logIn({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail || !password) {
    throw new Error("Please enter both your email and password.");
  }

  const users = getUsers();
  const record = users[cleanEmail];
  if (!record) {
    throw new Error("No account found for that email.");
  }

  const candidateHash = await hashPassword(password, record.salt);
  if (candidateHash !== record.passwordHash) {
    throw new Error("Incorrect password. Please try again.");
  }

  writeJson(SESSION_KEY, { email: cleanEmail });
  return { name: record.name, email: record.email };
}

export function logOut() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function loadUserData(email) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return null;
  return readJson(`${DATA_PREFIX}${cleanEmail}`, null);
}

export function saveUserData(email, data) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return null;
  const payload = {
    ...data,
    updatedAt: new Date().toISOString()
  };
  writeJson(`${DATA_PREFIX}${cleanEmail}`, payload);
  return payload.updatedAt;
}

export function clearUserData(email) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return;
  try {
    window.localStorage.removeItem(`${DATA_PREFIX}${cleanEmail}`);
  } catch {
    // Ignore storage removal errors
  }
}
