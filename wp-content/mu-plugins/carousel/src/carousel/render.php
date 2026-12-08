<?php
/**
 * Frontend output for the devtask/carousel block.
 *
 * @package Devtask
 *
 * Available variables: $attributes, $content, $block.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Ye WordPress ke block attributes se slides property nikal raha hai.
$raw_slides = ( isset( $attributes['slides'] ) && is_array( $attributes['slides'] ) )
	? $attributes['slides']
	: array();

/*
 * $slides empty array
 * $raw_slides = Editor se aaya original data.
 * $slides = Validation aur processing ke baad frontend ke liye ready data
 */
$slides = array();

foreach ( $raw_slides as $raw_slide ) {
	if ( ! is_array( $raw_slide ) ) {
		continue;
	}

	// absint() - WordPress ka helper function hai. value ko non-negative integer mein convert karna.
	$image_id = isset( $raw_slide['imageId'] ) ? absint( $raw_slide['imageId'] ) : 0;

	// wp_check_invalid_utf8() - invalid sequences ko handle karta hai.
	$raw_image_url = ( isset( $raw_slide['imageUrl'] ) && is_string( $raw_slide['imageUrl'] ) )
		? trim( wp_check_invalid_utf8( $raw_slide['imageUrl'] ) )
		: '';
	$image_url     = '' !== $raw_image_url ? esc_url( $raw_image_url ) : '';
	/*
	 * $raw_image_url = input se aaya original URL.
	 * $image_url = validation/escaping ke baad URL
	 */

	if ( isset( $raw_slide['imageAlt'] ) && is_string( $raw_slide['imageAlt'] ) ) {
		$image_alt = trim( wp_check_invalid_utf8( $raw_slide['imageAlt'] ) );
	} elseif ( $image_id > 0 ) {
		// Agar image ID hai, toh WordPress Media Library se Alt Text nikalne ki koshish karega.
		$attachment_alt = get_post_meta( $image_id, '_wp_attachment_image_alt', true );
		$image_alt      = is_string( $attachment_alt ) ? trim( wp_check_invalid_utf8( $attachment_alt ) ) : '';
	} else {
		$image_alt = '';
	}

	$heading = ( isset( $raw_slide['heading'] ) && is_string( $raw_slide['heading'] ) )
		? trim( wp_check_invalid_utf8( $raw_slide['heading'] ) )
		: '';

	$text = ( isset( $raw_slide['text'] ) && is_string( $raw_slide['text'] ) )
		? trim( wp_check_invalid_utf8( $raw_slide['text'] ) )
		: '';

	$button_text = ( isset( $raw_slide['buttonText'] ) && is_string( $raw_slide['buttonText'] ) )
		? trim( wp_check_invalid_utf8( $raw_slide['buttonText'] ) )
		: '';

	$raw_button_url = ( isset( $raw_slide['buttonUrl'] ) && is_string( $raw_slide['buttonUrl'] ) )
		? trim( wp_check_invalid_utf8( $raw_slide['buttonUrl'] ) )
		: '';
	$button_url     = '' !== $raw_button_url ? esc_url( $raw_button_url ) : '';
	$button_new_tab = ! empty( $raw_slide['buttonNewTab'] );

	/*
	 * $image_html = '' - Hum ek variable bana rahe hain jisme image ka final HTML store hoga.
	 * Initially empty string.
	 */
	$image_html = '';
	// Pehle WordPress Attachment ID se image generate karna.
	/*
	 * WordPress check karta hai ki given attachment ID actually image hai ya nahi.
	 * Kyunki WordPress Media Library mein sirf images nahi, PDFs aur other files bhi ho sakti hain.
	 * Dono conditions true hongi tabhi aage ka code chalega
	 */
	if ( $image_id > 0 && wp_attachment_is_image( $image_id ) ) {
		/*
		 * wp_get_attachment_image WordPress ka built-in function hai.
		 * Iska kaam: Attachment ID ke basis par proper HTML image element generate karna.
		 */
		$image_html = wp_get_attachment_image(
			$image_id,
			'large', // Kaunsa image size.
			false, // Icon ke liye nahi.
			array(
				'class'    => 'devtask-carousel__image',
				'loading'  => 'lazy', // Image lazy loading enable karta hai. Browser image load karne ko defer kar sakta hai jab tak woh screen ke paas na aaye.
				'decoding' => 'async', // Browser ko image decoding asynchronous karne ki hint deta hai.
				'alt'      => $image_alt,
			)
		);
	}

	// Agar attachment se image HTML nahi bana toh fallback use hoga.
	if ( '' === $image_html && '' !== $image_url ) {
		$image_html = sprintf(
			'<img class="devtask-carousel__image" src="%s" alt="%s" loading="lazy" decoding="async" />',
			esc_url( $image_url ),
			esc_attr( $image_alt )
		);
	}

	$has_button = ( '' !== $button_url && '' !== $button_text );

	// Completely empty slide skip karna.
	if ( '' === $image_html && '' === $heading && '' === $text && ! $has_button ) {
		continue;
	}

	$slides[] = array(
		'image_html'     => $image_html,
		'heading'        => $heading,
		'text'           => $text,
		'button_text'    => $button_text,
		'button_url'     => $button_url,
		'button_new_tab' => $button_new_tab,
		'has_button'     => $has_button,
	);
}

