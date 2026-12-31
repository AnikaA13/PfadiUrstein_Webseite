<?php
namespace Urstein\PublicSite;
defined('ABSPATH') || exit;

function groups() {
    global $wpdb;
    $rows = $wpdb->get_results('SELECT id,title,page,has_event,image,color,album FROM `groups` ORDER BY id');
    if ($wpdb->last_error) return failure('Gruppen konnten nicht geladen werden.', 503);
    return array_map(function ($row) {
        return ['id' => (int)$row->id, 'title' => $row->title, 'has_event' => (bool)$row->has_event,
            'page_id' => (int)$row->page, 'image_url' => wp_get_attachment_image_url($row->image, 'large') ?: null,
            'color' => sanitize_hex_color($row->color ?? ''), 'album' => (int)$row->album ?: null];
    }, $rows);
}

function swiss_time($value) {
    if (!$value) return '';
    try {
        return (new \DateTimeImmutable($value, new \DateTimeZone('Europe/Zurich')))->format(DATE_ATOM);
    } catch (\Exception $e) { return ''; }
}

function file_url($id, $key) {
    $file = get_post_meta($id, $key, true);
    return is_array($file) && isset($file['url']) ? esc_url_raw($file['url'], ['https','http']) : null;
}

function record($post, $full = false) {
    $id = $post->ID;
    $type = $post->post_type;
    $item = ['id' => $id, 'slug' => $post->post_name, 'title' => ['rendered' => $post->post_title],
        'date' => get_post_datetime($post)->format(DATE_ATOM), 'link' => "/$type/{$post->post_name}",
        'content' => ['rendered' => $full ? wp_kses_post(apply_filters('the_content', $post->post_content)) : ''],
        'image' => get_the_post_thumbnail_url($id, 'large') ?: null];
    if ($type === 'place') {
        $url = trim($post->post_content);
        $x = get_post_meta($id, 'x', true);
        $y = get_post_meta($id, 'y', true);
        $item['mapUrl'] = wp_http_validate_url($url) ? $url :
            (is_numeric($x) && is_numeric($y) ? "https://map.search.ch/?x=$x&y=$y" : '');
    }
    if ($type === 'download') $item['download_url'] = file_url($id, 'download');
    if ($type === 'event' || $type === 'camp') {
        $all = get_post_meta($id);
        $meta = [];
        $fields = $type === 'event' ? ['start_time','end_time','bring','finish_place'] : ['start_date','end_date'];
        foreach (array_merge($fields, ['description','place']) as $key) {
            $value = $all[$key][0] ?? '';
            $meta[$key] = substr($key, -5) === '_time' ? swiss_time($value) : $value;
        }
        foreach ($all as $key => $values) {
            if (preg_match('/^group[0-9]+$/D', $key) && $values[0] === '1') $meta[$key] = '1';
        }
        $item['meta'] = $meta;
        if ($type === 'camp') {
            $item['signup_sheet'] = file_url($id, 'signup_sheet');
            $item['last_info'] = file_url($id, 'last_info');
        }
    }
    return $item;
}

function records($request) {
    $type = $request['kind'];
    $args = ['post_type' => $type, 'post_status' => 'publish', 'has_password' => false,
        'posts_per_page' => $type === 'news' ? 10 : -1, 'suppress_filters' => false];
    if ($type === 'event') {
        // The theme stores datetime-local values as Zurich wall time.
        $args['meta_query'] = [['key' => 'end_time', 'compare' => '>=', 'type' => 'DATETIME',
            'value' => wp_date('Y-m-d H:i:s', null, new \DateTimeZone('Europe/Zurich'))]];
        $args['meta_key'] = 'start_time';
        $args['orderby'] = 'meta_value';
        $args['order'] = 'ASC';
    }
    return array_map(__NAMESPACE__ . '\\record', get_posts($args));
}

function detail($request) {
    $path = $request['path'];
    if (!is_string($path) || strlen($path) > 1024) return failure('Ungültiger Pfad.');
    $post = get_page_by_path(trim($path, '/'), OBJECT, [$request['kind']]);
    return public_post($post, $request['kind']) ? record($post, true) : failure('Seite nicht gefunden.', 404);
}

