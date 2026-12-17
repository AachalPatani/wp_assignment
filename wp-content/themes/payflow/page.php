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

			<?php
			/*
			 * WordPress ne pehle hi About Us Page ki query prepare kar li hai.
			 * have_posts() check karta hai ki current query mein Page available hai ya nahi.
			 * the_post() us Page ko current post object set karta hai.
			 */
			?>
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

					/**WordPress mein <!--nextpage--> page-break tag use karke content divide kiya ja sakta hai.
					 * wp_link_pages() ka overall kaam:
					* Agar ek Page multiple parts mein divided hai, toh un parts ke beech navigation links display karna.
					* Agar page divide nahi kiya gaya hai, toh generally extra page navigation nahi dikhegi. */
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