$total_slides = count( $slides );

if ( 0 === $total_slides ) {
	return;
}

$autoplay = ! empty( $attributes['autoplay'] );

$autoplay_speed = isset( $attributes['autoplaySpeed'] ) ? absint( $attributes['autoplaySpeed'] ) : 5000;
$autoplay_speed = max( 1000, min( 15000, $autoplay_speed ) );

$show_arrows = isset( $attributes['showArrows'] ) ? (bool) $attributes['showArrows'] : true;
$show_dots   = isset( $attributes['showDots'] ) ? (bool) $attributes['showDots'] : true;

$slides_desktop = isset( $attributes['slidesDesktop'] ) ? absint( $attributes['slidesDesktop'] ) : 1;
$slides_desktop = max( 1, min( 6, $slides_desktop ) );

$slides_tablet = isset( $attributes['slidesTablet'] ) ? absint( $attributes['slidesTablet'] ) : 1;
$slides_tablet = max( 1, min( 4, $slides_tablet ) );

$slides_mobile = isset( $attributes['slidesMobile'] ) ? absint( $attributes['slidesMobile'] ) : 1;
$slides_mobile = max( 1, min( 3, $slides_mobile ) );

$carousel_id = wp_unique_id( 'devtask-carousel-' );
$track_id    = $carousel_id . '-track';

/*
 * get_block_wrapper_attributes() Ye WordPress ka function hai.
 * Iska kaam block ke outer wrapper ke HTML attributes generate karna hai.
 */
