<?php
/**
 * Maps the current WordPress request to the matching React Router route in
 * src/components/App.jsx, so PHP can enqueue/preload the right per-route
 * JS+CSS chunk (and, for the homepage, the right hero data) instead of
 * shipping one bundle for every route.
 *
 * @file
 * @package Portfolio23
 */

/**
 * Returns the manifest key (as emitted by the Vite build) for the page
 * component matching the current request, or null if the current request
 * doesn't map to a known SPA route (the manifest's fallback/global bundle
 * still loads either way).
 *
 * @return string|null
 */
function portfolio_twenty_three_current_route_manifest_key() {
	if ( is_front_page() ) {
		return 'src/pages/Home.jsx';
	}

	if ( is_singular( 'project' ) ) {
		return 'src/pages/Project.jsx';
	}

	// Contact.jsx hardcodes `useAPI('pages/9')` - keep this in sync with
	// whichever WP page is configured as the actual Contact page.
	if ( is_page( 9 ) ) {
		return 'src/pages/Contact.jsx';
	}

	if ( is_404() ) {
		return 'src/pages/FourOhFour.jsx';
	}

	return null;
}

/**
 * Reads and decodes the Vite build manifest.
 *
 * @return array|null
 */
function portfolio_twenty_three_get_manifest() {
	static $manifest = null;

	if ( null !== $manifest ) {
		return $manifest;
	}

	$manifest_path = get_theme_file_path( '/build/.vite/manifest.json' );

	if ( ! file_exists( $manifest_path ) ) {
		return null;
	}

	// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	$manifest = json_decode( file_get_contents( $manifest_path ), true );

	return $manifest;
}
