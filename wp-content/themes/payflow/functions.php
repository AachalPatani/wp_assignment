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

		add_theme_support( 'automatic-feed-links' );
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
		'payflow-style',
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
 * Custom nav menu walker that adds accessible dropdown toggle buttons for parent items.
 */
class Payflow_Walker_Nav_Menu extends Walker_Nav_Menu {
	/**
	 * Starts the element output and appends a submenu toggle button when children exist.
	 *
	 * @param string   $output Used to append additional content (passed by reference).
	 * @param WP_Post  $data_object Menu item data object.
	 * @param int      $depth Depth of menu item.
	 * @param stdClass $args An object of wp_nav_menu() arguments.
	 * @param int      $current_object_id Optional. ID of the current menu item.
	 */
	public function start_el( &$output, $data_object, $depth = 0, $args = null, $current_object_id = 0 ) {
		$item_output = '';
		parent::start_el( $item_output, $data_object, $depth, $args, $current_object_id );

		$classes      = empty( $data_object->classes ) ? array() : (array) $data_object->classes;
		$has_children = in_array( 'menu-item-has-children', $classes, true );

		if ( $has_children ) {
			$item_title = apply_filters( 'the_title', $data_object->title, $data_object->ID );
			$toggle_btn = sprintf(
				'<button type="button" class="submenu-toggle" aria-expanded="false" aria-label="%1$s"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>',
				/* translators: %s: Menu item label. */
				esc_attr( sprintf( __( 'Toggle submenu for %s', 'payflow' ), wp_strip_all_tags( $item_title ) ) )
			);

			$link_pos = strpos( $item_output, '</a>' );
			if ( false !== $link_pos ) {
				$item_output = substr_replace( $item_output, '</a>' . $toggle_btn, $link_pos, 4 );
			}
		}

		$output .= $item_output;
	}
}

/**
 * Fallback menu displayed when no Primary Menu is assigned under Appearance > Menus.
 */
function payflow_primary_menu_fallback() {
	?>
	<ul id="primary-menu" class="primary-menu">
		<li class="menu-item"><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'payflow' ); ?></a></li>
		<li class="menu-item menu-item-has-children">
			<a href="<?php echo esc_url( home_url( '/#features' ) ); ?>"><?php esc_html_e( 'Features', 'payflow' ); ?></a>
			<button type="button" class="submenu-toggle" aria-expanded="false" aria-label="<?php esc_attr_e( 'Toggle submenu for Features', 'payflow' ); ?>">
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
					<path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
				</svg>
			</button>
			<ul class="sub-menu">
				<li class="menu-item"><a href="<?php echo esc_url( home_url( '/#carousel' ) ); ?>"><?php esc_html_e( 'Carousel Showcase', 'payflow' ); ?></a></li>
				<li class="menu-item"><a href="<?php echo esc_url( home_url( '/#converter' ) ); ?>"><?php esc_html_e( 'Currency Converter', 'payflow' ); ?></a></li>
				<li class="menu-item"><a href="<?php echo esc_url( home_url( '/#accordion' ) ); ?>"><?php esc_html_e( 'Transfer Guide', 'payflow' ); ?></a></li>
			</ul>
		</li>
		<li class="menu-item"><a href="<?php echo esc_url( home_url( '/#faq' ) ); ?>"><?php esc_html_e( 'FAQ', 'payflow' ); ?></a></li>
	</ul>
	<?php
}

/**
 * Adds custom classes to the array of body classes.
 *
 * @param string[] $classes Classes for the body element.
 * @return string[]
 */
function payflow_body_classes( $classes ) {
	if ( is_front_page() ) {
		$classes[] = 'payflow-front-page';
	}
	return $classes;
}
add_filter( 'body_class', 'payflow_body_classes' );
