<?php
require_once __DIR__ . '/db.php';

$pdo = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$base = getDataDir();

if ($method === 'GET') {
    // Merge users from BOTH SQLite users table and system_users.json without ever dropping anyone
    $mergedById = [];

    $usersFile = $base . '/users/system_users.json';
    if (file_exists($usersFile)) {
        $jsonUsers = json_decode(@file_get_contents($usersFile), true) ?: [];
        if (is_array($jsonUsers)) {
            foreach ($jsonUsers as $ju) {
                if (is_array($ju) && (!empty($ju['id']) || !empty($ju['username']))) {
                    $key = $ju['id'] ?? $ju['username'];
                    $mergedById[$key] = $ju;
                }
            }
        }
    }

    $stmt = $pdo->query("SELECT * FROM users ORDER BY level ASC, created_at ASC");
    $rows = $stmt->fetchAll();
    foreach ($rows as $r) {
        $assigned = json_decode($r['assigned_wedding_ids'] ?? '[]', true) ?: [];
        $created = json_decode($r['created_wedding_ids'] ?? '[]', true) ?: [];
        $dbUser = [
            'id' => $r['id'],
            'username' => $r['username'],
            'clave' => $r['clave'],
            'level' => intval($r['level']),
            'roleTitle' => $r['role_title'],
            'assignedWeddingIds' => $assigned,
            'createdWeddingIds' => $created,
            'isSystemDefault' => (bool)$r['is_system_default'],
            'createdAt' => $r['created_at']
        ];
        $key = $dbUser['id'] ?? $dbUser['username'];
        if (isset($mergedById[$key])) {
            $jsonUser = $mergedById[$key];
            $filteredDb = array_filter($dbUser, function($v) {
                if (is_array($v)) return count($v) > 0;
                return $v !== null && $v !== '';
            });
            // Preserve non-hash clave from system_users.json if SQLite holds a bootstrap password_hash
            if (!empty($jsonUser['clave']) && !empty($filteredDb['clave']) && strpos((string)$filteredDb['clave'], '$2y$') === 0 && strpos((string)$jsonUser['clave'], '$2y$') !== 0) {
                unset($filteredDb['clave']);
            }
            $mergedById[$key] = array_merge($jsonUser, $filteredDb);
        } else {
            $mergedById[$key] = $dbUser;
        }
    }

    $users = array_values($mergedById);
    sendJson(['success' => true, 'users' => $users]);
}

