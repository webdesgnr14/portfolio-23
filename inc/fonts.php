<?php
/**
 * Loads the Google Fonts stylesheet (used by src/scss/base/_fonts.scss'
 * font-family declarations) non-blocking, instead of a CSS @import nested
 * inside the already render-blocking app bundle stylesheet.
 *
 * @file
 * @package Portfolio23
 */

/**
 * The Google Fonts stylesheet URL. Kept in one place so the preconnect
 * origins and the preload/noscript links below can't drift out of sync
 * with each other or with the families actually declared in _fonts.scss.
 *
 * @return string
 */
function portfolio_twenty_three_google_fonts_url() {
	return 'https://fonts.googleapis.com/css2?family=Bilbo+Swash+Caps&family=Gentium+Book+Basic&family=Lato:wght@300&family=Encode+Sans:wght@300&family=Bitter:wght@700&family=Raleway:wght@400;700&family=Oswald:wght@700&family=Oxygen:wght@300&family=Roboto:wght@300;400&family=Open+Sans&display=swap';
}

/**
 * Adds preconnect hints for the two Google Fonts origins.
 *
 * @param array  $urls          Resource hint URLs.
 * @param string $relation_type The relation type ('dns-prefetch', 'preconnect', etc).
 * @return array
 */
function portfolio_twenty_three_fonts_resource_hints( $urls, $relation_type ) {
	if ( 'preconnect' === $relation_type ) {
		$urls[] = 'https://fonts.googleapis.com';
		$urls[] = array(
			'href'        => 'https://fonts.gstatic.com',
			'crossorigin' => 'anonymous',
		);
	}

	return $urls;
}
add_filter( 'wp_resource_hints', 'portfolio_twenty_three_fonts_resource_hints', 10, 2 );

/**
 * Prints a preload+swap <link> for the Google Fonts stylesheet (with a
 * <noscript> fallback), so it loads without blocking rendering.
 */
function portfolio_twenty_three_preload_google_fonts() {
	$url = portfolio_twenty_three_google_fonts_url();

	printf( '<link rel="preload" as="style" href="%s" onload="this.onload=null;this.rel=\'stylesheet\'">' . "\n", esc_url( $url ) );
	// phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedStylesheet -- noscript-only fallback for no-JS clients; the preload+swap link above is what JS users get, intentionally not enqueued.
	printf( '<noscript><link rel="stylesheet" href="%s"></noscript>' . "\n", esc_url( $url ) );
}
add_action( 'wp_head', 'portfolio_twenty_three_preload_google_fonts', 1 );
