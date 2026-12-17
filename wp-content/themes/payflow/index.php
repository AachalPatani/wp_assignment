<?php
/**
 * Main fallback template.
 *
 * @package PayFlow
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<main id="main-content" class="site-main site-main--archive" role="main">
	<div class="container">
		<?php if ( is_home() && ! is_front_page() ) : ?>
			<header class="archive-header">
				<h1 class="archive-title"><?php single_post_title(); ?></h1>
			</header>
		<?php elseif ( is_archive() ) : ?>
			<header class="archive-header">
				<?php
				the_archive_title( '<h1 class="archive-title">', '</h1>' );
				the_archive_description( '<div class="archive-description">', '</div>' );
				?>
			</header>
		<?php elseif ( is_search() ) : ?>
			<header class="archive-header">
				<h1 class="archive-title">
					<?php
					printf(
						/* translators: %s: Search query. */
						esc_html__( 'Search results for: %s', 'payflow' ),
						'<span>' . esc_html( get_search_query() ) . '</span>'
					);
					?>
				</h1>
			</header>
		<?php endif; ?>

		<?php if ( have_posts() ) : ?>
			<div class="posts-list">
				<?php
				while ( have_posts() ) :
					the_post();
					/**the_post() Iska kaam hai next post ko current post banana.
					 * the_post() ke baad WordPress ko pata hota hai ki abhi kis post ka data display karna hai.
					 * Isi wajah se neeche the_title(), the_ID() aur the_excerpt() current post ka data dete hain. */
					?>
					<article id="post-<?php the_ID(); ?>" <?php post_class( 'post-card' ); ?>>
						<header class="post-card__header">
							<?php
							the_title(
								sprintf( '<h2 class="post-card__title"><a href="%s" rel="bookmark">', esc_url( get_permalink() ) ),
								'</a></h2>'
							);
							?>
							<div class="post-card__meta">
								<time datetime="<?php echo esc_attr( get_the_date( DATE_W3C ) ); ?>">
									<?php echo esc_html( get_the_date() ); ?>
								</time>
							</div>
						</header>
						<div class="post-card__excerpt">
							<?php the_excerpt(); ?>
						</div>
					</article>
					<?php
				endwhile;
				?>
			</div>

			<?php
			the_posts_pagination();
			/*
			 * WordPress ka predefined function.
			 * Iska kaam multiple pages ke posts ke liye pagination display karna hai.
			 * Suppose:
			 * - Total posts = 30
			 * - Settings → Reading mein posts per page = 10
			 */
			?>
		<?php else : ?>
			<section class="no-results">
				<h2><?php esc_html_e( 'Nothing Found', 'payflow' ); ?></h2>
				<p><?php esc_html_e( 'It seems we cannot find what you are looking for.', 'payflow' ); ?></p>
				<?php
				get_search_form();
				/*
				 * WordPress ka predefined function.
				 * Theme ka searchform.php available ho toh usko load karta hai, otherwise default search form output karta hai.
				 */
				?>
			</section>
		<?php endif; ?>
	</div>
</main>

<?php
get_footer();
