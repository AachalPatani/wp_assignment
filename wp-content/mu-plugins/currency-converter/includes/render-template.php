<?php
/**
 * Renders the calculator card template to an HTML string.
 *
 * @package devtask-currency-converter
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns the HTML of the full calculator card.
 *
 * @param array $args {
 *     Optional. Values for the template.
 *
 *     @type string     $id_prefix Prefix for element ids.
 *     @type array      $values    Submitted amount, from and to.
 *     @type array|null $result    Conversion result, or null.
 *     @type string     $error     Error message, or an empty string.
 * }
 * @return string
 */
function devtask_cc_get_card_html( array $args = array() ) {
	$args = wp_parse_args(
		$args,
		array(
			'id_prefix' => 'devtask-cc',
			'values'    => array(),
			'result'    => null,
			'error'     => '',
		)
	);

	$id_prefix  = $args['id_prefix'];
	$result     = $args['result'];
	$error      = $args['error'];
	$currencies = require __DIR__ . '/currencies.php';
	$values     = wp_parse_args(
		$args['values'],
		array(
			'amount' => '',
			'from'   => 'USD',
			'to'     => 'INR',
		)
	);

	// Buffer template output so render.php can inject it inside the block wrapper.
	ob_start();
	include dirname( __DIR__ ) . '/templates/calculator.php';

	return (string) ob_get_clean();
}