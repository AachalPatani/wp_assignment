<?php
/**
 * Template: the full calculator card (form and result).
 *
 * Available variables:
 *
 * @var string     $id_prefix  Unique prefix for element ids.
 * @var array      $currencies Supported currencies keyed by code.
 * @var array      $values     Submitted values: amount, from, to.
 * @var array|null $result     Conversion result, or null.
 * @var string     $error      Error message, or an empty string.
 *
 * @package devtask-currency-converter
 */

defined( 'ABSPATH' ) || exit;
?>

<?php
$devtask_cc_from_name   = $id_prefix . '_from';
$devtask_cc_amount_name = $id_prefix . '_amount';
$devtask_cc_to_name     = $id_prefix . '_to';

/*
 * Preserve existing URL parameters through hidden inputs.
 * Current block parameters are excluded because the actual form fields
 * will submit them again.
 */
$devtask_cc_skip_keys = array(
	$devtask_cc_from_name,
	$devtask_cc_amount_name,
	$devtask_cc_to_name,
);
?>

<div class="devtask-cc">
	<h3 class="devtask-cc__title">
		<?php esc_html_e( 'Currency Converter — Rendered by PHP', 'currency-converter' ); ?>
	</h3>

	<form class="devtask-cc__form" method="get" novalidate>

		<!-- GET method sends form data through URL query parameters. -->

		<?php
		// Preserve other query parameters (e.g. page_id or other block instances).
		// $_GET is a PHP superglobal containing URL query parameters.
		foreach ( $_GET as $devtask_cc_param_key => $devtask_cc_param_value ) : // phpcs:ignore WordPress.Security.NonceVerification.Recommended

			/*
			 * in_array() checks whether the current parameter name exists
			 * in the skip array. The third argument enables strict comparison.
			 *
			 * is_scalar() checks whether the value is a scalar type
			 * (string, integer, float, or boolean).
			 *
			 * If the parameter belongs to the current block OR its value
			 * is not scalar, skip the current iteration.
			 */
			if ( in_array( $devtask_cc_param_key, $devtask_cc_skip_keys, true ) || ! is_scalar( $devtask_cc_param_value ) ) {
				continue;
			}
			?>

			<input type="hidden" name="<?php echo esc_attr( sanitize_key( wp_unslash( $devtask_cc_param_key ) ) ); ?>" value="<?php echo esc_attr( sanitize_text_field( wp_unslash( (string) $devtask_cc_param_value ) ) ); ?>">

		<?php endforeach; ?>

		<div class="devtask-cc__field">

			<!-- The label's for attribute must match the select element's id. -->
			<label for="<?php echo esc_attr( $id_prefix ); ?>-from">
				<?php esc_html_e( 'Send from', 'currency-converter' ); ?>
			</label>

			<select id="<?php echo esc_attr( $id_prefix ); ?>-from" name="<?php echo esc_attr( $devtask_cc_from_name ); ?>">

				<?php foreach ( $currencies as $code => $currency ) : ?>

					<!-- The name attribute determines the URL parameter name on form submission. -->
					<option value="<?php echo esc_attr( $code ); ?>" <?php selected( $values['from'], $code ); ?>>
						<?php echo esc_html( $currency['country'] . ' - ' . $code ); ?>
					</option>

				<?php endforeach; ?>

			</select>
		</div>

		<div class="devtask-cc__field">
			<label for="<?php echo esc_attr( $id_prefix ); ?>-amount">
				<?php esc_html_e( 'Amount', 'currency-converter' ); ?>
			</label>

			<input
				id="<?php echo esc_attr( $id_prefix ); ?>-amount"
				name="<?php echo esc_attr( $devtask_cc_amount_name ); ?>"
				type="text"
				inputmode="decimal"
				autocomplete="off"
				value="<?php echo esc_attr( $values['amount'] ); ?>"
			>
		</div>

		<div class="devtask-cc__field">
			<label for="<?php echo esc_attr( $id_prefix ); ?>-to">
				<?php esc_html_e( 'Send to', 'currency-converter' ); ?>
			</label>

			<select id="<?php echo esc_attr( $id_prefix ); ?>-to" name="<?php echo esc_attr( $devtask_cc_to_name ); ?>">

				<?php foreach ( $currencies as $code => $currency ) : ?>

					<option value="<?php echo esc_attr( $code ); ?>" <?php selected( $values['to'], $code ); ?>>
						<?php echo esc_html( $currency['country'] . ' - ' . $code ); ?>
					</option>

				<?php endforeach; ?>

			</select>
		</div>

		<!--
			type="submit" with method="get" means the browser will:
			1. Collect the form's named inputs.
			2. Collect hidden inputs as well.
			3. Generate a GET request.
			4. Reload the page with URL query parameters.

			Important: This is the PHP template form.
			form.tsx React handleSubmit() does not execute here.
			This uses the browser's native HTML form submission.
		-->

		<button type="submit" class="devtask-cc__button">
			<?php esc_html_e( 'Convert', 'currency-converter' ); ?>
		</button>

	</form>

	<div class="devtask-cc__feedback">

		<!-- Display the error message if one is available. -->
		<?php if ( '' !== $error ) : ?>

			<p role="alert">
				<?php echo esc_html( $error ); ?>
			</p>

		<?php elseif ( is_array( $result ) ) : ?>

			<div class="devtask-cc__result">
				<p>
					<?php echo esc_html( $result['amount_formatted'] . ' = ' ); ?>
					<strong><?php echo esc_html( $result['converted_formatted'] ); ?></strong>
				</p>

				<p>
					<?php esc_html_e( 'Send from:', 'currency-converter' ); ?>
					<?php echo esc_html( $result['from_country'] . ' (' . $result['from'] . ')' ); ?>
				</p>

				<p>
					<?php esc_html_e( 'Send to:', 'currency-converter' ); ?>
					<?php echo esc_html( $result['to_country'] . ' (' . $result['to'] . ')' ); ?>
				</p>

				<p>
					<?php esc_html_e( 'Exchange rate:', 'currency-converter' ); ?>
					<?php echo esc_html( '1 ' . $result['from'] . ' = ' . $result['rate_formatted'] . ' ' . $result['to'] ); ?>
				</p>

				<?php if ( '' !== $result['rate_date'] ) : ?>

					<p>
						<?php esc_html_e( 'Rate date:', 'currency-converter' ); ?>
						<?php echo esc_html( $result['rate_date'] ); ?>
					</p>

				<?php endif; ?>

			</div>

		<?php endif; ?>

	</div>
</div>
