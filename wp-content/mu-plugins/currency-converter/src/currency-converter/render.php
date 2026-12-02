<?php
/**
 * The TypeScript view script renders the form into it.
 *
 * @package devtask-currency-converter
 */

defined( 'ABSPATH' ) || exit;

$devtask_cc_currencies = require dirname( __DIR__, 2 ) . '/includes/currencies.php';

$devtask_cc_options = array();
// foreach ( ARRAY as KEY => VALUE ).
foreach ( $devtask_cc_currencies as $devtask_cc_code => $devtask_cc_currency ) {
	$devtask_cc_options[] = array(
		'code'  => $devtask_cc_code,
		'label' => $devtask_cc_currency['country'] . ' - ' . $devtask_cc_code,
	);
}

/*
 * WordPress ka built-in function hai - wp_unique_id().
 * It generates a unique ID with the given prefix (jaise 'devtask-cc-1', 'devtask-cc-2'), taaki agar ek hi page par 2 converter blocks hon toh unke HTML <input> / <label> IDs aapas mein takrayein nahi.
 */
$devtask_cc_id_prefix = wp_unique_id( 'devtask-cc-' );

// This array is for typescript frontend required information.
$devtask_cc_config = array(
	'currencies'  => $devtask_cc_options,
	'defaultFrom' => 'USD',
	'defaultTo'   => 'INR',
	'idPrefix'    => $devtask_cc_id_prefix,
);

/*
 * ($devtask_cc_has_query): Check karta hai ki URL mein is block instance ke conversion params (?devtask-cc-1_amount=...) hain ya nahi.
 * Normal page load par yeh false rehta hai, isliye pehle TypeScript form hi aata hai.
 */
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

	/*
	 * navigateOnSubmit: true ke saath page reload hota hai (GET .../12-2/?devtask_amount=...), tab browser REST API (/wp-json/devtask/v1/convert) call nahi karta.
	 * Us case mein render.php seedha PHP server par hi Devtask_Currency_Converter::convert() (aur Devtask_Rates_Client -> Frankfurter API) run karke final HTML bhej deta hai — isliye woh Network tab mein alag fetch call ki tarah nahi dikhta.
	 * Server par conversion ($devtask_cc_converter->convert(...)):
	 *
	 * Wahi validation + exchange rate fetch + calculation run karta hai jo pehle REST endpoint (rest-route.php) karta tha.
	 * Agar error aaye (is_wp_error) toh $devtask_cc_card_args['error'] set hota hai, warna $devtask_cc_card_args['result'].
	 */
	$devtask_cc_converter = new Devtask_Currency_Converter( $devtask_cc_currencies, new Devtask_Rates_Client() );
	$devtask_cc_result    = $devtask_cc_converter->convert( $devtask_cc_values['amount'], $devtask_cc_values['from'], $devtask_cc_values['to'] );

	// Lines 57–66 — Result ya Error set karna.
	// Yeh function render-template.php ke andar hi hai — yeh default values set karta hai.
	$devtask_cc_card_args = array(
		'id_prefix' => $devtask_cc_id_prefix,
		'values'    => $devtask_cc_values,
	);

	if ( is_wp_error( $devtask_cc_result ) ) {
		$devtask_cc_card_args['error'] = $devtask_cc_result->get_error_message();
	} else {
		$devtask_cc_card_args['result'] = $devtask_cc_result;
	}

	// Yeh function [render-template.php] me hai — jisme form ke saath error ya converted result ka HTML banta hai — aur ob_get_clean() se poora HTML string $devtask_cc_ssr_html mein return kar deta hai.

	/*
	 * Jab plugin load hota hai, PHP render-template.php ko read karta hai aur uske andar defined function ko register kar deta hai.
	 * Jab baad mein render.php execute hota hai, tab PHP ko devtask_cc_get_card_html() function already available hota hai.
	 */
	$devtask_cc_ssr_html = devtask_cc_get_card_html( $devtask_cc_card_args );
}

/*
 * HTML + data-config:
 * PHP configuration ko HTML element ke through TypeScript tak bhejta hai.
 */
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-config="<?php echo esc_attr( wp_json_encode( $devtask_cc_config ) ); ?>"<?php echo $devtask_cc_has_query ? ' data-ssr="1"' : ''; ?>>
	<?php if ( $devtask_cc_has_query ) : ?>
		<?php echo $devtask_cc_ssr_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<?php else : ?>
		<noscript>
			<p><?php esc_html_e( 'Please enable JavaScript to use the currency converter.', 'currency-converter' ); ?></p>
		</noscript>
	<?php endif; ?>
</div>