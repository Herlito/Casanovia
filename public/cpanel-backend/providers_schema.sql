-- ==========================================================
-- CASANOVIA | Directorio de Proveedores (Módulo Independiente)
-- Esquema MySQL / MariaDB / phpMyAdmin (Tablas pd_*)
-- Aislado 100% del sistema principal de gestión de bodas.
-- ==========================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- 1. Administradores independientes del Directorio
CREATE TABLE IF NOT EXISTS `pd_admins` (
  `id` varchar(64) NOT NULL,
  `username` varchar(120) NOT NULL UNIQUE,
  `email` varchar(191) NOT NULL UNIQUE,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(32) NOT NULL DEFAULT 'admin',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Sesiones independientes (Admin y Proveedor)
CREATE TABLE IF NOT EXISTS `pd_sessions` (
  `id` varchar(64) NOT NULL,
  `token_hash` varchar(128) NOT NULL UNIQUE,
  `subject_id` varchar(64) NOT NULL,
  `subject_type` enum('admin','provider') NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_sess_subject` (`subject_id`, `subject_type`),
  KEY `idx_pd_sess_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Categorías de Servicios del Directorio
CREATE TABLE IF NOT EXISTS `pd_categories` (
  `id` varchar(64) NOT NULL,
  `name` varchar(150) NOT NULL UNIQUE,
  `slug` varchar(160) NOT NULL UNIQUE,
  `description` text DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Ciudades y Zonas de Cobertura
CREATE TABLE IF NOT EXISTS `pd_cities` (
  `id` varchar(64) NOT NULL,
  `name` varchar(150) NOT NULL UNIQUE,
  `region` varchar(150) DEFAULT NULL,
  `country` varchar(100) NOT NULL DEFAULT 'Perú',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Invitaciones de Registro (Límite estricto de 3 registros exitosos)
CREATE TABLE IF NOT EXISTS `pd_invitations` (
  `id` varchar(64) NOT NULL,
  `token` varchar(128) NOT NULL UNIQUE,
  `code` varchar(32) NOT NULL UNIQUE,
  `max_uses` int(11) NOT NULL DEFAULT 3,
  `used_count` int(11) NOT NULL DEFAULT 0,
  `status` enum('active','exhausted','revoked','expired') NOT NULL DEFAULT 'active',
  `created_by_admin_id` varchar(64) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_inv_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Cuentas de Acceso de Proveedores
CREATE TABLE IF NOT EXISTS `pd_provider_accounts` (
  `id` varchar(64) NOT NULL,
  `username` varchar(100) NOT NULL UNIQUE,
  `email` varchar(191) NOT NULL UNIQUE,
  `password_hash` varchar(255) NOT NULL,
  `invitation_id` varchar(64) DEFAULT NULL,
  `status` enum('active','suspended') NOT NULL DEFAULT 'active',
  `accepted_terms_at` datetime NOT NULL,
  `accepted_privacy_at` datetime NOT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_acc_inv` (`invitation_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Perfiles Profesionales de Proveedores
CREATE TABLE IF NOT EXISTS `pd_providers` (
  `id` varchar(64) NOT NULL,
  `account_id` varchar(64) UNIQUE DEFAULT NULL,
  `business_name` varchar(255) NOT NULL,
  `category_id` varchar(64) DEFAULT NULL,
  `category_name` varchar(150) DEFAULT NULL,
  `contact_person` varchar(255) DEFAULT NULL,
  `phone` varchar(80) DEFAULT NULL,
  `email` varchar(191) DEFAULT NULL,
  `logo_url` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `origin_city_id` varchar(64) DEFAULT NULL,
  `origin_city_name` varchar(150) DEFAULT NULL,
  `status` enum('pending','active','suspended','inactive') NOT NULL DEFAULT 'pending',
  `is_published` tinyint(1) NOT NULL DEFAULT 0,
  `profile_completed` tinyint(1) NOT NULL DEFAULT 0,
  `created_via_invitation_id` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_prov_cat` (`category_id`),
  KEY `idx_pd_prov_city` (`origin_city_id`),
  KEY `idx_pd_prov_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Cobertura Geográfica Múltiple por Proveedor
CREATE TABLE IF NOT EXISTS `pd_provider_coverage_cities` (
  `provider_id` varchar(64) NOT NULL,
  `city_id` varchar(64) NOT NULL,
  `city_name` varchar(150) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`provider_id`, `city_id`),
  KEY `idx_pd_cov_city` (`city_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Redes Sociales (Máximo 3 por proveedor)
CREATE TABLE IF NOT EXISTS `pd_provider_social_links` (
  `id` varchar(64) NOT NULL,
  `provider_id` varchar(64) NOT NULL,
  `network_name` varchar(80) NOT NULL,
  `url` text NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_soc_prov` (`provider_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Paquetes Comerciales del Proveedor
CREATE TABLE IF NOT EXISTS `pd_provider_packages` (
  `id` varchar(64) NOT NULL,
  `provider_id` varchar(64) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `photo_url` text DEFAULT NULL,
  `price` decimal(12,2) DEFAULT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'PEN',
  `included_services_json` longtext DEFAULT NULL,
  `conditions` text DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_pkg_prov` (`provider_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Servicios Adicionales del Proveedor
CREATE TABLE IF NOT EXISTS `pd_provider_additionals` (
  `id` varchar(64) NOT NULL,
  `provider_id` varchar(64) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(12,2) DEFAULT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'PEN',
  `photo_url` text DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_add_prov` (`provider_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Registro de Trazabilidad y Auditoría
CREATE TABLE IF NOT EXISTS `pd_activity_logs` (
  `id` varchar(64) NOT NULL,
  `invitation_id` varchar(64) DEFAULT NULL,
  `provider_id` varchar(64) DEFAULT NULL,
  `actor_type` varchar(32) NOT NULL,
  `actor_id` varchar(64) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `details_json` longtext DEFAULT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_log_inv` (`invitation_id`),
  KEY `idx_pd_log_prov` (`provider_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Preparación para Futura Integración con Eventos (Copia independiente)
CREATE TABLE IF NOT EXISTS `pd_event_provider_selections` (
  `id` varchar(64) NOT NULL,
  `wedding_id` varchar(64) NOT NULL,
  `source_provider_id` varchar(64) NOT NULL,
  `snapshot_json` longtext NOT NULL,
  `imported_event_vendor_id` varchar(64) DEFAULT NULL,
  `selected_by_user_id` varchar(64) DEFAULT NULL,
  `status` varchar(32) NOT NULL DEFAULT 'draft',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pd_ev_wed` (`wedding_id`),
  KEY `idx_pd_ev_prov` (`source_provider_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;
