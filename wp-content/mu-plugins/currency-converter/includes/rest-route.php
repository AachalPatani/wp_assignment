<?php
/**
 * REST route for the Currency Converter block.
 *
 * @package devtask-currency-converter
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers POST /wp-json/devtask/v1/convert.
 */
function devtask_cc_register_route() {
	$text_arg = array(
		'default'           => '',
		'sanitize_callback' => 'sanitize_text_field',
	);

	//register_rest_route() WordPress ka built-in function hai jo custom REST API URL (endpoint) register karta hai, aur isse rest_api_init hook par call kiya jaata hai
	//register_rest_route( $namespace, $route, $args );
	register_rest_route(
		'devtask/v1',
		'/convert',
		array(
			'methods'             => WP_REST_Server::CREATABLE,//WP_REST_Server::CREATABLE ka matlab POST request (isliye browser se fetch(config.restUrl, { method: 'POST', ... }) bhejte hain
			'callback'            => 'devtask_cc_handle_convert',
			'permission_callback' => '__return_true', // Public, read-only endpoint.
			'args'                => array(
				'amount'   => $text_arg,
				'from'     => $text_arg,
				'to'       => $text_arg,
				'idPrefix' => array(
					'default'           => 'devtask-cc',
					'sanitize_callback' => 'sanitize_key',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'devtask_cc_register_route' );

/**
 * Handles a conversion request.
 *
 * Always returns the rendered HTML of the calculator card in the "html" field,
 * for both a successful conversion and a validation or API error.
 *
 * @param WP_REST_Request $request The request.
 * @return WP_REST_Response
 */
function devtask_cc_handle_convert( WP_REST_Request $request ) {
	$converter = new Devtask_Currency_Converter(
		require __DIR__ . '/currencies.php',
		new Devtask_Rates_Client()
	);

	$values = array(
		'amount' => (string) $request->get_param( 'amount' ),
		'from'   => strtoupper( (string) $request->get_param( 'from' ) ),
		'to'     => strtoupper( (string) $request->get_param( 'to' ) ),
	);

	$id_prefix = (string) $request->get_param( 'idPrefix' );

	if ( '' === $id_prefix ) {
		$id_prefix = 'devtask-cc';
	}

	$result = $converter->convert( $values['amount'], $values['from'], $values['to'] );

	if ( is_wp_error( $result ) ) {
		//get_error_data() se HTTP status code nikalta hai (jaise validation error ke liye 400, API fail hone par 502/504, aur agar status set nahi hai toh default 500).
		$error_data = $result->get_error_data();
		$status     = is_array( $error_data ) && isset( $error_data['status'] ) ? (int) $error_data['status'] : 500;

		return new WP_REST_Response(
			array(
				'code'    => $result->get_error_code(),
				'message' => $result->get_error_message(),
				'data'    => array( 'status' => $status ),
				'html'    => devtask_cc_get_card_html(
					array(
						'id_prefix' => $id_prefix,
						'values'    => $values,
						'error'     => $result->get_error_message(),
					)
				),
			),
			$status
		);
	}

	$result['html'] = devtask_cc_get_card_html(
		array(
			'id_prefix' => $id_prefix,
			'values'    => $values,
			'result'    => $result,
		)
	);

	//rest_ensure_response( $result ) is array ko 200 OK JSON response me convert karke browser ko wapas bhej deta hai.
	return rest_ensure_response( $result );
}