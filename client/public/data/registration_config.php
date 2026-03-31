<?php
// ── Error logging ─────────────────────────────────────────────────────────────
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/../../logs/php_errors.log');
error_reporting(E_ALL);

// ── Database credentials — replace before deploying ──────────────────────────
define('DB_HOST', 'localhost');
define('DB_NAME', 'your_database_name');
define('DB_USER', 'your_db_user');
define('DB_PASS', 'your_db_password');

/**
 * Opens and returns a UTF-8 mysqli connection.
 *
 * @throws RuntimeException on connection failure
 */
function get_db_connection(): mysqli
{
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

    if ($conn->connect_error) {
        throw new RuntimeException(
            'Database connection failed: ' . $conn->connect_error
        );
    }

    if (!$conn->set_charset('utf8mb4')) {
        throw new RuntimeException(
            'Failed to set character set: ' . $conn->error
        );
    }

    return $conn;
}

/**
 * Creates the ahc_registrations table if it does not already exist.
 *
 * Columns (in insert order):
 *   id, certified_by_head, representative_name, designation, title,
 *   institution_name, institution_type, address, mobile_no, facility_email,
 *   personal_email, has_exhibition_materials, exhibition_description,
 *   requires_accommodation, has_special_needs, special_needs_details,
 *   fee_category, payment_method, created_at, updated_at
 *
 * @throws RuntimeException on query failure
 */
function ensure_registrations_table_exists(mysqli $conn): void
{
    $sql = "
        CREATE TABLE IF NOT EXISTS `ahc_registrations` (
            `id`                       INT UNSIGNED  NOT NULL AUTO_INCREMENT,
            `certified_by_head`        TINYINT(1)    NOT NULL DEFAULT 0,
            `representative_name`      VARCHAR(255)  NOT NULL,
            `designation`              VARCHAR(255)  NOT NULL,
            `title`                    VARCHAR(50)   NOT NULL,
            `institution_name`         VARCHAR(255)  NOT NULL,
            `institution_type`         VARCHAR(100)  NOT NULL,
            `address`                  VARCHAR(500)  DEFAULT NULL,
            `mobile_no`                VARCHAR(30)   NOT NULL,
            `facility_email`           VARCHAR(255)  NOT NULL,
            `personal_email`           VARCHAR(255)  DEFAULT NULL,
            `has_exhibition_materials` TINYINT(1)    NOT NULL DEFAULT 0,
            `exhibition_description`   TEXT          DEFAULT NULL,
            `requires_accommodation`   TINYINT(1)    NOT NULL DEFAULT 0,
            `has_special_needs`        TINYINT(1)    NOT NULL DEFAULT 0,
            `special_needs_details`    TEXT          DEFAULT NULL,
            `fee_category`             VARCHAR(100)  NOT NULL,
            `payment_method`           VARCHAR(100)  NOT NULL,
            `created_at`               DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at`               DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ";

    if (!$conn->query($sql)) {
        throw new RuntimeException(
            'Failed to ensure registrations table exists: ' . $conn->error
        );
    }
}
