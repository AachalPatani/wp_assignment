<?php
/**
 * Frontend output for the devtask/accordion block.
 *
 * @package Devtask
 *
 * Available variables: $attributes, $content, $block.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$raw_items = ( isset( $attributes['items'] ) && is_array( $attributes['items'] ) )
	? $attributes['items']
	: array();

$items = array();
foreach ( $raw_items as $item ) {
	if ( ! is_array( $item ) ) {
		continue;
	}

	$title = ( isset( $item['title'] ) && is_string( $item['title'] ) )
		? trim( wp_check_invalid_utf8( $item['title'] ) )
		: '';

	$body = ( isset( $item['content'] ) && is_string( $item['content'] ) )
		? $item['content']
		: '';

	if ( '' === $title ) {
		continue;
	}

	$items[] = array(
		'title'   => $title,
		'content' => $body,
	);
}

if ( empty( $items ) ) {
	return;
}

$allow_multiple = ! empty( $attributes['allowMultiple'] );
$open_first     = ! isset( $attributes['openFirst'] ) || ! empty( $attributes['openFirst'] );
$accordion_id   = wp_unique_prefixed_id( 'devtask-accordion-' );

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class'               => 'devtask-accordion',
		'data-allow-multiple' => $allow_multiple ? 'true' : 'false',
	)
);
?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<?php foreach ( $items as $index => $item ) : ?>
		<?php
		$is_open    = ( 0 === $index && $open_first );
		$trigger_id = $accordion_id . '-trigger-' . ( $index + 1 );
		$panel_id   = $accordion_id . '-panel-' . ( $index + 1 );
		?>
		<div class="devtask-accordion__item<?php echo $is_open ? ' is-open' : ''; ?>">
			<h3 class="devtask-accordion__heading">
				<button
					type="button"
					id="<?php echo esc_attr( $trigger_id ); ?>"
					class="devtask-accordion__trigger"
					aria-expanded="<?php echo $is_open ? 'true' : 'false'; ?>"
					aria-controls="<?php echo esc_attr( $panel_id ); ?>"
				>
					<span class="devtask-accordion__title"><?php echo esc_html( $item['title'] ); ?></span>
					<span class="devtask-accordion__icon" aria-hidden="true"></span>
				</button>
			</h3>

			<div
				id="<?php echo esc_attr( $panel_id ); ?>"
				class="devtask-accordion__panel"
				role="region"
				aria-labelledby="<?php echo esc_attr( $trigger_id ); ?>"
				<?php echo $is_open ? '' : 'hidden'; ?>
			>
				<div class="devtask-accordion__body">
					<?php echo wp_kses_post( $item['content'] ); ?>
				</div>
			</div>
		</div>
	<?php endforeach; ?>
</div>
