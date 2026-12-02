<?php
/**
 * Integration and unit tests for the devtask/currency-converter block.
 *
 * Run via CLI:
 * php wp-content/mu-plugins/currency-converter/tests/test-currency-converter.php
 *
 * @package devtask-currency-converter
 */

if ( PHP_SAPI !== 'cli' ) {
	exit;
}

$_SERVER['HTTP_HOST']   = 'localhost';
$_SERVER['REQUEST_URI'] = '/';

require_once dirname( __DIR__, 4 ) . '/wp-load.php';

$devtask_passed = 0;
$devtask_failed = 0;

/**
 * Asserts a condition and prints pass/fail.
 *
 * @param bool   $condition Condition to verify.
 * @param string $label     Test description.
 */
function devtask_cc_assert( $condition, $label ) {
	global $devtask_passed, $devtask_failed;
	if ( $condition ) {
		++$devtask_passed;
		echo "[PASS] {$label}\n";
	} else {
		++$devtask_failed;
		echo "[FAIL] {$label}\n";
	}
}

/**
 * Asserts that $needle exists in $haystack.
 *
 * @param string $needle   Expected substring.
 * @param mixed  $haystack Candidate string.
 * @param string $label    Test description.
 */
function devtask_cc_assert_contains( $needle, $haystack, $label ) {
	devtask_cc_assert( is_string( $haystack ) && false !== strpos( $haystack, $needle ), $label );
}

/**
 * Runs a test callback with a temporary pre_http_request mock and clears rate transients.
 *
 * @param callable $http_mock Filter callback for pre_http_request.
 * @param callable $fn        Test callback.
 * @return mixed
 */
function devtask_cc_with_mocked_http( $http_mock, $fn ) {
	$keys = array(
		'devtask_cc_rate_USD_INR',
		'devtask_cc_rate_USD_JPY',
		'devtask_cc_rate_USD_AED',
	);
	foreach ( $keys as $key ) {
		delete_transient( $key );
	}

	add_filter( 'pre_http_request', $http_mock, 10, 3 );
	try {
		return $fn();
	} finally {
		remove_filter( 'pre_http_request', $http_mock, 10 );
		foreach ( $keys as $key ) {
			delete_transient( $key );
		}
	}
}

// 1. Block and REST route registration.
devtask_cc_assert(
	WP_Block_Type_Registry::get_instance()->is_registered( 'devtask/currency-converter' ),
	'Block devtask/currency-converter is registered'
);

$routes = rest_get_server()->get_routes();
devtask_cc_assert( isset( $routes['/devtask/v1/convert'] ), 'REST route /devtask/v1/convert is registered' );

// 2. Initial block render and distinct instance IDs for multiple blocks.
$block_1 = render_block( array( 'blockName' => 'devtask/currency-converter', 'attrs' => array() ) );
$block_2 = render_block( array( 'blockName' => 'devtask/currency-converter', 'attrs' => array() ) );

devtask_cc_assert_contains( 'wp-block-devtask-currency-converter', $block_1, 'Block output includes wrapper class' );
devtask_cc_assert_contains( 'data-config=', $block_1, 'Block output includes data-config' );
devtask_cc_assert( false === strpos( $block_1, 'Currency Converter — Rendered by PHP' ), 'Initial block render does not output PHP template before conversion' );

preg_match( '/devtask-cc-\d+/', $block_1, $id_1 );
preg_match( '/devtask-cc-\d+/', $block_2, $id_2 );
devtask_cc_assert(
	! empty( $id_1[0] ) && ! empty( $id_2[0] ) && $id_1[0] !== $id_2[0],
	'Multiple block instances receive distinct ID prefixes'
);

// 3. Input validation cases.
$currencies = require dirname( __DIR__ ) . '/includes/currencies.php';
$converter  = new Devtask_Currency_Converter( $currencies, new Devtask_Rates_Client() );

$validation_cases = array(
	'empty amount'       => array( '', 'USD', 'INR', 'Please enter an amount.' ),
	'whitespace amount'  => array( '   ', 'USD', 'INR', 'Please enter an amount.' ),
	'zero amount'        => array( '0', 'USD', 'INR', 'greater than zero' ),
	'negative amount'    => array( '-10', 'USD', 'INR', 'cannot be negative' ),
	'non-numeric amount' => array( 'abc', 'USD', 'INR', 'valid number' ),
	'same currency'      => array( '100', 'USD', 'USD', 'two different currencies' ),
	'unsupported from'   => array( '100', 'ZZZ', 'INR', 'supported currency' ),
	'unsupported to'     => array( '100', 'USD', 'XXX', 'supported currency' ),
);

