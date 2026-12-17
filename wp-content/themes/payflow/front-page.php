<?php
/**
 * Front page template.
 *
 * @package PayFlow
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<main id="main-content" class="site-main site-main--front" role="main">
	<?php
	while ( have_posts() ) :// [Predefined WP Function] Global $wp_query check 
		the_post(); // [Predefined WP Function]  'the_post' add's [Action Hook]  fire
		?>
		<article id="post-<?php the_ID(); ?>">
		<div class="entry-content">
				<?php the_content(); ?>
			</div>
		</article>
		<?php
	endwhile;
	?>
</main>

<?php
/* the_content() runs the 'the_content' filter (do_blocks()) to render Gutenberg and custom blocks. */
get_footer();