function profiles($council) {
    $roles = $council ? ['parents_council_president' => 'Präsidium', 'parents_council_vice_president' => 'Vizepräsidium',
        'parents_council_cashier' => 'Kasse', 'parents_council_actuary' => 'Aktuariat', 'parents_council_club_house' => 'Heimverwaltung',
        'parents_council_auditor' => 'Revision', 'shop_admin' => 'Bekleidung', 'parents_council' => 'Beisitz'] :
        ['president' => 'Abteilungsleitung', 'division_leader' => 'Stufenleitung', 'leader' => 'Leitung'];
    $args = ['role__in' => array_keys($roles), 'orderby' => 'display_name'];
    if ($council) { $args['meta_key'] = 'group'; $args['meta_value'] = '102'; }
    $result = [];
    foreach (get_users($args) as $user) {
        $id = $user->ID;
        $role = array_key_first(array_intersect_key($roles, array_flip($user->roles)));
        $group = (int)get_user_meta($id, 'group', true);
        $stufen = [2=>'Biberstufe',3=>'Wolfsstufe',4=>'Wolfsstufe',5=>'Pfadistufe',6=>'Piostufe'];
        if (!$council && $role !== 'president' && !$group) continue;
        $public = (array)get_user_meta($id, 'urstein_public_fields', true);
        $meta = function ($key) use ($id, $public) {
            return in_array($key, $public, true) ? (string)get_user_meta($id, $key, true) : '';
        };
        $avatar = get_user_meta($id, 'basic_user_avatar', true);
        // An address entered for the website wins over the account address. Without either, the card shows no address.
        $own_email = (string)get_user_meta($id, 'urstein_public_email', true);
        if (!is_email($own_email)) $own_email = in_array('email', $public, true) ? $user->user_email : '';
        $result[] = ['id' => $id, 'groupId' => $group, 'name' => trim($meta('first_name').' '.$meta('last_name')),
            'pfadiname' => $meta('nickname'), 'funktion' => $roles[$role], 'stufe' => $stufen[$group] ?? '',
            'imageUrl' => in_array('photo', $public, true) && is_array($avatar) ? esc_url_raw($avatar['full'] ?? $avatar[0] ?? '') : '',
            'email' => $own_email,
            'telefon' => $meta('tel'), 'beruf' => $meta('beruf'), 'seitLeiter' => $meta('seit_leiter'), 'seitPfadi' => $meta('seit_pfadi')];
    }
    return $result;
}

// The photos are for Pfadi families only. One shared password, set under Einstellungen → Pfadi-Website,
// opens the galleries in a browser for 30 days. As long as no password is set, the galleries stay closed.
// This protects the gallery pages. The image files themselves keep their address in wp-content/uploads.
function gallery_token($expires) {
    $hash = (string)get_option('urstein_gallery_password', '');
    return $hash === '' ? '' : $expires . '.' . hash_hmac('sha256', $expires . '|' . $hash, wp_salt('auth'));
}

function gallery_unlocked($request) {
    $token = (string)$request->get_header('X-Urstein-Photos');
    $expires = (int)$token;
    $valid = gallery_token($expires);
    return $expires > time() && $valid !== '' && hash_equals($valid, $token);
}

function gallery_response($data) {
    if (is_wp_error($data)) return $data;
    $response = new \WP_REST_Response($data);
    $response->header('Cache-Control', 'private, no-store');
    return $response;
}

function gallery_login($request) {
    $hash = (string)get_option('urstein_gallery_password', '');
    if ($hash === '') return failure('Die Fotos sind zurzeit nicht freigeschaltet.', 503);
    // Slow down guessing: ten wrong tries per address, then a break of 15 minutes.
    $key = 'urstein_photo_tries_' . md5($_SERVER['REMOTE_ADDR'] ?? '');
    $tries = (int)get_transient($key);
    if ($tries >= 10) return failure('Zu viele Versuche. Bitte in 15 Minuten nochmals probieren.', 429);
    $password = $request['password'];
    if (!is_string($password) || strlen($password) > 200 || !wp_check_password($password, $hash)) {
        set_transient($key, $tries + 1, 15 * MINUTE_IN_SECONDS);
        return failure('Das Passwort stimmt nicht.', 403);
    }
    $expires = time() + 30 * DAY_IN_SECONDS;
    return gallery_response(['token' => gallery_token($expires), 'expires' => $expires]);
}

function gallery_photo_ids($gallery) {
    $key = defined('FOOGALLERY_META_ATTACHMENTS') ? FOOGALLERY_META_ATTACHMENTS : 'foogallery_attachments';
    return array_values(array_filter(array_map('absint', (array)get_post_meta($gallery, $key, true))));
}

