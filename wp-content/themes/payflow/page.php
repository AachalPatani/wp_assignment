<?php
/**
 * Standard page template.
 *
 * @package PayFlow
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<main id="main-content" class="site-main site-main--page" role="main">
	<div class="container">
		<?php
		while ( have_posts() ) :
			the_post();
			?>

			<?php /* Set up the queried page object before rendering its fields. */ ?>
			<article id="post-<?php the_ID(); ?>" <?php post_class( 'page-article' ); ?>>
				<header class="entry-header">
					<?php the_title( '<h1 class="entry-title">', '</h1>' ); ?>
				</header>

				<div class="entry-content">
					<?php
					the_content();

					wp_link_pages(
						array(
							'before' => '<div class="page-links">' . esc_html__( 'Pages:', 'payflow' ),
							'after'  => '</div>',
						)
					);

					/* Render pagination links when the page uses <!--nextpage--> breaks. */
					?>
				</div>
			</article>
			<?php
		endwhile;
		?>
	</div>
</main>

<?php
get_footer();
