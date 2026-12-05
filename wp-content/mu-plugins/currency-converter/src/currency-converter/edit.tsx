import { useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import './editor.scss';

/**
 * Data used by the editor preview.
 * Keep the currency list in sync with includes/currencies.php
 * (the frontend gets its list from render.php).
 */
const currencies = [
	{ code: 'USD', label: 'United States - USD' },
	{ code: 'INR', label: 'India - INR' },
	{ code: 'EUR', label: 'Eurozone - EUR' },
	{ code: 'GBP', label: 'United Kingdom - GBP' },
	{ code: 'JPY', label: 'Japan - JPY' },
	{ code: 'AUD', label: 'Australia - AUD' },
	{ code: 'CAD', label: 'Canada - CAD' },
	{ code: 'CHF', label: 'Switzerland - CHF' },
	{ code: 'CNY', label: 'China - CNY' },
	{ code: 'SGD', label: 'Singapore - SGD' },
	{ code: 'NZD', label: 'New Zealand - NZD' },
	{ code: 'ZAR', label: 'South Africa - ZAR' },
	{ code: 'SEK', label: 'Sweden - SEK' },
	{ code: 'KRW', label: 'South Korea - KRW' },
	{ code: 'AED', label: 'United Arab Emirates - AED' },
	{ code: 'KWD', label: 'Kuwait - KWD' },
];

export default function Edit( { clientId }: { clientId: string } ) {
	// Block ka wrapper HTML element create hota hai.
	const blockProps = useBlockProps();
	const idPrefix = `devtask-cc-editor-${ clientId }`;

	const options = currencies.map( ( currency ) => (
		<option key={ currency.code } value={ currency.code }>
			{ currency.label }
		</option>
	) );

	return (
		<div { ...blockProps }>
			<div className="devtask-cc">
				<h3 className="devtask-cc__title">
					{ __(
						'Currency Converter — Rendered by TypeScript',
						'currency-converter'
					) }
				</h3>
				<form
					className="devtask-cc__form"
					onSubmit={ ( event ) => event.preventDefault() }
					noValidate
				>
					<div className="devtask-cc__field">
						<label htmlFor={ `${ idPrefix }-from` }>
							{ __( 'Send from', 'currency-converter' ) }
						</label>
						<select
							id={ `${ idPrefix }-from` }
							defaultValue="USD"
						>
							{ options }
						</select>
					</div>

					<div className="devtask-cc__field">
						<label htmlFor={ `${ idPrefix }-amount` }>
							{ __( 'Amount', 'currency-converter' ) }
						</label>
						<input
							id={ `${ idPrefix }-amount` }
							type="text"
							inputMode="decimal"
							autoComplete="off"
						/>
					</div>

					<div className="devtask-cc__field">
						<label htmlFor={ `${ idPrefix }-to` }>
							{ __( 'Send to', 'currency-converter' ) }
						</label>
						<select
							id={ `${ idPrefix }-to` }
							defaultValue="INR"
						>
							{ options }
						</select>
					</div>

					<button type="submit" className="devtask-cc__button">
						{ __( 'Convert', 'currency-converter' ) }
					</button>
				</form>

				<div className="devtask-cc__feedback" />
			</div>
		</div>
	);
}
