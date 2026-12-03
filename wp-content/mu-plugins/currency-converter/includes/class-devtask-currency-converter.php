<?php
/**
 * Currency conversion logic for the Currency Converter block.
 *
 * @package devtask-currency-converter
 */

defined( 'ABSPATH' ) || exit;

/**
 * Validates and (in later steps) converts currency amounts.
 */
class Devtask_Currency_Converter {

	/**
	 * Supported currencies, keyed by ISO 4217 code.
	 *
	 * @var array
	 */
	private $currencies;

	/**
	 * Client that fetches exchange rates.
	 *
	 * @var Devtask_Rates_Client
	 */
	private $rates;

	/**
	 * Constructor.
	 *
	 * @param array                $currencies Supported currencies (see includes/currencies.php).
	 * @param Devtask_Rates_Client $rates      Exchange rates client.
	 */
	public function __construct( array $currencies, Devtask_Rates_Client $rates ) {
		$this->currencies = $currencies;
		$this->rates      = $rates;
	}

	/**
	 * Validates the user input.
	 *
	 * @param mixed $amount Raw amount from the request.
	 * @param mixed $from   Raw source currency code.
	 * @param mixed $to     Raw destination currency code.
	 * @return array|WP_Error Clean values on success, WP_Error on failure.
	 */
	public function validate( $amount, $from, $to ) {
		$from = $this->normalise_code( $from );
		$to   = $this->normalise_code( $to );

		if ( ! isset( $this->currencies[ $from ] ) ) {
			return $this->error( 'unsupported_from', 'Please choose a supported currency to send from.' );
		}

		if ( ! isset( $this->currencies[ $to ] ) ) {
			return $this->error( 'unsupported_to', 'Please choose a supported currency to send to.' );
		}

		if ( $from === $to ) {
			return $this->error( 'same_currency', 'Please choose two different currencies.' );
		}

		$clean_amount = $this->validate_amount( $amount );

		if ( is_wp_error( $clean_amount ) ) {
			return $clean_amount;
		}

		return array(
			'amount' => $clean_amount,
			'from'   => $from,
			'to'     => $to,
		);
	}

	/**
	 * Validates the input, fetches the rate and returns the conversion result.
	 *
	 * @param mixed $amount Raw amount from the request.
	 * @param mixed $from   Raw source currency code.
	 * @param mixed $to     Raw destination currency code.
	 * @return array|WP_Error
	 */
	public function convert( $amount, $from, $to ) {
		/*
		 * Ye function teen important kaam karta hai:
		 *
		 * 1. User ke amount aur currency ko validate karta hai.
		 * 2. DevTask_Rates_Client ke through Frankfurt API se exchange rate mangwata hai.
		 * 3. Amount ko exchange rate se multiply karke final conversion result return karta hai.
		 */
		$input = $this->validate( $amount, $from, $to );

		if ( is_wp_error( $input ) ) {
			return $input;
		}

		// Exchange rate fetch karna.
		/*
		 * Yahan tum DevTask_Rates_Client class ke object ka use kar rahe ho.
		 * Yaad hai constructor mein humne ye save kiya tha?
		 */
		$rate = $this->rates->get_rate( $input['from'], $input['to'] );

		if ( is_wp_error( $rate ) ) {
			return $rate;
		}

		// Ab round() function result ko destination currency ke decimal places ke according round karta hai.
		$converted = round( (float) $input['amount'] * $rate['rate'], $this->currencies[ $input['to'] ]['decimals'] );

		if ( ! is_finite( $converted ) ) {
			return $this->error( 'invalid_amount', 'Please enter a valid number, for example 100 or 100.50.' );
		}

		return array(
			'from'                => $input['from'],
			'to'                  => $input['to'],
			'from_country'        => $this->currencies[ $input['from'] ]['country'],
			'to_country'          => $this->currencies[ $input['to'] ]['country'],
			'amount'              => $input['amount'],
			'converted'           => $converted,
			'rate'                => $rate['rate'],
			'rate_date'           => $rate['date'],
			'amount_formatted'    => $this->format_money( (float) $input['amount'], $input['from'] ),
			'converted_formatted' => $this->format_money( $converted, $input['to'] ),
			'rate_formatted'      => $this->format_rate( $rate['rate'] ),
		);
	}

