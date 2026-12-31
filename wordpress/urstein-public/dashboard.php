<?php
namespace Urstein\PublicSite;
defined('ABSPATH') || exit;

function public_fields() {
    return ['first_name'=>'Vorname', 'last_name'=>'Nachname', 'nickname'=>'Pfadiname', 'photo'=>'Profilfoto',
        'email'=>'E-Mail dieses Kontos', 'tel'=>'Telefon', 'beruf'=>'Beruf', 'seit_leiter'=>'Leiter seit', 'seit_pfadi'=>'Pfadi seit'];
}
// Facts for the Leiterteam cards. They are entered here so the site does not depend on a theme update.
function profile_inputs() {
    // urstein_public_email: some accounts use a shared or private address that must not be the one on the site.
    return ['beruf'=>['Beruf','text'], 'seit_leiter'=>['Leiter seit (Jahr)','number'], 'seit_pfadi'=>['Pfadi seit (Jahr)','number'],
        'urstein_public_email'=>['E-Mail auf der Website','email']];
}
function visibility_form($user) {
    wp_nonce_field('urstein-profile-'.$user->ID, 'urstein_visibility_nonce');
    echo '<h2>Angaben für die Website</h2><table class="form-table"><tbody>';
    foreach (profile_inputs() as $key=>$input) {
        $limits = $input[1] === 'number' ? ' min="1900" max="'.esc_attr(gmdate('Y')).'" placeholder="z. B. 2018"'
            : ' maxlength="'.($input[1] === 'email' ? 254 : 80).'" class="regular-text"';
        $hint = $input[1] === 'email' ? '<p class="description">Diese Adresse erscheint auf der Website, auch wenn das Konto eine andere hat. Leer lassen, dann gilt die Auswahl unter «Öffentliches Profil».</p>' : '';
        echo '<tr><th><label for="urstein_'.esc_attr($key).'">'.esc_html($input[0]).'</label></th><td><input type="'.esc_attr($input[1]).'" id="urstein_'.esc_attr($key).
            '" name="urstein_profile['.esc_attr($key).']" value="'.esc_attr(get_user_meta($user->ID, $key, true)).'"'.$limits.'>'.$hint.'</td></tr>';
    }
    echo '</tbody></table>';
    echo '<h2>Öffentliches Profil</h2><p>Diese Angaben dürfen auf der Website erscheinen. Ohne Haken und ohne «E-Mail auf der Website» erscheint keine E-Mail-Adresse.</p>';
    $selected = (array)get_user_meta($user->ID, 'urstein_public_fields', true);
    foreach (public_fields() as $key=>$label) {
        echo '<label><input type="checkbox" name="urstein_public[]" value="'.esc_attr($key).'" ' .
            checked(in_array($key, $selected, true), true, false).'> '.esc_html($label).'</label><br>';
    }
}
function save_visibility($id) {
    if (!current_user_can('edit_user', $id) || !wp_verify_nonce($_POST['urstein_visibility_nonce'] ?? '', 'urstein-profile-'.$id)) return;
    update_user_meta($id, 'urstein_public_fields', array_values(array_intersect(array_keys(public_fields()), (array)($_POST['urstein_public'] ?? []))));
    $values = wp_unslash($_POST['urstein_profile'] ?? []);
    foreach (profile_inputs() as $key=>$input) {
        if (!is_array($values) || !is_string($values[$key] ?? null)) continue;
        $value = sanitize_text_field($values[$key]);
        if ($input[1] === 'number') {
            $year = absint($value);
            $value = $year >= 1900 && $year <= (int)gmdate('Y') ? (string)$year : '';
        } elseif ($input[1] === 'email') {
            $value = sanitize_email($value);
            if (!is_email($value)) $value = '';
        } else {
            $value = mb_substr($value, 0, 80);
        }
        update_user_meta($id, $key, $value);
    }
}
foreach (['show_user_profile','edit_user_profile'] as $hook) add_action($hook, __NAMESPACE__ . '\\visibility_form');
// Priority 20: after the theme has saved its own profile fields.
foreach (['personal_options_update','edit_user_profile_update'] as $hook) add_action($hook, __NAMESPACE__ . '\\save_visibility', 20);