foreach ( $validation_cases as $label => $case ) {
	$res = $converter->convert( $case[0], $case[1], $case[2] );
	devtask_cc_assert( is_wp_error( $res ), "Validation rejects {$label}" );
	devtask_cc_assert_contains( $case[3], $res->get_error_message(), "Validation message matches for {$label}" );
}

// 4. Frankfurter API failure and invalid response handling.
$timeout_res = devtask_cc_with_mocked_http(
	function () {
		return new WP_Error( 'http_request_failed', 'cURL error 28: Operation timed out' );
	},
	function () use ( $converter ) {
		return $converter->convert( '100', 'USD', 'INR' );
	}
);
devtask_cc_assert( is_wp_error( $timeout_res ) && 'rates_timeout' === $timeout_res->get_error_code(), 'Detects network timeout error' );

$conn_res = devtask_cc_with_mocked_http(
	function () {
		return new WP_Error( 'http_request_failed', 'Could not resolve host' );
	},
	function () use ( $converter ) {
		return $converter->convert( '100', 'USD', 'INR' );
	}
);
devtask_cc_assert( is_wp_error( $conn_res ) && 'rates_unreachable' === $conn_res->get_error_code(), 'Detects connection failure error' );

$http_500_res = devtask_cc_with_mocked_http(
	function () {
		return array(
			'response' => array( 'code' => 500 ),
			'body'     => 'Server error',
		);
	},
	function () use ( $converter ) {
		return $converter->convert( '100', 'USD', 'INR' );
	}
);
devtask_cc_assert( is_wp_error( $http_500_res ) && 'rates_api_failure' === $http_500_res->get_error_code(), 'Handles HTTP 500 API failure' );

$bad_json_res = devtask_cc_with_mocked_http(
	function () {
		return array(
			'response' => array( 'code' => 200 ),
			'body'     => '{bad-json',
		);
	},
	function () use ( $converter ) {
		return $converter->convert( '100', 'USD', 'INR' );
	}
);
devtask_cc_assert( is_wp_error( $bad_json_res ) && 'rates_invalid_response' === $bad_json_res->get_error_code(), 'Rejects invalid JSON API response' );

$bad_rate_res = devtask_cc_with_mocked_http(
	function () {
		return array(
			'response' => array( 'code' => 200 ),
			'body'     => wp_json_encode(
				array(
					'date'  => '2026-12-01',
					'base'  => 'USD',
					'quote' => 'INR',
					'rate'  => -5,
				)
			),
		);
	},
	function () use ( $converter ) {
		return $converter->convert( '100', 'USD', 'INR' );
	}
);
devtask_cc_assert( is_wp_error( $bad_rate_res ) && 'rates_invalid_response' === $bad_rate_res->get_error_code(), 'Rejects non-positive exchange rate' );

// 5. Accurate conversion, precision, caching, and REST SSR HTML output.
$http_calls = 0;
$rest_out   = devtask_cc_with_mocked_http(
	function ( $preempt, $args, $url ) use ( &$http_calls ) {
		++$http_calls;
		if ( false !== strpos( $url, '/USD/JPY' ) ) {
			return array(
				'response' => array( 'code' => 200 ),
				'body'     => wp_json_encode(
					array(
						'date'  => '2026-12-01',
						'base'  => 'USD',
						'quote' => 'JPY',
						'rate'  => 152.46,
					)
				),
			);
		}
		return array(
			'response' => array( 'code' => 200 ),
			'body'     => wp_json_encode(
				array(
					'date'  => '2026-12-01',
					'base'  => 'USD',
					'quote' => 'INR',
					'rate'  => 92.47,
				)
			),
		);
	},
	function () use ( $converter ) {
		$req = new WP_REST_Request( 'POST', '/devtask/v1/convert' );
		$req->set_param( 'amount', '100.50' );
		$req->set_param( 'from', 'USD' );
		$req->set_param( 'to', 'INR' );
		$req->set_param( 'idPrefix', 'devtask-cc-9' );
		$res = rest_get_server()->dispatch( $req );

		$cached_call = $converter->convert( '50', 'USD', 'INR' );
		$jpy_call    = $converter->convert( '10', 'USD', 'JPY' );

		return array(
			'status' => $res->get_status(),
			'data'   => $res->get_data(),
			'cached' => $cached_call,
			'jpy'    => $jpy_call,
		);
	}
);

