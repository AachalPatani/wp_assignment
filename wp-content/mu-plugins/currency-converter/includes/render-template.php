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
	/*
	 * array $args ka matlab function ko array receive karna chahiye.
	 * = array() ka matlab agar argument nahi diya toh default empty array use hoga.
	 */

	/*
	 * wp_parse_args() — Ye WordPress ka built-in function hai.
	 * Iska kaam hai: jo arguments mile hain unmein missing values ke liye defaults add karna.
	 */
	$args = wp_parse_args(
		$args,
		array(
			'id_prefix' => 'devtask-cc',
			'values'    => array(),
			'result'    => null,
			'error'     => '',
		)
	);

	// Aab hum array ke values ko ek ek variables me lere, taaki aage template mein directly $id_prefix, $result, $error use kar sakein.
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

	// ob_start() — Output buffering start karna mtlb hum html ka op turant na show karte ve ek string me strore rhe jo badme render.php wale file se show hogi.
	ob_start();
	// Included file ko current function ke local variables available hote hain.
	include dirname( __DIR__ ) . '/templates/calculator.php';

	/*
	 * ob_get_clean() do kaam karta hai:
	 * 1. Output buffer mein collect hua HTML return karta hai.
	 * 2. Output buffer ko close/clean karta hai.
	 */
	return (string) ob_get_clean();
}