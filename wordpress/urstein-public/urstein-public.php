<?php
/**
 * Plugin Name: Pfadi Urstein – öffentliche Website
 * Description: Öffentliche Inhalte, Rückmeldungen, Kontakt und private Bestellungen für die Angular-Website.
 * Version: 1.0.0
 * Requires PHP: 7.4
 */
namespace Urstein\PublicSite;

defined('ABSPATH') || exit;
require_once __DIR__ . '/content.php';
require_once __DIR__ . '/orders.php';
require_once __DIR__ . '/dashboard.php';
require_once __DIR__ . '/frontend.php';

// On activation, create the folder for the Angular releases (wp-content/urstein).
// WordPress owns wp-content, so an SFTP user often cannot create it. The folder gets
// the same rights WordPress uses for its own folders on this host.
register_activation_hook(__FILE__, function () {
    $dir = WP_CONTENT_DIR . '/urstein';
    if (wp_mkdir_p($dir)) {
        @chmod($dir, (fileperms(ABSPATH) & 0777) | 0755);
    }
});

function failure($message, $status = 400) {
    return new \WP_Error('urstein_request', $message, ['status' => $status]);
}

function public_post($post, $type) {
    return $post instanceof \WP_Post && $post->post_type === $type
        && $post->post_status === 'publish' && $post->post_password === '';
}

function route($path, $method, $callback, $namespace = 'urstein-public/v1') {
    register_rest_route($namespace, $path, [
        'methods' => $method, 'callback' => $callback, 'permission_callback' => '__return_true',
    ], true);
}

add_action('rest_api_init', function () {
    route('/records/(?P<kind>event|camp|news|download|place)', 'GET', __NAMESPACE__ . '\\records');
    route('/detail/(?P<kind>event|camp|news|download|page)', 'GET', __NAMESPACE__ . '\\detail');
    route('/groups', 'GET', __NAMESPACE__ . '\\groups');
    route('/leiterteam', 'GET', function () { return profiles(false); });
    route('/elternkomitee', 'GET', function () { return profiles(true); });
    route('/search', 'GET', __NAMESPACE__ . '\\search');
    route('/home-photos', 'GET', __NAMESPACE__ . '\\home_photos');
    route('/gallery-login', 'POST', __NAMESPACE__ . '\\gallery_login');
    route('/galleries', 'GET', __NAMESPACE__ . '\\galleries');
    route('/gallery', 'GET', __NAMESPACE__ . '\\gallery');
    route('/products', 'GET', __NAMESPACE__ . '\\products');
    route('/orders', 'POST', __NAMESPACE__ . '\\order');
    route('/contact', 'POST', __NAMESPACE__ . '\\contact');
    route('/signup', 'POST', __NAMESPACE__ . '\\signup');
    // The older theme also registered these public endpoints.
    route('/leiterteam', 'GET', function () { return profiles(false); }, 'urstein/v1');
    route('/signup', 'POST', __NAMESPACE__ . '\\signup', 'urstein/v1');
}, 30);

// WordPress itself lists every uploaded file under /wp-json/wp/v2/media, also for visitors who are
// not logged in. The photos are behind a password, so that list is only for logged-in users.
add_filter('rest_pre_dispatch', function ($result, $server, $request) {
    if ($result === null && !is_user_logged_in() && preg_match('~^/wp/v2/media(/|$)~', $request->get_route())) {
        return failure('Bitte anmelden.', 401);
    }
    return $result;
}, 10, 3);

function input_text($request, $key, $limit, $multiline = false) {
    $value = $request[$key] ?? '';
    if (!is_string($value) || strlen($value) > $limit) return null;
    return $multiline ? sanitize_textarea_field($value) : sanitize_text_field($value);
}

function signup($request) {
    $id = filter_var($request['event_id'], FILTER_VALIDATE_INT);
    if (!$id || $id < 1) return failure('Ungültige Aktivität.');
    $post = get_post($id);
    $name = input_text($request, 'name', 64);
    $comment = input_text($request, 'comment', 512, true);
    $end = $post ? swiss_time(get_post_meta($post->ID, 'end_time', true)) : '';
    if (!public_post($post, 'event') || !$end || strtotime($end) < time()) {
        return failure('Für diese Aktivität sind keine Rückmeldungen möglich.', 409);
    }
    if (!$name || $comment === null || !is_bool($request['attends'])) return failure('Bitte Angaben prüfen.');
    global $wpdb;
    $saved = $wpdb->insert('signup', ['event' => $post->ID, 'name' => $name, 'comment' => $comment,
        'attends' => (int)$request['attends']], ['%d','%s','%s','%d']);
    return $saved ? new \WP_REST_Response(['saved' => true], 201) : failure('Speichern fehlgeschlagen.', 503);
}

function contact($request) {
    $name = input_text($request, 'name', 160);
    $email = input_text($request, 'email', 254);
    $message = input_text($request, 'message', 5000, true);
    if (!$name || !is_email($email) || !$message) return failure('Bitte Name, E-Mail und Nachricht prüfen.');
    $mailbox = get_option('urstein_team_email', '');
    $subject = 'Kontakt über die Pfadi-Website';
    // Feedback about the website itself goes to its own mailbox, if one is set.
    if ($request->get_param('topic') === 'website') {
        $subject = 'Feedback zur neuen Website';
        $feedback = get_option('urstein_feedback_email', '');
        if (is_email($feedback)) $mailbox = $feedback;
    }
    if (!is_email($mailbox) || !wp_mail($mailbox, $subject,
        "$name\n$email\n\n$message", ['Reply-To: ' . $email])) {
        return failure('Die Nachricht konnte nicht versendet werden.', 503);
    }
    return ['sent' => true];
}

register_activation_hook(__FILE__, __NAMESPACE__ . '\\install');
function install() {
    global $wpdb;
    $columns = $wpdb->get_col('SHOW COLUMNS FROM `groups`');
    if (!$columns) wp_die('Die Gruppentabelle des Urstein-Themes fehlt.');
    $add = ['color' => "VARCHAR(7) NULL", 'image' => 'BIGINT UNSIGNED NULL',
        'album' => 'BIGINT UNSIGNED NULL', 'has_event' => 'TINYINT(1) NOT NULL DEFAULT 0'];
    foreach ($add as $name => $definition) {
        if (in_array($name, $columns, true)) continue;
        if ($wpdb->query("ALTER TABLE `groups` ADD COLUMN `$name` $definition") === false) wp_die('Gruppenschema konnte nicht ergänzt werden.');
        // Existing theme convention: groups below 100 are the activity groups.
        if ($name === 'has_event') $wpdb->query('UPDATE `groups` SET has_event = 1 WHERE id < 100');
    }
    create_orders_table();
}
