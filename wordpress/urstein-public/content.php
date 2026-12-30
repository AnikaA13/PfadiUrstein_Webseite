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
        'content' => ['rendered' => $full || $type === 'fact' ? wp_kses_post(apply_filters('the_content', $post->post_content)) : ''],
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
    } elseif ($type === 'fact') {
        $args['orderby'] = 'title';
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
        $stufen = [2=>'Biberstufe',3=>'Wolfsstufe',4=>'Wolfsstufe',5=>'Pfaderstufe',6=>'Piostufe'];
        if (!$council && $role !== 'president' && !$group) continue;
        $public = (array)get_user_meta($id, 'urstein_public_fields', true);
        $meta = function ($key) use ($id, $public) {
            return in_array($key, $public, true) ? (string)get_user_meta($id, $key, true) : '';
        };
        $avatar = get_user_meta($id, 'basic_user_avatar', true);
        $result[] = ['id' => $id, 'groupId' => $group, 'name' => trim($meta('first_name').' '.$meta('last_name')),
            'pfadiname' => $meta('nickname'), 'funktion' => $roles[$role], 'stufe' => $stufen[$group] ?? '',
            'imageUrl' => in_array('photo', $public, true) && is_array($avatar) ? esc_url_raw($avatar['full'] ?? $avatar[0] ?? '') : '',
            'email' => in_array('email', $public, true) ? $user->user_email : get_option('urstein_team_email', ''),
            'telefon' => $meta('tel'), 'beruf' => $meta('beruf'), 'seitLeiter' => $meta('seit_leiter'), 'seitPfadi' => $meta('seit_pfadi')];
    }
    return $result;
}

function gallery_posts($album) {
    $post = get_post($album);
    if (!$album || !public_post($post, 'foogallery-album')) return [];
    $ids = get_post_meta($album, 'foogallery_album_galleries', true);
    return !$ids || !is_array($ids) ? [] : get_posts(['post_type' => 'foogallery', 'post_status' => 'publish',
        'has_password' => false, 'post__in' => array_map('absint', $ids), 'orderby' => 'post__in', 'posts_per_page' => -1]);
}

function galleries($request) {
    $album = (int)get_option('urstein_gallery_album', 542);
    if ($request['group']) {
        global $wpdb;
        $album = (int)$wpdb->get_var($wpdb->prepare('SELECT album FROM `groups` WHERE id=%d', $request['group']));
    }
    return array_map(function ($p) { return ['slug'=>$p->post_name, 'title'=>$p->post_title]; }, gallery_posts($album));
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
    $post = get_page_by_path(sanitize_title($request['slug']), OBJECT, ['foogallery']);
    if (!visible_gallery($post)) return failure('Galerie nicht gefunden.', 404);
    $images = [];
    $attachment_key = defined('FOOGALLERY_META_ATTACHMENTS') ? FOOGALLERY_META_ATTACHMENTS : 'foogallery_attachments';
    foreach ((array)get_post_meta($post->ID, $attachment_key, true) as $id) {
        $full = wp_get_attachment_image_url((int)$id, 'full');
        if ($full) $images[] = ['url'=>$full, 'thumbnail'=>wp_get_attachment_image_url($id, 'medium') ?: $full,
            'alt'=>get_post_meta($id, '_wp_attachment_image_alt', true)];
    }
    return ['title'=>$post->post_title, 'images'=>$images];
}

function search($request) {
    $term = input_text($request, 'q', 200);
    if (!$term) return [];
    $posts = get_posts(['s'=>$term, 'post_type'=>['page','event','camp','news','fact','download'],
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
