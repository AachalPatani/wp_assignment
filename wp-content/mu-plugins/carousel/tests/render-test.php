<?php
/**
 * Standalone unit tests for wp-content/mu-plugins/carousel/src/carousel/render.php.
 *
 * Run with:
 *   D:\xampp\php\php.exe wp-content/mu-plugins/carousel/tests/render-test.php
 *
 * @package Devtask
 */

declare( strict_types = 1 );

define( 'ABSPATH', __DIR__ . '/../../../../' );

$GLOBALS['mock_post_meta']    = array();
$GLOBALS['mock_id_counters']  = array();

// --- Lightweight WordPress function stubs for isolated testing ---

if ( ! function_exists( 'absint' ) ) {
	function absint( $maybeint ): int {
		return abs( (int) $maybeint );
	}
}

if ( ! function_exists( 'wp_check_invalid_utf8' ) ) {
	function wp_check_invalid_utf8( $text ): string {
		$text = (string) $text;
		if ( '' === $text ) {
			return '';
		}
		return 1 === preg_match( '//u', $text ) ? $text : '';
	}
}

if ( ! function_exists( 'esc_html' ) ) {
	function esc_html( $text ): string {
		return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' );
	}
}

if ( ! function_exists( 'esc_attr' ) ) {
	function esc_attr( $text ): string {
		return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' );
	}
}

if ( ! function_exists( 'esc_url' ) ) {
	function esc_url( $url ): string {
		$url = trim( (string) $url );
		if ( '' === $url ) {
			return '';
		}
		// Reject unsafe schemes such as javascript: or data:.
		if ( preg_match( '/^\s*([a-zA-Z][a-zA-Z0-9+.-]*):/', $url, $matches ) ) {
			$scheme = strtolower( $matches[1] );
			if ( ! in_array( $scheme, array( 'http', 'https' ), true ) ) {
				return '';
			}
		}
		return htmlspecialchars( $url, ENT_QUOTES, 'UTF-8' );
	}
}

if ( ! function_exists( '__' ) ) {
	function __( $text, $domain = 'default' ): string {
		unset( $domain );
		return (string) $text;
	}
}

if ( ! function_exists( 'esc_attr__' ) ) {
	function esc_attr__( $text, $domain = 'default' ): string {
		return esc_attr( __( $text, $domain ) );
	}
}

if ( ! function_exists( 'esc_attr_e' ) ) {
	function esc_attr_e( $text, $domain = 'default' ): void {
		echo esc_attr__( $text, $domain );
	}
}

if ( ! function_exists( 'wp_unique_prefixed_id' ) ) {
	function wp_unique_prefixed_id( $prefix = '' ): string {
		$prefix = (string) $prefix;
		if ( ! isset( $GLOBALS['mock_id_counters'][ $prefix ] ) ) {
			$GLOBALS['mock_id_counters'][ $prefix ] = 0;
		}
		++$GLOBALS['mock_id_counters'][ $prefix ];
		return $prefix . $GLOBALS['mock_id_counters'][ $prefix ];
	}
}

if ( ! function_exists( 'get_post_meta' ) ) {
	function get_post_meta( $post_id, $key = '', $single = false ) {
		unset( $single );
		return $GLOBALS['mock_post_meta'][ (int) $post_id ][ (string) $key ] ?? '';
	}
}

if ( ! function_exists( 'get_block_wrapper_attributes' ) ) {
	function get_block_wrapper_attributes( array $extra_attributes = array() ): string {
		$attrs = array();
		$class = 'wp-block-devtask-carousel';
		if ( isset( $extra_attributes['class'] ) ) {
			$class .= ' ' . $extra_attributes['class'];
			unset( $extra_attributes['class'] );
		}
		$attrs[] = 'class="' . esc_attr( trim( $class ) ) . '"';

		foreach ( $extra_attributes as $name => $value ) {
			$attrs[] = esc_attr( (string) $name ) . '="' . esc_attr( (string) $value ) . '"';
		}
		return implode( ' ', $attrs );
	}
}

// --- Test runner helpers ---

const RENDER_FILE = __DIR__ . '/../src/carousel/render.php';