	/**
	 * Formats an amount with its currency symbol and decimals.
	 *
	 * @param float  $value Amount.
	 * @param string $code  Currency code (already validated).
	 * @return string
	 */
	private function format_money( $value, $code ) {
		$currency = $this->currencies[ $code ];
		// PHP built-in function = number_format(number, decimals, decimal_separator, thousands_separator).
		$number   = number_format( $value, $currency['decimals'], '.', ',' );
		$symbol   = $currency['symbol'];

		if ( $symbol === $code ) {
			return $code . ' ' . $number;
		}

		// ctype_alpha() PHP ka built-in function. checks whether all characters in a string are alphabetic letters. ex ctype_alpha('USD')-true and ctype_alpha('$')-false.
		// Agar symbol alphabetic hai toh ek space rakho.
		// Agar symbol alphabetic nahi hai toh space mat rakho.
		$gap = ctype_alpha( $symbol ) ? ' ' : '';

		return $symbol . $gap . $number . ' ' . $code;
	}

	/**
	 * Formats an exchange rate: up to 6 decimals, trailing zeros removed.
	 *
	 * @param float $rate Exchange rate.
	 * @return string
	 */
	private function format_rate( $rate ) {
		// rtrim() removes characters from the right side of a string.
		// PHP built-in function = number_format(number, decimals, decimal_separator, thousands_separator).
		// Inner rtrim(..., '0') → right side ke zeros remove karta hai.
		// Outer rtrim(..., '.') → right side ka decimal point remove karta hai, agar present ho.
		return rtrim( rtrim( number_format( $rate, 6, '.', '' ), '0' ), '.' );
	}

	/**
	 * Validates the amount and returns it as a clean string.
	 *
	 * @param mixed $amount Raw amount.
	 * @return string|WP_Error
	 */
	private function validate_amount( $amount ) {
		if ( is_int( $amount ) || is_float( $amount ) ) {
			$amount = (string) $amount;
		}

		if ( ! is_string( $amount ) ) {
			return $this->error( 'invalid_amount', 'Please enter a valid number, for example 100 or 100.50.' );
		}

		$amount = trim( $amount );

		if ( '' === $amount ) {
			return $this->error( 'empty_amount', 'Please enter an amount.' );
		}

		if ( ! preg_match( '/^[+-]?(?:\d+\.?\d*|\.\d+)$/', $amount ) ) {
			return $this->error( 'invalid_amount', 'Please enter a valid number, for example 100 or 100.50.' );
		}

		$value = (float) $amount;

		if ( ! is_finite( $value ) ) {
			return $this->error( 'invalid_amount', 'Please enter a valid number, for example 100 or 100.50.' );
		}

		if ( $value < 0 ) {
			return $this->error( 'negative_amount', 'The amount cannot be negative.' );
		}

		if ( 0.0 === $value ) {
			return $this->error( 'zero_amount', 'The amount must be greater than zero.' );
		}

		return $amount;
	}

	/**
	 * Extra spaces remove karega.
	 *
	 * Lowercase letters ko uppercase karega.
	 *
	 * @param mixed $code Raw value.
	 * @return string
	 */
	private function normalise_code( $code ) {
		return is_string( $code ) ? strtoupper( trim( $code ) ) : '';
	}

	/**
	 * Builds a WP_Error with an HTTP 400 status for the REST API.
	 *
	 * @param string $code    Machine-readable error code.
	 * @param string $message User-friendly message.
	 * @return WP_Error
	 */
	private function error( $code, $message ) {
		return new WP_Error( $code, $message, array( 'status' => 400 ) );
	}
}