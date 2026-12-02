import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DEPLOY_DIR = path.join(ROOT_DIR, 'deploy-folder-clean');

console.log('🚀 Creando carpeta de despliegue limpia (sin BD, usuarios ni plantillas)...\n');

// Verificar que dist/ existe
if (!fs.existsSync(DIST_DIR)) {
  console.error('❌ ERROR: La carpeta dist/ no existe. Ejecuta primero: npm run build');
  process.exit(1);
}

// Limpiar carpeta de deploy anterior
if (fs.existsSync(DEPLOY_DIR)) {
  console.log('🧹 Limpiando carpeta deploy-folder-clean anterior...');
  fs.rmSync(DEPLOY_DIR, { recursive: true, force: true });
}
fs.mkdirSync(DEPLOY_DIR, { recursive: true });

// Función recursiva para copiar directorios
function copyFolderSync(from, to) {
  if (!fs.existsSync(from)) return;
  if (!fs.existsSync(to)) fs.mkdirSync(to, { recursive: true });

  fs.readdirSync(from).forEach((element) => {
    const stat = fs.lstatSync(path.join(from, element));
    if (stat.isFile()) {
      fs.copyFileSync(path.join(from, element), path.join(to, element));
    } else if (stat.isDirectory()) {
      copyFolderSync(path.join(from, element), path.join(to, element));
    }
  });
}

// 1. Copiar dist/ a deploy-folder-clean/
console.log('📂 Copiando archivos compilados desde dist/...');
copyFolderSync(DIST_DIR, DEPLOY_DIR);

// 2. Manejo de la API (Backend)
console.log('🔧 Preparando API backend...');
const sourceApiDir = path.join(DEPLOY_DIR, 'cpanel-backend', 'api');
const targetApiDir = path.join(DEPLOY_DIR, 'api');

if (fs.existsSync(sourceApiDir)) {
  // Mover cpanel-backend/api a /api
  copyFolderSync(sourceApiDir, targetApiDir);
  console.log('✅ API backend copiada a /api/');
} else {
  // Fallback si la estructura es diferente
  const rootApiDir = path.join(ROOT_DIR, 'public', 'cpanel-backend', 'api');
  if (fs.existsSync(rootApiDir)) {
     copyFolderSync(rootApiDir, targetApiDir);
     console.log('✅ API backend copiada desde public/ a /api/');
  }
}

// Copiar snapshots públicos de invitaciones (/published_invitations/) si existen
const pubInvCandidates = [
  path.join(DEPLOY_DIR, 'cpanel-backend', 'published_invitations'),
  path.join(ROOT_DIR, 'public', 'cpanel-backend', 'published_invitations')
];
for (const src of pubInvCandidates) {
  if (fs.existsSync(src)) {
    copyFolderSync(src, path.join(DEPLOY_DIR, 'published_invitations'));
    console.log('✅ Snapshots públicos copiados a /published_invitations/');
    break;
  }
}

// Verificar archivos críticos
const criticalFiles = ['configs.php', 'weddingcraft.php', 'upload.php', 'db.php', '_auth.php', 'quarantine_cleanup.php'];
criticalFiles.forEach(f => {
  const p = path.join(targetApiDir, f);
  if (!fs.existsSync(p)) {
    console.error(`❌ ERROR CRÍTICO: El archivo ${f} NO se encontró en /api/`);
  } else {
    console.log(`   - Verificado: /api/${f}`);
  }
});

