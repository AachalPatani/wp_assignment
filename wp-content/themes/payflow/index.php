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
					the_post(); // Advance loop and set up global post data for the current post.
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
			// Render numbered pagination for multi-page post archives.
			the_posts_pagination();
			?>
		<?php else : ?>
			<section class="no-results">
				<h2><?php esc_html_e( 'Nothing Found', 'payflow' ); ?></h2>
				<p><?php esc_html_e( 'It seems we cannot find what you are looking for.', 'payflow' ); ?></p>
				<?php
				// Load searchform.php if present, or fall back to the default search form.
				get_search_form();
				?>
			</section>
		<?php endif; ?>
	</div>
</main>

<?php
get_footer();