add_action('admin_menu', function () {
    add_menu_page('Bestellungen','Bestellungen','edit_shop','urstein-orders', __NAMESPACE__ . '\\orders_screen','dashicons-clipboard');
    add_options_page('Pfadi-Website','Pfadi-Website','manage_options','urstein-site', __NAMESPACE__ . '\\settings_screen');
});
function settings_screen() {
    if (!current_user_can('manage_options')) return;
    if (isset($_POST['urstein_settings'])) {
        check_admin_referer('urstein-settings');
        foreach (['urstein_team_email','urstein_shop_email'] as $key) {
            $email = sanitize_email(wp_unslash($_POST[$key] ?? ''));
            if (!is_email($email)) wp_die('Bitte gültige Teamadressen eintragen.');
            update_option($key, $email);
        }
        // Optional: an empty field sends the feedback to the team address.
        $feedback = sanitize_email(wp_unslash($_POST['urstein_feedback_email'] ?? ''));
        if ($feedback !== '' && !is_email($feedback)) wp_die('Bitte eine gültige Adresse für das Feedback eintragen.');
        update_option('urstein_feedback_email', $feedback, false);
        update_option('urstein_gallery_album', absint($_POST['album']));
        // Only the hash is stored. An empty field keeps the current password.
        $password = trim((string)wp_unslash($_POST['urstein_gallery_password'] ?? ''));
        if ($password !== '') {
            if (strlen($password) < 8 || strlen($password) > 200) wp_die('Das Foto-Passwort braucht mindestens 8 Zeichen.');
            update_option('urstein_gallery_password', wp_hash_password($password), false);
        }
    }
    $notice = '';
    if (isset($_POST['urstein_test_mail'])) {
        check_admin_referer('urstein-settings');
        $to = get_option('urstein_team_email', '');
        $error = '';
        $catch = function ($failure) use (&$error) { $error = $failure->get_error_message(); };
        add_action('wp_mail_failed', $catch);
        $sent = is_email($to) && wp_mail($to, 'Test der Pfadi-Website',
            "Diese Test-E-Mail wurde im WordPress-Dashboard ausgelöst.\nWenn sie ankommt, funktioniert der Versand für Kontaktformular und Bestellungen.");
        remove_action('wp_mail_failed', $catch);
        $text = $sent ? 'Test-E-Mail an '.$to.' übergeben. Bitte das Postfach prüfen, auch den Spam-Ordner.'
            : 'Der Versand ist fehlgeschlagen: '.($error ?: 'Es ist keine gültige Teamadresse gespeichert.');
        $notice = '<div class="notice notice-'.($sent ? 'success' : 'error').'"><p>'.esc_html($text).'</p></div>';
    }
    echo '<div class="wrap"><h1>Pfadi-Website</h1>'.$notice.'<form method="post">';
    wp_nonce_field('urstein-settings');
    foreach (['urstein_team_email'=>'Öffentliche Teamadresse und Kontaktpostfach','urstein_shop_email'=>'Postfach der Bekleidungsstelle'] as $key=>$label) {
        echo '<p><label>'.esc_html($label).' <input required type="email" name="'.esc_attr($key).'" value="'.esc_attr(get_option($key, '')).'"></label></p>';
    }
    echo '<p><label>Postfach für Feedback zur Website <input type="email" name="urstein_feedback_email" value="'.esc_attr(get_option('urstein_feedback_email', '')).'"></label><br>';
    echo '<span class="description">Wird auf der Website nicht angezeigt. Leer lassen, dann geht das Feedback an die Teamadresse.</span></p>';
    echo '<p><label>FooGallery-Album für die Seite «Bilder» (ID) <input type="number" min="1" name="album" value="'.absint(get_option('urstein_gallery_album', 542)).'"></label></p>';
    $has_password = get_option('urstein_gallery_password', '') !== '';
    echo '<p><label>Neues Passwort für die Fotos <input type="password" name="urstein_gallery_password" minlength="8" maxlength="200" autocomplete="new-password"></label><br>';
    echo '<span class="description">'.esc_html($has_password
        ? 'Es ist ein Passwort gesetzt. Feld leer lassen, um es zu behalten. Ein neues Passwort meldet alle Familien wieder ab.'
        : 'Noch kein Passwort gesetzt: Die Fotos sind auf der Website geschlossen. Das Passwort geben die Leitenden den Familien weiter.').'</span></p>';
    submit_button('Speichern', 'primary', 'urstein_settings');
    echo '<p>Kontaktformular und Bestellungen brauchen den E-Mail-Versand von WordPress. Der Test schickt eine E-Mail an die gespeicherte Teamadresse.</p>';
    submit_button('Test-E-Mail senden', 'secondary', 'urstein_test_mail', false, ['formnovalidate'=>'formnovalidate']);
    echo '</form></div>';
}