// Eliminar carpetas no deseadas que puedan estar en dist/
const unwantedDirs = ['cpanel-backend', 'backend', 'assets/aistudio', 'aistudio', 'api/data'];
unwantedDirs.forEach(dir => {
  const dirPath = path.join(DEPLOY_DIR, dir);
  if (fs.existsSync(dirPath)) {
    console.log(`🗑️  Eliminando carpeta no deseada: ${dir}`);
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
});

// 3. Eliminar archivos de base de datos si existen
const dbFiles = ['.sql', 'schema.sql', 'api/casanovia.sqlite'];
dbFiles.forEach(file => {
  const filePath = path.join(DEPLOY_DIR, file);
  if (fs.existsSync(filePath)) {
    console.log(`🗑️  Eliminando archivo de BD: ${file}`);
    fs.unlinkSync(filePath);
  }
});

// 4. Eliminar archivos no deseados (incluyendo archivos comprimidos anidados .tar.gz/.zip)
console.log('🗑️  Eliminando archivos no deseados...');
fs.readdirSync(DEPLOY_DIR).forEach((entry) => {
  if (entry.endsWith('.tar.gz') || entry.endsWith('.zip') || entry.endsWith('.tar') || entry.endsWith('.sqlite') || entry.endsWith('.db') || entry.endsWith('.sql')) {
    const p = path.join(DEPLOY_DIR, entry);
    if (fs.lstatSync(p).isFile()) {
      console.log(`   - Eliminando archivo excluido: ${entry}`);
      fs.unlinkSync(p);
    }
  }
});
const unwantedFiles = [
  'casanovia.svg',
  'n.svg'
];
unwantedFiles.forEach(file => {
  const filePath = path.join(DEPLOY_DIR, file);
  if (fs.existsSync(filePath)) {
    console.log(`   - Eliminando: ${file}`);
    fs.unlinkSync(filePath);
  }
});

// 5. REGLA NO NEGOCIABLE: Las actualizaciones NUNCA deben incluir api/data, bases de datos, usuarios, plantillas, eventos ni uploads
['api/data', 'uploads', 'tacho', 'fonts', 'published_invitations', 'assets/aistudio'].forEach(dir => {
  const dirPath = path.join(DEPLOY_DIR, dir);
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
});

// 5. Crear archivo .htaccess para SPA routing
const htaccessContent = `DirectoryIndex index.php index.html

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteCond %{QUERY_STRING} (^|&)(boda|wedding|w|evento)= [NC]
  RewriteRule ^(index\\.html)?$ index.php [QSA,L]
  RewriteRule ^index\\.php$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.php [QSA,L]
</IfModule>

# Seguridad adicional
# Los .json públicos de /published_invitations/ deben ser accesibles;
# la protección de datos sigue en api/data/.htaccess
<FilesMatch "\\.(sql|sqlite)$">
  Order allow,deny
  Deny from all
</FilesMatch>

# Headers de seguridad
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Frame-Options "SAMEORIGIN"
  Header set X-XSS-Protection "1; mode=block"
</IfModule>

# Aumentar límites de subida para todos los tipos de PHP
<IfModule mod_php7.c>
  php_value upload_max_filesize 128M
  php_value post_max_size 128M
  php_value memory_limit 512M
  php_value max_execution_time 300
  php_value max_input_time 300
</IfModule>
<IfModule mod_php.c>
  php_value upload_max_filesize 128M
  php_value post_max_size 128M
  php_value memory_limit 512M
  php_value max_execution_time 300
  php_value max_input_time 300
</IfModule>
`;
fs.writeFileSync(path.join(DEPLOY_DIR, '.htaccess'), htaccessContent);

// 6. Crear archivo robots.txt
const robotsContent = `User-agent: *
Allow: /
Disallow: /uploads/
Disallow: /api/data/
`;
fs.writeFileSync(path.join(DEPLOY_DIR, 'robots.txt'), robotsContent);

// 7. Crear instrucciones
const readmeContent = `========================================================================
 CARPETA DE DESPLIEGUE LIMPIA - HOSTING CASANOVIA
========================================================================

Esta carpeta contiene los archivos de código fuente actualizados:
- Frontend: Archivos HTML/JS/CSS compilados (Vite)
- Backend: Endpoints PHP y lógica de negocio (/api/)
- Configuración: .htaccess para routing SPA y límites aumentados

CONTENIDO EXCLUIDO (para no sobrescribir tus datos):
❌ Datos de bodas y registros existentes
❌ Imágenes subidas por usuarios (uploads/)
❌ Base de datos SQLite actual (api/data/casanovia.sqlite)
❌ Plantillas personalizadas guardadas

INSTRUCCIONES DE SUBIDA:
1. Sube TODO el contenido de esta carpeta a public_html/
2. NO borres tu carpeta "api/data" actual, esta actualización la respetará.
3. Asegúrate de que los permisos de carpetas sean 755 y archivos 644.

IMPORTANTE:
- Esta versión INCLUYE logs detallados en la consola del navegador para 
  rastrear el proceso de publicación de diseños pesados.
========================================================================
`;
fs.writeFileSync(path.join(DEPLOY_DIR, 'INSTRUCCIONES.txt'), readmeContent);

console.log('\\n✅ Carpeta de despliegue limpia creada exitosamente: deploy-folder-clean/');
console.log('📦 Contenido: código actualizado (Frontend + Backend)');
console.log('🚫 Excluido: datos de usuario, base de datos y archivos pesados de desarrollo');
console.log('💡 Sube esta carpeta al servidor para activar las nuevas funciones de reporte');

// 8. Crear archivo tar.gz final
const tarName = 'casanovia-deploy.tar.gz';
const targetTarPath = path.join(ROOT_DIR, tarName);
const publicTarPath = path.join(ROOT_DIR, 'public', tarName);

console.log(`\n🎁 Generando paquete comprimido ${tarName}...`);
try {
  // Cambiar a la carpeta de deploy para que el tar no tenga el prefijo de ruta
  execSync(`tar -czf ${targetTarPath} -C ${DEPLOY_DIR} .`);
  fs.copyFileSync(targetTarPath, publicTarPath);
  console.log(`✨ ¡LISTO! El archivo para descargar está en: ${tarName}`);
  console.log(`🔗 Puedes descargarlo desde la web si lo subes a la carpeta public/`);
} catch (err) {
  console.error('❌ Error creando el archivo comprimido:', err.message);
}