function render_carousel_block( array $attributes ): string {
	$content = '';
	$block   = null;
	ob_start();
	include RENDER_FILE;
	return (string) ob_get_clean();
}

function assert_same( $expected, $actual, string $message = '' ): void {
	if ( $expected !== $actual ) {
		$label = '' !== $message ? $message . ': ' : '';
		throw new RuntimeException(
			$label . 'Expected ' . var_export( $expected, true ) . ', got ' . var_export( $actual, true )
		);
	}
}

function assert_contains( string $needle, string $haystack, string $message = '' ): void {
	if ( false === strpos( $haystack, $needle ) ) {
		$label = '' !== $message ? $message . ': ' : '';
		throw new RuntimeException( $label . 'Missing expected substring: ' . $needle );
	}
}

function assert_not_contains( string $needle, string $haystack, string $message = '' ): void {
	if ( false !== strpos( $haystack, $needle ) ) {
		$label = '' !== $message ? $message . ': ' : '';
		throw new RuntimeException( $label . 'Unexpected substring found: ' . $needle );
	}
}

$passed = 0;
$failed = 0;

function run_test( string $name, callable $test_fn ): void {
	global $passed, $failed;
	$GLOBALS['mock_post_meta']   = array();
	$GLOBALS['mock_id_counters'] = array();

	try {
		$test_fn();
		++$passed;
		echo "PASS {$name}\n";
	} catch ( Throwable $e ) {
		++$failed;
		echo "FAIL {$name}\n  -> {$e->getMessage()}\n";
	}
}

// --- Test cases ---

run_test(
	'returns empty output when slides are missing or completely empty',
	function () {
		assert_same( '', render_carousel_block( array() ), 'No slides attribute' );
		assert_same(
			'',
			render_carousel_block(
				array(
					'slides' => array(
						array(
							'imageId'    => 0,
							'imageUrl'   => '',
							'heading'    => '   ',
							'text'       => '',
							'buttonText' => 'Click',
							'buttonUrl'  => '', // Button without URL does not count as populated.
						),
					),
				)
			),
			'Empty slide skipped'
		);
	}
);

run_test(
	'renders valid slide image, content, and new-tab CTA attributes',
	function () {
		$html = render_carousel_block(
			array(
				'slides' => array(
					array(
						'imageId'      => 42,
						'imageUrl'     => 'https://example.com/slide-1.jpg',
						'imageAlt'     => 'Hero banner',
						'heading'      => 'Welcome',
						'text'         => 'Short description',
						'buttonText'   => 'Learn more',
						'buttonUrl'    => 'https://example.com/more',
						'buttonNewTab' => true,
					),
				),
			)
		);

		assert_contains( 'src="https://example.com/slide-1.jpg"', $html );
		assert_contains( 'alt="Hero banner"', $html );
		assert_contains( 'loading="lazy"', $html );
		assert_contains( 'decoding="async"', $html );
		assert_contains( '<h3 class="devtask-carousel__heading">Welcome</h3>', $html );
		assert_contains( '<p class="devtask-carousel__text">Short description</p>', $html );
		assert_contains( 'target="_blank"', $html );
		assert_contains( 'rel="noopener noreferrer"', $html );
		assert_not_contains( '// ensure karta hai', $html );
	}
);

run_test(
	'falls back to attachment alt meta when imageAlt is not provided and imageId > 0',
	function () {
		$GLOBALS['mock_post_meta'][77]['_wp_attachment_image_alt'] = 'Media library alt';

		$html_fallback = render_carousel_block(
			array(
				'slides' => array(
					array(
						'imageId'  => 77,
						'imageUrl' => 'https://example.com/photo.jpg',
					),
				),
			)
		);
		assert_contains( 'alt="Media library alt"', $html_fallback );

		// Explicit empty string means decorative image and must not pull attachment meta.
		$html_decorative = render_carousel_block(
			array(
				'slides' => array(
					array(
						'imageId'  => 77,
						'imageUrl' => 'https://example.com/photo.jpg',
						'imageAlt' => '',
					),
				),
			)
		);
		assert_contains( 'alt=""', $html_decorative );
	}
);

