<?php
namespace Urstein\PublicSite;
defined('ABSPATH') || exit;

add_action('customize_register', function ($customizer) {
    $customizer->add_section('urstein_frontend', ['title'=>'Öffentliche Website']);
    $customizer->add_setting('urstein_angular_release', ['default'=>'', 'sanitize_callback'=>'sanitize_key']);
    $customizer->add_control('urstein_angular_release', ['section'=>'urstein_frontend', 'label'=>'Angular-Version',
        'description'=>'Verzeichnis unter wp-content/urstein. Ein leeres Feld aktiviert die bisherigen Vorlagen.']);
});

function page_titles() {
    return [''=>'Startseite', 'aktivitaeten'=>'Aktivitäten', 'lager'=>'Lager', 'leiterteam'=>'Leiterteam',
        'kontakt'=>'Kontakt', 'stufen'=>'Stufen', 'stufen/biber'=>'Biberstufe', 'stufen/woelfe'=>'Wolfsstufe',
        'stufen/pfader'=>'Pfadistufe', 'stufen/pio'=>'Piostufe', 'downloads'=>'Downloads', 'ueber-uns'=>'Über uns',
        'elternkomitee'=>'Elternkomitee','apv'=>'Alt-Pfader-Verein',
        'shop'=>'Pfadi-Shop', 'schnuppern'=>'Schnuppern', 'pfadiheim'=>'Pfadiheim',
        'bilder'=>'Bilder', 'impressum'=>'Impressum und Datenschutz',
        'suche'=>'Suche','offline'=>'Offline'];
}
function redirects() {
    return ['home'=>'','anschlag'=>'aktivitaeten','uber-uns'=>'ueber-uns','gruppen'=>'stufen',
        'gruppen/biberstufe'=>'stufen/biber','gruppen/kelten'=>'stufen/pfader','gruppen/piostufe'=>'stufen/pio',
        'gruppen/puma'=>'stufen/woelfe?gruppe=3','gruppen/cobra'=>'stufen/woelfe?gruppe=4',
        'kontakt/elternrat'=>'elternkomitee','kontakt/leiterteam'=>'leiterteam','uber-uns/downloads'=>'downloads',
        'uber-uns/kalender'=>'aktivitaeten','kalender'=>'aktivitaeten','jubilaeum'=>'bilder',
        'abteilungskomitee'=>'elternkomitee','uber-uns/pfadiheim'=>'pfadiheim','uber-uns/informationen-zu-lagern'=>'lager',
        'fotos'=>'bilder','bilder-neu'=>'bilder','new_order_action'=>'shop','wiki'=>'ueber-uns'];
}

add_action('template_redirect', function () {
    $release = get_theme_mod('urstein_angular_release', '');
    if (!$release || $release !== sanitize_key($release) || is_admin() || is_preview() || is_customize_preview()
        || is_feed() || is_trackback() || is_embed() || is_robots() || is_favicon() || is_attachment()
        || isset($_GET['rest_route']) || wp_doing_ajax()) return;
    $path = trim(rawurldecode(wp_parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)), '/');
    if (preg_match('~^(wp-|xmlrpc\.php|index\.php|\.well-known/)|\.(xml|xsl|js|css|png|jpe?g|pdf|ico|webp|woff2?)$~i', $path)) return;
    $index = WP_CONTENT_DIR . '/urstein/' . $release . '/index.html';
    if (!is_readable($index)) return;
    $method = $_SERVER['REQUEST_METHOD'];
    if (!in_array($method, ['GET','HEAD'], true)) {
        status_header(405); header('Allow: GET, HEAD'); exit;
    }
    $legacy = redirects();
    if (isset($legacy[$path])) { wp_safe_redirect(home_url('/'.$legacy[$path]), 301); exit; }
    if (preg_match('~^(?:fotos|gruppen/[^/]+)/gallery/([^/]+)$~', $path, $m)) {
        wp_safe_redirect(home_url('/bilder/gallery/'.rawurlencode($m[1])), 301); exit;
    }
    if (is_search()) { wp_safe_redirect(add_query_arg('q', get_search_query(false), home_url('/suche')), 301); exit; }
    $post = get_queried_object();
    if (($path === '' && isset($_GET['p'])) || isset($_GET['page_id'])) {
        if ($post instanceof \WP_Post && public_post($post, $post->post_type)) {
            wp_safe_redirect(get_permalink($post), 301); exit;
        }
    }
    $titles = page_titles();
    $title = $titles[$path] ?? null;
    $description = '';
    $image = '';
    // The galleries are behind the photo password, so their names stay out of the page source.
    $photos = $path === 'bilder' || strpos($path, 'bilder/gallery/') === 0;
    if ($photos) $title = 'Bilder';
    if ($title === null) {
        if (preg_match('~^(event|camp|news|download)/([^/]+)$~', $path, $m)) {
            $type = $m[1];
            $post = get_page_by_path($m[2], OBJECT, [$type]);
        } else {
            $type = 'page';
            $post = get_page_by_path($path, OBJECT, ['page']);
        }
        if (public_post($post, $type)) {
            $title = $post->post_title;
            $description = wp_trim_words(wp_strip_all_tags(strip_shortcodes($post->post_excerpt ?: $post->post_content)), 32);
            if ($type === 'event' || $type === 'camp') {
                $start_key = $type === 'event' ? 'start_time' : 'start_date';
                $start = swiss_time(get_post_meta($post->ID, $start_key, true));
                $place_id = (int)get_post_meta($post->ID, 'place', true);
                $place = $place_id ? get_post($place_id) : null;
                $description = implode(' · ', array_filter([
                    $start ? wp_date($type === 'event' ? 'd.m.Y H:i' : 'd.m.Y', strtotime($start), new \DateTimeZone('Europe/Zurich')) : '',
                    public_post($place, 'place') ? $place->post_title : '',
                    wp_trim_words(wp_strip_all_tags(get_post_meta($post->ID, 'description', true)), 24),
                ]));
            }
            $image = get_the_post_thumbnail_url($post, 'large');
        }
    }
    status_header($title === null ? 404 : 200);
    $title = ($title ?? 'Seite nicht gefunden').' · Pfadi Urstein';
    nocache_headers();
    header('Content-Type: text/html; charset=UTF-8');
    $html = file_get_contents($index);
    $html = preg_replace('~<base href="[^"]*">~', '<base href="'.esc_url(content_url('/urstein/'.$release.'/')).'">', $html, 1);
    $tags = '<title>'.esc_html($title).'</title><meta property="og:title" content="'.esc_attr($title).'">';
    $tags .= '<meta property="og:type" content="website"><meta property="og:locale" content="de_CH">';
    if ($photos) $tags .= '<meta name="robots" content="noindex">';
    $tags .= '<meta property="og:url" content="'.esc_url(home_url('/'.$path)).'">';
    $image = $image ?: content_url('/urstein/'.$release.'/assets/Pictures/Logo.jpg');
    if ($image) $tags .= '<meta property="og:image" content="'.esc_url($image).'">';
    if ($description !== '') $tags .= '<meta property="og:description" content="'.esc_attr($description).'">';
    $html = preg_replace_callback('~<title>.*?</title>~s', function () use ($tags) {return $tags;}, $html, 1);
    if ($method !== 'HEAD') echo $html;
    exit;
}, 0);

add_action('init', function () {
    if (($_GET['urstein_worker'] ?? '') !== 'retire') return;
    nocache_headers();
    header('Content-Type: application/javascript; charset=utf-8');
    header('Service-Worker-Allowed: /');
    readfile(__DIR__.'/retire-worker.js');
    exit;
});