if ($method === 'POST') {
    $body = getBody();
    $action = $body['action'] ?? 'save_user';

    if ($action === 'login') {
        $usernameOrClave = trim($body['username'] ?? $body['clave'] ?? '');
        $clave = trim($body['clave'] ?? '');

        $usersFile = $base . '/users/system_users.json';
        $usersList = [];
        if (file_exists($usersFile)) {
            $usersList = json_decode(file_get_contents($usersFile), true) ?: [];
        }

        foreach ($usersList as $u) {
            if ($u['clave'] === $clave || (strcasecmp($u['username'], $usernameOrClave) === 0 && $u['clave'] === $clave)) {
                sendJson(['success' => true, 'user' => $u]);
            }
        }

        // Direct check in DB
        $stmt = $pdo->prepare("SELECT * FROM users WHERE clave = ? LIMIT 1");
        $stmt->execute([$clave]);
        $row = $stmt->fetch();
        if ($row) {
            sendJson(['success' => true, 'user' => [
                'id' => $row['id'],
                'username' => $row['username'],
                'clave' => $row['clave'],
                'level' => intval($row['level']),
                'roleTitle' => $row['role_title'],
                'assignedWeddingIds' => json_decode($row['assigned_wedding_ids'] ?? '[]', true),
                'createdWeddingIds' => json_decode($row['created_wedding_ids'] ?? '[]', true),
                'isSystemDefault' => (bool)$row['is_system_default'],
            ]]);
        }

        sendJson(['success' => false, 'error' => 'Clave de acceso incorrecta.'], 401);
    }

    if ($action === 'save_users_bulk' || $action === 'sync_users') {
        $users = $body['users'] ?? [];
        if (is_array($users) && count($users) > 0) {
            $usersFile = $base . '/users/system_users.json';
            // Nunca sobrescribir borrando usuarios previos: fusionar siempre por id/username
            $existingMap = [];
            if (file_exists($usersFile)) {
                $existingJson = json_decode(@file_get_contents($usersFile), true) ?: [];
                if (is_array($existingJson)) {
                    foreach ($existingJson as $eu) {
                        if (is_array($eu) && (!empty($eu['id']) || !empty($eu['username']))) {
                            $existingMap[$eu['id'] ?? $eu['username']] = $eu;
                        }
                    }
                }
            }

            foreach ($users as $u) {
                $id = $u['id'] ?? uniqid('usr_');
                $u['id'] = $id;
                $existingMap[$id] = isset($existingMap[$id]) ? array_merge($existingMap[$id], $u) : $u;

                $username = $u['username'] ?? '';
                $clave = $u['clave'] ?? '';
                $level = $u['level'] ?? 2;
                $roleTitle = $u['roleTitle'] ?? '';
                $assigned = json_encode($u['assignedWeddingIds'] ?? []);
                $created = json_encode($u['createdWeddingIds'] ?? []);
                $isDefault = !empty($u['isSystemDefault']) ? 1 : 0;

                $stmt = $pdo->prepare("INSERT OR REPLACE INTO users (id, username, clave, level, role_title, assigned_wedding_ids, created_wedding_ids, is_system_default, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)");
                $stmt->execute([$id, $username, $clave, $level, $roleTitle, $assigned, $created, $isDefault]);
            }

            @file_put_contents($usersFile, json_encode(array_values($existingMap), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
            sendJson(['success' => true, 'message' => 'Usuarios sincronizados preservando registros existentes.']);
        }
    }

    if ($action === 'save_user') {
        $user = $body['user'] ?? $body;
        $id = $user['id'] ?? uniqid('usr_');
        $user['id'] = $id;
        $username = $user['username'] ?? '';
        $clave = $user['clave'] ?? '';
        $level = $user['level'] ?? 2;
        $roleTitle = $user['roleTitle'] ?? '';
        $assigned = json_encode($user['assignedWeddingIds'] ?? []);
        $created = json_encode($user['createdWeddingIds'] ?? []);
        $isDefault = !empty($user['isSystemDefault']) ? 1 : 0;

        $stmt = $pdo->prepare("INSERT OR REPLACE INTO users (id, username, clave, level, role_title, assigned_wedding_ids, created_wedding_ids, is_system_default, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)");
        $stmt->execute([$id, $username, $clave, $level, $roleTitle, $assigned, $created, $isDefault]);

        // Update JSON file
        $usersFile = $base . '/users/system_users.json';
        $usersList = [];
        if (file_exists($usersFile)) {
            $usersList = json_decode(file_get_contents($usersFile), true) ?: [];
        }
        $usersList = array_values(array_filter($usersList, function($u) use ($id) { return ($u['id'] ?? '') !== $id; }));
        $usersList[] = $user;
        @file_put_contents($usersFile, json_encode($usersList, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

        sendJson(['success' => true, 'id' => $id, 'message' => 'Usuario guardado en tu hosting.']);
    }

    sendJson(['success' => false, 'error' => 'Acción inválida.'], 400);
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
        $stmt->execute([$id]);

        $usersFile = $base . '/users/system_users.json';
        if (file_exists($usersFile)) {
            $usersList = json_decode(file_get_contents($usersFile), true) ?: [];
            $usersList = array_values(array_filter($usersList, function($u) use ($id) { return ($u['id'] ?? '') !== $id; }));
            @file_put_contents($usersFile, json_encode($usersList, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
        }

        sendJson(['success' => true, 'message' => 'Usuario eliminado del hosting.']);
    }
    sendJson(['success' => false, 'error' => 'ID requerido.'], 400);
}
