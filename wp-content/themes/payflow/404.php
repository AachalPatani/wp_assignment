<?php
/**
 * 404 Not Found template.
 *
 * @package PayFlow
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<main id="main-content" class="site-main site-main--404" role="main">
	<div class="container">
		<section class="error-404">
			<h1 class="error-404__title"><?php esc_html_e( '404 — Page Not Found', 'payflow' ); ?></h1>
			<p class="error-404__text">
				<?php esc_html_e( 'The page you requested could not be found. Try returning to the homepage or using search.', 'payflow' ); ?>
			</p>
			<div class="error-404__actions">
				<a class="button-primary" href="<?php echo esc_url( home_url( '/' ) ); ?>">
					<?php esc_html_e( 'Back to Home', 'payflow' ); ?>
				</a>
			</div>
		</section>
	</div>
</main>

<?php
get_footer();