$rest_data = $rest_out['data'];
devtask_cc_assert( 200 === $rest_out['status'] && 9293.24 === $rest_data['converted'], 'REST conversion calculates decimals accurately (100.50 * 92.47 = 9293.24)' );
devtask_cc_assert_contains( 'Currency Converter — Rendered by PHP', $rest_data['html'], 'REST response renders PHP template heading' );
devtask_cc_assert_contains( '₹9,293.24 INR', $rest_data['html'], 'SSR HTML shows formatted converted amount' );
devtask_cc_assert_contains( 'United States (USD)', $rest_data['html'], 'SSR HTML shows source country and currency' );
devtask_cc_assert_contains( 'India (INR)', $rest_data['html'], 'SSR HTML shows destination country and currency' );
devtask_cc_assert_contains( '1 USD = 92.47 INR', $rest_data['html'], 'SSR HTML shows exchange rate used' );
devtask_cc_assert( ! is_wp_error( $rest_out['cached'] ) && 2 === $http_calls, 'Transient cache avoids repeat HTTP calls for same pair' );
devtask_cc_assert( ! is_wp_error( $rest_out['jpy'] ) && '¥1,525 JPY' === $rest_out['jpy']['converted_formatted'], 'JPY formats with 0 decimal places' );

// 6. Query-param SSR block render for View Page Source inspection.
$ssr_block = devtask_cc_with_mocked_http(
	function () {
		return array(
			'response' => array( 'code' => 200 ),
			'body'     => wp_json_encode(
				array(
					'date'  => '2026-12-01',
					'base'  => 'USD',
					'quote' => 'INR',
					'rate'  => 92.47,
				)
			),
		);
	},
	function () {
		// Next render_block() call receives devtask-cc-3 (after block_1 and block_2).
		$_GET['devtask-cc-3_amount'] = '100';
		$_GET['devtask-cc-3_from']   = 'USD';
		$_GET['devtask-cc-3_to']     = 'INR';
		try {
			return render_block( array( 'blockName' => 'devtask/currency-converter', 'attrs' => array() ) );
		} finally {
			unset( $_GET['devtask-cc-3_amount'], $_GET['devtask-cc-3_from'], $_GET['devtask-cc-3_to'] );
		}
	}
);
devtask_cc_assert_contains( 'data-ssr="1"', $ssr_block, 'Query-param block render marks container as SSR' );
devtask_cc_assert_contains( 'Currency Converter — Rendered by PHP', $ssr_block, 'Query-param block render outputs PHP template HTML' );
devtask_cc_assert_contains( '₹9,247.00 INR', $ssr_block, 'Query-param block render shows converted amount in HTML' );

// 7. Multiple block instances remain independent on SSR query-param submit.
$multi_blocks = devtask_cc_with_mocked_http(
	function () {
		return array(
			'response' => array( 'code' => 200 ),
			'body'     => wp_json_encode(
				array(
					'date'  => '2026-12-01',
					'base'  => 'USD',
					'quote' => 'INR',
					'rate'  => 92.47,
				)
			),
		);
	},
	function () {
		// Next two render_block() calls will receive devtask-cc-4 and devtask-cc-5.
		$_GET['devtask-cc-4_amount'] = '100';
		$_GET['devtask-cc-4_from']   = 'USD';
		$_GET['devtask-cc-4_to']     = 'INR';
		try {
			return array(
				render_block( array( 'blockName' => 'devtask/currency-converter', 'attrs' => array() ) ),
				render_block( array( 'blockName' => 'devtask/currency-converter', 'attrs' => array() ) ),
			);
		} finally {
			unset( $_GET['devtask-cc-4_amount'], $_GET['devtask-cc-4_from'], $_GET['devtask-cc-4_to'] );
		}
	}
);
devtask_cc_assert_contains( 'data-ssr="1"', $multi_blocks[0], 'First block renders PHP SSR when its instance params are submitted' );
devtask_cc_assert( false === strpos( $multi_blocks[1], 'data-ssr="1"' ), 'Second block stays unsubmitted when only first block is converted' );
devtask_cc_assert( false === strpos( $multi_blocks[1], 'Currency Converter — Rendered by PHP' ), 'Second block does not show first block PHP result' );

echo "\nSummary: {$devtask_passed} passed, {$devtask_failed} failed.\n";
exit( $devtask_failed > 0 ? 1 : 0 );