$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class'                => 'devtask-carousel',
		'style'                => sprintf(
			'--devtask-slides-desktop:%d;--devtask-slides-tablet:%d;--devtask-slides-mobile:%d;',
			$slides_desktop,
			$slides_tablet,
			$slides_mobile
		),
		'role'                 => 'region',
		'aria-roledescription' => __( 'carousel', 'carousel' ),
		'aria-label'           => __( 'Featured slides', 'carousel' ),
		'data-carousel-id'     => $carousel_id,
		'data-autoplay'        => $autoplay ? 'true' : 'false',
		'data-autoplay-speed'  => (string) $autoplay_speed,
		'data-slides-desktop'  => (string) $slides_desktop,
		'data-slides-tablet'   => (string) $slides_tablet,
		'data-slides-mobile'   => (string) $slides_mobile,
	)
);
?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<p class="devtask-carousel__status screen-reader-text" aria-live="<?php echo $autoplay ? 'off' : 'polite'; ?>" aria-atomic="true"></p>

	<?php
	/*
	 * Ye main visual area ka wrapper hai.
	 * Iske andar: Previous arrow, Slides viewport, Next arrow
	 */
	?>
	<div class="devtask-carousel__stage">
		<?php if ( $show_arrows && $total_slides > 1 ) : ?>
			<button
				type="button"
				class="devtask-carousel__arrow devtask-carousel__arrow--prev"
				aria-label="<?php esc_attr_e( 'Previous slide', 'carousel' ); ?>"
				aria-controls="<?php echo esc_attr( $track_id ); ?>"
			>
				<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
					<path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" fill="currentColor" />
				</svg>
			</button>
		<?php endif; ?>

		<div
			class="devtask-carousel__viewport"
			tabindex="0"
			aria-label="<?php esc_attr_e( 'Carousel slides', 'carousel' ); ?>"
		>
			<?php // JavaScript aur CSS is track ko use karke slides move/scroll kar sakte hain. ?>
			<div id="<?php echo esc_attr( $track_id ); ?>" class="devtask-carousel__track">

				<?php // Har slide ko frontend par display karna. ?>
				<?php foreach ( $slides as $index => $slide ) : ?>
					<?php
					$slide_label = sprintf(
						/* translators: 1: slide number, 2: total slides */
						__( 'Slide %1$d of %2$d', 'carousel' ),
						$index + 1,
						$total_slides
					);
					$has_body = ( '' !== $slide['heading'] || '' !== $slide['text'] || $slide['has_button'] );
					?>
					<div
						class="devtask-carousel__slide"
						role="group"
						aria-roledescription="<?php esc_attr_e( 'slide', 'carousel' ); ?>"
						aria-label="<?php echo esc_attr( $slide_label ); ?>"
					>
						<div class="devtask-carousel__card">
							<?php // image_html vo upper image ka HTML generate kiya tha na humne wrapper cutom html ke liye vo hai yeh. ?>
							<?php if ( '' !== $slide['image_html'] ) : ?>
								<div class="devtask-carousel__media">
									<?php echo $slide['image_html']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
								</div>
							<?php endif; ?>

							<?php // Agar heading, text ya button mein se kuch available hai, toh content wrapper create hoga. ?>
							<?php if ( $has_body ) : ?>
								<div class="devtask-carousel__content">
									<?php if ( '' !== $slide['heading'] ) : ?>
										<h3 class="devtask-carousel__heading"><?php echo esc_html( $slide['heading'] ); ?></h3>
									<?php endif; ?>

									<?php if ( '' !== $slide['text'] ) : ?>
										<p class="devtask-carousel__text"><?php echo esc_html( $slide['text'] ); ?></p>
									<?php endif; ?>

									<?php if ( $slide['has_button'] ) : ?>
										<div class="devtask-carousel__cta">
											<a
												class="devtask-carousel__button"
												href="<?php echo esc_url( $slide['button_url'] ); ?>"
												<?php if ( $slide['button_new_tab'] ) : ?>
													target="_blank"
													rel="noopener noreferrer"
												<?php endif; ?>
											>
												<?php echo esc_html( $slide['button_text'] ); ?>
											</a>
										</div>
									<?php endif; ?>
								</div>
							<?php endif; ?>
						</div>
					</div>
				<?php endforeach; ?>
			</div>
		</div>

		<?php if ( $show_arrows && $total_slides > 1 ) : ?>
			<button
				type="button"
				class="devtask-carousel__arrow devtask-carousel__arrow--next"
				aria-label="<?php esc_attr_e( 'Next slide', 'carousel' ); ?>"
				aria-controls="<?php echo esc_attr( $track_id ); ?>"
			>
				<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
					<path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor" />
				</svg>
			</button>
		<?php endif; ?>
	</div>

	<?php // Pagination Dots. ?>
	<?php if ( $show_dots && $total_slides > 1 ) : ?>
		<div
			class="devtask-carousel__dots"
			role="tablist"
			aria-label="<?php esc_attr_e( 'Slide pagination', 'carousel' ); ?>"
		>
			<?php for ( $i = 0; $i < $total_slides; $i++ ) : ?>
				<?php
				$dot_label = sprintf(
					/* translators: %d: slide number */
					__( 'Go to slide %d', 'carousel' ),
					$i + 1
				);
				?>
				<button
					type="button"
					class="devtask-carousel__dot<?php echo 0 === $i ? ' is-active' : ''; ?>"
					role="tab"
					aria-selected="<?php echo 0 === $i ? 'true' : 'false'; ?>"
					<?php // First dot ke liye true, baaki ke liye false. ?>
					aria-controls="<?php echo esc_attr( $track_id ); ?>"
					<?php // Batata hai ki ye dot kis slide track ko control karta hai. ?>
					aria-label="<?php echo esc_attr( $dot_label ); ?>"
					data-slide-index="<?php echo esc_attr( (string) $i ); ?>"
					<?php // Har dot par uska index store karta hai. ?>
					tabindex="<?php echo 0 === $i ? '0' : '-1'; ?>"
				></button>
			<?php endfor; ?>
		</div>
	<?php endif; ?>
</div>
