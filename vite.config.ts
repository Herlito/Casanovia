import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig} from 'vite';
import {registerProvidersDirectoryDevApi} from './scripts/providersDirectoryDevApi';

export default defineConfig(() => {
  return {
    plugins: [
      react(), 
      tailwindcss(),
      {
        name: 'serve-subirweb-packages',
        transformIndexHtml(html, ctx) {
          const origUrl = ctx?.originalUrl || '';
          if (!origUrl.includes('?')) return html;
          try {
            const parsedUrl = new URL(origUrl, 'http://localhost:3000');
            const bodaParam = (
              parsedUrl.searchParams.get('boda') ||
              parsedUrl.searchParams.get('wedding') ||
              parsedUrl.searchParams.get('w') ||
              parsedUrl.searchParams.get('evento') ||
              ''
            ).trim();
            if (!bodaParam) return html;

            const normSlugKey = (val: string) =>
              val
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .replace(/\b(y|e|and)\b/gi, '')
                .replace(/&/g, '')
                .replace(/[^a-z0-9]/g, '');

            const cleanId = bodaParam.replace(/^(boda-|wedding-)/i, '').replace(/[-_]\d+$/, '');
            const cleanNoDate = cleanId.replace(/^\d{4}-?/, '');
            const targetKey = normSlugKey(cleanNoDate || bodaParam);
            const targetNoHyphen = bodaParam.toLowerCase().replace(/[-_]/g, '');

            const candidateWeddings: any[] = [];
            const weddingsDir = path.join(process.cwd(), 'public', 'cpanel-backend', 'api', 'data', 'weddings');
            if (fs.existsSync(weddingsDir)) {
              for (const f of fs.readdirSync(weddingsDir)) {
                if (f.endsWith('.json')) {
                  try {
                    const parsed = JSON.parse(fs.readFileSync(path.join(weddingsDir, f), 'utf8'));
                    if (parsed && typeof parsed === 'object') candidateWeddings.push(parsed);
                  } catch {}
                }
              }
            }
            const seedPaths = [
              path.join(process.cwd(), 'public', 'cpanel-backend', 'api', 'data', 'seed.json'),
              path.join(process.cwd(), 'src', 'data', 'firestoreWeddingsSeed.json'),
            ];
            for (const sp of seedPaths) {
              if (fs.existsSync(sp)) {
                try {
                  const raw = JSON.parse(fs.readFileSync(sp, 'utf8'));
                  if (Array.isArray(raw)) candidateWeddings.push(...raw);
                  else if (Array.isArray(raw?.weddings)) candidateWeddings.push(...raw.weddings);
                } catch {}
              }
            }

            const matched = candidateWeddings.find((w) => {
              const id = String(w?.id || '').toLowerCase();
              const slug = String(w?.slug || '').toLowerCase();
              const paramLow = bodaParam.toLowerCase();
              if (id === paramLow || slug === paramLow) return true;
              if (id.replace(/[-_]/g, '') === targetNoHyphen || slug.replace(/[-_]/g, '') === targetNoHyphen) return true;
              const name = String(w?.settings?.coupleNames || w?.coupleNames || w?.title || '');
              const nameKey = normSlugKey(name);
              return Boolean(targetKey && nameKey && (nameKey === targetKey || nameKey.includes(targetKey)));
            });

            if (!matched) return html;

            const eventName = String(
              matched?.settings?.coupleNames || matched?.coupleNames || matched?.title || ''
            ).trim();
            if (!eventName) return html;

            const esc = (s: string) =>
              s
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');

            const safeTitle = esc(eventName);
            const safeDesc = esc('Invitación Virtual');
            const safeUrl = esc(`https://www.casanovia.pe/?boda=${encodeURIComponent(bodaParam)}`);

            return html
              .replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`)
              .replace(/<meta\b[^>]*\bname=["']description["'][^>]*\/?>/i, () => `<meta name="description" content="${safeDesc}" />`)
              .replace(/<meta\b[^>]*\bproperty=["']og:title["'][^>]*\/?>/i, () => `<meta property="og:title" content="${safeTitle}" />`)
              .replace(/<meta\b[^>]*\bproperty=["']og:description["'][^>]*\/?>/i, () => `<meta property="og:description" content="${safeDesc}" />`)
              .replace(/<meta\b[^>]*\bproperty=["']og:url["'][^>]*\/?>/i, () => `<meta property="og:url" content="${safeUrl}" />`)
              .replace(/<meta\b[^>]*\bname=["']twitter:title["'][^>]*\/?>/i, () => `<meta name="twitter:title" content="${safeTitle}" />`)
              .replace(/<meta\b[^>]*\bname=["']twitter:description["'][^>]*\/?>/i, () => `<meta name="twitter:description" content="${safeDesc}" />`)
              .replace(/<link\b[^>]*\brel=["']canonical["'][^>]*\/?>/i, () => `<link rel="canonical" href="${safeUrl}" />`);
          } catch {
            return html;
          }
        },
        configureServer(server) {
          registerProvidersDirectoryDevApi(server);
          server.middlewares.use((req, res, next) => {
            if (req.url === '/sitemap.xml') {
              const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
              if (fs.existsSync(sitemapPath)) {
                res.setHeader('Content-Type', 'application/xml; charset=utf-8');
                res.end(fs.readFileSync(sitemapPath, 'utf8'));
                return;
              }
            }
            if (req.url === '/robots.txt') {
              const robotsPath = path.join(process.cwd(), 'public', 'robots.txt');
              if (fs.existsSync(robotsPath)) {
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end(fs.readFileSync(robotsPath, 'utf8'));
                return;
              }
            }

            if (req.method === 'POST' && (req.url === '/api/publish-design-to-project' || req.url?.includes('/api/weddingcraft.php'))) {
              let body = '';
              req.on('data', chunk => { body += chunk; });
              req.on('end', () => {
                try {
                  const parsed = JSON.parse(body);
                  if (parsed.action === 'save_granular_animation') {
                    const weddingId = parsed.weddingId || parsed.wedding_id;
                    const elementId = parsed.elementId;
                    const animation = parsed.animation;
                    if (weddingId && elementId) {
                      const animDir = path.join(process.cwd(), 'public', 'cpanel-backend', 'api', 'data', 'weddingcraft', 'granular_animations');
                      if (!fs.existsSync(animDir)) {
                        fs.mkdirSync(animDir, { recursive: true });
                      }
                      const animFile = path.join(animDir, `${weddingId}.json`);
                      let currentAnims: Record<string, any> = {};
                      if (fs.existsSync(animFile)) {
                        try { currentAnims = JSON.parse(fs.readFileSync(animFile, 'utf8')); } catch {}
                      }
                      if (animation === null || animation === undefined) {
                        delete currentAnims[elementId];
                      } else {
                        currentAnims[elementId] = animation;
                      }
                      fs.writeFileSync(animFile, JSON.stringify(currentAnims, null, 2), 'utf8');
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify({ success: true, message: 'Granular animation saved successfully on server' }));
                      return;
                    }
                  }

                  const eventId = parsed.eventId || parsed.weddingId || parsed.wedding_id || parsed.document?.parentEventId;
                  const document = parsed.document || parsed;
                  if (eventId && document && document.pages) {
                    const cleanEvt = eventId.replace(/^(\d{4}-|boda-|wedding-)/i, '').toLowerCase();
                    const cleanEvtNoSuffix = cleanEvt.replace(/[-_]\d+$/, '');

                    // 1. Update publishedDesignsData.json
                    const filePath = path.join(process.cwd(), 'src', 'data', 'publishedDesignsData.json');
                    let currentData: Record<string, any> = {};
                    if (fs.existsSync(filePath)) {
                      try { currentData = JSON.parse(fs.readFileSync(filePath, 'utf8')); } catch {}
                    }
                    currentData[eventId] = document;
                    currentData[cleanEvt] = document;
                    currentData[cleanEvtNoSuffix] = document;
                    currentData[`boda-${cleanEvt}`] = document;
                    currentData[`boda-${cleanEvtNoSuffix}`] = document;
                    fs.writeFileSync(filePath, JSON.stringify(currentData, null, 2), 'utf8');

                    // 2. Write physical snapshot to public/published_invitations/{canonicalSlug}.json
                    const pubInvDir = path.join(process.cwd(), 'public', 'published_invitations');
                    if (!fs.existsSync(pubInvDir)) {
                      fs.mkdirSync(pubInvDir, { recursive: true });
                    }
                    const snapshotPayload = {
                      canonicalSlug: eventId,
                      version: document.metadata?.version || '1.0.0',
                      publishedAt: new Date().toISOString(),
                      design: { document }
                    };
                    const snapJson = JSON.stringify(snapshotPayload, null, 2);
                    fs.writeFileSync(path.join(pubInvDir, `${eventId}.json`), snapJson, 'utf8');
                    fs.writeFileSync(path.join(pubInvDir, `${cleanEvt}.json`), snapJson, 'utf8');

                    // 3. Update firestoreWeddingsSeed.json
                    const seedPath = path.join(process.cwd(), 'src', 'data', 'firestoreWeddingsSeed.json');
                    if (fs.existsSync(seedPath)) {
                      try {
                        const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
                        if (Array.isArray(seed)) {
                          const w = seed.find((item: any) => item.id === eventId || item.id === cleanEvt || item.id === cleanEvtNoSuffix);
                          if (w) {
                            w.weddingCraftDesign = document;
                            fs.writeFileSync(seedPath, JSON.stringify(seed, null, 2), 'utf8');
                          }
                        }
                      } catch (e) {}
                    }

                    // 4. Update public/cpanel-backend files
                    const cpanelDir = path.join(process.cwd(), 'public', 'cpanel-backend', 'api', 'data', 'weddingcraft', 'published');
                    if (!fs.existsSync(cpanelDir)) {
                      fs.mkdirSync(cpanelDir, { recursive: true });
                    }
                    fs.writeFileSync(path.join(cpanelDir, `${eventId}.json`), JSON.stringify(document, null, 2), 'utf8');
                    fs.writeFileSync(path.join(cpanelDir, `${cleanEvt}.json`), JSON.stringify(document, null, 2), 'utf8');

                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ success: true, id: eventId, canonicalSlug: eventId, message: 'Diseño publicado exitosamente' }));
                    return;
                  }
                } catch (err) {
                  console.error('Error packaging published design to project:', err);
                }
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Invalid payload' }));
              });
              return;
            }

            if (req.method === 'GET' && req.url?.includes('/api/weddingcraft.php')) {
              const urlObj = new URL(req.url, 'http://localhost');
              const action = urlObj.searchParams.get('action');
              const wid = urlObj.searchParams.get('wedding_id') || urlObj.searchParams.get('weddingId') || urlObj.searchParams.get('slug');

              if (action === 'get_granular_animations' && wid) {
                const cleanWid = wid.replace(/^(\d{4}-|boda-|wedding-)/i, '').toLowerCase();
                const animDir = path.join(process.cwd(), 'public', 'cpanel-backend', 'api', 'data', 'weddingcraft', 'granular_animations');
                const files = [path.join(animDir, `${wid}.json`), path.join(animDir, `${cleanWid}.json`)];
                let animations: Record<string, any> = {};
                for (const f of files) {
                  if (fs.existsSync(f)) {
                    try {
                      animations = JSON.parse(fs.readFileSync(f, 'utf8'));
                      break;
                    } catch {}
                  }
                }
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: true, animations }));
                return;
              }

              if (wid) {
                const filePath = path.join(process.cwd(), 'src', 'data', 'publishedDesignsData.json');
                if (fs.existsSync(filePath)) {
                  try {
                    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                    const cleanWid = wid.replace(/^(\d{4}-|boda-|wedding-)/i, '').toLowerCase();
                    const doc = data[wid] || data[cleanWid] || data[`boda-${cleanWid}`];
                    if (doc) {
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify({ success: true, design: { document: doc } }));
                      return;
                    }
                  } catch (e) {}
                }
              }
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: 'Diseño no encontrado en dev server' }));
              return;
            }

            if (req.url?.includes('/api/auth.php')) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, users: [] }));
              return;
            }

            if (req.url?.includes('/api/weddings.php')) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, weddings: [] }));
              return;
            }

            if (req.url && (req.url.startsWith('/upload/') || req.url.startsWith('/uploads/'))) {
              const cleanUrl = req.url.split('?')[0].replace(/^\/+/, '');
              const targetPath = path.join(process.cwd(), 'public', cleanUrl);
              if (!fs.existsSync(targetPath)) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'image/svg+xml');
                res.end('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>');
                return;
              }
            }

            if (req.url && (req.url.includes('/api/digital_passes.php') || req.url.includes('/api/digital_passes'))) {
              const urlObj = new URL(req.url, 'http://localhost');
              const dataDir = path.join(process.cwd(), 'public', 'cpanel-backend', 'api', 'data', 'digital_passes');
              if (!fs.existsSync(dataDir)) {
                fs.mkdirSync(dataDir, { recursive: true });
              }

              if (req.method === 'GET') {
                const weddingId = urlObj.searchParams.get('wedding_id');
                const guestId = urlObj.searchParams.get('guest_id');
                const code = urlObj.searchParams.get('code');
                const marker = urlObj.searchParams.get('device_marker');
                const token = urlObj.searchParams.get('token');

                const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
                const allPasses = files.map(f => {
                  try { return JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')); } catch { return null; }
                }).filter(Boolean);

                if (token) {
                  const pass = allPasses.find(p => p.qrToken === token);
                  res.setHeader('Content-Type', 'application/json');
                  if (pass) {
                    res.end(JSON.stringify({ success: true, pass }));
                  } else {
                    res.statusCode = 404;
                    res.end(JSON.stringify({ success: false, error: 'Pase no encontrado' }));
                  }
                  return;
                }

                if (code) {
                  const pass = allPasses.find(p => p.guestCode && p.guestCode.toUpperCase() === code.toUpperCase());
                  res.setHeader('Content-Type', 'application/json');
                  if (pass) {
                    res.end(JSON.stringify({ success: true, pass }));
                  } else {
                    res.statusCode = 404;
                    res.end(JSON.stringify({ success: false, error: 'Código no encontrado' }));
                  }
                  return;
                }

                if (guestId) {
                  const pass = allPasses.find(p => p.guestId === guestId);
                  res.setHeader('Content-Type', 'application/json');
                  if (pass) {
                    res.end(JSON.stringify({ success: true, pass }));
                  } else {
                    res.statusCode = 404;
                    res.end(JSON.stringify({ success: false, error: 'Pase no encontrado' }));
                  }
                  return;
                }

                if (marker) {
                  const pass = allPasses.find(p => p.deviceMarker === marker && (!weddingId || p.weddingId === weddingId));
                  res.setHeader('Content-Type', 'application/json');
                  if (pass) {
                    res.end(JSON.stringify({ success: true, pass }));
                  } else {
                    res.statusCode = 404;
                    res.end(JSON.stringify({ success: false, error: 'Dispositivo no encontrado' }));
                  }
                  return;
                }

                const filtered = weddingId ? allPasses.filter(p => p.weddingId === weddingId) : allPasses;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: true, passes: filtered }));
                return;
              }

              if (req.method === 'POST') {
                let body = '';
                req.on('data', chunk => { body += chunk; });
                req.on('end', () => {
                  try {
                    const passData = JSON.parse(body);
                    const wid = passData.weddingId || 'evento';
                    const gid = passData.guestId || `g_${Date.now()}`;
                    const fileName = `${wid.replace(/[^a-zA-Z0-9_-]/g, '')}_${gid.replace(/[^a-zA-Z0-9_-]/g, '')}.json`;
                    const filePath = path.join(dataDir, fileName);

                    let existing = null;
                    if (fs.existsSync(filePath)) {
                      try { existing = JSON.parse(fs.readFileSync(filePath, 'utf8')); } catch {}
                    }

                    const finalPass = {
                      ...(existing || {}),
                      ...passData,
                      // Preserve existing immutable qrToken if already generated
                      qrToken: existing?.qrToken || passData.qrToken,
                      updatedAt: new Date().toISOString()
                    };

                    fs.writeFileSync(filePath, JSON.stringify(finalPass, null, 2), 'utf8');
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ success: true, pass: finalPass }));
                    return;
                  } catch (e) {
                    res.statusCode = 400;
                    res.end(JSON.stringify({ success: false, error: 'Error procesando datos' }));
                  }
                });
                return;
              }
            }

            if (req.url && (req.url.includes('/api/clean_residuals') || req.url.includes('/api/clean-residuals'))) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({
                success: true,
                purgedCount: 0,
                purgedFiles: [],
                message: 'El entorno local y el servidor están limpios. No se encontraron archivos residuales.'
              }));
              return;
            }

            if (req.url && (req.url.startsWith('/SubirWeb') || req.url.includes('actualizacion_casanovia') || req.url.includes('.tar.gz') || req.url.includes('.zip'))) {
              const cleanUrl = req.url.split('?')[0].replace(/^\/+/, '');
              const baseName = path.basename(cleanUrl);
              const searchPaths = [
                path.join(process.cwd(), 'public', baseName),
                path.join(process.cwd(), 'public', cleanUrl),
                path.join(process.cwd(), 'dist', baseName),
                path.join(process.cwd(), 'dist', cleanUrl),
                path.join(process.cwd(), baseName),
                path.join(process.cwd(), cleanUrl)
              ];

              let foundPath: string | null = null;
              for (const p of searchPaths) {
                if (fs.existsSync(p) && fs.statSync(p).isFile()) {
                  foundPath = p;
                  break;
                }
              }

              if (foundPath) {
                const stat = fs.statSync(foundPath);
                const fileName = path.basename(foundPath);
                const isGzip = fileName.endsWith('.tar.gz') || fileName.endsWith('.gz');
                const isZip = fileName.endsWith('.zip');
                res.statusCode = 200;
                res.setHeader('Content-Type', isGzip ? 'application/gzip' : isZip ? 'application/zip' : 'application/octet-stream');
                res.setHeader('Content-Length', String(stat.size));
                res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                
                const stream = fs.createReadStream(foundPath);
                stream.on('error', (err) => {
                  console.error('Stream error serving package:', err);
                  if (!res.headersSent) {
                    res.statusCode = 500;
                    res.end('Error reading file');
                  }
                });
                stream.pipe(res);
                return;
              } else {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end(`Archivo "${baseName}" no encontrado. Por favor espere a que termine la compilación.`);
                return;
              }
            }
            next();
          });
        }
      }
    ],
    resolve: {
      dedupe: ['react', 'react-dom', 'firebase', 'zustand'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        onwarn(warning, warn) {
          // Ignorar advertencias de módulos externos como qrcode y jsqr
          if (warning.code === 'UNRESOLVED_IMPORT' && 
              (warning.message.includes('qrcode') || warning.message.includes('jsqr'))) {
            return;
          }
          warn(warning);
        },
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/xlsx')) {
              return 'vendor-excel';
            }
            if (id.includes('node_modules/jspdf') || id.includes('node_modules/html2canvas')) {
              return 'vendor-pdf-canvas';
            }
            if (id.includes('node_modules/recharts') || id.includes('node_modules/d3')) {
              return 'vendor-charts';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('node_modules/qrcode')) {
              return 'vendor-qrcode';
            }
            if (id.includes('node_modules/jsqr')) {
              return 'vendor-jsqr';
            }
          }
        }
      }
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
