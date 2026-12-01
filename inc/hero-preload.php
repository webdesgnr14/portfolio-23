<?php
/**
 * Removes the homepage's REST-call waterfall for the hero section.
 *
 * Home.jsx/Hero.jsx normally can't start downloading the hero image until:
 * HTML -> JS bundle parses/executes -> React mounts -> `wp/v2/pages/2`
 * resolves -> `wp/v2/media?include=...` resolves -> the <img> finally gets
 * a real `src`. This file resolves that same data server-side (via WP's
 * internal REST dispatch, so the shape matches byte-for-byte) and:
 *
 *   1. Inlines it as `window.__PRELOADED_API__`, which useApi.jsx reads
 *      from before firing a fetch, skipping both REST round trips.
 *   2. Emits a <link rel=preload> for the hero's first image so the
 *      browser starts the real image download immediately, instead of
 *      waiting for React to set the <img> tag's src.
 *
 * @file
 * @package Portfolio23
 */

/**
 * Resolves the homepage's `pages/2` data and the hero's `media?include=...`
 * data via WP's internal REST dispatch, matching the exact cache keys
 * `useApi.jsx` builds from `useAPI('pages/2')` / `useAPI('media?include=' + imageIDs)`.
 *
 * @return array|null {
 *     @type string $pages_key  Cache key for the pages/2 response.
 *     @type mixed  $pages_data Decoded pages/2 REST response.
 *     @type string $media_key  Cache key for the media response, or null if there's no hero image.
 *     @type mixed  $media_data Decoded media REST response.
 *     @type int[]  $image_ids  Hero image attachment IDs, in field order.
 * }
 */
function portfolio_twenty_three_get_home_preload_data() {
	static $cached = false;

	if ( false !== $cached ) {
		return $cached;
	}

	$pages_request  = new WP_REST_Request( 'GET', '/wp/v2/pages/2' );
	$pages_response = rest_do_request( $pages_request );

	if ( $pages_response->is_error() ) {
		$cached = null;
		return $cached;
	}

	$pages_data = rest_get_server()->response_to_data( $pages_response, false );
	$hero       = $pages_data['acf']['hero'] ?? null;
	$image_ids  = array();

	if ( ! empty( $hero['images'] ) && is_array( $hero['images'] ) ) {
		foreach ( $hero['images'] as $image ) {
			if ( ! empty( $image['image'] ) ) {
				$image_ids[] = (int) $image['image'];
			}
		}
	}

	$media_key  = null;
	$media_data = null;

	if ( ! empty( $image_ids ) ) {
		$media_key     = 'media?include=' . implode( ',', $image_ids );
		$media_request = new WP_REST_Request( 'GET', '/wp/v2/media' );
		$media_request->set_param( 'include', implode( ',', $image_ids ) );
		$media_response = rest_do_request( $media_request );

		if ( ! $media_response->is_error() ) {
			$media_data = rest_get_server()->response_to_data( $media_response, false );
		}
	}

	$cached = array(
		'pages_key'  => 'pages/2',
		'pages_data' => $pages_data,
		'media_key'  => $media_key,
		'media_data' => $media_data,
		'image_ids'  => $image_ids,
	);

	return $cached;
}

/**
 * Inlines the preloaded REST data before the appBundle script runs.
 */
function portfolio_twenty_three_inline_preloaded_api() {
	if ( ! is_front_page() ) {
		return;
	}

	$data = portfolio_twenty_three_get_home_preload_data();

	if ( empty( $data ) ) {
		return;
	}

	$cache = array( $data['pages_key'] => $data['pages_data'] );

	if ( $data['media_key'] && null !== $data['media_data'] ) {
		$cache[ $data['media_key'] ] = $data['media_data'];
	}

	wp_add_inline_script(
		'appBundle',
		'window.__PRELOADED_API__ = ' . wp_json_encode( $cache ) . ';',
		'before'
	);
}
add_action( 'wp_enqueue_scripts', 'portfolio_twenty_three_inline_preloaded_api', 20 );

/**
 * Preloads the hero's first/active-slide image so the browser starts the
 * real network request before React has mounted.
 */
function portfolio_twenty_three_preload_hero_image() {
	if ( ! is_front_page() ) {
		return;
	}

	$data = portfolio_twenty_three_get_home_preload_data();

	if ( empty( $data['image_ids'][0] ) ) {
		return;
	}

	$attachment_id = $data['image_ids'][0];
	$src           = wp_get_attachment_image_url( $attachment_id, 'full' );

	if ( ! $src ) {
		return;
	}

	$srcset = wp_get_attachment_image_srcset( $attachment_id, 'full' );
	$sizes  = wp_get_attachment_image_sizes( $attachment_id, 'full' );

	printf(
		'<link rel="preload" as="image" fetchpriority="high" href="%s"%s%s>' . "\n",
		esc_url( $src ),
		$srcset ? ' imagesrcset="' . esc_attr( $srcset ) . '"' : '',
		$sizes ? ' imagesizes="' . esc_attr( $sizes ) . '"' : ''
	);
}
add_action( 'wp_head', 'portfolio_twenty_three_preload_hero_image', 1 );
