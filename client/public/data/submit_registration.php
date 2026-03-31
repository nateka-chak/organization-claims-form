<?php
require_once __DIR__ . '/registration_config.php';

// ── Response headers ──────────────────────────────────────────────────────────
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// ── OPTIONS preflight ─────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ── Only POST ─────────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed.']);
    exit;
}

// ── Allowed enum values (must match the React form) ───────────────────────────
const INSTITUTION_TYPES = [
    'Hospital',
    'Health Centre',
    'Dispensary',
    'Nursing Home',
    'Medical College',
    'Other',
];

const FEE_CATEGORIES = [
    'CHAK Member',
    'Non-Member',
    'Student/Intern',
    'Sponsor/Exhibitor',
];

const PAYMENT_METHODS = [
    'M-Pesa',
    'Bank Transfer/EFT',
    'Cheque',
    'Cash',
];

// ── Read & decode body ────────────────────────────────────────────────────────
$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid JSON body.']);
    exit;
}

// ── Validation ────────────────────────────────────────────────────────────────
$errors = [];

// certifiedByHead — must be a boolean
if (!isset($data['certifiedByHead']) || !is_bool($data['certifiedByHead'])) {
    $errors[] = 'certifiedByHead must be a boolean.';
}

// Required string fields
$requiredStrings = [
    'representativeName' => 'Representative name',
    'designation'        => 'Designation',
    'title'              => 'Title',
    'institutionName'    => 'Institution name',
    'mobileNo'           => 'Mobile number',
    'facilityEmail'      => 'Facility email',
];

foreach ($requiredStrings as $field => $label) {
    if (!isset($data[$field]) || !is_string($data[$field]) || trim($data[$field]) === '') {
        $errors[] = "{$label} is required.";
    }
}

// Required boolean fields
$requiredBooleans = [
    'hasExhibitionMaterials' => 'Has exhibition materials',
    'requiresAccommodation'  => 'Requires accommodation',
    'hasSpecialNeeds'        => 'Has special needs',
];

foreach ($requiredBooleans as $field => $label) {
    if (!isset($data[$field]) || !is_bool($data[$field])) {
        $errors[] = "{$label} must be a boolean.";
    }
}

// Required enum fields
if (empty($data['institutionType']) || !in_array($data['institutionType'], INSTITUTION_TYPES, true)) {
    $errors[] = 'Institution type must be one of: ' . implode(', ', INSTITUTION_TYPES) . '.';
}

if (empty($data['feeCategory']) || !in_array($data['feeCategory'], FEE_CATEGORIES, true)) {
    $errors[] = 'Fee category must be one of: ' . implode(', ', FEE_CATEGORIES) . '.';
}

if (empty($data['paymentMethod']) || !in_array($data['paymentMethod'], PAYMENT_METHODS, true)) {
    $errors[] = 'Payment method must be one of: ' . implode(', ', PAYMENT_METHODS) . '.';
}

// Email validation
if (!empty($data['facilityEmail']) && !filter_var($data['facilityEmail'], FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Facility email is not a valid email address.';
}

if (!empty($data['personalEmail']) && !filter_var($data['personalEmail'], FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Personal email is not a valid email address.';
}

// Conditional: exhibitionDescription required when hasExhibitionMaterials === true
if (isset($data['hasExhibitionMaterials']) && $data['hasExhibitionMaterials'] === true) {
    if (empty($data['exhibitionDescription']) || trim($data['exhibitionDescription']) === '') {
        $errors[] = 'Exhibition description is required when you have exhibition materials.';
    }
}

// Conditional: specialNeedsDetails required when hasSpecialNeeds === true
if (isset($data['hasSpecialNeeds']) && $data['hasSpecialNeeds'] === true) {
    if (empty($data['specialNeedsDetails']) || trim($data['specialNeedsDetails']) === '') {
        $errors[] = 'Special needs details are required when has special needs is true.';
    }
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => implode(' ', $errors)]);
    exit;
}

// ── Map payload → column values ───────────────────────────────────────────────
$certifiedByHead        = $data['certifiedByHead'] ? 1 : 0;
$representativeName     = trim($data['representativeName']);
$designation            = trim($data['designation']);
$title                  = trim($data['title']);
$institutionName        = trim($data['institutionName']);
$institutionType        = $data['institutionType'];
$address                = (isset($data['address']) && trim($data['address']) !== '') ? trim($data['address']) : null;
$mobileNo               = trim($data['mobileNo']);
$facilityEmail          = trim($data['facilityEmail']);
$personalEmail          = (!empty($data['personalEmail'])) ? trim($data['personalEmail']) : null;
$hasExhibitionMaterials = $data['hasExhibitionMaterials'] ? 1 : 0;
$exhibitionDescription  = (!empty($data['exhibitionDescription'])) ? trim($data['exhibitionDescription']) : null;
$requiresAccommodation  = $data['requiresAccommodation'] ? 1 : 0;
$hasSpecialNeeds        = $data['hasSpecialNeeds'] ? 1 : 0;
$specialNeedsDetails    = (!empty($data['specialNeedsDetails'])) ? trim($data['specialNeedsDetails']) : null;
$feeCategory            = $data['feeCategory'];
$paymentMethod          = $data['paymentMethod'];

// ── Insert ────────────────────────────────────────────────────────────────────
// Bind types (17 params):
//   i  certifiedByHead
//   s  representativeName
//   s  designation
//   s  title
//   s  institutionName
//   s  institutionType
//   s  address                (nullable)
//   s  mobileNo
//   s  facilityEmail
//   s  personalEmail          (nullable)
//   i  hasExhibitionMaterials
//   s  exhibitionDescription  (nullable)
//   i  requiresAccommodation
//   i  hasSpecialNeeds
//   s  specialNeedsDetails    (nullable)
//   s  feeCategory
//   s  paymentMethod
// = "isssssssssisiisss"

try {
    $conn = get_db_connection();
    ensure_registrations_table_exists($conn);

    $stmt = $conn->prepare("
        INSERT INTO `ahc_registrations`
            (certified_by_head, representative_name, designation, title,
             institution_name, institution_type, address, mobile_no,
             facility_email, personal_email, has_exhibition_materials,
             exhibition_description, requires_accommodation, has_special_needs,
             special_needs_details, fee_category, payment_method)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    if (!$stmt) {
        throw new RuntimeException('Prepare failed: ' . $conn->error);
    }

    $stmt->bind_param(
        'isssssssssisiisss',
        $certifiedByHead,
        $representativeName,
        $designation,
        $title,
        $institutionName,
        $institutionType,
        $address,
        $mobileNo,
        $facilityEmail,
        $personalEmail,
        $hasExhibitionMaterials,
        $exhibitionDescription,
        $requiresAccommodation,
        $hasSpecialNeeds,
        $specialNeedsDetails,
        $feeCategory,
        $paymentMethod
    );

    if (!$stmt->execute()) {
        throw new RuntimeException('Execute failed: ' . $stmt->error);
    }

    $insertId = $conn->insert_id;
    $stmt->close();
    $conn->close();

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'id'      => $insertId,
        'message' => 'Registration submitted successfully.',
    ]);
} catch (Throwable $e) {
    error_log('[submit_registration] ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Failed to submit registration. Please try again.',
    ]);
}
