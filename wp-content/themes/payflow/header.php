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
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<div id="page" class="site">
	<a class="skip-link screen-reader-text" >
	</a>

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
						<span class="site-title"><?php bloginfo( 'name' ); ?></span>
					</a>
				<?php endif; ?>
			</div>

			<button
				type="button"
				class="menu-toggle"
				aria-controls="primary-navigation" <?php /* Ye batata hai ki button kis element ko control karta hai. Neeche navigation ka ID hai: */ ?>
				aria-expanded="false"
				aria-label="<?php esc_attr_e( 'Toggle navigation menu', 'payflow' ); ?>"
			>
				<span class="menu-toggle__bars" aria-hidden="true">
					<span></span>
					<span></span>
					<span></span>
				</span>
				<span class="menu-toggle__text"><?php esc_html_e( 'Menu', 'payflow' ); ?></span>
			</button>

			<!--
				Ye three empty spans hamburger icon ki three horizontal lines banate hain.
				Inka appearance CSS se control hota hai.
			-->
			<nav
				id="primary-navigation"
				class="main-navigation"
				aria-label="<?php esc_attr_e( 'Primary Navigation', 'payflow' ); ?>"
			>
				<?php
				wp_nav_menu(
					array(
						'theme_location' => 'primary',
						'menu_id'        => 'primary-menu',
						'menu_class'     => 'primary-menu',
						'container'      => false,
						'depth'          => 3,
						'walker'         => new Payflow_Walker_Nav_Menu(),
						'fallback_cb'    => 'payflow_primary_menu_fallback',
					)
				);
				?>
			</nav>
		</div>
	</header>
