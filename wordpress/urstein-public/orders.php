<?php
namespace Urstein\PublicSite;
defined('ABSPATH') || exit;

function orders_table() {
    global $wpdb;
    return $wpdb->prefix . 'urstein_orders';
}

function create_orders_table() {
    global $wpdb;
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $table = orders_table();
    dbDelta("CREATE TABLE $table (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        request_key char(36) NOT NULL,
        fingerprint char(64) NOT NULL,
        created datetime NOT NULL,
        customer text NOT NULL,
        items longtext NOT NULL,
        cents bigint(20) unsigned NOT NULL,
        status varchar(16) NOT NULL DEFAULT 'new',
        notification varchar(16) NOT NULL DEFAULT 'pending',
        PRIMARY KEY  (id),
        UNIQUE KEY request_key (request_key)
    ) " . $wpdb->get_charset_collate() . ';');
    if ($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($table))) !== $table) wp_die('Bestelltabelle fehlt.');
}

function products() {
    global $wpdb;
    $rows = $wpdb->get_results('SELECT id,title,description,image,price FROM shop_items ORDER BY position,id');
    if ($wpdb->last_error) return failure('Katalog nicht verfügbar.', 503);
    $sizes = get_option('urstein_product_sizes', []);
    return array_map(function ($row) use ($sizes) {
        $options = $sizes[$row->id] ?? [];
        return ['id'=>(int)$row->id, 'name'=>$row->title, 'description'=>$row->description,
            'imageUrl'=>esc_url_raw($row->image), 'cents'=>(int)round((float)$row->price * 100), 'sizes'=>$options];
    }, $rows);
}

function saved_order($key, $hash) {
    global $wpdb;
    $table = orders_table();
    $row = $wpdb->get_row($wpdb->prepare("SELECT id,cents,fingerprint FROM $table WHERE request_key=%s", $key));
    if (!$row) return null;
    return hash_equals($row->fingerprint, $hash) ? ['id'=>(int)$row->id, 'cents'=>(int)$row->cents] :
        failure('Diese Bestellnummer wurde bereits für andere Angaben verwendet.', 409);
}

function order($request) {
    global $wpdb;
    $key = $request['key'];
    if (!is_string($key) || !wp_is_uuid($key, 4)) return failure('Ungültige Bestellnummer.');
    $customer = [];
    foreach (['name'=>160,'email'=>254,'phone'=>64,'address'=>400,'notes'=>1500] as $field=>$limit) {
        $customer[$field] = input_text($request, $field, $limit, $field === 'notes');
        if ($customer[$field] === null) return failure('Bitte Kontaktangaben prüfen.');
    }
    if (!$customer['name'] || !is_email($customer['email'])) return failure('Name und gültige E-Mail sind erforderlich.');
    $lines = $request['items'];
    if (!is_array($lines) || !$lines || count($lines) > 100) return failure('Bitte Warenkorb prüfen.');
    $normalized = [];
    foreach ($lines as $line) {
        if (!is_array($line) || !is_int($line['id'] ?? null) || !is_int($line['quantity'] ?? null)
            || $line['quantity'] < 1 || $line['quantity'] > 99 || !is_string($line['size'] ?? null)
            || strlen($line['size']) > 120 || !is_int($line['cents'] ?? null)) return failure('Ungültige Position.');
        $rowKey = $line['id'] . ':' . $line['size'];
        if (isset($normalized[$rowKey])) return failure('Doppelte Position.');
        $normalized[$rowKey] = ['id'=>$line['id'], 'size'=>$line['size'], 'quantity'=>$line['quantity'], 'cents'=>$line['cents']];
    }
    ksort($normalized);
    $hash = hash('sha256', wp_json_encode([$customer, $normalized]));
    $previous = saved_order($key, $hash);
    if ($previous !== null) return $previous;
    $products = products();
    if (is_wp_error($products)) return $products;
    $catalogue = array_column($products, null, 'id');
    $items = [];
    $total = 0;
    foreach ($normalized as $line) {
        $product = $catalogue[$line['id']] ?? null;
        if (!$product || $product['cents'] < 0 || $line['cents'] !== $product['cents'] ||
            !in_array($line['size'], $product['sizes'] ?: [''], true)) {
            return failure('Das Angebot hat sich geändert. Bitte den Warenkorb aktualisieren.', 409);
        }
        $items[] = ['id'=>$product['id'], 'name'=>$product['name'], 'size'=>$line['size'],
            'quantity'=>$line['quantity'], 'cents'=>$product['cents']];
        $total += $product['cents'] * $line['quantity'];
    }
    $table = orders_table();
    // A concurrent retry can hit the unique key. Keep customer details out of database error logs.
    $was_suppressed = $wpdb->suppress_errors(true);
    $saved = $wpdb->insert($table, ['request_key'=>$key, 'fingerprint'=>$hash, 'created'=>current_time('mysql', true),
        'customer'=>wp_json_encode($customer), 'items'=>wp_json_encode($items), 'cents'=>$total]);
    $wpdb->suppress_errors($was_suppressed);
    // The unique index arbitrates simultaneous requests. Only the winning insert sends mail.
    if (!$saved) return saved_order($key, $hash) ?? failure('Bestellung konnte nicht gespeichert werden.', 503);
    $id = (int)$wpdb->insert_id;
    $to = get_option('urstein_shop_email', '');
    $sent = is_email($to) && wp_mail($to, "Pfadi-Bestellung #$id",
        "Eine Bestellung ist eingegangen. Angaben und Übergabe im Dashboard:\n" . admin_url('admin.php?page=urstein-orders'));
    $wpdb->update($table, ['notification'=>$sent ? 'sent' : 'failed'], ['id'=>$id]);
    return new \WP_REST_Response(['id'=>$id,'cents'=>$total], 201);
}
