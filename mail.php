<?php
/**
 * Authors Publication — EB-1A Landing Page
 * Secure PHP Mail Handler for shared hosting environments
 * Uses native mail() function
 */

header('Content-Type: application/json');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
    exit;
}

// Honeypot spam check
if (!empty($_POST['website_url'])) {
    // Silently reject — appear successful to bots
    echo json_encode(['status' => 'success', 'message' => 'Thank you! Your request has been received.']);
    exit;
}

// Rate limiting via session (basic protection)
session_start();
$now = time();
if (isset($_SESSION['last_submission']) && ($now - $_SESSION['last_submission']) < 30) {
    echo json_encode(['status' => 'error', 'message' => 'Please wait 30 seconds before submitting again.']);
    exit;
}

// Sanitize and validate inputs
$name    = isset($_POST['full_name']) ? htmlspecialchars(trim($_POST['full_name']), ENT_QUOTES, 'UTF-8') : '';
$email   = isset($_POST['email']) ? trim($_POST['email']) : '';
$phone   = isset($_POST['phone']) ? htmlspecialchars(trim($_POST['phone']), ENT_QUOTES, 'UTF-8') : '';
$message = isset($_POST['message']) ? htmlspecialchars(trim($_POST['message']), ENT_QUOTES, 'UTF-8') : '';

// Validate required fields
if (empty($name) || empty($email) || empty($phone) || empty($message)) {
    echo json_encode(['status' => 'error', 'message' => 'Please fill in all required fields.']);
    exit;
}

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['status' => 'error', 'message' => 'Please provide a valid email address.']);
    exit;
}

// Validate name length
if (strlen($name) < 2 || strlen($name) > 100) {
    echo json_encode(['status' => 'error', 'message' => 'Please provide a valid name.']);
    exit;
}

// Prevent header injection
if (preg_match('/[\r\n]/', $name) || preg_match('/[\r\n]/', $email)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid characters detected.']);
    exit;
}

// Build email
$to      = 'muhammadshakeeb195@gmail.com';
$subject = 'New EB-1A Profile Review Request - ' . $name;

// Clean phone for WhatsApp link
$phone_clean = preg_replace('/[^0-9]/', '', $phone);

$body = '
<html>
<head>
    <meta charset="UTF-8">
    <title>New Lead: EB-1A Profile Review</title>
</head>
<body style="font-family: Arial, Helvetica, sans-serif; line-height: 1.6; color: #333333; margin: 0; padding: 0; background-color: #f8fafc;">
    <div style="max-width: 600px; margin: 30px auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; background: #ffffff;">
        <div style="background-color: #0F1B3B; padding: 24px 30px; text-align: center;">
            <h2 style="margin: 0; color: #C59A2C; font-size: 22px;">Authors Publication</h2>
            <p style="margin: 8px 0 0; color: #ffffff; font-size: 14px; opacity: 0.85;">New EB-1A Profile Review Inquiry</p>
        </div>
        <div style="padding: 28px 30px;">
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 10px 0; font-weight: bold; color: #0F1B3B; width: 160px; vertical-align: top;">Full Name:</td>
                    <td style="padding: 10px 0; color: #334155;">' . $name . '</td>
                </tr>
                <tr>
                    <td style="padding: 10px 0; font-weight: bold; color: #0F1B3B; vertical-align: top;">Email Address:</td>
                    <td style="padding: 10px 0;"><a href="mailto:' . $email . '" style="color: #C59A2C; text-decoration: none;">' . $email . '</a></td>
                </tr>
                <tr>
                    <td style="padding: 10px 0; font-weight: bold; color: #0F1B3B; vertical-align: top;">Phone / WhatsApp:</td>
                    <td style="padding: 10px 0;"><a href="https://wa.me/' . $phone_clean . '" style="color: #25D366; text-decoration: none;">' . $phone . '</a></td>
                </tr>
            </table>
            <div style="margin-top: 20px;">
                <p style="font-weight: bold; color: #0F1B3B; margin-bottom: 8px;">Message / Case Details:</p>
                <div style="background: #f8fafc; padding: 16px; border-left: 4px solid #C59A2C; border-radius: 4px; color: #475569; font-size: 14px; line-height: 1.7;">
                    ' . nl2br($message) . '
                </div>
            </div>
        </div>
        <div style="background: #f1f5f9; padding: 14px 30px; font-size: 12px; color: #64748b; text-align: center;">
            Submitted on ' . date('Y-m-d H:i:s') . ' from Authors Publication EB-1A Landing Page.
        </div>
    </div>
</body>
</html>
';

// Build headers
$domain = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : 'authorspublication.com';

$headers  = "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/html; charset=UTF-8\r\n";
$headers .= "From: Authors Publication <noreply@" . $domain . ">\r\n";
$headers .= "Reply-To: " . $name . " <" . $email . ">\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
$headers .= "X-Priority: 1\r\n";

// Send email
$sent = @mail($to, $subject, $body, $headers);

if ($sent) {
    // Record submission time for rate limiting
    $_SESSION['last_submission'] = $now;

    echo json_encode([
        'status'  => 'success',
        'message' => 'Thank you! Your profile review request has been submitted successfully. Our team will contact you shortly.'
    ]);
} else {
    echo json_encode([
        'status'  => 'error',
        'message' => 'Failed to send your request. Please message us directly on WhatsApp at +1 (807) 695-5311.'
    ]);
}