run_test(
	'clamps autoplaySpeed and responsive slide counts within allowed bounds',
	function () {
		$html = render_carousel_block(
			array(
				'autoplay'      => true,
				'autoplaySpeed' => 99999,
				'slidesDesktop' => 20,
				'slidesTablet'  => 0,
				'slidesMobile'  => 9,
				'slides'        => array(
					array( 'heading' => 'One' ),
				),
			)
		);

		assert_contains( 'data-autoplay="true"', $html );
		assert_contains( 'data-autoplay-speed="15000"', $html );
		assert_contains( 'data-slides-desktop="6"', $html );
		assert_contains( 'data-slides-tablet="1"', $html );
		assert_contains( 'data-slides-mobile="3"', $html );
		assert_contains( '--devtask-slides-desktop:6;--devtask-slides-tablet:1;--devtask-slides-mobile:3;', $html );
	}
);

run_test(
	'hides arrows and dots for single slide and renders them with matching track id for multiple slides',
	function () {
		$single = render_carousel_block(
			array(
				'showArrows' => true,
				'showDots'   => true,
				'slides'     => array(
					array( 'heading' => 'Only slide' ),
				),
			)
		);
		assert_not_contains( 'devtask-carousel__arrow--prev', $single );
		assert_not_contains( 'devtask-carousel__dots', $single );

		$multi = render_carousel_block(
			array(
				'showArrows' => true,
				'showDots'   => true,
				'slides'     => array(
					array( 'heading' => 'Slide A' ),
					array( 'heading' => 'Slide B' ),
				),
			)
		);
		assert_contains( 'id="devtask-carousel-2-track"', $multi );
		assert_contains( 'aria-controls="devtask-carousel-2-track"', $multi );
		assert_contains( 'data-slide-index="0"', $multi );
		assert_contains( 'data-slide-index="1"', $multi );
		assert_contains( 'aria-current="true"', $multi );
		assert_not_contains( 'role="tablist"', $multi );
		assert_not_contains( 'role="tab"', $multi );
		assert_not_contains( 'aria-live=', $multi );
	}
);

run_test(
	'generates unique track IDs across multiple carousel blocks on the same page',
	function () {
		$attrs = array(
			'showArrows' => true,
			'showDots'   => true,
			'slides'     => array(
				array( 'heading' => 'S1' ),
				array( 'heading' => 'S2' ),
			),
		);

		$first  = render_carousel_block( $attrs );
		$second = render_carousel_block( $attrs );

		assert_contains( 'id="devtask-carousel-1-track"', $first );
		assert_contains( 'aria-controls="devtask-carousel-1-track"', $first );
		assert_contains( 'id="devtask-carousel-2-track"', $second );
		assert_contains( 'aria-controls="devtask-carousel-2-track"', $second );
		assert_not_contains( 'devtask-carousel-1-track', $second );
	}
);

run_test(
	'escapes HTML in text fields and strips unsafe javascript URLs',
	function () {
		$html = render_carousel_block(
			array(
				'slides' => array(
					array(
						'imageUrl'   => 'javascript:alert(1)',
						'imageAlt'   => '"><script>alert(1)</script>',
						'heading'    => '<script>alert(1)</script>',
						'text'       => '<b>Bold</b>',
						'buttonText' => 'Click <img src=x>',
						'buttonUrl'  => 'javascript:alert(2)',
					),
				),
			)
		);

		assert_not_contains( '<script>alert(1)</script>', $html );
		assert_contains( '&lt;script&gt;alert(1)&lt;/script&gt;', $html );
		assert_contains( '&lt;b&gt;Bold&lt;/b&gt;', $html );
		assert_not_contains( 'javascript:alert', $html );
		// Unsafe buttonUrl makes has_button false, so CTA button must not render.
		assert_not_contains( 'devtask-carousel__button', $html );
	}
);

run_test(
	'exits cleanly without output when accessed directly without ABSPATH',
	function () {
		$command = escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( RENDER_FILE );
		$output  = shell_exec( $command );
		assert_same( '', (string) $output, 'Direct execution without ABSPATH' );
	}
);

echo "\nSummary: {$passed} passed, {$failed} failed\n";
exit( $failed > 0 ? 1 : 0 );
