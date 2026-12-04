<?php
/**
 * CASANOVIA | Directorio de Proveedores — API Principal Independiente
 * Rutas estrictamente segregadas por rol ('admin' vs 'provider').
 */

require_once __DIR__ . '/providers_db.php';

pd_cors_headers();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$pdo = pd_get_db();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$action = $_GET['action'] ?? '';

function pd_load_full_provider(PDO $pdo, string $providerId): ?array {
    $stmt = $pdo->prepare("
        SELECT p.*, a.username AS account_username, a.email AS account_email, a.status AS account_status,
               inv.code AS invitation_code
        FROM pd_providers p
        LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
        LEFT JOIN pd_invitations inv ON inv.id = p.created_via_invitation_id
        WHERE p.id = ? LIMIT 1
    ");
    $stmt->execute([$providerId]);
    $row = $stmt->fetch();
    if (!$row) return null;

    $covStmt = $pdo->prepare("SELECT city_id, city_name FROM pd_provider_coverage_cities WHERE provider_id = ? ORDER BY city_name ASC");
    $covStmt->execute([$providerId]);
    $coverageCities = $covStmt->fetchAll();

    $socStmt = $pdo->prepare("SELECT id, network_name, url, sort_order FROM pd_provider_social_links WHERE provider_id = ? ORDER BY sort_order ASC, created_at ASC");
    $socStmt->execute([$providerId]);
    $socialLinks = $socStmt->fetchAll();

    $pkgStmt = $pdo->prepare("SELECT * FROM pd_provider_packages WHERE provider_id = ? ORDER BY sort_order ASC, created_at ASC");
    $pkgStmt->execute([$providerId]);
    $packages = array_map(function ($pk) {
        return [
            'id' => $pk['id'],
            'providerId' => $pk['provider_id'],
            'name' => $pk['name'],
            'description' => $pk['description'] ?? '',
            'photoUrl' => $pk['photo_url'] ?? '',
            'price' => $pk['price'] !== null ? (float)$pk['price'] : null,
            'currency' => $pk['currency'] ?: 'PEN',
            'includedServices' => json_decode($pk['included_services_json'] ?: '[]', true) ?: [],
            'conditions' => $pk['conditions'] ?? '',
            'sortOrder' => (int)$pk['sort_order'],
            'isPublished' => (bool)$pk['is_published'],
            'createdAt' => $pk['created_at'],
            'updatedAt' => $pk['updated_at'],
        ];
    }, $pkgStmt->fetchAll());

    $addStmt = $pdo->prepare("SELECT * FROM pd_provider_additionals WHERE provider_id = ? ORDER BY sort_order ASC, created_at ASC");
    $addStmt->execute([$providerId]);
    $additionals = array_map(function ($ad) {
        return [
            'id' => $ad['id'],
            'providerId' => $ad['provider_id'],
            'name' => $ad['name'],
            'description' => $ad['description'] ?? '',
            'price' => $ad['price'] !== null ? (float)$ad['price'] : null,
            'currency' => $ad['currency'] ?: 'PEN',
            'photoUrl' => $ad['photo_url'] ?? '',
            'sortOrder' => (int)$ad['sort_order'],
            'isPublished' => (bool)$ad['is_published'],
            'createdAt' => $ad['created_at'],
            'updatedAt' => $ad['updated_at'],
        ];
    }, $addStmt->fetchAll());

    return [
        'id' => $row['id'],
        'accountId' => $row['account_id'],
        'accountUsername' => $row['account_username'] ?? '',
        'businessName' => $row['business_name'] ?? '',
        'categoryId' => $row['category_id'] ?? '',
        'categoryName' => $row['category_name'] ?? '',
        'contactPerson' => $row['contact_person'] ?? '',
        'phone' => $row['phone'] ?? '',
        'email' => $row['email'] ?? ($row['account_email'] ?? ''),
        'logoUrl' => $row['logo_url'] ?? '',
        'description' => $row['description'] ?? '',
        'originCityId' => $row['origin_city_id'] ?? '',
        'originCityName' => $row['origin_city_name'] ?? '',
        'coverageCities' => array_map(fn($c) => ['id' => $c['city_id'], 'name' => $c['city_name']], $coverageCities),
        'socialLinks' => array_map(fn($s) => ['id' => $s['id'], 'networkName' => $s['network_name'], 'url' => $s['url']], $socialLinks),
        'packages' => $packages,
        'additionals' => $additionals,
        'status' => $row['status'] ?? 'pending',
        'isPublished' => (bool)$row['is_published'],
        'profileCompleted' => (bool)$row['profile_completed'],
        'invitationCode' => $row['invitation_code'] ?? null,
        'createdAt' => $row['created_at'],
        'updatedAt' => $row['updated_at'],
    ];
}

function pd_save_profile_fields(PDO $pdo, string $providerId, array $body): void {
    $businessName = trim((string)($body['businessName'] ?? ''));
    if (mb_strlen($businessName) < 2) {
        pd_send_json(['success' => false, 'error' => 'El nombre comercial del proveedor es obligatorio.'], 400);
    }

    $categoryId = trim((string)($body['categoryId'] ?? ''));
    $categoryName = '';
    if ($categoryId !== '') {
        $cStmt = $pdo->prepare("SELECT id, name FROM pd_categories WHERE id = ? LIMIT 1");
        $cStmt->execute([$categoryId]);
        $cat = $cStmt->fetch();
        if (!$cat) pd_send_json(['success' => false, 'error' => 'Categoría seleccionada no válida.'], 400);
        $categoryName = $cat['name'];
    }

    $originCityId = trim((string)($body['originCityId'] ?? ''));
    $originCityName = '';
    if ($originCityId !== '') {
        $ciStmt = $pdo->prepare("SELECT id, name FROM pd_cities WHERE id = ? LIMIT 1");
        $ciStmt->execute([$originCityId]);
        $city = $ciStmt->fetch();
        if (!$city) pd_send_json(['success' => false, 'error' => 'Ciudad de origen no válida.'], 400);
        $originCityName = $city['name'];
    }

    $contactPerson = trim((string)($body['contactPerson'] ?? ''));
    $phone = trim((string)($body['phone'] ?? ''));
    $email = trim((string)($body['email'] ?? ''));
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        pd_send_json(['success' => false, 'error' => 'Correo de contacto no válido.'], 400);
    }
    $description = trim((string)($body['description'] ?? ''));
    $rawLogoUrl = trim((string)($body['logoUrl'] ?? ''));
    $logoUrl = '';
    if ($rawLogoUrl !== '') {
        $validLogo = pd_validate_image_url($rawLogoUrl);
        if ($validLogo === null) {
            pd_send_json(['success' => false, 'error' => 'La fotografía/logotipo debe guardarse mediante carga de archivo y no en Base64.'], 400);
        }
        $logoUrl = $validLogo;
    }

    $coverageCityIds = is_array($body['coverageCityIds'] ?? null) ? array_values(array_unique(array_filter(array_map('strval', $body['coverageCityIds'])))) : [];
    $socialLinks = is_array($body['socialLinks'] ?? null) ? $body['socialLinks'] : [];
    if (count($socialLinks) > 3) {
        pd_send_json(['success' => false, 'error' => 'Solo puedes registrar hasta 3 redes sociales.'], 400);
    }

    $validSocials = [];
    foreach ($socialLinks as $idx => $sl) {
        if (!is_array($sl)) continue;
        $net = trim((string)($sl['networkName'] ?? ''));
        $rawUrl = trim((string)($sl['url'] ?? ''));
        if ($net === '' && $rawUrl === '') continue;
        if ($net === '') {
            pd_send_json(['success' => false, 'error' => 'Indica el nombre de cada red social.'], 400);
        }
        $cleanUrl = pd_validate_http_url($rawUrl);
        if ($cleanUrl === null) {
            pd_send_json(['success' => false, 'error' => "URL inválida para {$net}. Debe iniciar con https:// o http://."], 400);
        }
        $validSocials[] = ['networkName' => $net, 'url' => $cleanUrl, 'sortOrder' => $idx];
    }

    $profileCompleted = ($businessName !== '' && $categoryId !== '' && $originCityId !== '' && $phone !== '') ? 1 : 0;

    $pdo->beginTransaction();
    try {
        $pdo->prepare("
            UPDATE pd_providers
            SET business_name = ?, category_id = ?, category_name = ?, contact_person = ?, phone = ?, email = ?,
                logo_url = ?, description = ?, origin_city_id = ?, origin_city_name = ?,
                profile_completed = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ")->execute([
            $businessName, $categoryId ?: null, $categoryName ?: null, $contactPerson, $phone, $email,
            $logoUrl ?: null, $description, $originCityId ?: null, $originCityName ?: null,
            $profileCompleted, $providerId
        ]);

        // Reemplazar ciudades de cobertura
        $pdo->prepare("DELETE FROM pd_provider_coverage_cities WHERE provider_id = ?")->execute([$providerId]);
        if (count($coverageCityIds) > 0) {
            $insCov = $pdo->prepare("INSERT INTO pd_provider_coverage_cities (provider_id, city_id, city_name) VALUES (?, ?, ?)");
            $findCity = $pdo->prepare("SELECT id, name FROM pd_cities WHERE id = ? LIMIT 1");
            foreach ($coverageCityIds as $cid) {
                $findCity->execute([$cid]);
                $cRow = $findCity->fetch();
                if ($cRow) {
                    $insCov->execute([$providerId, $cRow['id'], $cRow['name']]);
                }
            }
        }

        // Reemplazar redes sociales (máx 3)
        $pdo->prepare("DELETE FROM pd_provider_social_links WHERE provider_id = ?")->execute([$providerId]);
        if (count($validSocials) > 0) {
            $insSoc = $pdo->prepare("INSERT INTO pd_provider_social_links (id, provider_id, network_name, url, sort_order) VALUES (?, ?, ?, ?, ?)");
            foreach ($validSocials as $vs) {
                $insSoc->execute([pd_uuid('soc'), $providerId, $vs['networkName'], $vs['url'], $vs['sortOrder']]);
            }
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        pd_send_json(['success' => false, 'error' => 'Error al guardar el perfil del proveedor.'], 500);
    }
}

