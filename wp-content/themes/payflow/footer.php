<?php
/**
 * Theme footer template.
 *
 * @package PayFlow
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$payflow_current_year = function_exists( 'wp_date' ) ? wp_date( 'Y' ) : gmdate( 'Y' );
//wp_date( 'Y' ) [Predefined WP Function] → WordPress timezone ke hisaab se dynamic current year (2026) nikalta hai (har saal auto update hota hai).
$payflow_site_desc    = get_bloginfo( 'description', 'display' );
//Settings → General → Tagline se site description lata hai.
?>

	<footer id="colophon" class="site-footer" role="contentinfo">
		<div class="site-footer__inner">
			<div class="site-footer__grid">
				<div class="site-footer__brand">
					<a class="site-footer__brand-link" href="<?php echo esc_url( home_url( '/' ) ); ?>">
						<span class="site-brand-mark" aria-hidden="true">
							<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
								<path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
								<path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
								<path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						</span>
						<span><?php bloginfo( 'name' ); ?></span>
					</a>
					<?php if ( '' !== $payflow_site_desc ) : ?>
						<p class="site-footer__tagline"><?php echo esc_html( $payflow_site_desc ); ?></p>
					<?php endif; ?>
				</div>

				<?php if ( is_active_sidebar( 'footer-1' ) ) : ?>
					<div class="site-footer__widgets">
						<?php dynamic_sidebar( 'footer-1' ); ?>
					</div>
				<?php endif; ?>

				<?php if ( is_active_sidebar( 'footer-2' ) ) : ?>
					<div class="site-footer__widgets">
						<?php dynamic_sidebar( 'footer-2' ); ?>
					</div>
				<?php endif; ?>

				<?php if ( has_nav_menu( 'footer' ) ) : ?>
					<?php /* Check karta hai ki theme_mods_payflow me 'footer' slot par koi menu assigned hai ya nahi (10 = Footer Menu). */ ?>
					<nav class="footer-navigation" aria-label="<?php esc_attr_e( 'Footer Menu', 'payflow' ); ?>">
						<h2 class="footer-widget__title"><?php esc_html_e( 'Quick Links', 'payflow' ); ?></h2>
						<?php
						wp_nav_menu(
							array(
								'theme_location' => 'footer',
								'menu_class'     => 'footer-menu',
								'container'      => false,
								'depth'          => 1,
							)
						);
						?>
					</nav>
				<?php endif; ?>
			</div>

			<div class="site-footer__bottom">
				<p class="site-footer__copyright">
					&copy;
					<?php
					printf(
						/* translators: 1: Current year, 2: Site name. */
						esc_html__( '%1$s %2$s. All rights reserved.', 'payflow' ),
						esc_html( $payflow_current_year ),
						esc_html( get_bloginfo( 'name' ) )
					);
					?>
				</p>
			</div>
		</div>
	</footer>
</div><!-- #page -->

<?php wp_footer(); ?>
</body>
</html>
