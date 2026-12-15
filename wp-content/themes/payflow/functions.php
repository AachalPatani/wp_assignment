<?php
/**
 * PayFlow theme functions and definitions.
 *
 * @package PayFlow
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'PAYFLOW_VERSION' ) ) {
	define( 'PAYFLOW_VERSION', '1.0.0' );
}

if ( ! function_exists( 'payflow_setup' ) ) {
	/**
	 * Sets up theme defaults and registers support for various WordPress features.
	 */
	function payflow_setup() {
		load_theme_textdomain( 'payflow', get_template_directory() . '/languages' );

		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );

		add_theme_support(
			'custom-logo',
			array(
				'height'      => 80,
				'width'       => 240,
				'flex-height' => true,
				'flex-width'  => true,
			)
		);

		add_theme_support(
			'html5',
			array(
				'search-form',
				'comment-form',
				'comment-list',
				'gallery',
				'caption',
				'style',
				'script',
				'navigation-widgets',
			)
		);

		// Gutenberg block support.
		add_theme_support( 'align-wide' );
		add_theme_support( 'wp-block-styles' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'editor-styles' );
		add_editor_style( 'assets/css/editor.css' );

		register_nav_menus(
			array(
				'primary' => esc_html__( 'Primary Menu', 'payflow' ),
				'footer'  => esc_html__( 'Footer Menu', 'payflow' ),
			)
		);
	}
}
add_action( 'after_setup_theme', 'payflow_setup' );

/**
 * Registers footer widget areas editable from Appearance > Widgets.
 */
function payflow_widgets_init() {
	register_sidebar(
		array(
			'name'          => esc_html__( 'Footer Column 1', 'payflow' ),
			'id'            => 'footer-1',
			'description'   => esc_html__( 'Add widgets here to appear in the first footer widget column.', 'payflow' ),
			'before_widget' => '<section id="%1$s" class="footer-widget widget %2$s">',
			'after_widget'  => '</section>',
			'before_title'  => '<h2 class="footer-widget__title">',
			'after_title'   => '</h2>',
		)
	);

	register_sidebar(
		array(
			'name'          => esc_html__( 'Footer Column 2', 'payflow' ),
			'id'            => 'footer-2',
			'description'   => esc_html__( 'Add widgets here to appear in the second footer widget column.', 'payflow' ),
			'before_widget' => '<section id="%1$s" class="footer-widget widget %2$s">',
			'after_widget'  => '</section>',
			'before_title'  => '<h2 class="footer-widget__title">',
			'after_title'   => '</h2>',
		)
	);
}
add_action( 'widgets_init', 'payflow_widgets_init' );

/**
 * Enqueues theme styles and scripts properly.
 */
function payflow_enqueue_assets() {
	$main_css_path = get_template_directory() . '/assets/css/main.css';
	$nav_js_path   = get_template_directory() . '/assets/js/navigation.js';

	$main_css_ver = file_exists( $main_css_path ) ? (string) filemtime( $main_css_path ) : PAYFLOW_VERSION;
	$nav_js_ver   = file_exists( $nav_js_path ) ? (string) filemtime( $nav_js_path ) : PAYFLOW_VERSION;

	wp_enqueue_style(
		'payflow-style', //Unique stylesheet handle - Handle ek unique internal naam hai jiske through WordPress is stylesheet ko identify karta hai.
		get_stylesheet_uri(),
		array(),
		PAYFLOW_VERSION
	);

	wp_enqueue_style(
		'payflow-main',
		get_template_directory_uri() . '/assets/css/main.css',
		array( 'payflow-style' ),
		$main_css_ver
	);

	wp_enqueue_script(
		'payflow-navigation',
		get_template_directory_uri() . '/assets/js/navigation.js',
		array(),
		$nav_js_ver,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
}
add_action( 'wp_enqueue_scripts', 'payflow_enqueue_assets' );

/**
 * Adds custom classes to the array of body classes.
 *
 * @param string[] $classes Classes for the body element.
 * @return string[]
 */
function payflow_body_classes( $classes ) {
	if ( is_front_page() ) {  // [Predefined WP Function] Front page check
		$classes[] = 'payflow-front-page'; // <body> par extra CSS class add
	}
	return $classes;
}
add_filter( 'body_class', 'payflow_body_classes' );
// [Filter Hook] header.php ke body_class() me hook hota hai