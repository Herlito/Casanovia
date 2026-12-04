import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ViteDevServer } from 'vite';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: any };

const DATA_DIR = path.join(process.cwd(), '.local_data', 'providers_directory');
const UPLOADS_DIR = path.join(process.cwd(), '.local_data', 'providers_uploads');
const DB_PATH = path.join(DATA_DIR, 'providers_directory.sqlite');

let dbInstance: any = null;

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function getDb() {
  if (dbInstance) return dbInstance;
  ensureDirs();
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  initSchema(db);
  dbInstance = db;
  return db;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'y')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

function pdUuid(prefix = 'pd'): string {
  return `${prefix}_${crypto.randomBytes(12).toString('hex')}`;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  if (!stored.startsWith('scrypt$')) return false;
  const parts = stored.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hexHash] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function initSchema(db: any) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS pd_admins (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_sessions (
      id TEXT PRIMARY KEY,
      token_hash TEXT UNIQUE NOT NULL,
      subject_id TEXT NOT NULL,
      subject_type TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_categories (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_cities (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      region TEXT,
      country TEXT DEFAULT 'Perú',
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_invitations (
      id TEXT PRIMARY KEY,
      token TEXT UNIQUE NOT NULL,
      code TEXT UNIQUE NOT NULL,
      max_uses INTEGER NOT NULL DEFAULT 3,
      used_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      created_by_admin_id TEXT,
      notes TEXT,
      expires_at DATETIME,
      revoked_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_provider_accounts (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      invitation_id TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      accepted_terms_at DATETIME NOT NULL,
      accepted_privacy_at DATETIME NOT NULL,
      last_login_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_providers (
      id TEXT PRIMARY KEY,
      account_id TEXT UNIQUE,
      business_name TEXT NOT NULL,
      category_id TEXT,
      category_name TEXT,
      contact_person TEXT,
      phone TEXT,
      email TEXT,
      logo_url TEXT,
      description TEXT,
      origin_city_id TEXT,
      origin_city_name TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      is_published INTEGER NOT NULL DEFAULT 0,
      profile_completed INTEGER NOT NULL DEFAULT 0,
      created_via_invitation_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_provider_coverage_cities (
      provider_id TEXT NOT NULL,
      city_id TEXT NOT NULL,
      city_name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (provider_id, city_id)
    );

    CREATE TABLE IF NOT EXISTS pd_provider_social_links (
      id TEXT PRIMARY KEY,
      provider_id TEXT NOT NULL,
      network_name TEXT NOT NULL,
      url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_provider_packages (
      id TEXT PRIMARY KEY,
      provider_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      photo_url TEXT,
      price REAL DEFAULT NULL,
      currency TEXT NOT NULL DEFAULT 'PEN',
      included_services_json TEXT,
      conditions TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_provider_additionals (
      id TEXT PRIMARY KEY,
      provider_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      price REAL DEFAULT NULL,
      currency TEXT NOT NULL DEFAULT 'PEN',
      photo_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_activity_logs (
      id TEXT PRIMARY KEY,
      invitation_id TEXT,
      provider_id TEXT,
      actor_type TEXT NOT NULL,
      actor_id TEXT,
      action TEXT NOT NULL,
      details_json TEXT,
      ip_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pd_event_provider_selections (
      id TEXT PRIMARY KEY,
      wedding_id TEXT NOT NULL,
      source_provider_id TEXT NOT NULL,
      snapshot_json TEXT NOT NULL,
      imported_event_vendor_id TEXT,
      selected_by_user_id TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const catCount = db.prepare('SELECT COUNT(*) AS c FROM pd_categories').get()?.c ?? 0;
  if (catCount === 0) {
    const cats = [
      'Locación & Banquete',
      'Fotografía & Video',
      'Música & Iluminación',
      'Orquesta & DJ',
      'Floristería & Decoración',
      'Decoración & Mobiliario',
      'Wedding Planner',
      'Hora Loca & Shows',
      'Vestuario & Belleza',
      'Maquillaje & Peinado',
      'Banquetería & Bebidas',
      'Pastelería & Mesa de Dulces',
      'Papelería & Recuerdos',
      'Transporte & Movilidad',
      'Joyería & Alianzas',
      'Coordinación & Protocolo',
      'Otros Servicios',
    ];
    const stmt = db.prepare('INSERT INTO pd_categories (id, name, slug, sort_order, is_active) VALUES (?, ?, ?, ?, 1)');
    cats.forEach((name, idx) => {
      const slug = slugify(name);
      stmt.run(`cat_${slug}`, name, slug, idx + 1);
    });
  }

  const regionalCapitals: Array<[string, string]> = [
    ['Chachapoyas', 'Amazonas'],
    ['Huaraz', 'Áncash'],
    ['Abancay', 'Apurímac'],
    ['Arequipa', 'Arequipa'],
    ['Ayacucho', 'Ayacucho'],
    ['Cajamarca', 'Cajamarca'],
    ['Callao', 'Callao'],
    ['Cusco', 'Cusco'],
    ['Huancavelica', 'Huancavelica'],
    ['Huánuco', 'Huánuco'],
    ['Ica', 'Ica'],
    ['Huancayo', 'Junín'],
    ['Trujillo', 'La Libertad'],
    ['Chiclayo', 'Lambayeque'],
    ['Lima', 'Lima Metropolitana'],
    ['Huacho', 'Lima Región'],
    ['Iquitos', 'Loreto'],
    ['Puerto Maldonado', 'Madre de Dios'],
    ['Moquegua', 'Moquegua'],
    ['Cerro de Pasco', 'Pasco'],
    ['Piura', 'Piura'],
    ['Puno', 'Puno'],
    ['Moyobamba', 'San Martín'],
    ['Tacna', 'Tacna'],
    ['Tumbes', 'Tumbes'],
    ['Pucallpa', 'Ucayali'],
  ];
  const findCityByName = db.prepare('SELECT id FROM pd_cities WHERE LOWER(name) = LOWER(?) LIMIT 1');
  const updCityRegion = db.prepare("UPDATE pd_cities SET region = ?, country = 'Perú', is_active = 1 WHERE id = ?");
  const insCity = db.prepare("INSERT INTO pd_cities (id, name, region, country, is_active) VALUES (?, ?, ?, 'Perú', 1)");
  for (const [name, region] of regionalCapitals) {
    const existing = findCityByName.get(name);
    if (existing) {
      updCityRegion.run(region, existing.id);
    } else {
      insCity.run(`city_${slugify(name)}`, name, region);
    }
  }
  const legacyNonCapitals = ['city_paracas', 'city_mancora', 'city_tarapoto'];
  for (const legacyId of legacyNonCapitals) {
    const inOrigin = db.prepare('SELECT COUNT(*) AS c FROM pd_providers WHERE origin_city_id = ?').get(legacyId)?.c ?? 0;
    const inCov = db.prepare('SELECT COUNT(*) AS c FROM pd_provider_coverage_cities WHERE city_id = ?').get(legacyId)?.c ?? 0;
    if (inOrigin === 0 && inCov === 0) {
      db.prepare('DELETE FROM pd_cities WHERE id = ?').run(legacyId);
    } else {
      db.prepare('UPDATE pd_cities SET is_active = 0 WHERE id = ?').run(legacyId);
    }
  }
}

function sendJson(res: ServerResponse, data: unknown, status = 200, extraHeaders?: Record<string, string | string[]>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(data));
}

function readRawBody(req: IncomingMessage, maxBytes = 10 * 1024 * 1024): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, any>> {
  const buf = await readRawBody(req);
  if (buf.length === 0) return {};
  try {
    const parsed = JSON.parse(buf.toString('utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function parseCookies(req: IncomingMessage): Record<string, string> {
  const header = req.headers.cookie || '';
  const out: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function extractToken(req: IncomingMessage): string {
  const auth = String(req.headers.authorization || '');
  const m = auth.match(/^Bearer\s+(.+)$/i);
  if (m) return m[1].trim();
  const cookies = parseCookies(req);
  return cookies.CASANOVIA_PD_TOKEN || '';
}

function isHttpsReq(req: IncomingMessage): boolean {
  const xfProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return xfProto === 'https';
}

function buildCookieHeader(req: IncomingMessage, token: string, maxAgeSeconds: number): string {
  const https = isHttpsReq(req);
  const parts = [
    `CASANOVIA_PD_TOKEN=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
    https ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (https) parts.push('Secure', 'Partitioned');
  return parts.join('; ');
}

function verifyMutationHeader(req: IncomingMessage): boolean {
  const auth = String(req.headers.authorization || '');
  if (/^Bearer\s+/i.test(auth)) return true;
  if (String(req.headers['x-requested-with'] || '').toLowerCase() === 'xmlhttprequest') return true;
  const origin = String(req.headers.origin || '');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost.toLowerCase() === host.toLowerCase()) return true;
    } catch {}
  }
  return false;
}

function nowUtcSql(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function createSession(db: any, req: IncomingMessage, subjectId: string, subjectType: 'admin' | 'provider') {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const ttl = 604800; // 7 days
  const expiresAt = new Date(Date.now() + ttl * 1000).toISOString().slice(0, 19).replace('T', ' ');
  db.prepare('INSERT INTO pd_sessions (id, token_hash, subject_id, subject_type, expires_at) VALUES (?, ?, ?, ?, ?)').run(
    pdUuid('sess'),
    hash,
    subjectId,
    subjectType,
    expiresAt,
  );
  return { rawToken, cookie: buildCookieHeader(req, rawToken, ttl) };
}

function getCurrentSession(db: any, req: IncomingMessage) {
  const token = extractToken(req);
  if (!token) return null;
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const now = nowUtcSql();
  const sess = db.prepare('SELECT * FROM pd_sessions WHERE token_hash = ? AND expires_at > ? LIMIT 1').get(hash, now);
  if (!sess) return null;

  if (sess.subject_type === 'admin') {
    const envPass = (process.env.CASANOVIA_DIRECTORY_ADMIN_PASS || '').trim();
    if (sess.subject_id === 'env_admin' && envPass) {
      return { role: 'admin' as const, adminId: 'env_admin', username: 'Administrador CASANOVIA', email: '' };
    }
    const admin = db.prepare('SELECT id, username, email, role FROM pd_admins WHERE id = ? LIMIT 1').get(sess.subject_id);
    if (!admin) return null;
    return { role: 'admin' as const, adminId: admin.id, username: admin.username, email: admin.email };
  }

  if (sess.subject_type === 'provider') {
    const row = db
      .prepare(
        `SELECT a.id AS account_id, a.username, a.email, a.status AS account_status,
                p.id AS provider_id, p.business_name, p.status AS profile_status
         FROM pd_provider_accounts a
         JOIN pd_providers p ON p.account_id = a.id
         WHERE a.id = ? LIMIT 1`,
      )
      .get(sess.subject_id);
    if (!row || row.account_status !== 'active') return null;
    return {
      role: 'provider' as const,
      accountId: row.account_id,
      providerId: row.provider_id,
      username: row.username,
      email: row.email,
      businessName: row.business_name,
      profileStatus: row.profile_status,
    };
  }

  if (sess.subject_type === 'provider_panel') {
    const row = db
      .prepare(
        `SELECT p.id AS provider_id, p.account_id, p.business_name, p.email, p.status AS profile_status,
                a.username AS account_username
         FROM pd_providers p
         LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
         WHERE p.id = ? LIMIT 1`,
      )
      .get(sess.subject_id);
    if (!row) return null;
    return {
      role: 'provider' as const,
      accountId: row.account_id || `panel_${row.provider_id}`,
      providerId: row.provider_id,
      username: row.account_username || row.business_name,
      email: row.email || '',
      businessName: row.business_name,
      profileStatus: row.profile_status || 'active',
    };
  }

  return null;
}

function logActivity(
  db: any,
  actorType: string,
  actorId: string | null,
  action: string,
  details: Record<string, any> = {},
  invitationId: string | null = null,
  providerId: string | null = null,
) {
  try {
    db.prepare(
      'INSERT INTO pd_activity_logs (id, invitation_id, provider_id, actor_type, actor_id, action, details_json, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ).run(pdUuid('log'), invitationId, providerId, actorType, actorId, action, JSON.stringify(details), '127.0.0.1');
  } catch {}
}

function validateHttpUrl(raw?: string | null): string | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.toString();
  } catch {}
  return null;
}

function validateImageUrl(raw?: string | null): string | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^data:/i.test(s) || /^javascript:/i.test(s)) return null;
  if (s.startsWith('/uploads/providers/')) return s;
  return validateHttpUrl(s);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function loadFullProvider(db: any, providerId: string) {
  const row = db
    .prepare(
      `SELECT p.*, a.username AS account_username, a.email AS account_email, a.status AS account_status,
              inv.code AS invitation_code
       FROM pd_providers p
       LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
       LEFT JOIN pd_invitations inv ON inv.id = p.created_via_invitation_id
       WHERE p.id = ? LIMIT 1`,
    )
    .get(providerId);
  if (!row) return null;

  const coverageCities = db
    .prepare('SELECT city_id, city_name FROM pd_provider_coverage_cities WHERE provider_id = ? ORDER BY city_name ASC')
    .all(providerId)
    .map((c: any) => ({ id: c.city_id, name: c.city_name }));

  const socialLinks = db
    .prepare('SELECT id, network_name, url, sort_order FROM pd_provider_social_links WHERE provider_id = ? ORDER BY sort_order ASC, created_at ASC')
    .all(providerId)
    .map((s: any) => ({ id: s.id, networkName: s.network_name, url: s.url }));

  const packages = db
    .prepare('SELECT * FROM pd_provider_packages WHERE provider_id = ? ORDER BY sort_order ASC, created_at ASC')
    .all(providerId)
    .map((pk: any) => ({
      id: pk.id,
      providerId: pk.provider_id,
      name: pk.name,
      description: pk.description || '',
      photoUrl: pk.photo_url || '',
      price: pk.price !== null && pk.price !== undefined ? Number(pk.price) : null,
      currency: pk.currency || 'PEN',
      includedServices: JSON.parse(pk.included_services_json || '[]'),
      conditions: pk.conditions || '',
      sortOrder: Number(pk.sort_order || 0),
      isPublished: Boolean(pk.is_published),
      createdAt: pk.created_at,
      updatedAt: pk.updated_at,
    }));

  const additionals = db
    .prepare('SELECT * FROM pd_provider_additionals WHERE provider_id = ? ORDER BY sort_order ASC, created_at ASC')
    .all(providerId)
    .map((ad: any) => ({
      id: ad.id,
      providerId: ad.provider_id,
      name: ad.name,
      description: ad.description || '',
      price: ad.price !== null && ad.price !== undefined ? Number(ad.price) : null,
      currency: ad.currency || 'PEN',
      photoUrl: ad.photo_url || '',
      sortOrder: Number(ad.sort_order || 0),
      isPublished: Boolean(ad.is_published),
      createdAt: ad.created_at,
      updatedAt: ad.updated_at,
    }));

  return {
    id: row.id,
    accountId: row.account_id,
    accountUsername: row.account_username || '',
    businessName: row.business_name || '',
    categoryId: row.category_id || '',
    categoryName: row.category_name || '',
    contactPerson: row.contact_person || '',
    phone: row.phone || '',
    email: row.email || row.account_email || '',
    logoUrl: row.logo_url || '',
    description: row.description || '',
    originCityId: row.origin_city_id || '',
    originCityName: row.origin_city_name || '',
    coverageCities,
    socialLinks,
    packages,
    additionals,
    status: row.status || 'pending',
    isPublished: Boolean(row.is_published),
    profileCompleted: Boolean(row.profile_completed),
    invitationCode: row.invitation_code || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function saveProfileFields(db: any, providerId: string, body: Record<string, any>): string | null {
  const businessName = String(body.businessName || '').trim();
  if (businessName.length < 2) return 'El nombre comercial del proveedor es obligatorio.';

  const categoryId = String(body.categoryId || '').trim();
  let categoryName = '';
  if (categoryId) {
    const cat = db.prepare('SELECT id, name FROM pd_categories WHERE id = ? LIMIT 1').get(categoryId);
    if (!cat) return 'Categoría seleccionada no válida.';
    categoryName = cat.name;
  }

  const originCityId = String(body.originCityId || '').trim();
  let originCityName = '';
  if (originCityId) {
    const city = db.prepare('SELECT id, name FROM pd_cities WHERE id = ? LIMIT 1').get(originCityId);
    if (!city) return 'Ciudad de origen no válida.';
    originCityName = city.name;
  }

  const contactPerson = String(body.contactPerson || '').trim();
  const phone = String(body.phone || '').trim();
  const email = String(body.email || '').trim();
  if (email && !isValidEmail(email)) return 'Correo de contacto no válido.';
  const description = String(body.description || '').trim();

  const rawLogo = String(body.logoUrl || '').trim();
  let logoUrl = '';
  if (rawLogo) {
    const valid = validateImageUrl(rawLogo);
    if (!valid) return 'La fotografía o logotipo debe almacenarse como archivo físico y no en Base64.';
    logoUrl = valid;
  }

  const coverageCityIds: string[] = Array.isArray(body.coverageCityIds)
    ? Array.from(new Set(body.coverageCityIds.map(String).filter(Boolean)))
    : [];

  const socialLinksRaw = Array.isArray(body.socialLinks) ? body.socialLinks : [];
  if (socialLinksRaw.length > 3) return 'Solo puedes registrar hasta 3 redes sociales.';

  const validSocials: Array<{ networkName: string; url: string; sortOrder: number }> = [];
  for (let i = 0; i < socialLinksRaw.length; i++) {
    const sl = socialLinksRaw[i];
    if (!sl || typeof sl !== 'object') continue;
    const net = String(sl.networkName || '').trim();
    const rawUrl = String(sl.url || '').trim();
    if (!net && !rawUrl) continue;
    if (!net) return 'Indica el nombre de cada red social.';
    const cleanUrl = validateHttpUrl(rawUrl);
    if (!cleanUrl) return `URL inválida para ${net}. Debe iniciar con https:// o http://.`;
    validSocials.push({ networkName: net, url: cleanUrl, sortOrder: i });
  }

  const profileCompleted = businessName && categoryId && originCityId && phone ? 1 : 0;

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(
      `UPDATE pd_providers
       SET business_name = ?, category_id = ?, category_name = ?, contact_person = ?, phone = ?, email = ?,
           logo_url = ?, description = ?, origin_city_id = ?, origin_city_name = ?,
           profile_completed = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
    ).run(
      businessName,
      categoryId || null,
      categoryName || null,
      contactPerson,
      phone,
      email,
      logoUrl || null,
      description,
      originCityId || null,
      originCityName || null,
      profileCompleted,
      providerId,
    );

    db.prepare('DELETE FROM pd_provider_coverage_cities WHERE provider_id = ?').run(providerId);
    const insCov = db.prepare('INSERT INTO pd_provider_coverage_cities (provider_id, city_id, city_name) VALUES (?, ?, ?)');
    const findCity = db.prepare('SELECT id, name FROM pd_cities WHERE id = ? LIMIT 1');
    for (const cid of coverageCityIds) {
      const cRow = findCity.get(cid);
      if (cRow) insCov.run(providerId, cRow.id, cRow.name);
    }

    db.prepare('DELETE FROM pd_provider_social_links WHERE provider_id = ?').run(providerId);
    const insSoc = db.prepare('INSERT INTO pd_provider_social_links (id, provider_id, network_name, url, sort_order) VALUES (?, ?, ?, ?, ?)');
    for (const vs of validSocials) {
      insSoc.run(pdUuid('soc'), providerId, vs.networkName, vs.url, vs.sortOrder);
    }
    db.exec('COMMIT');
    return null;
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    return 'Error interno al guardar el perfil.';
  }
}

function detectImageType(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function extractMultipartFile(rawBody: Buffer, contentType: string): Buffer | null {
  const m = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!m) return null;
  const boundary = `--${m[1] || m[2]}`;
  const boundaryBuf = Buffer.from(boundary);
  const firstIdx = rawBody.indexOf(boundaryBuf);
  if (firstIdx === -1) return null;

  let pos = firstIdx + boundaryBuf.length;
  while (pos < rawBody.length) {
    const nextIdx = rawBody.indexOf(boundaryBuf, pos);
    if (nextIdx === -1) break;
    const part = rawBody.subarray(pos, nextIdx);
    const headerEnd = part.indexOf(Buffer.from('\r\n\r\n'));
    if (headerEnd !== -1) {
      const headersText = part.subarray(0, headerEnd).toString('utf8');
      if (/name="file"/i.test(headersText)) {
        // Strip leading \r\n\r\n and trailing \r\n
        let fileData = part.subarray(headerEnd + 4);
        if (fileData.length >= 2 && fileData[fileData.length - 2] === 0x0d && fileData[fileData.length - 1] === 0x0a) {
          fileData = fileData.subarray(0, fileData.length - 2);
        }
        return fileData;
      }
    }
    pos = nextIdx + boundaryBuf.length;
  }
  return null;
}

export function registerProvidersDirectoryDevApi(server: ViteDevServer) {
  server.middlewares.use(async (req, res, next) => {
    const rawUrl = req.url || '';

    // 1. Servir archivos físicos subidos en /uploads/providers/*
    if (rawUrl.startsWith('/uploads/providers/')) {
      ensureDirs();
      const rel = rawUrl.split('?')[0].replace(/^\/uploads\/providers\//, '');
      const safeName = path.basename(rel);
      const resolved = path.resolve(UPLOADS_DIR, safeName);
      if (resolved.startsWith(path.resolve(UPLOADS_DIR) + path.sep) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
        const ext = path.extname(resolved).toLowerCase();
        const mimeMap: Record<string, string> = {
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.webp': 'image/webp',
        };
        res.statusCode = 200;
        res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        fs.createReadStream(resolved).pipe(res);
        return;
      }
      res.statusCode = 404;
      res.end('Not found');
      return;
    }

    if (!rawUrl.startsWith('/api/provider_auth.php') && !rawUrl.startsWith('/api/providers_directory.php') && !rawUrl.startsWith('/api/provider_upload.php')) {
      return next();
    }

    const db = getDb();
    const method = (req.method || 'GET').toUpperCase();
    if (method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    const urlObj = new URL(rawUrl, 'http://localhost:3000');
    const queryAction = urlObj.searchParams.get('action') || '';

    // 2. Upload de imágenes físicas (/api/provider_upload.php)
    if (rawUrl.startsWith('/api/provider_upload.php')) {
      if (method !== 'POST') return sendJson(res, { success: false, error: 'Método no permitido.' }, 405);
      if (!verifyMutationHeader(req)) return sendJson(res, { success: false, error: 'Solicitud no verificada.' }, 403);
      const sess = getCurrentSession(db, req);
      if (!sess) return sendJson(res, { success: false, error: 'Autenticación requerida.' }, 401);

      try {
        const rawBody = await readRawBody(req, 6 * 1024 * 1024);
        const contentType = String(req.headers['content-type'] || '');
        const fileBuf = extractMultipartFile(rawBody, contentType);
        if (!fileBuf || fileBuf.length === 0) {
          return sendJson(res, { success: false, error: 'No se recibió ninguna imagen.' }, 400);
        }
        if (fileBuf.length > 5 * 1024 * 1024) {
          return sendJson(res, { success: false, error: 'La imagen no debe superar los 5 MB.' }, 400);
        }
        const detected = detectImageType(fileBuf);
        if (!detected) {
          return sendJson(res, { success: false, error: 'Formato inválido. Solo se permiten imágenes JPG, PNG o WebP.' }, 400);
        }
        ensureDirs();
        const fileName = `prov_${crypto.randomBytes(12).toString('hex')}.${detected.ext}`;
        const targetPath = path.resolve(UPLOADS_DIR, fileName);
        if (!targetPath.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
          return sendJson(res, { success: false, error: 'Ruta de archivo inválida.' }, 400);
        }
        fs.writeFileSync(targetPath, fileBuf);
        return sendJson(res, {
          success: true,
          url: `/uploads/providers/${fileName}`,
          fileName,
          size: fileBuf.length,
        });
      } catch (err: any) {
        if (err?.message === 'PAYLOAD_TOO_LARGE') {
          return sendJson(res, { success: false, error: 'Archivo demasiado grande (máx 5 MB).' }, 413);
        }
        return sendJson(res, { success: false, error: 'Error procesando la imagen.' }, 500);
      }
    }

    // 3. Autenticación y Registro (/api/provider_auth.php)
    if (rawUrl.startsWith('/api/provider_auth.php')) {
      if (method === 'GET') {
        if (queryAction === 'me') {
          const sess = getCurrentSession(db, req);
          const envPass = (process.env.CASANOVIA_DIRECTORY_ADMIN_PASS || '').trim();
          const adminCount = db.prepare('SELECT COUNT(*) AS c FROM pd_admins').get()?.c ?? 0;
          return sendJson(res, {
            success: true,
            session: sess,
            adminClaimRequired: !envPass && adminCount === 0,
          });
        }

        if (queryAction === 'validate_invitation') {
          const token = (urlObj.searchParams.get('token') || '').trim();
          if (!token) return sendJson(res, { success: false, valid: false, error: 'Token requerido.' }, 400);
          const inv = db.prepare('SELECT id, code, max_uses, used_count, status, expires_at, created_at FROM pd_invitations WHERE token = ? LIMIT 1').get(token);
          if (!inv) return sendJson(res, { success: false, valid: false, error: 'Enlace de invitación no válido.' }, 404);
          const now = nowUtcSql();
          let effStatus = inv.status;
          if (effStatus === 'active' && inv.expires_at && inv.expires_at <= now) {
            effStatus = 'expired';
            db.prepare("UPDATE pd_invitations SET status = 'expired' WHERE id = ?").run(inv.id);
          }
          if (effStatus === 'active' && Number(inv.used_count) >= Number(inv.max_uses)) {
            effStatus = 'exhausted';
            db.prepare("UPDATE pd_invitations SET status = 'exhausted' WHERE id = ?").run(inv.id);
          }
          const remaining = Math.max(0, Number(inv.max_uses) - Number(inv.used_count));
          const valid = effStatus === 'active' && remaining > 0;
          let errMsg: string | null = null;
          if (!valid) {
            if (effStatus === 'exhausted') errMsg = 'Esta invitación ya alcanzó el límite máximo de 3 registros.';
            else if (effStatus === 'revoked') errMsg = 'Esta invitación fue revocada por el administrador.';
            else if (effStatus === 'expired') errMsg = 'Esta invitación ha caducado.';
            else errMsg = 'Invitación no disponible.';
          }
          return sendJson(
            res,
            {
              success: valid,
              valid,
              error: errMsg,
              invitation: {
                id: inv.id,
                code: inv.code,
                maxUses: Number(inv.max_uses),
                usedCount: Number(inv.used_count),
                remainingUses: remaining,
                status: effStatus,
              },
            },
            valid ? 200 : 400,
          );
        }

        if (queryAction === 'panel_random_user') {
          const excludeProviderId = (urlObj.searchParams.get('excludeProviderId') || '').trim();
          const activeCount = db
            .prepare("SELECT COUNT(*) AS c FROM pd_providers WHERE status = 'active'")
            .get()?.c ?? 0;

          let chosen: any = null;
          if (activeCount > 1 && excludeProviderId) {
            chosen = db
              .prepare(
                `SELECT p.id AS provider_id, p.business_name, p.category_name, p.email,
                        a.username AS account_username, a.email AS account_email
                 FROM pd_providers p
                 LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
                 WHERE p.status = 'active' AND p.id != ?
                 ORDER BY RANDOM() LIMIT 1`,
              )
              .get(excludeProviderId);
          }
          if (!chosen) {
            chosen = db
              .prepare(
                `SELECT p.id AS provider_id, p.business_name, p.category_name, p.email,
                        a.username AS account_username, a.email AS account_email
                 FROM pd_providers p
                 LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
                 WHERE p.status = 'active'
                 ORDER BY RANDOM() LIMIT 1`,
              )
              .get();
          }
          if (!chosen) {
            chosen = db
              .prepare(
                `SELECT p.id AS provider_id, p.business_name, p.category_name, p.email,
                        a.username AS account_username, a.email AS account_email
                 FROM pd_providers p
                 LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
                 ORDER BY RANDOM() LIMIT 1`,
              )
              .get();
          }
          if (!chosen) {
            return sendJson(res, { success: false, error: 'No hay proveedores disponibles.' }, 404);
          }
          const identifier = String(
            chosen.account_username || chosen.account_email || chosen.email || chosen.business_name || '',
          ).trim();
          return sendJson(res, {
            success: true,
            user: {
              providerId: chosen.provider_id,
              identifier,
              businessName: chosen.business_name,
              categoryName: chosen.category_name || '',
            },
          });
        }
        return sendJson(res, { success: false, error: 'Acción no válida.' }, 400);
      }

      if (method === 'POST') {
        if (!verifyMutationHeader(req)) return sendJson(res, { success: false, error: 'Solicitud no verificada.' }, 403);
        const body = await readJsonBody(req);
        const action = String(body.action || queryAction || '');

        if (action === 'claim_admin') {
          const envPass = (process.env.CASANOVIA_DIRECTORY_ADMIN_PASS || '').trim();
          if (envPass) {
            return sendJson(res, { success: false, error: 'El acceso administrativo está configurado por entorno.' }, 403);
          }
          const username = String(body.username || '').trim();
          const email = String(body.email || '').trim().toLowerCase();
          const password = String(body.password || '');
          if (username.length < 3 || !isValidEmail(email) || password.length < 8) {
            return sendJson(res, { success: false, error: 'Completa usuario (mín. 3), correo válido y contraseña segura (mín. 8 caracteres).' }, 400);
          }
          db.exec('BEGIN IMMEDIATE');
          try {
            const count = db.prepare('SELECT COUNT(*) AS c FROM pd_admins').get()?.c ?? 0;
            if (count > 0) {
              db.exec('ROLLBACK');
              return sendJson(res, { success: false, error: 'Ya existe un administrador configurado.' }, 409);
            }
            const adminId = pdUuid('adm');
            db.prepare("INSERT INTO pd_admins (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, 'admin')").run(
              adminId,
              username,
              email,
              hashPassword(password),
            );
            db.exec('COMMIT');
            const { rawToken, cookie } = createSession(db, req, adminId, 'admin');
            logActivity(db, 'admin', adminId, 'admin_claimed', { username });
            return sendJson(
              res,
              { success: true, token: rawToken, session: { role: 'admin', adminId, username, email } },
              200,
              { 'Set-Cookie': cookie },
            );
          } catch {
            try { db.exec('ROLLBACK'); } catch {}
            return sendJson(res, { success: false, error: 'No se pudo crear la cuenta administrativa.' }, 500);
          }
        }

        if (action === 'admin_login') {
          const identifier = String(body.username || body.email || '').trim();
          const password = String(body.password || '');
          if (!password) return sendJson(res, { success: false, error: 'Ingresa tus credenciales.' }, 400);

          const envPass = (process.env.CASANOVIA_DIRECTORY_ADMIN_PASS || '').trim();
          if (envPass) {
            const a = Buffer.from(envPass);
            const b = Buffer.from(password);
            if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
              const { rawToken, cookie } = createSession(db, req, 'env_admin', 'admin');
              logActivity(db, 'admin', 'env_admin', 'admin_login');
              return sendJson(
                res,
                {
                  success: true,
                  token: rawToken,
                  session: { role: 'admin', adminId: 'env_admin', username: identifier || 'Administrador CASANOVIA', email: '' },
                },
                200,
                { 'Set-Cookie': cookie },
              );
            }
          }

          const admin = db.prepare('SELECT * FROM pd_admins WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1').get(identifier, identifier);
          if (!admin || !verifyPassword(password, admin.password_hash)) {
            return sendJson(res, { success: false, error: 'Credenciales de administrador inválidas.' }, 401);
          }
          const { rawToken, cookie } = createSession(db, req, admin.id, 'admin');
          logActivity(db, 'admin', admin.id, 'admin_login');
          return sendJson(
            res,
            { success: true, token: rawToken, session: { role: 'admin', adminId: admin.id, username: admin.username, email: admin.email } },
            200,
            { 'Set-Cookie': cookie },
          );
        }

        if (action === 'register_provider') {
          const token = String(body.token || '').trim();
          const username = String(body.username || '').trim();
          const email = String(body.email || '').trim().toLowerCase();
          const password = String(body.password || '');
          const confirmPassword = String(body.confirmPassword || '');
          const acceptTerms = Boolean(body.acceptTerms);
          const acceptPrivacy = Boolean(body.acceptPrivacy);

          if (!token) return sendJson(res, { success: false, error: 'Se requiere una invitación válida.' }, 400);
          if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
            return sendJson(res, { success: false, error: 'El usuario debe tener entre 3 y 40 caracteres alfanuméricos, punto o guion.' }, 400);
          }
          if (!isValidEmail(email)) return sendJson(res, { success: false, error: 'Correo electrónico inválido.' }, 400);
          if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
            return sendJson(res, { success: false, error: 'La contraseña debe tener mínimo 8 caracteres, letras y números.' }, 400);
          }
          if (password !== confirmPassword) return sendJson(res, { success: false, error: 'Las contraseñas no coinciden.' }, 400);
          if (!acceptTerms || !acceptPrivacy) {
            return sendJson(res, { success: false, error: 'Debes aceptar los términos y condiciones y la política de privacidad.' }, 400);
          }

          const dup = db
            .prepare('SELECT id FROM pd_provider_accounts WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1')
            .get(username, email);
          if (dup) {
            return sendJson(res, { success: false, error: 'El nombre de usuario o correo electrónico ya está registrado.' }, 409);
          }

          db.exec('BEGIN IMMEDIATE');
          try {
            const inv = db.prepare('SELECT * FROM pd_invitations WHERE token = ? LIMIT 1').get(token);
            if (!inv) {
              db.exec('ROLLBACK');
              return sendJson(res, { success: false, error: 'Enlace de invitación no válido.' }, 404);
            }
            const now = nowUtcSql();
            if (inv.expires_at && inv.expires_at <= now) {
              db.prepare("UPDATE pd_invitations SET status = 'expired' WHERE id = ?").run(inv.id);
              db.exec('COMMIT');
              return sendJson(res, { success: false, error: 'Esta invitación ha caducado.' }, 400);
            }

            const upd = db
              .prepare(
                `UPDATE pd_invitations
                 SET used_count = used_count + 1,
                     status = CASE WHEN used_count + 1 >= max_uses THEN 'exhausted' ELSE 'active' END
                 WHERE id = ? AND status = 'active' AND used_count < max_uses`,
              )
              .run(inv.id);

            if (upd.changes !== 1) {
              db.exec('ROLLBACK');
              return sendJson(res, { success: false, error: 'Esta invitación ya agotó sus 3 cupos o fue revocada.' }, 409);
            }

            const accountId = pdUuid('pacc');
            const providerId = pdUuid('prov');
            const passHash = hashPassword(password);

            db.prepare(
              `INSERT INTO pd_provider_accounts (id, username, email, password_hash, invitation_id, status, accepted_terms_at, accepted_privacy_at)
               VALUES (?, ?, ?, ?, ?, 'active', ?, ?)`,
            ).run(accountId, username, email, passHash, inv.id, now, now);

            db.prepare(
              `INSERT INTO pd_providers (id, account_id, business_name, email, status, is_published, profile_completed, created_via_invitation_id)
               VALUES (?, ?, ?, ?, 'pending', 0, 0, ?)`,
            ).run(providerId, accountId, username, email, inv.id);

            db.exec('COMMIT');

            const { rawToken, cookie } = createSession(db, req, accountId, 'provider');
            logActivity(db, 'provider', accountId, 'provider_registered', { username, email, invitationCode: inv.code }, inv.id, providerId);

            const invAfter = db.prepare('SELECT id, token, code, max_uses, used_count, status FROM pd_invitations WHERE id = ?').get(inv.id);
            return sendJson(
              res,
              {
                success: true,
                token: rawToken,
                session: {
                  role: 'provider',
                  accountId,
                  providerId,
                  username,
                  email,
                  businessName: username,
                  profileStatus: 'pending',
                },
                invitationShare: {
                  code: invAfter.code,
                  token: invAfter.token,
                  maxUses: Number(invAfter.max_uses),
                  usedCount: Number(invAfter.used_count),
                  remainingUses: Math.max(0, Number(invAfter.max_uses) - Number(invAfter.used_count)),
                  status: invAfter.status,
                },
              },
              201,
              { 'Set-Cookie': cookie },
            );
          } catch (err) {
            try { db.exec('ROLLBACK'); } catch {}
            return sendJson(res, { success: false, error: 'No se pudo completar el registro.' }, 500);
          }
        }

        if (action === 'panel_login' || action === 'provider_login') {
          const identifier = String(body.identifier || body.username || body.email || '').trim();
          const password = String(body.password || '');
          const excludeProviderId = String(body.excludeProviderId || '').trim();

          if (!password) {
            return sendJson(res, { success: false, error: 'Ingresa la contraseña de acceso.' }, 400);
          }

          // Modo temporal de pruebas: clave "00000" ingresa al proveedor indicado o a uno aleatorio si se deja vacío
          if (password === '00000') {
            let chosen: any = null;

            if (identifier) {
              chosen = db
                .prepare(
                  `SELECT p.id AS provider_id, p.account_id, p.business_name, p.email, p.status AS profile_status,
                          a.username AS account_username, a.email AS account_email
                   FROM pd_providers p
                   LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
                   WHERE LOWER(COALESCE(a.username, '')) = LOWER(?)
                      OR LOWER(COALESCE(a.email, '')) = LOWER(?)
                      OR LOWER(COALESCE(p.email, '')) = LOWER(?)
                      OR LOWER(COALESCE(p.business_name, '')) = LOWER(?)
                      OR p.id = ?
                   LIMIT 1`,
                )
                .get(identifier, identifier, identifier, identifier, identifier);

              if (!chosen) {
                return sendJson(res, { success: false, error: 'No se encontró un proveedor con ese usuario o correo.' }, 401);
              }
            } else {
              const activeCount = db
                .prepare("SELECT COUNT(*) AS c FROM pd_providers WHERE status = 'active'")
                .get()?.c ?? 0;

              if (activeCount > 1 && excludeProviderId) {
                chosen = db
                  .prepare(
                    `SELECT p.id AS provider_id, p.account_id, p.business_name, p.email, p.status AS profile_status,
                            a.username AS account_username, a.email AS account_email
                     FROM pd_providers p
                     LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
                     WHERE p.status = 'active' AND p.id != ?
                     ORDER BY RANDOM() LIMIT 1`,
                  )
                  .get(excludeProviderId);
              }
              if (!chosen) {
                chosen = db
                  .prepare(
                    `SELECT p.id AS provider_id, p.account_id, p.business_name, p.email, p.status AS profile_status,
                            a.username AS account_username, a.email AS account_email
                     FROM pd_providers p
                     LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
                     WHERE p.status = 'active'
                     ORDER BY RANDOM() LIMIT 1`,
                  )
                  .get();
              }
              if (!chosen) {
                chosen = db
                  .prepare(
                    `SELECT p.id AS provider_id, p.account_id, p.business_name, p.email, p.status AS profile_status,
                            a.username AS account_username, a.email AS account_email
                     FROM pd_providers p
                     LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
                     ORDER BY RANDOM() LIMIT 1`,
                  )
                  .get();
              }
              if (!chosen) {
                return sendJson(res, { success: false, error: 'No hay proveedores registrados para mostrar.' }, 404);
              }
            }

            const { rawToken, cookie } = createSession(db, req, chosen.provider_id, 'provider_panel');
            logActivity(db, 'provider', chosen.account_id || chosen.provider_id, 'panel_test_login', { identifier }, null, chosen.provider_id);

            return sendJson(
              res,
              {
                success: true,
                token: rawToken,
                session: {
                  role: 'provider',
                  accountId: chosen.account_id || `panel_${chosen.provider_id}`,
                  providerId: chosen.provider_id,
                  username: identifier || chosen.account_username || chosen.email || chosen.business_name,
                  email: chosen.account_email || chosen.email || '',
                  businessName: chosen.business_name,
                  profileStatus: chosen.profile_status || 'active',
                },
              },
              200,
              { 'Set-Cookie': cookie },
            );
          }

          if (!identifier) {
            return sendJson(res, { success: false, error: 'Ingresa tu usuario/correo y contraseña.' }, 400);
          }

          const acc = db
            .prepare(
              `SELECT a.*, p.id AS provider_id, p.business_name, p.status AS profile_status
               FROM pd_provider_accounts a
               JOIN pd_providers p ON p.account_id = a.id
               WHERE LOWER(a.username) = LOWER(?) OR LOWER(a.email) = LOWER(?)
               LIMIT 1`,
            )
            .get(identifier, identifier);

          if (!acc || !verifyPassword(password, acc.password_hash)) {
            return sendJson(res, { success: false, error: 'Usuario o contraseña incorrectos.' }, 401);
          }
          if (acc.status !== 'active') {
            return sendJson(res, { success: false, error: 'Tu cuenta se encuentra suspendida. Contacta al administrador.' }, 403);
          }

          db.prepare('UPDATE pd_provider_accounts SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').run(acc.id);
          const { rawToken, cookie } = createSession(db, req, acc.id, 'provider');
          logActivity(db, 'provider', acc.id, 'provider_login', {}, null, acc.provider_id);

          return sendJson(
            res,
            {
              success: true,
              token: rawToken,
              session: {
                role: 'provider',
                accountId: acc.id,
                providerId: acc.provider_id,
                username: acc.username,
                email: acc.email,
                businessName: acc.business_name,
                profileStatus: acc.profile_status,
              },
            },
            200,
            { 'Set-Cookie': cookie },
          );
        }

        if (action === 'change_password') {
          const sess = getCurrentSession(db, req);
          if (!sess) return sendJson(res, { success: false, error: 'No autenticado.' }, 401);
          if (sess.role !== 'provider') return sendJson(res, { success: false, error: 'Acceso denegado.' }, 403);

          const currentPassword = String(body.currentPassword || '');
          const newPassword = String(body.newPassword || '');
          const confirmPassword = String(body.confirmPassword || '');
          if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
            return sendJson(res, { success: false, error: 'La nueva contraseña debe tener mínimo 8 caracteres, letras y números.' }, 400);
          }
          if (newPassword !== confirmPassword) {
            return sendJson(res, { success: false, error: 'Las contraseñas no coinciden.' }, 400);
          }
          const acc = db.prepare('SELECT password_hash FROM pd_provider_accounts WHERE id = ? LIMIT 1').get(sess.accountId);
          if (!acc || !verifyPassword(currentPassword, acc.password_hash)) {
            return sendJson(res, { success: false, error: 'La contraseña actual es incorrecta.' }, 401);
          }
          db.prepare('UPDATE pd_provider_accounts SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
            hashPassword(newPassword),
            sess.accountId,
          );
          logActivity(db, 'provider', sess.accountId, 'password_changed', {}, null, sess.providerId);
          return sendJson(res, { success: true, message: 'Contraseña actualizada correctamente.' });
        }

        if (action === 'logout') {
          const token = extractToken(req);
          if (token) {
            const hash = crypto.createHash('sha256').update(token).digest('hex');
            db.prepare('DELETE FROM pd_sessions WHERE token_hash = ?').run(hash);
          }
          return sendJson(res, { success: true }, 200, { 'Set-Cookie': buildCookieHeader(req, '', 0) });
        }

        return sendJson(res, { success: false, error: 'Acción no válida.' }, 400);
      }
    }

    // 4. API Principal del Directorio (/api/providers_directory.php)
    if (rawUrl.startsWith('/api/providers_directory.php')) {
      if (method === 'GET') {
        if (queryAction === 'public_catalogs') {
          const categories = db.prepare('SELECT id, name, slug, description, sort_order, is_active FROM pd_categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC').all();
          const cities = db.prepare('SELECT id, name, region, country, is_active FROM pd_cities WHERE is_active = 1 ORDER BY name ASC').all();
          return sendJson(res, { success: true, categories, cities });
        }

        if (queryAction === 'public_directory') {
          const originCityId = (urlObj.searchParams.get('origin_city_id') || '').trim();
          const coverageCityId = (urlObj.searchParams.get('coverage_city_id') || '').trim();
          const categoryId = (urlObj.searchParams.get('category_id') || '').trim();
          const search = (urlObj.searchParams.get('search') || '').trim();
          const sortBy = urlObj.searchParams.get('sort_by') || 'business_name';
          const sortDir = (urlObj.searchParams.get('sort_dir') || 'ASC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
          const page = Math.max(1, Number(urlObj.searchParams.get('page') || 1));
          const limit = Math.min(100, Math.max(1, Number(urlObj.searchParams.get('limit') || 24)));

          const normText = (val: string) =>
            String(val || '')
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .toLowerCase()
              .trim();

          const sortMap: Record<string, string> = {
            business_name: 'p.business_name',
            category_name: 'p.category_name',
            origin_city_name: 'p.origin_city_name',
            created_at: 'p.created_at',
          };
          const orderCol = sortMap[sortBy] || 'p.business_name';

          const where = ["p.status = 'active'", 'p.is_published = 1'];
          const params: any[] = [];
          if (originCityId) {
            where.push('p.origin_city_id = ?');
            params.push(originCityId);
          }
          if (categoryId) {
            where.push('p.category_id = ?');
            params.push(categoryId);
          }

          const whereSql = where.join(' AND ');

          const catRows = db
            .prepare("SELECT category_id, COUNT(*) AS c FROM pd_providers WHERE status = 'active' AND is_published = 1 AND category_id IS NOT NULL GROUP BY category_id")
            .all();
          const categoryCounts: Record<string, number> = {};
          let totalActive = 0;
          for (const cr of catRows) {
            categoryCounts[String(cr.category_id)] = Number(cr.c);
            totalActive += Number(cr.c);
          }

          const allRows = db
            .prepare(
              `SELECT p.*,
                      COALESCE(NULLIF(p.category_name, ''), c.name, '') AS resolved_category_name,
                      (SELECT COUNT(*) FROM pd_provider_packages pk WHERE pk.provider_id = p.id AND pk.is_published = 1) AS packages_count,
                      (SELECT COUNT(*) FROM pd_provider_additionals ad WHERE ad.provider_id = p.id AND ad.is_published = 1) AS additionals_count,
                      (SELECT pk2.price FROM pd_provider_packages pk2 WHERE pk2.provider_id = p.id AND pk2.is_published = 1 AND pk2.price IS NOT NULL ORDER BY pk2.price ASC LIMIT 1) AS min_price,
                      (SELECT pk3.currency FROM pd_provider_packages pk3 WHERE pk3.provider_id = p.id AND pk3.is_published = 1 AND pk3.price IS NOT NULL ORDER BY pk3.price ASC LIMIT 1) AS min_currency
               FROM pd_providers p
               LEFT JOIN pd_categories c ON c.id = p.category_id
               WHERE ${whereSql}
               ORDER BY ${orderCol} ${sortDir}`,
            )
            .all(...params);

          const covStmt = db.prepare('SELECT city_id, city_name FROM pd_provider_coverage_cities WHERE provider_id = ? ORDER BY city_name ASC');

          let selectedCityNorm = '';
          if (coverageCityId) {
            const cityRow = db.prepare('SELECT name FROM pd_cities WHERE id = ?').get(coverageCityId);
            selectedCityNorm = cityRow?.name ? normText(cityRow.name) : normText(coverageCityId.replace(/^city_/, ''));
          }
          const searchTokens = normText(search).split(/\s+/).filter(Boolean);

          const hydrated = allRows.map((r: any) => ({
            row: r,
            categoryName: r.resolved_category_name || r.category_name || '',
            coverageCities: covStmt.all(r.id).map((c: any) => ({ id: c.city_id, name: c.city_name })),
          }));

          const filtered = hydrated.filter(({ row: r, categoryName, coverageCities }) => {
            if (coverageCityId) {
              const matchesOrigin =
                r.origin_city_id === coverageCityId ||
                (selectedCityNorm !== '' && normText(r.origin_city_name || '') === selectedCityNorm);
              const matchesCoverage = coverageCities.some(
                (cov: any) =>
                  cov.id === coverageCityId ||
                  (selectedCityNorm !== '' && normText(cov.name || '') === selectedCityNorm),
              );
              if (!matchesOrigin && !matchesCoverage) return false;
            }
            if (searchTokens.length > 0) {
              const haystack = normText(
                [
                  r.business_name || '',
                  categoryName,
                  r.origin_city_name || '',
                  coverageCities.map((cov: any) => cov.name).join(' '),
                  r.description || '',
                ].join(' '),
              );
              if (!searchTokens.every((tk) => haystack.includes(tk))) return false;
            }
            return true;
          });

          const total = filtered.length;
          const totalPages = Math.max(1, Math.ceil(total / limit));
          const safePage = Math.min(page, totalPages);
          const offset = (safePage - 1) * limit;
          const paged = filtered.slice(offset, offset + limit);

          const providers = paged.map(({ row: r, categoryName, coverageCities }) => ({
            id: r.id,
            businessName: r.business_name,
            categoryId: r.category_id || '',
            categoryName,
            contactPerson: r.contact_person || '',
            phone: r.phone || '',
            email: r.email || '',
            logoUrl: r.logo_url || '',
            description: r.description || '',
            originCityId: r.origin_city_id || '',
            originCityName: r.origin_city_name || '',
            coverageCities,
            packagesCount: Number(r.packages_count || 0),
            additionalsCount: Number(r.additionals_count || 0),
            minPrice: r.min_price !== null && r.min_price !== undefined ? Number(r.min_price) : null,
            minCurrency: r.min_currency || 'PEN',
          }));

          return sendJson(res, {
            success: true,
            providers,
            categoryCounts,
            totalActive,
            pagination: {
              total,
              page: safePage,
              limit,
              totalPages,
            },
          });
        }

        if (queryAction === 'public_provider_detail') {
          const id = (urlObj.searchParams.get('id') || '').trim();
          if (!id) return sendJson(res, { success: false, error: 'ID requerido.' }, 400);
          const provider = loadFullProvider(db, id);
          if (!provider || provider.status !== 'active' || !provider.isPublished) {
            return sendJson(res, { success: false, error: 'Proveedor no disponible.' }, 404);
          }
          const sanitized = {
            ...provider,
            accountId: null,
            accountUsername: '',
            invitationCode: null,
            packages: provider.packages.filter((pk: any) => pk.isPublished),
            additionals: provider.additionals.filter((ad: any) => ad.isPublished),
          };
          return sendJson(res, { success: true, provider: sanitized });
        }

        // Provider GET routes
        if (queryAction === 'provider_dashboard' || queryAction === 'provider_profile') {
          const sess = getCurrentSession(db, req);
          if (!sess) return sendJson(res, { success: false, error: 'Sesión no iniciada.' }, 401);
          if (sess.role !== 'provider') return sendJson(res, { success: false, error: 'Acceso exclusivo para proveedores.' }, 403);
          const provider = loadFullProvider(db, sess.providerId);
          if (!provider) return sendJson(res, { success: false, error: 'Perfil no encontrado.' }, 404);
          return sendJson(res, { success: true, provider });
        }

        if (queryAction === 'provider_packages') {
          const sess = getCurrentSession(db, req);
          if (!sess) return sendJson(res, { success: false, error: 'Sesión no iniciada.' }, 401);
          if (sess.role !== 'provider') return sendJson(res, { success: false, error: 'Acceso denegado.' }, 403);
          const provider = loadFullProvider(db, sess.providerId);
          return sendJson(res, { success: true, packages: provider?.packages || [] });
        }

        if (queryAction === 'provider_additionals') {
          const sess = getCurrentSession(db, req);
          if (!sess) return sendJson(res, { success: false, error: 'Sesión no iniciada.' }, 401);
          if (sess.role !== 'provider') return sendJson(res, { success: false, error: 'Acceso denegado.' }, 403);
          const provider = loadFullProvider(db, sess.providerId);
          return sendJson(res, { success: true, additionals: provider?.additionals || [] });
        }

        if (queryAction === 'provider_invitation_share') {
          const sess = getCurrentSession(db, req);
          if (!sess) return sendJson(res, { success: false, error: 'Sesión no iniciada.' }, 401);
          if (sess.role !== 'provider') return sendJson(res, { success: false, error: 'Acceso denegado.' }, 403);
          const inv = db
            .prepare(
              `SELECT i.id, i.token, i.code, i.max_uses, i.used_count, i.status, i.expires_at
               FROM pd_provider_accounts a
               JOIN pd_invitations i ON i.id = a.invitation_id
               WHERE a.id = ? LIMIT 1`,
            )
            .get(sess.accountId);
          if (!inv) return sendJson(res, { success: true, invitationShare: null });
          const remaining = Math.max(0, Number(inv.max_uses) - Number(inv.used_count));
          return sendJson(res, {
            success: true,
            invitationShare: {
              code: inv.code,
              token: inv.token,
              maxUses: Number(inv.max_uses),
              usedCount: Number(inv.used_count),
              remainingUses: remaining,
              status: inv.status === 'active' && remaining === 0 ? 'exhausted' : inv.status,
            },
          });
        }

        // Admin GET routes
        const sess = getCurrentSession(db, req);
        if (!sess) return sendJson(res, { success: false, error: 'Sesión administrativa requerida.' }, 401);
        if (sess.role !== 'admin') return sendJson(res, { success: false, error: 'Acceso exclusivo para administradores.' }, 403);

        if (queryAction === 'admin_stats') {
          const stats = {
            totalProviders: db.prepare('SELECT COUNT(*) AS c FROM pd_providers').get().c,
            activeProviders: db.prepare("SELECT COUNT(*) AS c FROM pd_providers WHERE status = 'active'").get().c,
            pendingProviders: db.prepare("SELECT COUNT(*) AS c FROM pd_providers WHERE status = 'pending'").get().c,
            suspendedProviders: db.prepare("SELECT COUNT(*) AS c FROM pd_providers WHERE status = 'suspended'").get().c,
            totalCategories: db.prepare('SELECT COUNT(*) AS c FROM pd_categories WHERE is_active = 1').get().c,
            totalPackages: db.prepare('SELECT COUNT(*) AS c FROM pd_provider_packages').get().c,
            activeInvitations: db.prepare("SELECT COUNT(*) AS c FROM pd_invitations WHERE status = 'active' AND used_count < max_uses").get().c,
            exhaustedInvitations: db.prepare("SELECT COUNT(*) AS c FROM pd_invitations WHERE status = 'exhausted' OR used_count >= max_uses").get().c,
          };
          return sendJson(res, { success: true, stats });
        }

        if (queryAction === 'admin_list_providers') {
          const originCityId = (urlObj.searchParams.get('origin_city_id') || '').trim();
          const coverageCityId = (urlObj.searchParams.get('coverage_city_id') || '').trim();
          const categoryId = (urlObj.searchParams.get('category_id') || '').trim();
          const status = (urlObj.searchParams.get('status') || '').trim();
          const search = (urlObj.searchParams.get('search') || '').trim();
          const sortBy = urlObj.searchParams.get('sort_by') || 'created_at';
          const sortDir = (urlObj.searchParams.get('sort_dir') || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          const page = Math.max(1, Number(urlObj.searchParams.get('page') || 1));
          const limit = Math.min(100, Math.max(1, Number(urlObj.searchParams.get('limit') || 12)));

          const normText = (val: string) =>
            String(val || '')
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .toLowerCase()
              .trim();

          const sortMap: Record<string, string> = {
            business_name: 'p.business_name',
            category_name: 'p.category_name',
            origin_city_name: 'p.origin_city_name',
            status: 'p.status',
            created_at: 'p.created_at',
          };
          const orderCol = sortMap[sortBy] || 'p.created_at';

          const where = ['1=1'];
          const params: any[] = [];
          if (originCityId) {
            where.push('p.origin_city_id = ?');
            params.push(originCityId);
          }
          if (categoryId) {
            where.push('p.category_id = ?');
            params.push(categoryId);
          }
          if (status) {
            where.push('p.status = ?');
            params.push(status);
          }

          const whereSql = where.join(' AND ');
          const allRows = db
            .prepare(
              `SELECT p.*, a.username AS account_username,
                      COALESCE(NULLIF(p.category_name, ''), c.name, '') AS resolved_category_name,
                      (SELECT COUNT(*) FROM pd_provider_packages pk WHERE pk.provider_id = p.id) AS packages_count,
                      (SELECT COUNT(*) FROM pd_provider_additionals ad WHERE ad.provider_id = p.id) AS additionals_count,
                      (SELECT pk2.price FROM pd_provider_packages pk2 WHERE pk2.provider_id = p.id AND pk2.price IS NOT NULL ORDER BY pk2.price ASC LIMIT 1) AS min_price,
                      (SELECT pk3.currency FROM pd_provider_packages pk3 WHERE pk3.provider_id = p.id AND pk3.price IS NOT NULL ORDER BY pk3.price ASC LIMIT 1) AS min_currency
               FROM pd_providers p
               LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
               LEFT JOIN pd_categories c ON c.id = p.category_id
               WHERE ${whereSql}
               ORDER BY ${orderCol} ${sortDir}`,
            )
            .all(...params);

          const covStmt = db.prepare('SELECT city_id, city_name FROM pd_provider_coverage_cities WHERE provider_id = ? ORDER BY city_name ASC');

          let selectedCityNorm = '';
          if (coverageCityId) {
            const cityRow = db.prepare('SELECT name FROM pd_cities WHERE id = ?').get(coverageCityId);
            selectedCityNorm = cityRow?.name ? normText(cityRow.name) : normText(coverageCityId.replace(/^city_/, ''));
          }
          const searchTokens = normText(search).split(/\s+/).filter(Boolean);

          const hydrated = allRows.map((r: any) => ({
            row: r,
            categoryName: r.resolved_category_name || r.category_name || '',
            coverageCities: covStmt.all(r.id).map((c: any) => ({ id: c.city_id, name: c.city_name })),
          }));

          const filtered = hydrated.filter(({ row: r, categoryName, coverageCities }) => {
            if (coverageCityId) {
              const matchesOrigin =
                r.origin_city_id === coverageCityId ||
                (selectedCityNorm !== '' && normText(r.origin_city_name || '') === selectedCityNorm);
              const matchesCoverage = coverageCities.some(
                (cov: any) =>
                  cov.id === coverageCityId ||
                  (selectedCityNorm !== '' && normText(cov.name || '') === selectedCityNorm),
              );
              if (!matchesOrigin && !matchesCoverage) return false;
            }
            if (searchTokens.length > 0) {
              const haystack = normText(
                [
                  r.business_name || '',
                  categoryName,
                  r.contact_person || '',
                  r.origin_city_name || '',
                  coverageCities.map((cov: any) => cov.name).join(' '),
                  r.description || '',
                ].join(' '),
              );
              if (!searchTokens.every((tk) => haystack.includes(tk))) return false;
            }
            return true;
          });

          const total = filtered.length;
          const totalPages = Math.max(1, Math.ceil(total / limit));
          const safePage = Math.min(page, totalPages);
          const offset = (safePage - 1) * limit;
          const paged = filtered.slice(offset, offset + limit);

          const providers = paged.map(({ row: r, categoryName, coverageCities }) => ({
            id: r.id,
            accountId: r.account_id || null,
            accountUsername: r.account_username || '',
            businessName: r.business_name,
            categoryId: r.category_id || '',
            categoryName,
            contactPerson: r.contact_person || '',
            phone: r.phone || '',
            email: r.email || '',
            logoUrl: r.logo_url || '',
            originCityId: r.origin_city_id || '',
            originCityName: r.origin_city_name || '',
            coverageCities,
            status: r.status,
            isPublished: Boolean(r.is_published),
            packagesCount: Number(r.packages_count || 0),
            additionalsCount: Number(r.additionals_count || 0),
            minPrice: r.min_price !== null && r.min_price !== undefined ? Number(r.min_price) : null,
            minCurrency: r.min_currency || 'PEN',
            createdAt: r.created_at,
          }));

          return sendJson(res, {
            success: true,
            providers,
            pagination: {
              total,
              page: safePage,
              limit,
              totalPages,
            },
          });
        }

        if (queryAction === 'admin_get_provider') {
          const id = (urlObj.searchParams.get('id') || '').trim();
          if (!id) return sendJson(res, { success: false, error: 'ID requerido.' }, 400);
          const provider = loadFullProvider(db, id);
          if (!provider) return sendJson(res, { success: false, error: 'Proveedor no encontrado.' }, 404);
          return sendJson(res, { success: true, provider });
        }

        if (queryAction === 'admin_catalogs') {
          const categories = db
            .prepare('SELECT c.*, (SELECT COUNT(*) FROM pd_providers p WHERE p.category_id = c.id) AS providers_count FROM pd_categories c ORDER BY c.sort_order ASC, c.name ASC')
            .all();
          const cities = db.prepare('SELECT * FROM pd_cities WHERE is_active = 1 ORDER BY name ASC').all();
          return sendJson(res, { success: true, categories, cities });
        }

        if (queryAction === 'admin_list_invitations') {
          const invs = db.prepare('SELECT * FROM pd_invitations ORDER BY created_at DESC').all();
          const provStmt = db.prepare(
            `SELECT p.id, p.business_name, p.email, p.status, p.created_at, a.username
             FROM pd_providers p
             LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
             WHERE p.created_via_invitation_id = ?
             ORDER BY p.created_at ASC`,
          );
          const now = nowUtcSql();
          const invitations = invs.map((inv: any) => {
            let effStatus = inv.status;
            if (effStatus === 'active' && inv.expires_at && inv.expires_at <= now) effStatus = 'expired';
            else if (effStatus === 'active' && Number(inv.used_count) >= Number(inv.max_uses)) effStatus = 'exhausted';
            return {
              id: inv.id,
              token: inv.token,
              code: inv.code,
              maxUses: Number(inv.max_uses),
              usedCount: Number(inv.used_count),
              remainingUses: Math.max(0, Number(inv.max_uses) - Number(inv.used_count)),
              status: effStatus,
              notes: inv.notes || '',
              expiresAt: inv.expires_at,
              revokedAt: inv.revoked_at,
              createdAt: inv.created_at,
              registeredProviders: provStmt.all(inv.id),
            };
          });
          return sendJson(res, { success: true, invitations });
        }

        return sendJson(res, { success: false, error: 'Acción GET no reconocida.' }, 400);
      }

      if (method === 'POST') {
        if (!verifyMutationHeader(req)) return sendJson(res, { success: false, error: 'Solicitud no verificada.' }, 403);
        const body = await readJsonBody(req);
        const action = String(body.action || queryAction || '');

        // Provider POST routes
        if (action.startsWith('provider_')) {
          const sess = getCurrentSession(db, req);
          if (!sess) return sendJson(res, { success: false, error: 'Sesión no iniciada.' }, 401);
          if (sess.role !== 'provider') return sendJson(res, { success: false, error: 'Acceso exclusivo para proveedores.' }, 403);

          if (action === 'provider_save_profile') {
            const err = saveProfileFields(db, sess.providerId, body);
            if (err) return sendJson(res, { success: false, error: err }, 400);
            if (body.isPublished !== undefined) {
              db.prepare('UPDATE pd_providers SET is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
                body.isPublished ? 1 : 0,
                sess.providerId,
              );
            }
            logActivity(db, 'provider', sess.accountId, 'provider_profile_updated', {}, null, sess.providerId);
            return sendJson(res, { success: true, provider: loadFullProvider(db, sess.providerId) });
          }

          if (action === 'provider_save_package') {
            const pkgId = String(body.id || '').trim();
            const name = String(body.name || '').trim();
            if (name.length < 2) return sendJson(res, { success: false, error: 'El nombre del paquete es obligatorio.' }, 400);
            const description = String(body.description || '').trim();
            const rawPhoto = String(body.photoUrl || '').trim();
            let photoUrl: string | null = null;
            if (rawPhoto) {
              photoUrl = validateImageUrl(rawPhoto);
              if (!photoUrl) return sendJson(res, { success: false, error: 'Imagen de paquete no válida (no usar Base64).' }, 400);
            }
            let price: number | null = null;
            if (body.price !== undefined && body.price !== '' && body.price !== null) {
              const num = Number(body.price);
              if (Number.isNaN(num) || num < 0) return sendJson(res, { success: false, error: 'Precio inválido.' }, 400);
              price = Math.round(num * 100) / 100;
            }
            let currency = String(body.currency || 'PEN').trim().toUpperCase();
            if (!['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'].includes(currency)) currency = 'PEN';
            const includedServices = Array.isArray(body.includedServices)
              ? body.includedServices.map((x: any) => String(x).trim()).filter(Boolean)
              : [];
            const conditions = String(body.conditions || '').trim();
            const isPublished = body.isPublished === undefined ? 1 : body.isPublished ? 1 : 0;

            if (pkgId) {
              const own = db.prepare('SELECT id FROM pd_provider_packages WHERE id = ? AND provider_id = ? LIMIT 1').get(pkgId, sess.providerId);
              if (!own) return sendJson(res, { success: false, error: 'No tienes permiso para modificar este paquete.' }, 403);
              db.prepare(
                `UPDATE pd_provider_packages
                 SET name = ?, description = ?, photo_url = ?, price = ?, currency = ?, included_services_json = ?, conditions = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
                 WHERE id = ? AND provider_id = ?`,
              ).run(name, description, photoUrl, price, currency, JSON.stringify(includedServices), conditions, isPublished, pkgId, sess.providerId);
            } else {
              const maxOrd = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_packages WHERE provider_id = ?').get(sess.providerId).m;
              db.prepare(
                `INSERT INTO pd_provider_packages (id, provider_id, name, description, photo_url, price, currency, included_services_json, conditions, sort_order, is_published)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              ).run(pdUuid('pkg'), sess.providerId, name, description, photoUrl, price, currency, JSON.stringify(includedServices), conditions, maxOrd + 1, isPublished);
            }
            return sendJson(res, { success: true, packages: loadFullProvider(db, sess.providerId)?.packages || [] });
          }

          if (action === 'provider_reorder_packages') {
            const orderedIds = Array.isArray(body.orderedIds) ? body.orderedIds : [];
            const upd = db.prepare('UPDATE pd_provider_packages SET sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND provider_id = ?');
            orderedIds.forEach((id: any, idx: number) => upd.run(idx + 1, String(id), sess.providerId));
            return sendJson(res, { success: true, packages: loadFullProvider(db, sess.providerId)?.packages || [] });
          }

          if (action === 'provider_delete_package') {
            const pkgId = String(body.id || '').trim();
            const resDel = db.prepare('DELETE FROM pd_provider_packages WHERE id = ? AND provider_id = ?').run(pkgId, sess.providerId);
            if (resDel.changes === 0) return sendJson(res, { success: false, error: 'Paquete no encontrado o sin permisos.' }, 403);
            return sendJson(res, { success: true, packages: loadFullProvider(db, sess.providerId)?.packages || [] });
          }

          if (action === 'provider_save_additional') {
            const addId = String(body.id || '').trim();
            const name = String(body.name || '').trim();
            if (name.length < 2) return sendJson(res, { success: false, error: 'El nombre del servicio adicional es obligatorio.' }, 400);
            const description = String(body.description || '').trim();
            const rawPhoto = String(body.photoUrl || '').trim();
            let photoUrl: string | null = null;
            if (rawPhoto) {
              photoUrl = validateImageUrl(rawPhoto);
              if (!photoUrl) return sendJson(res, { success: false, error: 'Imagen no válida (no usar Base64).' }, 400);
            }
            let price: number | null = null;
            if (body.price !== undefined && body.price !== '' && body.price !== null) {
              const num = Number(body.price);
              if (Number.isNaN(num) || num < 0) return sendJson(res, { success: false, error: 'Precio inválido.' }, 400);
              price = Math.round(num * 100) / 100;
            }
            let currency = String(body.currency || 'PEN').trim().toUpperCase();
            if (!['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'].includes(currency)) currency = 'PEN';
            const isPublished = body.isPublished === undefined ? 1 : body.isPublished ? 1 : 0;

            if (addId) {
              const own = db.prepare('SELECT id FROM pd_provider_additionals WHERE id = ? AND provider_id = ? LIMIT 1').get(addId, sess.providerId);
              if (!own) return sendJson(res, { success: false, error: 'Sin permisos para editar este servicio adicional.' }, 403);
              db.prepare(
                `UPDATE pd_provider_additionals
                 SET name = ?, description = ?, price = ?, currency = ?, photo_url = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
                 WHERE id = ? AND provider_id = ?`,
              ).run(name, description, price, currency, photoUrl, isPublished, addId, sess.providerId);
            } else {
              const maxOrd = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_additionals WHERE provider_id = ?').get(sess.providerId).m;
              db.prepare(
                `INSERT INTO pd_provider_additionals (id, provider_id, name, description, price, currency, photo_url, sort_order, is_published)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              ).run(pdUuid('add'), sess.providerId, name, description, price, currency, photoUrl, maxOrd + 1, isPublished);
            }
            return sendJson(res, { success: true, additionals: loadFullProvider(db, sess.providerId)?.additionals || [] });
          }

          if (action === 'provider_delete_additional') {
            const addId = String(body.id || '').trim();
            const resDel = db.prepare('DELETE FROM pd_provider_additionals WHERE id = ? AND provider_id = ?').run(addId, sess.providerId);
            if (resDel.changes === 0) return sendJson(res, { success: false, error: 'Servicio adicional no encontrado o sin permisos.' }, 403);
            return sendJson(res, { success: true, additionals: loadFullProvider(db, sess.providerId)?.additionals || [] });
          }

          if (action === 'provider_create_ally_invitation') {
            const token = crypto.randomBytes(24).toString('hex');
            const code = `CSV-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
            const invId = pdUuid('inv');
            const notes = `Invitación de aliado generada por ${sess.businessName || sess.username || sess.providerId}`;
            db.prepare(
              `INSERT INTO pd_invitations (id, token, code, max_uses, used_count, status, created_by_admin_id, notes, expires_at)
               VALUES (?, ?, ?, 3, 0, 'active', NULL, ?, NULL)`,
            ).run(invId, token, code, notes);
            logActivity(db, 'provider', sess.accountId || sess.providerId, 'ally_invitation_created', { code }, invId, sess.providerId);
            return sendJson(
              res,
              {
                success: true,
                invitationShare: {
                  code,
                  token,
                  maxUses: 3,
                  usedCount: 0,
                  remainingUses: 3,
                  status: 'active',
                },
              },
              201,
            );
          }

          return sendJson(res, { success: false, error: 'Acción de proveedor no válida.' }, 400);
        }

        // Admin POST routes
        const sess = getCurrentSession(db, req);
        if (!sess) return sendJson(res, { success: false, error: 'Sesión administrativa requerida.' }, 401);
        if (sess.role !== 'admin') return sendJson(res, { success: false, error: 'Acceso exclusivo para administradores.' }, 403);

        if (action === 'admin_create_provider') {
          const businessName = String(body.businessName || '').trim();
          if (businessName.length < 2) return sendJson(res, { success: false, error: 'El nombre comercial es obligatorio.' }, 400);
          const status = ['pending', 'active', 'suspended', 'inactive'].includes(body.status) ? body.status : 'active';
          const providerId = pdUuid('prov');
          db.prepare('INSERT INTO pd_providers (id, business_name, status, is_published) VALUES (?, ?, ?, ?)').run(
            providerId,
            businessName,
            status,
            status === 'active' ? 1 : 0,
          );
          const err = saveProfileFields(db, providerId, body);
          if (err) {
            db.prepare('DELETE FROM pd_providers WHERE id = ?').run(providerId);
            return sendJson(res, { success: false, error: err }, 400);
          }
          logActivity(db, 'admin', sess.adminId, 'admin_created_provider', { businessName }, null, providerId);
          return sendJson(res, { success: true, provider: loadFullProvider(db, providerId) }, 201);
        }

        if (action === 'admin_update_provider') {
          const providerId = String(body.id || '').trim();
          const exists = db.prepare('SELECT id FROM pd_providers WHERE id = ? LIMIT 1').get(providerId);
          if (!exists) return sendJson(res, { success: false, error: 'Proveedor no encontrado.' }, 404);
          const err = saveProfileFields(db, providerId, body);
          if (err) return sendJson(res, { success: false, error: err }, 400);
          if (body.status && ['pending', 'active', 'suspended', 'inactive'].includes(body.status)) {
            db.prepare('UPDATE pd_providers SET status = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
              body.status,
              body.status === 'active' ? 1 : 0,
              providerId,
            );
          }
          logActivity(db, 'admin', sess.adminId, 'admin_updated_provider', {}, null, providerId);
          return sendJson(res, { success: true, provider: loadFullProvider(db, providerId) });
        }

        if (action === 'admin_set_provider_status') {
          const providerId = String(body.id || '').trim();
          const status = String(body.status || '').trim();
          if (!['pending', 'active', 'suspended', 'inactive'].includes(status)) {
            return sendJson(res, { success: false, error: 'Estado no válido.' }, 400);
          }
          db.prepare('UPDATE pd_providers SET status = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
            status,
            status === 'active' ? 1 : 0,
            providerId,
          );
          const row = db.prepare('SELECT account_id FROM pd_providers WHERE id = ? LIMIT 1').get(providerId);
          if (row?.account_id) {
            db.prepare('UPDATE pd_provider_accounts SET status = ? WHERE id = ?').run(status === 'suspended' ? 'suspended' : 'active', row.account_id);
          }
          logActivity(db, 'admin', sess.adminId, 'admin_changed_status', { status }, null, providerId);
          return sendJson(res, { success: true });
        }

        if (action === 'admin_delete_provider') {
          const providerId = String(body.id || '').trim();
          const prov = db.prepare('SELECT account_id, business_name FROM pd_providers WHERE id = ? LIMIT 1').get(providerId);
          if (!prov) return sendJson(res, { success: false, error: 'Proveedor no encontrado.' }, 404);
          db.exec('BEGIN IMMEDIATE');
          try {
            db.prepare('DELETE FROM pd_provider_coverage_cities WHERE provider_id = ?').run(providerId);
            db.prepare('DELETE FROM pd_provider_social_links WHERE provider_id = ?').run(providerId);
            db.prepare('DELETE FROM pd_provider_packages WHERE provider_id = ?').run(providerId);
            db.prepare('DELETE FROM pd_provider_additionals WHERE provider_id = ?').run(providerId);
            db.prepare('DELETE FROM pd_providers WHERE id = ?').run(providerId);
            if (prov.account_id) {
              db.prepare("DELETE FROM pd_sessions WHERE subject_id = ? AND subject_type = 'provider'").run(prov.account_id);
              db.prepare('DELETE FROM pd_provider_accounts WHERE id = ?').run(prov.account_id);
            }
            db.exec('COMMIT');
            logActivity(db, 'admin', sess.adminId, 'admin_deleted_provider', { businessName: prov.business_name }, null, providerId);
            return sendJson(res, { success: true });
          } catch {
            try { db.exec('ROLLBACK'); } catch {}
            return sendJson(res, { success: false, error: 'Error eliminando proveedor.' }, 500);
          }
        }

        if (action === 'admin_create_invitation') {
          const notes = String(body.notes || '').trim();
          const token = crypto.randomBytes(24).toString('hex');
          const code = `CSV-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
          const invId = pdUuid('inv');
          let expiresAt: string | null = null;
          if (body.expiresInDays && Number(body.expiresInDays) > 0) {
            expiresAt = new Date(Date.now() + Number(body.expiresInDays) * 86400000).toISOString().slice(0, 19).replace('T', ' ');
          }
          db.prepare(
            `INSERT INTO pd_invitations (id, token, code, max_uses, used_count, status, created_by_admin_id, notes, expires_at)
             VALUES (?, ?, ?, 3, 0, 'active', ?, ?, ?)`,
          ).run(invId, token, code, sess.adminId, notes, expiresAt);
          logActivity(db, 'admin', sess.adminId, 'invitation_created', { code, notes }, invId);
          return sendJson(
            res,
            {
              success: true,
              invitation: {
                id: invId,
                token,
                code,
                maxUses: 3,
                usedCount: 0,
                remainingUses: 3,
                status: 'active',
                notes,
                expiresAt,
                createdAt: nowUtcSql(),
                registeredProviders: [],
              },
            },
            201,
          );
        }

        if (action === 'admin_revoke_invitation') {
          const invId = String(body.id || '').trim();
          db.prepare("UPDATE pd_invitations SET status = 'revoked', revoked_at = CURRENT_TIMESTAMP WHERE id = ?").run(invId);
          logActivity(db, 'admin', sess.adminId, 'invitation_revoked', {}, invId);
          return sendJson(res, { success: true });
        }

        if (action === 'admin_save_category') {
          const id = String(body.id || '').trim();
          const name = String(body.name || '').trim();
          const description = String(body.description || '').trim();
          const isActive = body.isActive === undefined ? 1 : body.isActive ? 1 : 0;
          if (name.length < 2) return sendJson(res, { success: false, error: 'Nombre de categoría obligatorio.' }, 400);
          const slug = slugify(name);
          if (id) {
            db.prepare('UPDATE pd_categories SET name = ?, slug = ?, description = ?, is_active = ? WHERE id = ?').run(name, `${slug}-${id.slice(-4)}`, description, isActive, id);
            db.prepare('UPDATE pd_providers SET category_name = ? WHERE category_id = ?').run(name, id);
          } else {
            const newId = `cat_${slug}_${crypto.randomBytes(3).toString('hex')}`;
            const maxOrd = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_categories').get().m;
            db.prepare('INSERT INTO pd_categories (id, name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)').run(
              newId,
              name,
              `${slug}-${crypto.randomBytes(2).toString('hex')}`,
              description,
              maxOrd + 1,
              isActive,
            );
          }
          logActivity(db, 'admin', sess.adminId, 'category_saved', { name });
          return sendJson(res, { success: true });
        }

        if (action === 'admin_add_city') {
          const name = String(body.name || '').trim();
          const region = String(body.region || '').trim();
          const country = String(body.country || 'Perú').trim() || 'Perú';
          if (name.length < 2) return sendJson(res, { success: false, error: 'Nombre de ciudad obligatorio.' }, 400);
          const dup = db.prepare('SELECT id FROM pd_cities WHERE LOWER(name) = LOWER(?) LIMIT 1').get(name);
          if (dup) return sendJson(res, { success: false, error: 'Esa ciudad ya existe en el catálogo.' }, 409);
          const cityId = `city_${slugify(name)}_${crypto.randomBytes(2).toString('hex')}`;
          db.prepare('INSERT INTO pd_cities (id, name, region, country, is_active) VALUES (?, ?, ?, ?, 1)').run(cityId, name, region, country);
          logActivity(db, 'admin', sess.adminId, 'city_added', { name });
          return sendJson(res, { success: true, city: { id: cityId, name, region, country } });
        }

        if (action === 'admin_save_package') {
          const providerId = String(body.providerId || '').trim();
          if (!providerId || !db.prepare('SELECT id FROM pd_providers WHERE id = ? LIMIT 1').get(providerId)) {
            return sendJson(res, { success: false, error: 'Proveedor no encontrado.' }, 404);
          }
          const pkgId = String(body.id || '').trim();
          const name = String(body.name || '').trim();
          if (name.length < 2) return sendJson(res, { success: false, error: 'El nombre del paquete es obligatorio.' }, 400);
          const description = String(body.description || '').trim();
          const rawPhoto = String(body.photoUrl || '').trim();
          let photoUrl: string | null = null;
          if (rawPhoto) {
            photoUrl = validateImageUrl(rawPhoto);
            if (!photoUrl) return sendJson(res, { success: false, error: 'Imagen de paquete no válida (no usar Base64).' }, 400);
          }
          let price: number | null = null;
          if (body.price !== undefined && body.price !== '' && body.price !== null) {
            const num = Number(body.price);
            if (Number.isNaN(num) || num < 0) return sendJson(res, { success: false, error: 'Precio inválido.' }, 400);
            price = Math.round(num * 100) / 100;
          }
          let currency = String(body.currency || 'PEN').trim().toUpperCase();
          if (!['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'].includes(currency)) currency = 'PEN';
          const includedServices = Array.isArray(body.includedServices)
            ? body.includedServices.map((x: any) => String(x).trim()).filter(Boolean)
            : [];
          const conditions = String(body.conditions || '').trim();
          const isPublished = body.isPublished === undefined ? 1 : body.isPublished ? 1 : 0;

          if (pkgId) {
            const own = db.prepare('SELECT id FROM pd_provider_packages WHERE id = ? AND provider_id = ? LIMIT 1').get(pkgId, providerId);
            if (!own) return sendJson(res, { success: false, error: 'Paquete no encontrado para este proveedor.' }, 404);
            db.prepare(
              `UPDATE pd_provider_packages
               SET name = ?, description = ?, photo_url = ?, price = ?, currency = ?, included_services_json = ?, conditions = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
               WHERE id = ? AND provider_id = ?`,
            ).run(name, description, photoUrl, price, currency, JSON.stringify(includedServices), conditions, isPublished, pkgId, providerId);
          } else {
            const maxOrd = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_packages WHERE provider_id = ?').get(providerId).m;
            db.prepare(
              `INSERT INTO pd_provider_packages (id, provider_id, name, description, photo_url, price, currency, included_services_json, conditions, sort_order, is_published)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            ).run(pdUuid('pkg'), providerId, name, description, photoUrl, price, currency, JSON.stringify(includedServices), conditions, maxOrd + 1, isPublished);
          }
          logActivity(db, 'admin', sess.adminId, 'admin_saved_package', { name }, null, providerId);
          const provider = loadFullProvider(db, providerId);
          return sendJson(res, { success: true, provider, packages: provider?.packages || [] });
        }

        if (action === 'admin_reorder_packages') {
          const providerId = String(body.providerId || '').trim();
          const orderedIds = Array.isArray(body.orderedIds) ? body.orderedIds : [];
          const upd = db.prepare('UPDATE pd_provider_packages SET sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND provider_id = ?');
          orderedIds.forEach((id: any, idx: number) => upd.run(idx + 1, String(id), providerId));
          const provider = loadFullProvider(db, providerId);
          return sendJson(res, { success: true, provider, packages: provider?.packages || [] });
        }

        if (action === 'admin_delete_package') {
          const providerId = String(body.providerId || '').trim();
          const pkgId = String(body.id || '').trim();
          const resDel = db.prepare('DELETE FROM pd_provider_packages WHERE id = ? AND provider_id = ?').run(pkgId, providerId);
          if (resDel.changes === 0) return sendJson(res, { success: false, error: 'Paquete no encontrado.' }, 404);
          logActivity(db, 'admin', sess.adminId, 'admin_deleted_package', { pkgId }, null, providerId);
          const provider = loadFullProvider(db, providerId);
          return sendJson(res, { success: true, provider, packages: provider?.packages || [] });
        }

        if (action === 'admin_save_additional') {
          const providerId = String(body.providerId || '').trim();
          if (!providerId || !db.prepare('SELECT id FROM pd_providers WHERE id = ? LIMIT 1').get(providerId)) {
            return sendJson(res, { success: false, error: 'Proveedor no encontrado.' }, 404);
          }
          const addId = String(body.id || '').trim();
          const name = String(body.name || '').trim();
          if (name.length < 2) return sendJson(res, { success: false, error: 'El nombre del servicio adicional es obligatorio.' }, 400);
          const description = String(body.description || '').trim();
          const rawPhoto = String(body.photoUrl || '').trim();
          let photoUrl: string | null = null;
          if (rawPhoto) {
            photoUrl = validateImageUrl(rawPhoto);
            if (!photoUrl) return sendJson(res, { success: false, error: 'Imagen no válida (no usar Base64).' }, 400);
          }
          let price: number | null = null;
          if (body.price !== undefined && body.price !== '' && body.price !== null) {
            const num = Number(body.price);
            if (Number.isNaN(num) || num < 0) return sendJson(res, { success: false, error: 'Precio inválido.' }, 400);
            price = Math.round(num * 100) / 100;
          }
          let currency = String(body.currency || 'PEN').trim().toUpperCase();
          if (!['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'].includes(currency)) currency = 'PEN';
          const isPublished = body.isPublished === undefined ? 1 : body.isPublished ? 1 : 0;

          if (addId) {
            const own = db.prepare('SELECT id FROM pd_provider_additionals WHERE id = ? AND provider_id = ? LIMIT 1').get(addId, providerId);
            if (!own) return sendJson(res, { success: false, error: 'Servicio adicional no encontrado.' }, 404);
            db.prepare(
              `UPDATE pd_provider_additionals
               SET name = ?, description = ?, price = ?, currency = ?, photo_url = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
               WHERE id = ? AND provider_id = ?`,
            ).run(name, description, price, currency, photoUrl, isPublished, addId, providerId);
          } else {
            const maxOrd = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_additionals WHERE provider_id = ?').get(providerId).m;
            db.prepare(
              `INSERT INTO pd_provider_additionals (id, provider_id, name, description, price, currency, photo_url, sort_order, is_published)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            ).run(pdUuid('add'), providerId, name, description, price, currency, photoUrl, maxOrd + 1, isPublished);
          }
          logActivity(db, 'admin', sess.adminId, 'admin_saved_additional', { name }, null, providerId);
          const provider = loadFullProvider(db, providerId);
          return sendJson(res, { success: true, provider, additionals: provider?.additionals || [] });
        }

        if (action === 'admin_delete_additional') {
          const providerId = String(body.providerId || '').trim();
          const addId = String(body.id || '').trim();
          const resDel = db.prepare('DELETE FROM pd_provider_additionals WHERE id = ? AND provider_id = ?').run(addId, providerId);
          if (resDel.changes === 0) return sendJson(res, { success: false, error: 'Servicio adicional no encontrado.' }, 404);
          logActivity(db, 'admin', sess.adminId, 'admin_deleted_additional', { addId }, null, providerId);
          const provider = loadFullProvider(db, providerId);
          return sendJson(res, { success: true, provider, additionals: provider?.additionals || [] });
        }

        if (action === 'admin_set_provider_credentials') {
          const providerId = String(body.providerId || '').trim();
          const username = String(body.username || '').trim();
          const email = String(body.email || '').trim().toLowerCase();
          const password = String(body.password || '');

          if (!providerId) return sendJson(res, { success: false, error: 'Proveedor requerido.' }, 400);
          if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
            return sendJson(res, { success: false, error: 'El usuario debe tener entre 3 y 40 caracteres (letras, números, punto o guion).' }, 400);
          }
          if (!isValidEmail(email)) {
            return sendJson(res, { success: false, error: 'Ingresa un correo electrónico válido para el acceso.' }, 400);
          }

          const prov = db.prepare('SELECT id, account_id, status, email FROM pd_providers WHERE id = ? LIMIT 1').get(providerId);
          if (!prov) return sendJson(res, { success: false, error: 'Proveedor no encontrado.' }, 404);

          const existingAccountId = prov.account_id || null;
          if (!existingAccountId && !password) {
            return sendJson(res, { success: false, error: 'Debes definir una contraseña inicial para crear la cuenta del proveedor.' }, 400);
          }
          if (password && (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))) {
            return sendJson(res, { success: false, error: 'La contraseña debe tener mínimo 8 caracteres e incluir letras y números.' }, 400);
          }

          const dup = db
            .prepare('SELECT id FROM pd_provider_accounts WHERE (LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)) AND id != ? LIMIT 1')
            .get(username, email, existingAccountId || '');
          if (dup) {
            return sendJson(res, { success: false, error: 'Ese usuario o correo ya pertenece a otra cuenta de proveedor.' }, 409);
          }

          db.exec('BEGIN IMMEDIATE');
          try {
            const now = nowUtcSql();
            if (existingAccountId) {
              if (password) {
                db.prepare('UPDATE pd_provider_accounts SET username = ?, email = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
                  username,
                  email,
                  hashPassword(password),
                  existingAccountId,
                );
                db.prepare("DELETE FROM pd_sessions WHERE subject_id = ? AND subject_type = 'provider'").run(existingAccountId);
              } else {
                db.prepare('UPDATE pd_provider_accounts SET username = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
                  username,
                  email,
                  existingAccountId,
                );
              }
            } else {
              const newAccId = pdUuid('pacc');
              const accStatus = prov.status === 'suspended' ? 'suspended' : 'active';
              db.prepare(
                `INSERT INTO pd_provider_accounts (id, username, email, password_hash, invitation_id, status, accepted_terms_at, accepted_privacy_at)
                 VALUES (?, ?, ?, ?, NULL, ?, ?, ?)`,
              ).run(newAccId, username, email, hashPassword(password), accStatus, now, now);
              db.prepare("UPDATE pd_providers SET account_id = ?, email = COALESCE(NULLIF(email, ''), ?), updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
                newAccId,
                email,
                providerId,
              );
            }
            db.exec('COMMIT');
          } catch {
            try { db.exec('ROLLBACK'); } catch {}
            return sendJson(res, { success: false, error: 'No se pudieron guardar las credenciales del proveedor.' }, 500);
          }

          logActivity(db, 'admin', sess.adminId, 'admin_set_provider_credentials', { username, passwordUpdated: Boolean(password) }, null, providerId);
          return sendJson(res, { success: true, provider: loadFullProvider(db, providerId), message: 'Credenciales de acceso actualizadas.' });
        }

        return sendJson(res, { success: false, error: 'Acción POST no reconocida.' }, 400);
      }
    }

    next();
  });
}