// A resized copy if WordPress made one, otherwise nothing (never the original as a preview).
function gallery_size($id, $size) {
    $image = wp_get_attachment_image_src($id, $size);
    return $image && !empty($image[3]) ? $image[0] : '';
}

function gallery_posts($album) {
    $post = get_post($album);
    if (!$album || !public_post($post, 'foogallery-album')) return [];
    $ids = get_post_meta($album, 'foogallery_album_galleries', true);
    return !$ids || !is_array($ids) ? [] : get_posts(['post_type' => 'foogallery', 'post_status' => 'publish',
        'has_password' => false, 'post__in' => array_map('absint', $ids), 'orderby' => 'post__in', 'posts_per_page' => -1]);
}

function galleries($request) {
    if (!gallery_unlocked($request)) return failure('Bitte zuerst das Passwort eingeben.', 401);
    $album = (int)get_option('urstein_gallery_album', 542);
    if ($request['group']) {
        global $wpdb;
        $album = (int)$wpdb->get_var($wpdb->prepare('SELECT album FROM `groups` WHERE id=%d', $request['group']));
    }
    return gallery_response(array_map(function ($p) {
        $ids = gallery_photo_ids($p->ID);
        $cover = $ids ? (gallery_size($ids[0], 'medium_large') ?: wp_get_attachment_image_url($ids[0], 'medium')) : '';
        return ['slug'=>$p->post_name, 'title'=>$p->post_title, 'count'=>count($ids), 'cover'=>$cover ?: null];
    }, gallery_posts($album)));
}

function visible_gallery($post) {
    if (!public_post($post, 'foogallery')) return false;
    global $wpdb;
    $albums = $wpdb->get_col('SELECT DISTINCT album FROM `groups` WHERE album > 0');
    array_unshift($albums, (int)get_option('urstein_gallery_album', 542));
    foreach (array_unique($albums) as $album) {
        if (!public_post(get_post($album), 'foogallery-album')) continue;
        $ids = get_post_meta($album, 'foogallery_album_galleries', true);
        if (is_array($ids) && in_array($post->ID, array_map('intval', $ids), true)) return true;
    }
    return false;
}

function gallery($request) {
    if (!gallery_unlocked($request)) return failure('Bitte zuerst das Passwort eingeben.', 401);
    $post = get_page_by_path(sanitize_title($request['slug']), OBJECT, ['foogallery']);
    if (!visible_gallery($post)) return failure('Galerie nicht gefunden.', 404);
    $images = [];
    foreach (gallery_photo_ids($post->ID) as $id) {
        $full = wp_get_attachment_image_url($id, 'full');
        // url: original, large: for the big view, thumbnail: for the overview
        if ($full) $images[] = ['url'=>$full, 'large'=>gallery_size($id, 'large') ?: $full,
            'thumbnail'=>gallery_size($id, 'medium_large') ?: wp_get_attachment_image_url($id, 'medium') ?: $full,
            'alt'=>(string)get_post_meta($id, '_wp_attachment_image_alt', true)];
    }
    return gallery_response(['title'=>$post->post_title, 'images'=>$images]);
}

function search($request) {
    $term = input_text($request, 'q', 200);
    if (!$term) return [];
    $posts = get_posts(['s'=>$term, 'post_type'=>['page','event','camp','news','download'],
        'post_status'=>'publish','has_password'=>false,'posts_per_page'=>50]);
    return array_map(function ($p) { return ['title'=>$p->post_title, 'url'=>get_permalink($p)]; }, $posts);
}

function home_photos() {
    $front = (int)get_option('page_on_front');
    $slider = (int)get_post_meta($front, 'slider', true);
    $images = [];
    if ($front && $slider && shortcode_exists('metaslider') && class_exists('WP_HTML_Tag_Processor')) {
        $html = new \WP_HTML_Tag_Processor(do_shortcode('[metaslider id="'.$slider.'"]'));
        while ($html->next_tag('img')) {
            $url = esc_url_raw($html->get_attribute('src') ?? '', ['http','https']);
            if ($url) $images[$url] = ['url'=>$url,'title'=>(string)$html->get_attribute('alt')];
        }
    }
    $cover = $front ? get_the_post_thumbnail_url($front, 'large') : null;
    if (!$images && $cover) $images[] = ['url'=>$cover,'title'=>'Pfadi Urstein'];
    return array_values($images);
}
