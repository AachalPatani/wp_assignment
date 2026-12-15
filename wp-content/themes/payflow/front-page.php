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
	while ( have_posts() ) :// [Predefined WP Function] Global $wp_query check karta hai ki Home page (ID 129) mila ya nahi
		the_post(); // [Predefined WP Function] Current post data set karta hai + 'the_post' [Action Hook] fire karta hai
		?>
		<article id="post-<?php the_ID(); ?>" <?php post_class( 'front-page-content' ); ?>>
		<!-- the_ID(): [Predefined WP Function] ID 129 print karta hai -->
			<!-- post_class(): [Predefined WP Function] + 'post_class' [Filter Hook] CSS classes print karta hai -->	
		<div class="entry-content">
				<?php the_content(); ?>
			</div>
		</article>
		<?php
	endwhile;
	?>
</main>

				<!--
				  the_content() (wp-includes/post-template.php L246): [Predefined WP Function] -> wp_posts.post_content padhta hai
				  aur 'the_content' [Filter Hook] chalata hai!
				  Isi Filter Hook par WordPress ka do_blocks() chalta hai, jo:
				    - devtask/carousel  -> build/carousel/render.php chalata hai
				    - devtask/currency-converter -> build/currency-converter/render.php chalata hai
				    - core/accordion    -> wp-includes/blocks/accordion.php chalata hai
				    - devtask/faq       -> build/faq/render.php chalata hai
				  aur saare blocks ka final HTML screen par output kar deta hai.
				-->

<?php
get_footer();