function orders_screen() {
    global $wpdb;
    if (!current_user_can('edit_shop')) wp_die('Zugriff verweigert.');
    $table = orders_table();
    $states = ['new'=>'Neu', 'processing'=>'In Bearbeitung', 'fulfilled'=>'Erledigt'];
    if (isset($_POST['order_id'])) {
        $id = absint($_POST['order_id']);
        check_admin_referer('urstein-order-'.$id);
        $state = $_POST['order_status'] ?? '';
        if (isset($states[$state])) $wpdb->update($table, ['status'=>$state], ['id'=>$id]);
    }
    $catalogue = products();
    if (isset($_POST['save_sizes']) && !is_wp_error($catalogue)) {
        check_admin_referer('urstein-sizes');
        $sizes = [];
        foreach ($catalogue as $p) {
            $value = sanitize_text_field(wp_unslash($_POST['sizes'][$p['id']] ?? ''));
            $sizes[$p['id']] = array_values(array_unique(array_filter(array_map('trim', explode(',', $value)), 'strlen')));
        }
        update_option('urstein_product_sizes', $sizes);
        $catalogue = products();
    }
    echo '<div class="wrap"><h1>Bestellungen</h1>';
    $page = max(1, absint($_GET['paged'] ?? 1));
    $rows = $wpdb->get_results($wpdb->prepare("SELECT * FROM $table ORDER BY id DESC LIMIT 26 OFFSET %d", ($page-1)*25));
    if (!$rows) echo '<p>Keine Bestellungen.</p>';
    foreach (array_slice($rows, 0, 25) as $row) {
        $customer = json_decode($row->customer, true);
        echo '<article><h2>#'.(int)$row->id.' · '.esc_html($customer['name']).' · CHF '.esc_html(number_format($row->cents/100, 2)).'</h2>';
        echo '<p>'.esc_html(get_date_from_gmt($row->created)).' · E-Mail-Benachrichtigung: '.
            esc_html(['sent'=>'versendet','failed'=>'fehlgeschlagen','pending'=>'ausstehend'][$row->notification] ?? '').'</p>';
        echo '<p>'.nl2br(esc_html(implode("\n", array_filter(array_values($customer))))).'</p><ul>';
        foreach (json_decode($row->items, true) as $item) {
            echo '<li>'.esc_html($item['quantity'].' × '.$item['name'].' '.$item['size'].' · CHF '.number_format($item['cents']/100, 2).' pro Stück').'</li>';
        }
        echo '</ul><form method="post">';
        wp_nonce_field('urstein-order-'.$row->id);
        echo '<input type="hidden" name="order_id" value="'.(int)$row->id.'"><label>Status <select name="order_status">';
        foreach ($states as $key=>$label) echo '<option value="'.esc_attr($key).'" '.selected($key,$row->status,false).'>'.esc_html($label).'</option>';
        echo '</select></label> <button class="button">Speichern</button></form></article>';
    }
    if ($page > 1) echo '<a href="'.esc_url(add_query_arg('paged', $page-1)).'">Neuere Bestellungen</a> ';
    if (count($rows) > 25) echo '<a href="'.esc_url(add_query_arg('paged', $page+1)).'">Ältere Bestellungen</a>';
    echo '<h2>Artikelgrössen</h2><p>Verfügbare Grössen durch Kommas trennen. Bei Artikeln ohne Grössen das Feld leer lassen.</p><form method="post">';
    wp_nonce_field('urstein-sizes');
    foreach (is_wp_error($catalogue) ? [] : $catalogue as $p) {
        echo '<p><label>'.esc_html($p['name']).' <input name="sizes['.(int)$p['id'].']" value="'.esc_attr(implode(', ', $p['sizes'])).'"></label></p>';
    }
    submit_button('Grössen speichern','secondary','save_sizes');
    echo '</form></div>';
}
