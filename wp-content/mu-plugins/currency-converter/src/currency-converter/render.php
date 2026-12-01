<?php
/**
 * The TypeScript view script renders the form into it.
 *
 * @package devtask-currency-converter
 */

defined( 'ABSPATH' ) || exit;

$devtask_cc_currencies = require dirname( __DIR__, 2 ) . '/includes/currencies.php';

$devtask_cc_options = array();
//foreach ( ARRAY as KEY => VALUE )
foreach ( $devtask_cc_currencies as $devtask_cc_code => $devtask_cc_currency ) {
	$devtask_cc_options[] = array(
		'code'  => $devtask_cc_code,
		'label' => $devtask_cc_currency['country'] . ' - ' . $devtask_cc_code,
	);
}

/**WordPress provides a function called wp_unique_id().
It generates a unique ID with the given prefix. */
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

/**HTML + data-config
PHP configuration ko HTML element ke through TypeScript tak bhejta hai. */
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-config="<?php echo esc_attr( wp_json_encode( $devtask_cc_config ) ); ?>">
	<noscript>
		<p><?php esc_html_e( 'Please enable JavaScript to use the currency converter.', 'currency-converter' ); ?></p>
	</noscript>
</div>