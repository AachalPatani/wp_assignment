<?php
/**
 * Single post template.
 *
 * @package PayFlow
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<main id="main-content" class="site-main site-main--single" role="main">
	<div class="container">
		<?php
		while ( have_posts() ) :
			the_post(); //Current post ko global WordPress post object mein set karta hai.
			?>
			<article id="post-<?php the_ID(); ?>" <?php post_class( 'single-article' ); ?>>
				<header class="entry-header">
					<?php the_title( '<h1 class="entry-title">', '</h1>' ); ?>
					<div class="entry-meta">
						<time datetime="<?php echo esc_attr( get_the_date( DATE_W3C ) ); ?>">
							<?php echo esc_html( get_the_date() ); ?>
						</time>
						<span class="entry-meta__sep" aria-hidden="true">&middot;</span>
						<span><?php echo esc_html( get_the_author() ); ?></span>
					</div>
				</header>

				<?php if ( has_post_thumbnail() ) : ?>
					<div class="entry-thumbnail">
						<?php the_post_thumbnail( 'large' ); ?>
					</div>
				<?php endif; ?>

				<div class="entry-content">
					<?php
					the_content();

					wp_link_pages(
						array(
							'before' => '<div class="page-links">' . esc_html__( 'Pages:', 'payflow' ),
							'after'  => '</div>',
						)
					);
					?>
				</div>

				<nav class="post-navigation" aria-label="<?php esc_attr_e( 'Post navigation', 'payflow' ); ?>">
					<?php
					the_post_navigation(
						array(
							'prev_text' => '<span class="nav-subtitle">' . esc_html__( 'Previous:', 'payflow' ) . '</span> <span class="nav-title">%title</span>',
							'next_text' => '<span class="nav-subtitle">' . esc_html__( 'Next:', 'payflow' ) . '</span> <span class="nav-title">%title</span>',
						)
					);
					?>
				</nav>
			</article>
			<?php
		endwhile;
		?>
	</div>
</main>

<?php
get_footer();
