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

$devtask_cc_id_prefix = wp_unique_id( 'devtask-cc-' );

//this array is for typescript frontend required information
$devtask_cc_config = array(
	/**devtask/v1 -Tumhara custom namespace aur version
		/convert -Tumhara custom endpoint */
	'restUrl'     => esc_url_raw( rest_url( 'devtask/v1/convert' ) ),
	'currencies'  => $devtask_cc_options,
	'defaultFrom' => 'USD',
	'defaultTo'   => 'INR',
	'idPrefix'    => $devtask_cc_id_prefix,
);

$devtask_cc_initial_html = devtask_cc_get_card_html(
	array(
		'id_prefix' => $devtask_cc_id_prefix,
		'values'    => array(
			'amount' => '',
			'from'   => 'USD',
			'to'     => 'INR',
		),
	)
);
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-config="<?php echo esc_attr( wp_json_encode( $devtask_cc_config ) ); ?>">
	<?php echo $devtask_cc_initial_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
</div>