<?php
/**
 * Theme header template.
 *
 * @package PayFlow
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php
	/* WordPress hook jo <title>, functions.php me enqueued saari CSS (style.css, main.css), blocks ki CSS, aur WP Admin Bar assets <head> me inject karta hai. */
	wp_head();
	?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<?php /* <div id="page" class="site"> — Poore page ka outer flex container open hota hai (yeh footer.php me close hota hai). */ ?>
<div id="page" class="site">

	<?php /* Sticky top header start (navigation.js isi id="masthead" ko pakadta hai). */ ?>
	<header id="masthead" class="site-header" role="banner">
		<div class="site-header__inner">
			<div class="site-branding">
				<?php if ( has_custom_logo() ) : ?>
					<div class="site-logo"><?php the_custom_logo(); ?></div>
				<?php else : ?>
					<a class="site-brand-link" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
						<span class="site-brand-mark" aria-hidden="true">
							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
								<path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
								<path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
								<path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						</span>
						<?php /* Settings → General se Site Title (PayFlow) print karta hai. */ ?>
						<span class="site-title"><?php bloginfo( 'name' ); ?></span>
					</a>
				<?php endif; ?>
			</div>

			<?php /* class="menu-toggle" — Sirf mobile/tablet (< 960px) par dikhta hai (>= 960px par CSS isko display: none kar deti hai). */ ?>
			<button
				type="button"
				class="menu-toggle"
				aria-controls="primary-navigation" <?php /* Ye batata hai ki button neeche wale navigation (#primary-navigation) ko control karta hai. */ ?>
				aria-label="<?php esc_attr_e( 'Toggle navigation menu', 'payflow' ); ?>"
			>
				<?php /* Ye three empty spans hamburger icon ki three horizontal lines banate hain. Inka appearance CSS se control hota hai. */ ?>
				<span class="menu-toggle__bars" aria-hidden="true">
					<span></span>
					<span></span>
					<span></span>
				</span>
				<span class="menu-toggle__text"><?php esc_html_e( 'Menu', 'payflow' ); ?></span>
			</button>

			<?php
			/*
			 * id="primary-navigation" — Upar wale <button> ke aria-controls aur navigation.js se linked hai.
			 * class="main-navigation" — Mobile par drawer (display: none / JS style.display se show-hide) aur desktop par inline nav banata hai.
			 */
			?>
			<nav
				id="primary-navigation"
				class="main-navigation"
				aria-label="<?php esc_attr_e( 'Primary Navigation', 'payflow' ); ?>"
			>
				<?php
				/* wp_nav_menu(...) — Database se menu nikal kar <ul><li><a> print karta hai. */
				wp_nav_menu(
					array(
						'theme_location' => 'primary',
						'menu_id'        => 'primary-menu',
						'menu_class'     => 'primary-menu',
						'container'      => false,
						'depth'          => 3,
					)
				);
				/**WordPress DB (wp_terms / wp_term_taxonomy / wp_posts nav_menu_item / theme_mods_payflow) se 'primary' slot me assigned menu fetch karta hai aur <ul id="primary-menu" class="primary-menu"><li><a>...</a></li></ul> (up to 3 levels nested submenus) render karta hai */
				?>
			</nav>
		</div>
	</header>
