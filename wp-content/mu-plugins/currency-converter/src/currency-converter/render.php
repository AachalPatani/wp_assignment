<?php
/**
 * The TypeScript view script renders the form into it.
 *
 * @package devtask-currency-converter
 */

defined( 'ABSPATH' ) || exit;

$devtask_cc_currencies = require dirname( __DIR__, 2 ) . '/includes/currencies.php';

$devtask_cc_options = array();
foreach ( $devtask_cc_currencies as $devtask_cc_code => $devtask_cc_currency ) {
	$devtask_cc_options[] = array(
		'code'  => $devtask_cc_code,
		'label' => $devtask_cc_currency['country'] . ' - ' . $devtask_cc_code,
	);
}

// Scope field IDs and query keys per block instance so multiple blocks on one page do not collide.
$devtask_cc_id_prefix = wp_unique_prefixed_id( 'devtask-cc-' );

$devtask_cc_config = array(
	'currencies'  => $devtask_cc_options,
	'defaultFrom' => 'USD',
	'defaultTo'   => 'INR',
	'idPrefix'    => $devtask_cc_id_prefix,
);

$devtask_cc_amount_key = $devtask_cc_id_prefix . '_amount';
$devtask_cc_from_key   = $devtask_cc_id_prefix . '_from';
$devtask_cc_to_key     = $devtask_cc_id_prefix . '_to';

$devtask_cc_has_query = isset( $_GET[ $devtask_cc_amount_key ] ) || isset( $_GET[ $devtask_cc_from_key ] ) || isset( $_GET[ $devtask_cc_to_key ] ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
$devtask_cc_ssr_html  = '';

if ( $devtask_cc_has_query ) {
	$devtask_cc_values = array(
		'amount' => isset( $_GET[ $devtask_cc_amount_key ] ) ? sanitize_text_field( wp_unslash( $_GET[ $devtask_cc_amount_key ] ) ) : '', // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		'from'   => isset( $_GET[ $devtask_cc_from_key ] ) ? strtoupper( sanitize_text_field( wp_unslash( $_GET[ $devtask_cc_from_key ] ) ) ) : 'USD', // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		'to'     => isset( $_GET[ $devtask_cc_to_key ] ) ? strtoupper( sanitize_text_field( wp_unslash( $_GET[ $devtask_cc_to_key ] ) ) ) : 'INR', // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	);

	// Server-render the conversion result when this block instance's query parameters are present.
	$devtask_cc_converter = new Devtask_Currency_Converter( $devtask_cc_currencies, new Devtask_Rates_Client() );
	$devtask_cc_result    = $devtask_cc_converter->convert( $devtask_cc_values['amount'], $devtask_cc_values['from'], $devtask_cc_values['to'] );

	$devtask_cc_card_args = array(
		'id_prefix' => $devtask_cc_id_prefix,
		'values'    => $devtask_cc_values,
	);

	if ( is_wp_error( $devtask_cc_result ) ) {
		$devtask_cc_card_args['error'] = $devtask_cc_result->get_error_message();
	} else {
		$devtask_cc_card_args['result'] = $devtask_cc_result;
	}

	$devtask_cc_ssr_html = devtask_cc_get_card_html( $devtask_cc_card_args );
}
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-config="<?php echo esc_attr( wp_json_encode( $devtask_cc_config ) ); ?>"<?php echo $devtask_cc_has_query ? ' data-ssr="1"' : ''; ?>>
	<?php if ( $devtask_cc_has_query ) : ?>
		<?php echo $devtask_cc_ssr_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<?php else : ?>
		<noscript>
			<p>Please enable JavaScript to use the currency converter.</p>
		</noscript>
	<?php endif; ?>
</div>