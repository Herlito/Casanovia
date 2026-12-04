<?php
/**
 * CASANOVIA | Directorio de Proveedores — Motor de Base de Datos y Seguridad Independiente
 * Totalmente aislado de casanovia.sqlite y del sistema de bodas principal.
 */

@ini_set('memory_limit', '256M');

function pd_cors_headers(): void {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $allowed = false;
    if ($origin !== '') {
        $originHost = parse_url($origin, PHP_URL_HOST);
        if ($originHost && $host && strcasecmp($originHost, preg_replace('/:\d+$/', '', $host)) === 0) {
            $allowed = true;
        } elseif (stripos($origin, 'casanovia.pe') !== false) {
            $allowed = true;
        }
    }
    if ($allowed) {
        header('Access-Control-Allow-Origin: ' . rtrim($origin, '/'));
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate');
}

function pd_is_https(): bool {
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['SERVER_PORT']) && intval($_SERVER['SERVER_PORT']) === 443)
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower((string)$_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https');
}

function pd_send_json($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function pd_get_body(): array {
    $len = isset($_SERVER['CONTENT_LENGTH']) ? (int)$_SERVER['CONTENT_LENGTH'] : 0;
    if ($len > 10485760) {
        pd_send_json(['success' => false, 'error' => 'Solicitud demasiado grande (máx 10 MB).'], 413);
    }
    $raw = file_get_contents('php://input', false, null, 0, 10485760);
    if ($raw === false || $raw === '') return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function pd_uuid(string $prefix = 'pd'): string {
    return $prefix . '_' . bin2hex(random_bytes(12));
}

function pd_get_data_dir(): string {
    $dir = __DIR__ . '/data/providers_directory';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    $parentGuard = __DIR__ . '/data/.htaccess';
    if (!file_exists($parentGuard)) {
        @file_put_contents($parentGuard, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
    }
    @file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
    return $dir;
}

function pd_get_uploads_dir(): string {
    $docRoot = rtrim((string)($_SERVER['DOCUMENT_ROOT'] ?? ''), '/');
    if ($docRoot === '') {
        $docRoot = dirname(__DIR__);
    }
    $dir = $docRoot . '/uploads/providers';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $htaccess = $dir . '/.htaccess';
    if (!file_exists($htaccess)) {
        @file_put_contents($htaccess, "<IfModule mod_rewrite.c>\nRewriteEngine Off\n</IfModule>\nOptions -Indexes\n<FilesMatch \"\\.(php|phtml|php3|php4|php5|phps|cgi|pl|sh)$\">\n  Order allow,deny\n  Deny from all\n</FilesMatch>\n");
    }
    return $dir;
}

function pd_get_db(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    $useMysql = in_array(strtolower((string)getenv('CASANOVIA_USE_MYSQL')), ['1', 'true', 'yes'], true);
    $mysqlDb = (string)(getenv('CASANOVIA_DB_NAME') ?: '');
    if ($useMysql && $mysqlDb !== '') {
        try {
            $mysqlHost = (string)(getenv('CASANOVIA_DB_HOST') ?: 'localhost');
            $mysqlUser = (string)(getenv('CASANOVIA_DB_USER') ?: '');
            $mysqlPass = (string)(getenv('CASANOVIA_DB_PASS') ?: '');
            $pdo = new PDO(
                "mysql:host={$mysqlHost};dbname={$mysqlDb};charset=utf8mb4",
                $mysqlUser,
                $mysqlPass,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]
            );
            pd_init_schema($pdo, true);
            return $pdo;
        } catch (Throwable $e) {
            error_log('Providers Directory MySQL fallback to SQLite: ' . $e->getMessage());
        }
    }

    $dbPath = pd_get_data_dir() . '/providers_directory.sqlite';
    try {
        $pdo = new PDO('sqlite:' . $dbPath);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('PRAGMA foreign_keys = ON;');
        $pdo->exec('PRAGMA busy_timeout = 5000;');
        pd_init_schema($pdo, false);
        return $pdo;
    } catch (Throwable $e) {
        error_log('Providers Directory SQLite error: ' . $e->getMessage());
        pd_send_json(['success' => false, 'error' => 'No se pudo inicializar la base de datos del directorio.'], 500);
    }
}

function pd_init_schema(PDO $pdo, bool $isMysql = false): void {
    $statements = [
        "CREATE TABLE IF NOT EXISTS pd_admins (
            id VARCHAR(64) PRIMARY KEY,
            username VARCHAR(120) UNIQUE NOT NULL,
            email VARCHAR(191) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            role VARCHAR(32) NOT NULL DEFAULT 'admin',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_sessions (
            id VARCHAR(64) PRIMARY KEY,
            token_hash VARCHAR(128) UNIQUE NOT NULL,
            subject_id VARCHAR(64) NOT NULL,
            subject_type VARCHAR(16) NOT NULL,
            expires_at DATETIME NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_categories (
            id VARCHAR(64) PRIMARY KEY,
            name VARCHAR(150) UNIQUE NOT NULL,
            slug VARCHAR(160) UNIQUE NOT NULL,
            description TEXT,
            sort_order INTEGER DEFAULT 0,
            is_active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_cities (
            id VARCHAR(64) PRIMARY KEY,
            name VARCHAR(150) UNIQUE NOT NULL,
            region VARCHAR(150),
            country VARCHAR(100) DEFAULT 'Perú',
            is_active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_invitations (
            id VARCHAR(64) PRIMARY KEY,
            token VARCHAR(128) UNIQUE NOT NULL,
            code VARCHAR(32) UNIQUE NOT NULL,
            max_uses INTEGER NOT NULL DEFAULT 3,
            used_count INTEGER NOT NULL DEFAULT 0,
            status VARCHAR(24) NOT NULL DEFAULT 'active',
            created_by_admin_id VARCHAR(64),
            notes TEXT,
            expires_at DATETIME,
            revoked_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_provider_accounts (
            id VARCHAR(64) PRIMARY KEY,
            username VARCHAR(100) UNIQUE NOT NULL,
            email VARCHAR(191) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            invitation_id VARCHAR(64),
            status VARCHAR(24) NOT NULL DEFAULT 'active',
            accepted_terms_at DATETIME NOT NULL,
            accepted_privacy_at DATETIME NOT NULL,
            last_login_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_providers (
            id VARCHAR(64) PRIMARY KEY,
            account_id VARCHAR(64) UNIQUE,
            business_name VARCHAR(255) NOT NULL,
            category_id VARCHAR(64),
            category_name VARCHAR(150),
            contact_person VARCHAR(255),
            phone VARCHAR(80),
            email VARCHAR(191),
            logo_url TEXT,
            description TEXT,
            origin_city_id VARCHAR(64),
            origin_city_name VARCHAR(150),
            status VARCHAR(24) NOT NULL DEFAULT 'pending',
            is_published INTEGER NOT NULL DEFAULT 0,
            profile_completed INTEGER NOT NULL DEFAULT 0,
            created_via_invitation_id VARCHAR(64),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_provider_coverage_cities (
            provider_id VARCHAR(64) NOT NULL,
            city_id VARCHAR(64) NOT NULL,
            city_name VARCHAR(150) NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (provider_id, city_id)
        )",
        "CREATE TABLE IF NOT EXISTS pd_provider_social_links (
            id VARCHAR(64) PRIMARY KEY,
            provider_id VARCHAR(64) NOT NULL,
            network_name VARCHAR(80) NOT NULL,
            url TEXT NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_provider_packages (
            id VARCHAR(64) PRIMARY KEY,
            provider_id VARCHAR(64) NOT NULL,
            name VARCHAR(255) NOT NULL,
            description TEXT,
            photo_url TEXT,
            price REAL DEFAULT NULL,
            currency VARCHAR(10) NOT NULL DEFAULT 'PEN',
            included_services_json TEXT,
            conditions TEXT,
            sort_order INTEGER NOT NULL DEFAULT 0,
            is_published INTEGER NOT NULL DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_provider_additionals (
            id VARCHAR(64) PRIMARY KEY,
            provider_id VARCHAR(64) NOT NULL,
            name VARCHAR(255) NOT NULL,
            description TEXT,
            price REAL DEFAULT NULL,
            currency VARCHAR(10) NOT NULL DEFAULT 'PEN',
            photo_url TEXT,
            sort_order INTEGER NOT NULL DEFAULT 0,
            is_published INTEGER NOT NULL DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_activity_logs (
            id VARCHAR(64) PRIMARY KEY,
            invitation_id VARCHAR(64),
            provider_id VARCHAR(64),
            actor_type VARCHAR(32) NOT NULL,
            actor_id VARCHAR(64),
            action VARCHAR(100) NOT NULL,
            details_json TEXT,
            ip_address VARCHAR(64),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE IF NOT EXISTS pd_event_provider_selections (
            id VARCHAR(64) PRIMARY KEY,
            wedding_id VARCHAR(64) NOT NULL,
            source_provider_id VARCHAR(64) NOT NULL,
            snapshot_json TEXT NOT NULL,
            imported_event_vendor_id VARCHAR(64),
            selected_by_user_id VARCHAR(64),
            status VARCHAR(32) NOT NULL DEFAULT 'draft',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )"
    ];

    foreach ($statements as $sql) {
        $pdo->exec($sql);
    }

    pd_seed_catalogs($pdo);
}

function pd_slugify(string $text): string {
    $text = mb_strtolower(trim($text), 'UTF-8');
    $map = ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ú'=>'u','ü'=>'u','ñ'=>'n','&'=>'y'];
    $text = strtr($text, $map);
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    return trim((string)$text, '-') ?: 'item';
}

function pd_seed_catalogs(PDO $pdo): void {
    // Solo catálogos estructurales (categorías y ciudades). Nunca insertar proveedores ficticios.
    $catCount = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_categories")->fetch()['c'] ?? 0);
    if ($catCount === 0) {
        $cats = [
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
            'Otros Servicios'
        ];
        $stmt = $pdo->prepare("INSERT INTO pd_categories (id, name, slug, sort_order, is_active) VALUES (?, ?, ?, ?, 1)");
        foreach ($cats as $i => $name) {
            $slug = pd_slugify($name);
            $stmt->execute(['cat_' . $slug, $name, $slug, $i + 1]);
        }
    }

    $regionalCapitals = [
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
    $findCity = $pdo->prepare("SELECT id FROM pd_cities WHERE LOWER(name) = LOWER(?) LIMIT 1");
    $updCity = $pdo->prepare("UPDATE pd_cities SET region = ?, country = 'Perú', is_active = 1 WHERE id = ?");
    $insCity = $pdo->prepare("INSERT INTO pd_cities (id, name, region, country, is_active) VALUES (?, ?, ?, 'Perú', 1)");
    foreach ($regionalCapitals as $c) {
        $findCity->execute([$c[0]]);
        $existing = $findCity->fetch();
        if ($existing) {
            $updCity->execute([$c[1], $existing['id']]);
        } else {
            $slug = pd_slugify($c[0]);
            $insCity->execute(['city_' . $slug, $c[0], $c[1]]);
        }
    }
    foreach (['city_paracas', 'city_mancora', 'city_tarapoto'] as $legacyId) {
        $origChk = $pdo->prepare("SELECT COUNT(*) AS c FROM pd_providers WHERE origin_city_id = ?");
        $origChk->execute([$legacyId]);
        $inOrigin = (int)($origChk->fetch()['c'] ?? 0);
        $covChk = $pdo->prepare("SELECT COUNT(*) AS c FROM pd_provider_coverage_cities WHERE city_id = ?");
        $covChk->execute([$legacyId]);
        $inCov = (int)($covChk->fetch()['c'] ?? 0);
        if ($inOrigin === 0 && $inCov === 0) {
            $pdo->prepare("DELETE FROM pd_cities WHERE id = ?")->execute([$legacyId]);
        } else {
            $pdo->prepare("UPDATE pd_cities SET is_active = 0 WHERE id = ?")->execute([$legacyId]);
        }
    }
}

function pd_validate_http_url(?string $url): ?string {
    $url = trim((string)$url);
    if ($url === '') return null;
    if (!preg_match('/^https?:\/\//i', $url)) {
        return null;
    }
    if (!filter_var($url, FILTER_VALIDATE_URL)) {
        return null;
    }
    return $url;
}

function pd_validate_image_url(?string $url): ?string {
    $url = trim((string)$url);
    if ($url === '') return null;
    // Prohibido almacenar Base64 data: URLs en base de datos
    if (stripos($url, 'data:') === 0 || stripos($url, 'javascript:') === 0) {
        return null;
    }
    if (strpos($url, '/uploads/providers/') === 0) {
        return $url;
    }
    if (preg_match('/^https?:\/\//i', $url) && filter_var($url, FILTER_VALIDATE_URL)) {
        return $url;
    }
    return null;
}

function pd_log_activity(PDO $pdo, string $actorType, ?string $actorId, string $action, array $details = [], ?string $invitationId = null, ?string $providerId = null): void {
    try {
        $stmt = $pdo->prepare("INSERT INTO pd_activity_logs (id, invitation_id, provider_id, actor_type, actor_id, action, details_json, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            pd_uuid('log'),
            $invitationId,
            $providerId,
            $actorType,
            $actorId,
            $action,
            json_encode($details, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            $_SERVER['REMOTE_ADDR'] ?? ''
        ]);
    } catch (Throwable $e) {
        error_log('PD audit log error: ' . $e->getMessage());
    }
}

function pd_extract_token(): string {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/^Bearer\s+(.+)$/i', trim((string)$auth), $m)) {
        return trim($m[1]);
    }
    if (!empty($_COOKIE['CASANOVIA_PD_TOKEN'])) {
        return trim((string)$_COOKIE['CASANOVIA_PD_TOKEN']);
    }
    return '';
}

function pd_set_session_cookie(string $token, int $ttlSeconds): void {
    $isHttps = pd_is_https();
    if (PHP_VERSION_ID >= 70300) {
        setcookie('CASANOVIA_PD_TOKEN', $token, [
            'expires' => time() + $ttlSeconds,
            'path' => '/',
            'secure' => $isHttps,
            'httponly' => true,
            'samesite' => $isHttps ? 'None' : 'Lax',
        ]);
    } else {
        setcookie('CASANOVIA_PD_TOKEN', $token, time() + $ttlSeconds, '/', '', $isHttps, true);
    }
}

function pd_clear_session_cookie(): void {
    $isHttps = pd_is_https();
    if (PHP_VERSION_ID >= 70300) {
        setcookie('CASANOVIA_PD_TOKEN', '', [
            'expires' => time() - 3600,
            'path' => '/',
            'secure' => $isHttps,
            'httponly' => true,
            'samesite' => $isHttps ? 'None' : 'Lax',
        ]);
    } else {
        setcookie('CASANOVIA_PD_TOKEN', '', time() - 3600, '/', '', $isHttps, true);
    }
}

function pd_require_csrf_on_cookie_mutation(): void {
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) return;
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/^Bearer\s+/i', trim((string)$auth))) return;
    // Cookie-authenticated mutation requires X-Requested-With or same-host Origin
    $xrw = $_SERVER['HTTP_X_REQUESTED_WITH'] ?? '';
    if (strcasecmp($xrw, 'XMLHttpRequest') === 0) return;
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = $_SERVER['HTTP_X_FORWARDED_HOST'] ?? $_SERVER['HTTP_HOST'] ?? '';
    if ($origin !== '' && $host !== '') {
        $originHost = parse_url($origin, PHP_URL_HOST);
        $cleanHost = preg_replace('/:\d+$/', '', explode(',', $host)[0]);
        if ($originHost && strcasecmp($originHost, $cleanHost) === 0) return;
    }
    pd_send_json(['success' => false, 'error' => 'Solicitud mutante no verificada.'], 403);
}

function pd_create_session(PDO $pdo, string $subjectId, string $subjectType, int $ttlSeconds = 604800): string {
    $rawToken = bin2hex(random_bytes(32));
    $hash = hash('sha256', $rawToken);
    $expiresAt = gmdate('Y-m-d H:i:s', time() + $ttlSeconds);
    $stmt = $pdo->prepare("INSERT INTO pd_sessions (id, token_hash, subject_id, subject_type, expires_at) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([pd_uuid('sess'), $hash, $subjectId, $subjectType, $expiresAt]);
    pd_set_session_cookie($rawToken, $ttlSeconds);
    return $rawToken;
}

function pd_current_session(PDO $pdo): ?array {
    $token = pd_extract_token();
    if ($token === '') return null;
    $hash = hash('sha256', $token);
    $now = gmdate('Y-m-d H:i:s');
    $stmt = $pdo->prepare("SELECT * FROM pd_sessions WHERE token_hash = ? AND expires_at > ? LIMIT 1");
    $stmt->execute([$hash, $now]);
    $sess = $stmt->fetch();
    if (!$sess) return null;

    if ($sess['subject_type'] === 'admin') {
        $envPass = getenv('CASANOVIA_DIRECTORY_ADMIN_PASS');
        if ($sess['subject_id'] === 'env_admin' && $envPass !== false && trim((string)$envPass) !== '') {
            return [
                'role' => 'admin',
                'adminId' => 'env_admin',
                'username' => 'Administrador CASANOVIA',
                'email' => '',
                'token' => $token,
            ];
        }
        $aStmt = $pdo->prepare("SELECT id, username, email, role FROM pd_admins WHERE id = ? LIMIT 1");
        $aStmt->execute([$sess['subject_id']]);
        $admin = $aStmt->fetch();
        if (!$admin) return null;
        return [
            'role' => 'admin',
            'adminId' => $admin['id'],
            'username' => $admin['username'],
            'email' => $admin['email'],
            'token' => $token,
        ];
    }

    if ($sess['subject_type'] === 'provider') {
        $pStmt = $pdo->prepare("
            SELECT a.id AS account_id, a.username, a.email, a.status AS account_status, p.id AS provider_id, p.business_name, p.status AS profile_status
            FROM pd_provider_accounts a
            JOIN pd_providers p ON p.account_id = a.id
            WHERE a.id = ? LIMIT 1
        ");
        $pStmt->execute([$sess['subject_id']]);
        $row = $pStmt->fetch();
        if (!$row || $row['account_status'] !== 'active') return null;
        return [
            'role' => 'provider',
            'accountId' => $row['account_id'],
            'providerId' => $row['provider_id'],
            'username' => $row['username'],
            'email' => $row['email'],
            'businessName' => $row['business_name'],
            'profileStatus' => $row['profile_status'],
            'token' => $token,
        ];
    }

    if ($sess['subject_type'] === 'provider_panel') {
        $pStmt = $pdo->prepare("
            SELECT p.id AS provider_id, p.account_id, p.business_name, p.email, p.status AS profile_status,
                   a.username AS account_username
            FROM pd_providers p
            LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
            WHERE p.id = ? LIMIT 1
        ");
        $pStmt->execute([$sess['subject_id']]);
        $row = $pStmt->fetch();
        if (!$row) return null;
        return [
            'role' => 'provider',
            'accountId' => $row['account_id'] ?: ('panel_' . $row['provider_id']),
            'providerId' => $row['provider_id'],
            'username' => $row['account_username'] ?: $row['business_name'],
            'email' => $row['email'] ?: '',
            'businessName' => $row['business_name'],
            'profileStatus' => $row['profile_status'] ?: 'active',
            'token' => $token,
        ];
    }

    return null;
}

function pd_require_role(PDO $pdo, string $requiredRole): array {
    $sess = pd_current_session($pdo);
    if (!$sess) {
        pd_send_json(['success' => false, 'error' => 'Sesión no iniciada o expirada.'], 401);
    }
    if ($sess['role'] !== $requiredRole) {
        pd_send_json(['success' => false, 'error' => 'Acceso denegado para este rol.'], 403);
    }
    return $sess;
}