if ($method === 'GET') {
    if ($action === 'public_catalogs') {
        $cats = $pdo->query("SELECT id, name, slug, description, sort_order, is_active FROM pd_categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC")->fetchAll();
        $cities = $pdo->query("SELECT id, name, region, country, is_active FROM pd_cities WHERE is_active = 1 ORDER BY name ASC")->fetchAll();
        pd_send_json(['success' => true, 'categories' => $cats, 'cities' => $cities]);
    }

    if ($action === 'public_directory') {
        $originCityId = trim((string)($_GET['origin_city_id'] ?? ''));
        $coverageCityId = trim((string)($_GET['coverage_city_id'] ?? ''));
        $categoryId = trim((string)($_GET['category_id'] ?? ''));
        $search = trim((string)($_GET['search'] ?? ''));
        $sortBy = $_GET['sort_by'] ?? 'business_name';
        $sortDir = strtoupper($_GET['sort_dir'] ?? 'ASC') === 'DESC' ? 'DESC' : 'ASC';
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(100, max(1, (int)($_GET['limit'] ?? 24)));

        $normText = function (string $val): string {
            $map = [
                'Á' => 'a', 'À' => 'a', 'Ä' => 'a', 'Â' => 'a', 'á' => 'a', 'à' => 'a', 'ä' => 'a', 'â' => 'a',
                'É' => 'e', 'È' => 'e', 'Ë' => 'e', 'Ê' => 'e', 'é' => 'e', 'è' => 'e', 'ë' => 'e', 'ê' => 'e',
                'Í' => 'i', 'Ì' => 'i', 'Ï' => 'i', 'Î' => 'i', 'í' => 'i', 'ì' => 'i', 'ï' => 'i', 'î' => 'i',
                'Ó' => 'o', 'Ò' => 'o', 'Ö' => 'o', 'Ô' => 'o', 'ó' => 'o', 'ò' => 'o', 'ö' => 'o', 'ô' => 'o',
                'Ú' => 'u', 'Ù' => 'u', 'Ü' => 'u', 'Û' => 'u', 'ú' => 'u', 'ù' => 'u', 'ü' => 'u', 'û' => 'u',
                'Ñ' => 'n', 'ñ' => 'n',
            ];
            $replaced = strtr(trim($val), $map);
            return function_exists('mb_strtolower') ? mb_strtolower($replaced, 'UTF-8') : strtolower($replaced);
        };

        $sortMap = [
            'business_name' => 'p.business_name',
            'category_name' => 'p.category_name',
            'origin_city_name' => 'p.origin_city_name',
            'created_at' => 'p.created_at',
        ];
        $orderCol = $sortMap[$sortBy] ?? 'p.business_name';

        $where = ["p.status = 'active'", "p.is_published = 1"];
        $params = [];
        if ($originCityId !== '') {
            $where[] = 'p.origin_city_id = ?';
            $params[] = $originCityId;
        }
        if ($categoryId !== '') {
            $where[] = 'p.category_id = ?';
            $params[] = $categoryId;
        }

        $whereSql = implode(' AND ', $where);

        $catRows = $pdo->query("SELECT category_id, COUNT(*) AS c FROM pd_providers WHERE status = 'active' AND is_published = 1 AND category_id IS NOT NULL GROUP BY category_id")->fetchAll();
        $categoryCounts = [];
        $totalActive = 0;
        foreach ($catRows as $cr) {
            $categoryCounts[(string)$cr['category_id']] = (int)$cr['c'];
            $totalActive += (int)$cr['c'];
        }

        $sql = "
            SELECT p.*,
                   COALESCE(NULLIF(p.category_name, ''), c.name, '') AS resolved_category_name,
                   (SELECT COUNT(*) FROM pd_provider_packages pk WHERE pk.provider_id = p.id AND pk.is_published = 1) AS packages_count,
                   (SELECT COUNT(*) FROM pd_provider_additionals ad WHERE ad.provider_id = p.id AND ad.is_published = 1) AS additionals_count,
                   (SELECT pk2.price FROM pd_provider_packages pk2 WHERE pk2.provider_id = p.id AND pk2.is_published = 1 AND pk2.price IS NOT NULL ORDER BY pk2.price ASC LIMIT 1) AS min_price,
                   (SELECT pk3.currency FROM pd_provider_packages pk3 WHERE pk3.provider_id = p.id AND pk3.is_published = 1 AND pk3.price IS NOT NULL ORDER BY pk3.price ASC LIMIT 1) AS min_currency
            FROM pd_providers p
            LEFT JOIN pd_categories c ON c.id = p.category_id
            WHERE {$whereSql}
            ORDER BY {$orderCol} {$sortDir}
        ";
        $listStmt = $pdo->prepare($sql);
        $listStmt->execute($params);
        $rows = $listStmt->fetchAll();

        $selectedCityNorm = '';
        if ($coverageCityId !== '') {
            $cityStmt = $pdo->prepare("SELECT name FROM pd_cities WHERE id = ? LIMIT 1");
            $cityStmt->execute([$coverageCityId]);
            $cityRow = $cityStmt->fetch();
            $selectedCityNorm = $cityRow && !empty($cityRow['name'])
                ? $normText((string)$cityRow['name'])
                : $normText((string)preg_replace('/^city_/', '', $coverageCityId));
        }

        $searchNorm = $normText($search);
        $searchTokens = $searchNorm !== '' ? array_values(array_filter(preg_split('/\s+/', $searchNorm))) : [];

        $covStmt = $pdo->prepare("SELECT city_id, city_name FROM pd_provider_coverage_cities WHERE provider_id = ? ORDER BY city_name ASC");
        $filteredItems = [];
        foreach ($rows as $r) {
            $covStmt->execute([$r['id']]);
            $covs = $covStmt->fetchAll();
            $covList = array_map(fn($c) => ['id' => $c['city_id'], 'name' => $c['city_name']], $covs);
            $catName = (string)($r['resolved_category_name'] ?? $r['category_name'] ?? '');

            if ($coverageCityId !== '') {
                $matchesOrigin = ((string)($r['origin_city_id'] ?? '') === $coverageCityId)
                    || ($selectedCityNorm !== '' && $normText((string)($r['origin_city_name'] ?? '')) === $selectedCityNorm);
                $matchesCov = false;
                foreach ($covList as $cov) {
                    if ($cov['id'] === $coverageCityId || ($selectedCityNorm !== '' && $normText((string)$cov['name']) === $selectedCityNorm)) {
                        $matchesCov = true;
                        break;
                    }
                }
                if (!$matchesOrigin && !$matchesCov) {
                    continue;
                }
            }

            if (count($searchTokens) > 0) {
                $covNames = implode(' ', array_map(fn($c) => $c['name'], $covList));
                $haystack = $normText(
                    ((string)($r['business_name'] ?? '')) . ' ' .
                    $catName . ' ' .
                    ((string)($r['origin_city_name'] ?? '')) . ' ' .
                    $covNames . ' ' .
                    ((string)($r['description'] ?? ''))
                );
                $allMatched = true;
                foreach ($searchTokens as $tk) {
                    if (strpos($haystack, $tk) === false) {
                        $allMatched = false;
                        break;
                    }
                }
                if (!$allMatched) {
                    continue;
                }
            }

            $filteredItems[] = [
                'id' => $r['id'],
                'businessName' => $r['business_name'],
                'categoryId' => $r['category_id'] ?? '',
                'categoryName' => $catName,
                'contactPerson' => $r['contact_person'] ?? '',
                'phone' => $r['phone'] ?? '',
                'email' => $r['email'] ?? '',
                'logoUrl' => $r['logo_url'] ?? '',
                'description' => $r['description'] ?? '',
                'originCityId' => $r['origin_city_id'] ?? '',
                'originCityName' => $r['origin_city_name'] ?? '',
                'coverageCities' => $covList,
                'packagesCount' => (int)$r['packages_count'],
                'additionalsCount' => (int)$r['additionals_count'],
                'minPrice' => $r['min_price'] !== null ? (float)$r['min_price'] : null,
                'minCurrency' => $r['min_currency'] ?: 'PEN',
            ];
        }

        $total = count($filteredItems);
        $totalPages = max(1, (int)ceil($total / $limit));
        $safePage = min($page, $totalPages);
        $offset = ($safePage - 1) * $limit;
        $items = array_slice($filteredItems, $offset, $limit);

        pd_send_json([
            'success' => true,
            'providers' => $items,
            'categoryCounts' => $categoryCounts,
            'totalActive' => $totalActive,
            'pagination' => [
                'total' => $total,
                'page' => $safePage,
                'limit' => $limit,
                'totalPages' => $totalPages,
            ]
        ]);
    }

    if ($action === 'public_provider_detail') {
        $id = trim((string)($_GET['id'] ?? ''));
        if ($id === '') pd_send_json(['success' => false, 'error' => 'ID requerido.'], 400);
        $provider = pd_load_full_provider($pdo, $id);
        if (!$provider || $provider['status'] !== 'active' || !$provider['isPublished']) {
            pd_send_json(['success' => false, 'error' => 'Proveedor no disponible.'], 404);
        }
        $provider['accountId'] = null;
        $provider['accountUsername'] = '';
        $provider['invitationCode'] = null;
        $provider['packages'] = array_values(array_filter($provider['packages'] ?? [], fn($pk) => !empty($pk['isPublished'])));
        $provider['additionals'] = array_values(array_filter($provider['additionals'] ?? [], fn($ad) => !empty($ad['isPublished'])));
        pd_send_json(['success' => true, 'provider' => $provider]);
    }

    // ==================== RUTAS EXCLUSIVAS DE PROVEEDOR ====================
    if ($action === 'provider_dashboard' || $action === 'provider_profile') {
        $sess = pd_require_role($pdo, 'provider');
        $provider = pd_load_full_provider($pdo, $sess['providerId']);
        if (!$provider) pd_send_json(['success' => false, 'error' => 'Perfil no encontrado.'], 404);
        pd_send_json(['success' => true, 'provider' => $provider]);
    }

    if ($action === 'provider_packages') {
        $sess = pd_require_role($pdo, 'provider');
        $provider = pd_load_full_provider($pdo, $sess['providerId']);
        pd_send_json(['success' => true, 'packages' => $provider['packages'] ?? []]);
    }

    if ($action === 'provider_additionals') {
        $sess = pd_require_role($pdo, 'provider');
        $provider = pd_load_full_provider($pdo, $sess['providerId']);
        pd_send_json(['success' => true, 'additionals' => $provider['additionals'] ?? []]);
    }

    if ($action === 'provider_invitation_share') {
        $sess = pd_require_role($pdo, 'provider');
        $stmt = $pdo->prepare("
            SELECT i.id, i.token, i.code, i.max_uses, i.used_count, i.status, i.expires_at
            FROM pd_provider_accounts a
            JOIN pd_invitations i ON i.id = a.invitation_id
            WHERE a.id = ? LIMIT 1
        ");
        $stmt->execute([$sess['accountId']]);
        $inv = $stmt->fetch();
        if (!$inv) {
            pd_send_json(['success' => true, 'invitationShare' => null]);
        }
        $remaining = max(0, (int)$inv['max_uses'] - (int)$inv['used_count']);
        pd_send_json([
            'success' => true,
            'invitationShare' => [
                'code' => $inv['code'],
                'token' => $inv['token'],
                'maxUses' => (int)$inv['max_uses'],
                'usedCount' => (int)$inv['used_count'],
                'remainingUses' => $remaining,
                'status' => ($inv['status'] === 'active' && $remaining === 0) ? 'exhausted' : $inv['status'],
            ]
        ]);
    }

    // ==================== RUTAS EXCLUSIVAS DE ADMINISTRADOR ====================
    if ($action === 'admin_stats') {
        pd_require_role($pdo, 'admin');
        $totalProviders = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_providers")->fetch()['c'] ?? 0);
        $activeProviders = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_providers WHERE status = 'active'")->fetch()['c'] ?? 0);
        $pendingProviders = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_providers WHERE status = 'pending'")->fetch()['c'] ?? 0);
        $suspendedProviders = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_providers WHERE status = 'suspended'")->fetch()['c'] ?? 0);
        $totalCategories = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_categories WHERE is_active = 1")->fetch()['c'] ?? 0);
        $totalPackages = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_provider_packages")->fetch()['c'] ?? 0);
        $activeInvitations = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_invitations WHERE status = 'active' AND used_count < max_uses")->fetch()['c'] ?? 0);
        $exhaustedInvitations = (int)($pdo->query("SELECT COUNT(*) AS c FROM pd_invitations WHERE status = 'exhausted' OR used_count >= max_uses")->fetch()['c'] ?? 0);

        pd_send_json([
            'success' => true,
            'stats' => [
                'totalProviders' => $totalProviders,
                'activeProviders' => $activeProviders,
                'pendingProviders' => $pendingProviders,
                'suspendedProviders' => $suspendedProviders,
                'totalCategories' => $totalCategories,
                'totalPackages' => $totalPackages,
                'activeInvitations' => $activeInvitations,
                'exhaustedInvitations' => $exhaustedInvitations,
            ]
        ]);
    }

    if ($action === 'admin_list_providers') {
        pd_require_role($pdo, 'admin');
        $originCityId = trim((string)($_GET['origin_city_id'] ?? ''));
        $coverageCityId = trim((string)($_GET['coverage_city_id'] ?? ''));
        $categoryId = trim((string)($_GET['category_id'] ?? ''));
        $status = trim((string)($_GET['status'] ?? ''));
        $search = trim((string)($_GET['search'] ?? ''));
        $sortBy = $_GET['sort_by'] ?? 'created_at';
        $sortDir = strtoupper($_GET['sort_dir'] ?? 'DESC') === 'ASC' ? 'ASC' : 'DESC';
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(100, max(1, (int)($_GET['limit'] ?? 12)));

        $normText = function (string $val): string {
            $map = [
                'Á' => 'a', 'À' => 'a', 'Ä' => 'a', 'Â' => 'a', 'á' => 'a', 'à' => 'a', 'ä' => 'a', 'â' => 'a',
                'É' => 'e', 'È' => 'e', 'Ë' => 'e', 'Ê' => 'e', 'é' => 'e', 'è' => 'e', 'ë' => 'e', 'ê' => 'e',
                'Í' => 'i', 'Ì' => 'i', 'Ï' => 'i', 'Î' => 'i', 'í' => 'i', 'ì' => 'i', 'ï' => 'i', 'î' => 'i',
                'Ó' => 'o', 'Ò' => 'o', 'Ö' => 'o', 'Ô' => 'o', 'ó' => 'o', 'ò' => 'o', 'ö' => 'o', 'ô' => 'o',
                'Ú' => 'u', 'Ù' => 'u', 'Ü' => 'u', 'Û' => 'u', 'ú' => 'u', 'ù' => 'u', 'ü' => 'u', 'û' => 'u',
                'Ñ' => 'n', 'ñ' => 'n',
            ];
            $replaced = strtr(trim($val), $map);
            return function_exists('mb_strtolower') ? mb_strtolower($replaced, 'UTF-8') : strtolower($replaced);
        };

        $sortMap = [
            'business_name' => 'p.business_name',
            'category_name' => 'p.category_name',
            'origin_city_name' => 'p.origin_city_name',
            'status' => 'p.status',
            'created_at' => 'p.created_at',
        ];
        $orderCol = $sortMap[$sortBy] ?? 'p.created_at';

        $where = ['1=1'];
        $params = [];
        if ($originCityId !== '') {
            $where[] = 'p.origin_city_id = ?';
            $params[] = $originCityId;
        }
        if ($categoryId !== '') {
            $where[] = 'p.category_id = ?';
            $params[] = $categoryId;
        }
        if ($status !== '') {
            $where[] = 'p.status = ?';
            $params[] = $status;
        }

        $whereSql = implode(' AND ', $where);
        $sql = "
            SELECT p.*, a.username AS account_username,
                   COALESCE(NULLIF(p.category_name, ''), c.name, '') AS resolved_category_name,
                   (SELECT COUNT(*) FROM pd_provider_packages pk WHERE pk.provider_id = p.id) AS packages_count,
                   (SELECT COUNT(*) FROM pd_provider_additionals ad WHERE ad.provider_id = p.id) AS additionals_count,
                   (SELECT pk2.price FROM pd_provider_packages pk2 WHERE pk2.provider_id = p.id AND pk2.price IS NOT NULL ORDER BY pk2.price ASC LIMIT 1) AS min_price,
                   (SELECT pk3.currency FROM pd_provider_packages pk3 WHERE pk3.provider_id = p.id AND pk3.price IS NOT NULL ORDER BY pk3.price ASC LIMIT 1) AS min_currency
            FROM pd_providers p
            LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
            LEFT JOIN pd_categories c ON c.id = p.category_id
            WHERE {$whereSql}
            ORDER BY {$orderCol} {$sortDir}
        ";
        $listStmt = $pdo->prepare($sql);
        $listStmt->execute($params);
        $rows = $listStmt->fetchAll();

        $selectedCityNorm = '';
        if ($coverageCityId !== '') {
            $cityStmt = $pdo->prepare("SELECT name FROM pd_cities WHERE id = ? LIMIT 1");
            $cityStmt->execute([$coverageCityId]);
            $cityRow = $cityStmt->fetch();
            $selectedCityNorm = $cityRow && !empty($cityRow['name'])
                ? $normText((string)$cityRow['name'])
                : $normText((string)preg_replace('/^city_/', '', $coverageCityId));
        }

        $searchNorm = $normText($search);
        $searchTokens = $searchNorm !== '' ? array_values(array_filter(preg_split('/\s+/', $searchNorm))) : [];

        $covStmt = $pdo->prepare("SELECT city_id, city_name FROM pd_provider_coverage_cities WHERE provider_id = ? ORDER BY city_name ASC");
        $filteredItems = [];
        foreach ($rows as $r) {
            $covStmt->execute([$r['id']]);
            $covs = $covStmt->fetchAll();
            $covList = array_map(fn($c) => ['id' => $c['city_id'], 'name' => $c['city_name']], $covs);
            $catName = (string)($r['resolved_category_name'] ?? $r['category_name'] ?? '');

            if ($coverageCityId !== '') {
                $matchesOrigin = ((string)($r['origin_city_id'] ?? '') === $coverageCityId)
                    || ($selectedCityNorm !== '' && $normText((string)($r['origin_city_name'] ?? '')) === $selectedCityNorm);
                $matchesCov = false;
                foreach ($covList as $cov) {
                    if ($cov['id'] === $coverageCityId || ($selectedCityNorm !== '' && $normText((string)$cov['name']) === $selectedCityNorm)) {
                        $matchesCov = true;
                        break;
                    }
                }
                if (!$matchesOrigin && !$matchesCov) {
                    continue;
                }
            }

            if (count($searchTokens) > 0) {
                $covNames = implode(' ', array_map(fn($c) => $c['name'], $covList));
                $haystack = $normText(
                    ((string)($r['business_name'] ?? '')) . ' ' .
                    $catName . ' ' .
                    ((string)($r['contact_person'] ?? '')) . ' ' .
                    ((string)($r['origin_city_name'] ?? '')) . ' ' .
                    $covNames . ' ' .
                    ((string)($r['description'] ?? ''))
                );
                $allMatched = true;
                foreach ($searchTokens as $tk) {
                    if (strpos($haystack, $tk) === false) {
                        $allMatched = false;
                        break;
                    }
                }
                if (!$allMatched) {
                    continue;
                }
            }

            $filteredItems[] = [
                'id' => $r['id'],
                'accountId' => $r['account_id'] ?: null,
                'accountUsername' => $r['account_username'] ?? '',
                'businessName' => $r['business_name'],
                'categoryId' => $r['category_id'] ?? '',
                'categoryName' => $catName,
                'contactPerson' => $r['contact_person'] ?? '',
                'phone' => $r['phone'] ?? '',
                'email' => $r['email'] ?? '',
                'logoUrl' => $r['logo_url'] ?? '',
                'originCityId' => $r['origin_city_id'] ?? '',
                'originCityName' => $r['origin_city_name'] ?? '',
                'coverageCities' => $covList,
                'status' => $r['status'],
                'isPublished' => (bool)$r['is_published'],
                'packagesCount' => (int)$r['packages_count'],
                'additionalsCount' => (int)$r['additionals_count'],
                'minPrice' => $r['min_price'] !== null ? (float)$r['min_price'] : null,
                'minCurrency' => $r['min_currency'] ?: 'PEN',
                'createdAt' => $r['created_at'],
            ];
        }

        $total = count($filteredItems);
        $totalPages = max(1, (int)ceil($total / $limit));
        $safePage = min($page, $totalPages);
        $offset = ($safePage - 1) * $limit;
        $items = array_slice($filteredItems, $offset, $limit);

        pd_send_json([
            'success' => true,
            'providers' => $items,
            'pagination' => [
                'total' => $total,
                'page' => $safePage,
                'limit' => $limit,
                'totalPages' => $totalPages,
            ]
        ]);
    }

    if ($action === 'admin_get_provider') {
        pd_require_role($pdo, 'admin');
        $id = trim((string)($_GET['id'] ?? ''));
        if ($id === '') pd_send_json(['success' => false, 'error' => 'ID requerido.'], 400);
        $provider = pd_load_full_provider($pdo, $id);
        if (!$provider) pd_send_json(['success' => false, 'error' => 'Proveedor no encontrado.'], 404);
        pd_send_json(['success' => true, 'provider' => $provider]);
    }

    if ($action === 'admin_catalogs') {
        pd_require_role($pdo, 'admin');
        $cats = $pdo->query("
            SELECT c.*, (SELECT COUNT(*) FROM pd_providers p WHERE p.category_id = c.id) AS providers_count
            FROM pd_categories c ORDER BY c.sort_order ASC, c.name ASC
        ")->fetchAll();
        $cities = $pdo->query("SELECT * FROM pd_cities WHERE is_active = 1 ORDER BY name ASC")->fetchAll();
        pd_send_json(['success' => true, 'categories' => $cats, 'cities' => $cities]);
    }

    if ($action === 'admin_list_invitations') {
        pd_require_role($pdo, 'admin');
        $invs = $pdo->query("SELECT * FROM pd_invitations ORDER BY created_at DESC")->fetchAll();
        $provStmt = $pdo->prepare("
            SELECT p.id, p.business_name, p.email, p.status, p.created_at, a.username
            FROM pd_providers p
            LEFT JOIN pd_provider_accounts a ON a.id = p.account_id
            WHERE p.created_via_invitation_id = ?
            ORDER BY p.created_at ASC
        ");
        $now = gmdate('Y-m-d H:i:s');
        $result = [];
        foreach ($invs as $inv) {
            $effStatus = $inv['status'];
            if ($effStatus === 'active' && !empty($inv['expires_at']) && $inv['expires_at'] <= $now) {
                $effStatus = 'expired';
            } elseif ($effStatus === 'active' && (int)$inv['used_count'] >= (int)$inv['max_uses']) {
                $effStatus = 'exhausted';
            }
            $provStmt->execute([$inv['id']]);
            $registeredProviders = $provStmt->fetchAll();
            $result[] = [
                'id' => $inv['id'],
                'token' => $inv['token'],
                'code' => $inv['code'],
                'maxUses' => (int)$inv['max_uses'],
                'usedCount' => (int)$inv['used_count'],
                'remainingUses' => max(0, (int)$inv['max_uses'] - (int)$inv['used_count']),
                'status' => $effStatus,
                'notes' => $inv['notes'] ?? '',
                'expiresAt' => $inv['expires_at'],
                'revokedAt' => $inv['revoked_at'],
                'createdAt' => $inv['created_at'],
                'registeredProviders' => $registeredProviders,
            ];
        }
        pd_send_json(['success' => true, 'invitations' => $result]);
    }

    pd_send_json(['success' => false, 'error' => 'Acción GET no reconocida.'], 400);
}

if ($method === 'POST') {
    pd_require_csrf_on_cookie_mutation();
    $body = pd_get_body();
    $action = $body['action'] ?? $action;

    // ==================== MUTACIONES DE PROVEEDOR ====================
    if ($action === 'provider_save_profile') {
        $sess = pd_require_role($pdo, 'provider');
        // El proveedor solo edita su propio registro (nunca acepta provider_id del cliente)
        pd_save_profile_fields($pdo, $sess['providerId'], $body);
        if (isset($body['isPublished'])) {
            $pub = !empty($body['isPublished']) ? 1 : 0;
            $pdo->prepare("UPDATE pd_providers SET is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
                ->execute([$pub, $sess['providerId']]);
        }
        pd_log_activity($pdo, 'provider', $sess['accountId'], 'provider_profile_updated', [], null, $sess['providerId']);
        $updated = pd_load_full_provider($pdo, $sess['providerId']);
        pd_send_json(['success' => true, 'provider' => $updated, 'message' => 'Perfil actualizado correctamente.']);
    }

    if ($action === 'provider_save_package') {
        $sess = pd_require_role($pdo, 'provider');
        $providerId = $sess['providerId'];
        $pkgId = trim((string)($body['id'] ?? ''));
        $name = trim((string)($body['name'] ?? ''));
        if (mb_strlen($name) < 2) {
            pd_send_json(['success' => false, 'error' => 'El nombre del paquete es obligatorio.'], 400);
        }
        $description = trim((string)($body['description'] ?? ''));
        $rawPhoto = trim((string)($body['photoUrl'] ?? ''));
        $photoUrl = null;
        if ($rawPhoto !== '') {
            $photoUrl = pd_validate_image_url($rawPhoto);
            if ($photoUrl === null) pd_send_json(['success' => false, 'error' => 'Imagen de paquete no válida (no usar Base64).'], 400);
        }
        $price = null;
        if (isset($body['price']) && $body['price'] !== '' && $body['price'] !== null) {
            if (!is_numeric($body['price']) || (float)$body['price'] < 0) {
                pd_send_json(['success' => false, 'error' => 'El precio debe ser un monto válido mayor o igual a cero.'], 400);
            }
            $price = round((float)$body['price'], 2);
        }
        $currency = strtoupper(trim((string)($body['currency'] ?? 'PEN')));
        if (!in_array($currency, ['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'], true)) $currency = 'PEN';
        $included = is_array($body['includedServices'] ?? null)
            ? array_values(array_filter(array_map(fn($x) => trim((string)$x), $body['includedServices']), fn($x) => $x !== ''))
            : [];
        $conditions = trim((string)($body['conditions'] ?? ''));
        $isPublished = array_key_exists('isPublished', $body) ? (!empty($body['isPublished']) ? 1 : 0) : 1;

        if ($pkgId !== '') {
            // Verificar pertenencia estricta al proveedor autenticado
            $own = $pdo->prepare("SELECT id FROM pd_provider_packages WHERE id = ? AND provider_id = ? LIMIT 1");
            $own->execute([$pkgId, $providerId]);
            if (!$own->fetch()) {
                pd_send_json(['success' => false, 'error' => 'No tienes permiso para modificar este paquete.'], 403);
            }
            $pdo->prepare("
                UPDATE pd_provider_packages
                SET name = ?, description = ?, photo_url = ?, price = ?, currency = ?, included_services_json = ?, conditions = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND provider_id = ?
            ")->execute([$name, $description, $photoUrl, $price, $currency, json_encode($included, JSON_UNESCAPED_UNICODE), $conditions, $isPublished, $pkgId, $providerId]);
        } else {
            $pkgId = pd_uuid('pkg');
            $maxOrder = (int)($pdo->prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_packages WHERE provider_id = ?")
                ->execute([$providerId]) ? 0 : 0);
            $ordStmt = $pdo->prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_packages WHERE provider_id = ?");
            $ordStmt->execute([$providerId]);
            $nextOrder = (int)($ordStmt->fetch()['m'] ?? 0) + 1;
            $pdo->prepare("
                INSERT INTO pd_provider_packages (id, provider_id, name, description, photo_url, price, currency, included_services_json, conditions, sort_order, is_published)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ")->execute([$pkgId, $providerId, $name, $description, $photoUrl, $price, $currency, json_encode($included, JSON_UNESCAPED_UNICODE), $conditions, $nextOrder, $isPublished]);
        }
        $provider = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'packages' => $provider['packages'] ?? []]);
    }

    if ($action === 'provider_reorder_packages') {
        $sess = pd_require_role($pdo, 'provider');
        $providerId = $sess['providerId'];
        $orderedIds = is_array($body['orderedIds'] ?? null) ? $body['orderedIds'] : [];
        $upd = $pdo->prepare("UPDATE pd_provider_packages SET sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND provider_id = ?");
        foreach ($orderedIds as $idx => $id) {
            $upd->execute([$idx + 1, (string)$id, $providerId]);
        }
        $provider = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'packages' => $provider['packages'] ?? []]);
    }

    if ($action === 'provider_delete_package') {
        $sess = pd_require_role($pdo, 'provider');
        $pkgId = trim((string)($body['id'] ?? ''));
        $stmt = $pdo->prepare("DELETE FROM pd_provider_packages WHERE id = ? AND provider_id = ?");
        $stmt->execute([$pkgId, $sess['providerId']]);
        if ($stmt->rowCount() === 0) {
            pd_send_json(['success' => false, 'error' => 'Paquete no encontrado o sin permisos.'], 403);
        }
        $provider = pd_load_full_provider($pdo, $sess['providerId']);
        pd_send_json(['success' => true, 'packages' => $provider['packages'] ?? []]);
    }

    if ($action === 'provider_save_additional') {
        $sess = pd_require_role($pdo, 'provider');
        $providerId = $sess['providerId'];
        $addId = trim((string)($body['id'] ?? ''));
        $name = trim((string)($body['name'] ?? ''));
        if (mb_strlen($name) < 2) {
            pd_send_json(['success' => false, 'error' => 'El nombre del servicio adicional es obligatorio.'], 400);
        }
        $description = trim((string)($body['description'] ?? ''));
        $rawPhoto = trim((string)($body['photoUrl'] ?? ''));
        $photoUrl = null;
        if ($rawPhoto !== '') {
            $photoUrl = pd_validate_image_url($rawPhoto);
            if ($photoUrl === null) pd_send_json(['success' => false, 'error' => 'Imagen no válida (no usar Base64).'], 400);
        }
        $price = null;
        if (isset($body['price']) && $body['price'] !== '' && $body['price'] !== null) {
            if (!is_numeric($body['price']) || (float)$body['price'] < 0) {
                pd_send_json(['success' => false, 'error' => 'El precio debe ser válido (>= 0).'], 400);
            }
            $price = round((float)$body['price'], 2);
        }
        $currency = strtoupper(trim((string)($body['currency'] ?? 'PEN')));
        if (!in_array($currency, ['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'], true)) $currency = 'PEN';
        $isPublished = array_key_exists('isPublished', $body) ? (!empty($body['isPublished']) ? 1 : 0) : 1;

        if ($addId !== '') {
            $own = $pdo->prepare("SELECT id FROM pd_provider_additionals WHERE id = ? AND provider_id = ? LIMIT 1");
            $own->execute([$addId, $providerId]);
            if (!$own->fetch()) {
                pd_send_json(['success' => false, 'error' => 'No tienes permiso para modificar este servicio adicional.'], 403);
            }
            $pdo->prepare("
                UPDATE pd_provider_additionals
                SET name = ?, description = ?, price = ?, currency = ?, photo_url = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND provider_id = ?
            ")->execute([$name, $description, $price, $currency, $photoUrl, $isPublished, $addId, $providerId]);
        } else {
            $addId = pd_uuid('add');
            $ordStmt = $pdo->prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_additionals WHERE provider_id = ?");
            $ordStmt->execute([$providerId]);
            $nextOrder = (int)($ordStmt->fetch()['m'] ?? 0) + 1;
            $pdo->prepare("
                INSERT INTO pd_provider_additionals (id, provider_id, name, description, price, currency, photo_url, sort_order, is_published)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ")->execute([$addId, $providerId, $name, $description, $price, $currency, $photoUrl, $nextOrder, $isPublished]);
        }
        $provider = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'additionals' => $provider['additionals'] ?? []]);
    }

    if ($action === 'provider_delete_additional') {
        $sess = pd_require_role($pdo, 'provider');
        $addId = trim((string)($body['id'] ?? ''));
        $stmt = $pdo->prepare("DELETE FROM pd_provider_additionals WHERE id = ? AND provider_id = ?");
        $stmt->execute([$addId, $sess['providerId']]);
        if ($stmt->rowCount() === 0) {
            pd_send_json(['success' => false, 'error' => 'Adicional no encontrado o sin permisos.'], 403);
        }
        $provider = pd_load_full_provider($pdo, $sess['providerId']);
        pd_send_json(['success' => true, 'additionals' => $provider['additionals'] ?? []]);
    }

    if ($action === 'provider_create_ally_invitation') {
        $sess = pd_require_role($pdo, 'provider');
        $token = bin2hex(random_bytes(24));
        $code = 'CSV-' . strtoupper(bin2hex(random_bytes(3)));
        $invId = pd_uuid('inv');
        $notes = 'Invitación de aliado generada por ' . ($sess['businessName'] ?: ($sess['username'] ?: $sess['providerId']));

        $pdo->prepare("
            INSERT INTO pd_invitations (id, token, code, max_uses, used_count, status, created_by_admin_id, notes, expires_at)
            VALUES (?, ?, ?, 3, 0, 'active', NULL, ?, NULL)
        ")->execute([$invId, $token, $code, $notes]);

        pd_log_activity($pdo, 'provider', $sess['accountId'] ?: $sess['providerId'], 'ally_invitation_created', ['code' => $code], $invId, $sess['providerId']);
        pd_send_json([
            'success' => true,
            'invitationShare' => [
                'code' => $code,
                'token' => $token,
                'maxUses' => 3,
                'usedCount' => 0,
                'remainingUses' => 3,
                'status' => 'active',
            ],
        ], 201);
    }

    // ==================== MUTACIONES DE ADMINISTRADOR ====================
    if ($action === 'admin_create_provider') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = pd_uuid('prov');
        $businessName = trim((string)($body['businessName'] ?? ''));
        if (mb_strlen($businessName) < 2) {
            pd_send_json(['success' => false, 'error' => 'El nombre del proveedor es obligatorio.'], 400);
        }
        $status = in_array($body['status'] ?? 'active', ['pending', 'active', 'suspended', 'inactive'], true) ? $body['status'] : 'active';
        $pdo->prepare("INSERT INTO pd_providers (id, business_name, status, is_published) VALUES (?, ?, ?, ?)")
            ->execute([$providerId, $businessName, $status, $status === 'active' ? 1 : 0]);
        pd_save_profile_fields($pdo, $providerId, $body);
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_created_provider', ['businessName' => $businessName], null, $providerId);
        $created = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'provider' => $created], 201);
    }

    if ($action === 'admin_update_provider') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['id'] ?? ''));
        if ($providerId === '') pd_send_json(['success' => false, 'error' => 'ID de proveedor requerido.'], 400);
        $exists = $pdo->prepare("SELECT id FROM pd_providers WHERE id = ? LIMIT 1");
        $exists->execute([$providerId]);
        if (!$exists->fetch()) pd_send_json(['success' => false, 'error' => 'Proveedor no encontrado.'], 404);
        pd_save_profile_fields($pdo, $providerId, $body);
        if (isset($body['status']) && in_array($body['status'], ['pending', 'active', 'suspended', 'inactive'], true)) {
            $pdo->prepare("UPDATE pd_providers SET status = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
                ->execute([$body['status'], $body['status'] === 'active' ? 1 : 0, $providerId]);
        }
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_updated_provider', [], null, $providerId);
        $updated = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'provider' => $updated]);
    }

    if ($action === 'admin_set_provider_status') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['id'] ?? ''));
        $status = trim((string)($body['status'] ?? ''));
        if (!in_array($status, ['pending', 'active', 'suspended', 'inactive'], true)) {
            pd_send_json(['success' => false, 'error' => 'Estado no válido.'], 400);
        }
        $pdo->prepare("UPDATE pd_providers SET status = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
            ->execute([$status, $status === 'active' ? 1 : 0, $providerId]);
        // Sincronizar estado de cuenta si aplica
        $accRow = $pdo->prepare("SELECT account_id FROM pd_providers WHERE id = ? LIMIT 1");
        $accRow->execute([$providerId]);
        $r = $accRow->fetch();
        if ($r && !empty($r['account_id'])) {
            $accStatus = ($status === 'suspended') ? 'suspended' : 'active';
            $pdo->prepare("UPDATE pd_provider_accounts SET status = ? WHERE id = ?")->execute([$accStatus, $r['account_id']]);
        }
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_changed_status', ['status' => $status], null, $providerId);
        pd_send_json(['success' => true]);
    }

    if ($action === 'admin_delete_provider') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['id'] ?? ''));
        $rowStmt = $pdo->prepare("SELECT account_id, business_name FROM pd_providers WHERE id = ? LIMIT 1");
        $rowStmt->execute([$providerId]);
        $prov = $rowStmt->fetch();
        if (!$prov) pd_send_json(['success' => false, 'error' => 'Proveedor no encontrado.'], 404);

        $pdo->beginTransaction();
        try {
            $pdo->prepare("DELETE FROM pd_provider_coverage_cities WHERE provider_id = ?")->execute([$providerId]);
            $pdo->prepare("DELETE FROM pd_provider_social_links WHERE provider_id = ?")->execute([$providerId]);
            $pdo->prepare("DELETE FROM pd_provider_packages WHERE provider_id = ?")->execute([$providerId]);
            $pdo->prepare("DELETE FROM pd_provider_additionals WHERE provider_id = ?")->execute([$providerId]);
            $pdo->prepare("DELETE FROM pd_providers WHERE id = ?")->execute([$providerId]);
            if (!empty($prov['account_id'])) {
                $pdo->prepare("DELETE FROM pd_sessions WHERE subject_id = ? AND subject_type = 'provider'")->execute([$prov['account_id']]);
                $pdo->prepare("DELETE FROM pd_provider_accounts WHERE id = ?")->execute([$prov['account_id']]);
            }
            $pdo->commit();
            pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_deleted_provider', ['businessName' => $prov['business_name']], null, $providerId);
            pd_send_json(['success' => true]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            pd_send_json(['success' => false, 'error' => 'No se pudo eliminar el perfil.'], 500);
        }
    }

    if ($action === 'admin_create_invitation') {
        $sess = pd_require_role($pdo, 'admin');
        $notes = trim((string)($body['notes'] ?? ''));
        $token = bin2hex(random_bytes(24));
        $code = 'CSV-' . strtoupper(bin2hex(random_bytes(3)));
        $invId = pd_uuid('inv');
        $expiresAt = null;
        if (!empty($body['expiresInDays']) && is_numeric($body['expiresInDays']) && (int)$body['expiresInDays'] > 0) {
            $expiresAt = gmdate('Y-m-d H:i:s', time() + ((int)$body['expiresInDays'] * 86400));
        }

        $pdo->prepare("
            INSERT INTO pd_invitations (id, token, code, max_uses, used_count, status, created_by_admin_id, notes, expires_at)
            VALUES (?, ?, ?, 3, 0, 'active', ?, ?, ?)
        ")->execute([$invId, $token, $code, $sess['adminId'], $notes, $expiresAt]);

        pd_log_activity($pdo, 'admin', $sess['adminId'], 'invitation_created', ['code' => $code, 'notes' => $notes], $invId);
        pd_send_json([
            'success' => true,
            'invitation' => [
                'id' => $invId,
                'token' => $token,
                'code' => $code,
                'maxUses' => 3,
                'usedCount' => 0,
                'remainingUses' => 3,
                'status' => 'active',
                'notes' => $notes,
                'expiresAt' => $expiresAt,
                'createdAt' => gmdate('Y-m-d H:i:s'),
                'registeredProviders' => [],
            ]
        ], 201);
    }

    if ($action === 'admin_revoke_invitation') {
        $sess = pd_require_role($pdo, 'admin');
        $invId = trim((string)($body['id'] ?? ''));
        $pdo->prepare("UPDATE pd_invitations SET status = 'revoked', revoked_at = CURRENT_TIMESTAMP WHERE id = ?")->execute([$invId]);
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'invitation_revoked', [], $invId);
        pd_send_json(['success' => true]);
    }

    if ($action === 'admin_save_category') {
        $sess = pd_require_role($pdo, 'admin');
        $id = trim((string)($body['id'] ?? ''));
        $name = trim((string)($body['name'] ?? ''));
        $description = trim((string)($body['description'] ?? ''));
        $isActive = array_key_exists('isActive', $body) ? (!empty($body['isActive']) ? 1 : 0) : 1;
        if (mb_strlen($name) < 2) pd_send_json(['success' => false, 'error' => 'Nombre de categoría obligatorio.'], 400);
        $slug = pd_slugify($name);
        if ($id !== '') {
            $pdo->prepare("UPDATE pd_categories SET name = ?, slug = ?, description = ?, is_active = ? WHERE id = ?")
                ->execute([$name, $slug, $description, $isActive, $id]);
            $pdo->prepare("UPDATE pd_providers SET category_name = ? WHERE category_id = ?")->execute([$name, $id]);
        } else {
            $id = 'cat_' . $slug . '_' . bin2hex(random_bytes(3));
            $maxOrd = (int)($pdo->query("SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_categories")->fetch()['m'] ?? 0) + 1;
            $pdo->prepare("INSERT INTO pd_categories (id, name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)")
                ->execute([$id, $name, $slug . '-' . bin2hex(random_bytes(2)), $description, $maxOrd, $isActive]);
        }
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'category_saved', ['name' => $name]);
        pd_send_json(['success' => true]);
    }

    if ($action === 'admin_add_city') {
        $sess = pd_require_role($pdo, 'admin');
        $name = trim((string)($body['name'] ?? ''));
        $region = trim((string)($body['region'] ?? ''));
        $country = trim((string)($body['country'] ?? 'Perú')) ?: 'Perú';
        if (mb_strlen($name) < 2) pd_send_json(['success' => false, 'error' => 'Nombre de ciudad obligatorio.'], 400);
        $dup = $pdo->prepare("SELECT id FROM pd_cities WHERE LOWER(name) = LOWER(?) LIMIT 1");
        $dup->execute([$name]);
        if ($dup->fetch()) pd_send_json(['success' => false, 'error' => 'Esa ciudad ya existe en el catálogo.'], 409);
        $cityId = 'city_' . pd_slugify($name) . '_' . bin2hex(random_bytes(2));
        $pdo->prepare("INSERT INTO pd_cities (id, name, region, country, is_active) VALUES (?, ?, ?, ?, 1)")
            ->execute([$cityId, $name, $region, $country]);
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'city_added', ['name' => $name]);
        pd_send_json(['success' => true, 'city' => ['id' => $cityId, 'name' => $name, 'region' => $region, 'country' => $country]]);
    }

    if ($action === 'admin_save_package') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['providerId'] ?? ''));
        if ($providerId === '') pd_send_json(['success' => false, 'error' => 'Proveedor requerido.'], 400);
        $pChk = $pdo->prepare("SELECT id FROM pd_providers WHERE id = ? LIMIT 1");
        $pChk->execute([$providerId]);
        if (!$pChk->fetch()) pd_send_json(['success' => false, 'error' => 'Proveedor no encontrado.'], 404);

        $pkgId = trim((string)($body['id'] ?? ''));
        $name = trim((string)($body['name'] ?? ''));
        if (mb_strlen($name) < 2) pd_send_json(['success' => false, 'error' => 'El nombre del paquete es obligatorio.'], 400);
        $description = trim((string)($body['description'] ?? ''));
        $rawPhoto = trim((string)($body['photoUrl'] ?? ''));
        $photoUrl = null;
        if ($rawPhoto !== '') {
            $photoUrl = pd_validate_image_url($rawPhoto);
            if ($photoUrl === null) pd_send_json(['success' => false, 'error' => 'Imagen de paquete no válida (no usar Base64).'], 400);
        }
        $price = null;
        if (isset($body['price']) && $body['price'] !== '' && $body['price'] !== null) {
            if (!is_numeric($body['price']) || (float)$body['price'] < 0) {
                pd_send_json(['success' => false, 'error' => 'El precio debe ser un monto válido mayor o igual a cero.'], 400);
            }
            $price = round((float)$body['price'], 2);
        }
        $currency = strtoupper(trim((string)($body['currency'] ?? 'PEN')));
        if (!in_array($currency, ['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'], true)) $currency = 'PEN';
        $included = is_array($body['includedServices'] ?? null)
            ? array_values(array_filter(array_map(fn($x) => trim((string)$x), $body['includedServices']), fn($x) => $x !== ''))
            : [];
        $conditions = trim((string)($body['conditions'] ?? ''));
        $isPublished = array_key_exists('isPublished', $body) ? (!empty($body['isPublished']) ? 1 : 0) : 1;

        if ($pkgId !== '') {
            $own = $pdo->prepare("SELECT id FROM pd_provider_packages WHERE id = ? AND provider_id = ? LIMIT 1");
            $own->execute([$pkgId, $providerId]);
            if (!$own->fetch()) pd_send_json(['success' => false, 'error' => 'Paquete no encontrado para este proveedor.'], 404);
            $pdo->prepare("
                UPDATE pd_provider_packages
                SET name = ?, description = ?, photo_url = ?, price = ?, currency = ?, included_services_json = ?, conditions = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND provider_id = ?
            ")->execute([$name, $description, $photoUrl, $price, $currency, json_encode($included, JSON_UNESCAPED_UNICODE), $conditions, $isPublished, $pkgId, $providerId]);
        } else {
            $pkgId = pd_uuid('pkg');
            $ordStmt = $pdo->prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_packages WHERE provider_id = ?");
            $ordStmt->execute([$providerId]);
            $nextOrder = (int)($ordStmt->fetch()['m'] ?? 0) + 1;
            $pdo->prepare("
                INSERT INTO pd_provider_packages (id, provider_id, name, description, photo_url, price, currency, included_services_json, conditions, sort_order, is_published)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ")->execute([$pkgId, $providerId, $name, $description, $photoUrl, $price, $currency, json_encode($included, JSON_UNESCAPED_UNICODE), $conditions, $nextOrder, $isPublished]);
        }
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_saved_package', ['name' => $name], null, $providerId);
        $provider = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'provider' => $provider, 'packages' => $provider['packages'] ?? []]);
    }

    if ($action === 'admin_reorder_packages') {
        pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['providerId'] ?? ''));
        $orderedIds = is_array($body['orderedIds'] ?? null) ? $body['orderedIds'] : [];
        $upd = $pdo->prepare("UPDATE pd_provider_packages SET sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND provider_id = ?");
        foreach ($orderedIds as $idx => $id) {
            $upd->execute([$idx + 1, (string)$id, $providerId]);
        }
        $provider = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'provider' => $provider, 'packages' => $provider['packages'] ?? []]);
    }

    if ($action === 'admin_delete_package') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['providerId'] ?? ''));
        $pkgId = trim((string)($body['id'] ?? ''));
        $stmt = $pdo->prepare("DELETE FROM pd_provider_packages WHERE id = ? AND provider_id = ?");
        $stmt->execute([$pkgId, $providerId]);
        if ($stmt->rowCount() === 0) pd_send_json(['success' => false, 'error' => 'Paquete no encontrado.'], 404);
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_deleted_package', ['pkgId' => $pkgId], null, $providerId);
        $provider = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'provider' => $provider, 'packages' => $provider['packages'] ?? []]);
    }

    if ($action === 'admin_save_additional') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['providerId'] ?? ''));
        if ($providerId === '') pd_send_json(['success' => false, 'error' => 'Proveedor requerido.'], 400);
        $pChk = $pdo->prepare("SELECT id FROM pd_providers WHERE id = ? LIMIT 1");
        $pChk->execute([$providerId]);
        if (!$pChk->fetch()) pd_send_json(['success' => false, 'error' => 'Proveedor no encontrado.'], 404);

        $addId = trim((string)($body['id'] ?? ''));
        $name = trim((string)($body['name'] ?? ''));
        if (mb_strlen($name) < 2) pd_send_json(['success' => false, 'error' => 'El nombre del servicio adicional es obligatorio.'], 400);
        $description = trim((string)($body['description'] ?? ''));
        $rawPhoto = trim((string)($body['photoUrl'] ?? ''));
        $photoUrl = null;
        if ($rawPhoto !== '') {
            $photoUrl = pd_validate_image_url($rawPhoto);
            if ($photoUrl === null) pd_send_json(['success' => false, 'error' => 'Imagen no válida (no usar Base64).'], 400);
        }
        $price = null;
        if (isset($body['price']) && $body['price'] !== '' && $body['price'] !== null) {
            if (!is_numeric($body['price']) || (float)$body['price'] < 0) {
                pd_send_json(['success' => false, 'error' => 'El precio debe ser válido (>= 0).'], 400);
            }
            $price = round((float)$body['price'], 2);
        }
        $currency = strtoupper(trim((string)($body['currency'] ?? 'PEN')));
        if (!in_array($currency, ['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'], true)) $currency = 'PEN';
        $isPublished = array_key_exists('isPublished', $body) ? (!empty($body['isPublished']) ? 1 : 0) : 1;

        if ($addId !== '') {
            $own = $pdo->prepare("SELECT id FROM pd_provider_additionals WHERE id = ? AND provider_id = ? LIMIT 1");
            $own->execute([$addId, $providerId]);
            if (!$own->fetch()) pd_send_json(['success' => false, 'error' => 'Servicio adicional no encontrado.'], 404);
            $pdo->prepare("
                UPDATE pd_provider_additionals
                SET name = ?, description = ?, price = ?, currency = ?, photo_url = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND provider_id = ?
            ")->execute([$name, $description, $price, $currency, $photoUrl, $isPublished, $addId, $providerId]);
        } else {
            $addId = pd_uuid('add');
            $ordStmt = $pdo->prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM pd_provider_additionals WHERE provider_id = ?");
            $ordStmt->execute([$providerId]);
            $nextOrder = (int)($ordStmt->fetch()['m'] ?? 0) + 1;
            $pdo->prepare("
                INSERT INTO pd_provider_additionals (id, provider_id, name, description, price, currency, photo_url, sort_order, is_published)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ")->execute([$addId, $providerId, $name, $description, $price, $currency, $photoUrl, $nextOrder, $isPublished]);
        }
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_saved_additional', ['name' => $name], null, $providerId);
        $provider = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'provider' => $provider, 'additionals' => $provider['additionals'] ?? []]);
    }

    if ($action === 'admin_delete_additional') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['providerId'] ?? ''));
        $addId = trim((string)($body['id'] ?? ''));
        $stmt = $pdo->prepare("DELETE FROM pd_provider_additionals WHERE id = ? AND provider_id = ?");
        $stmt->execute([$addId, $providerId]);
        if ($stmt->rowCount() === 0) pd_send_json(['success' => false, 'error' => 'Servicio adicional no encontrado.'], 404);
        pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_deleted_additional', ['addId' => $addId], null, $providerId);
        $provider = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'provider' => $provider, 'additionals' => $provider['additionals'] ?? []]);
    }

    if ($action === 'admin_set_provider_credentials') {
        $sess = pd_require_role($pdo, 'admin');
        $providerId = trim((string)($body['providerId'] ?? ''));
        $username = trim((string)($body['username'] ?? ''));
        $email = strtolower(trim((string)($body['email'] ?? '')));
        $password = (string)($body['password'] ?? '');

        if ($providerId === '') pd_send_json(['success' => false, 'error' => 'Proveedor requerido.'], 400);
        if (!preg_match('/^[a-zA-Z0-9._-]{3,40}$/', $username)) {
            pd_send_json(['success' => false, 'error' => 'El usuario debe tener entre 3 y 40 caracteres (letras, números, punto o guion).'], 400);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            pd_send_json(['success' => false, 'error' => 'Ingresa un correo electrónico válido para el acceso.'], 400);
        }

        $pStmt = $pdo->prepare("SELECT id, account_id, status, email FROM pd_providers WHERE id = ? LIMIT 1");
        $pStmt->execute([$providerId]);
        $prov = $pStmt->fetch();
        if (!$prov) pd_send_json(['success' => false, 'error' => 'Proveedor no encontrado.'], 404);

        $existingAccountId = $prov['account_id'] ?? null;
        if (!$existingAccountId && $password === '') {
            pd_send_json(['success' => false, 'error' => 'Debes definir una contraseña inicial para crear la cuenta del proveedor.'], 400);
        }
        if ($password !== '' && (strlen($password) < 8 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/\d/', $password))) {
            pd_send_json(['success' => false, 'error' => 'La contraseña debe tener mínimo 8 caracteres e incluir letras y números.'], 400);
        }

        $dupStmt = $pdo->prepare("SELECT id FROM pd_provider_accounts WHERE (LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)) AND id != ? LIMIT 1");
        $dupStmt->execute([$username, $email, $existingAccountId ?: '']);
        if ($dupStmt->fetch()) {
            pd_send_json(['success' => false, 'error' => 'Ese usuario o correo ya pertenece a otra cuenta de proveedor.'], 409);
        }

        $pdo->beginTransaction();
        try {
            $now = gmdate('Y-m-d H:i:s');
            if ($existingAccountId) {
                if ($password !== '') {
                    $hash = password_hash($password, PASSWORD_DEFAULT);
                    $pdo->prepare("UPDATE pd_provider_accounts SET username = ?, email = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
                        ->execute([$username, $email, $hash, $existingAccountId]);
                    $pdo->prepare("DELETE FROM pd_sessions WHERE subject_id = ? AND subject_type = 'provider'")->execute([$existingAccountId]);
                } else {
                    $pdo->prepare("UPDATE pd_provider_accounts SET username = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
                        ->execute([$username, $email, $existingAccountId]);
                }
            } else {
                $newAccId = pd_uuid('pacc');
                $hash = password_hash($password, PASSWORD_DEFAULT);
                $accStatus = ($prov['status'] === 'suspended') ? 'suspended' : 'active';
                $pdo->prepare("
                    INSERT INTO pd_provider_accounts (id, username, email, password_hash, invitation_id, status, accepted_terms_at, accepted_privacy_at)
                    VALUES (?, ?, ?, ?, NULL, ?, ?, ?)
                ")->execute([$newAccId, $username, $email, $hash, $accStatus, $now, $now]);
                $pdo->prepare("UPDATE pd_providers SET account_id = ?, email = COALESCE(NULLIF(email, ''), ?), updated_at = CURRENT_TIMESTAMP WHERE id = ?")
                    ->execute([$newAccId, $email, $providerId]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            pd_send_json(['success' => false, 'error' => 'No se pudieron guardar las credenciales del proveedor.'], 500);
        }

        pd_log_activity($pdo, 'admin', $sess['adminId'], 'admin_set_provider_credentials', ['username' => $username, 'passwordUpdated' => $password !== ''], null, $providerId);
        $updated = pd_load_full_provider($pdo, $providerId);
        pd_send_json(['success' => true, 'provider' => $updated, 'message' => 'Credenciales de acceso actualizadas.']);
    }

    pd_send_json(['success' => false, 'error' => 'Acción POST no reconocida.'], 400);
}

pd_send_json(['success' => false, 'error' => 'Método no permitido.'], 405);
