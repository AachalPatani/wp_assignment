import { useBlockProps } from '@wordpress/block-editor';
import { useState } from '@wordpress/element';
import './editor.scss';

/**
 * Currency list used by the editor UI preview.
 * Keep in sync with includes/currencies.php
 * (the frontend gets its list from render.php).
 */
const CURRENCIES = [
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

/**
 * Block editor component rendering a static UI preview of the currency converter.
 *
 * @param props          Block edit props.
 * @param props.clientId Unique block client ID in the editor.
 */
export default function Edit( { clientId }: { clientId: string } ) {
	const blockProps = useBlockProps();
	//const blockProps = useBlockProps(); WordPress Gutenberg (@wordpress/block-editor) ka hook hai.
	//Yeh ek object return karta hai jisme editor ke liye zaruri attributes hote hain — jaise className (wp-block-devtask-currency-converter),
	const idPrefix = `devtask-cc-editor-${ clientId }`;
	const [ from, setFrom ] = useState( 'USD' );
	const [ amount, setAmount ] = useState( '' );
	const [ to, setTo ] = useState( 'INR' );

	const options = CURRENCIES.map( ( currency ) => (
		<option key={ currency.code } value={ currency.code }>
			{ currency.label }
		</option>
	) );

	return (
		<div { ...blockProps }>
			<div className="devtask-cc">
				<h3 className="devtask-cc__title">
					Currency Converter — Rendered by TypeScript
				</h3>
				<div className="devtask-cc__form">
					<div className="devtask-cc__field">
						<label htmlFor={ `${ idPrefix }-from` }>
							Send from
						</label>
						<select
							id={ `${ idPrefix }-from` }
							value={ from }
							onChange={ ( event ) =>
								setFrom( event.target.value )
							}
						>
							{ options }
						</select>
					</div>

					<div className="devtask-cc__field">
						<label htmlFor={ `${ idPrefix }-amount` }>Amount</label>
						<input
							id={ `${ idPrefix }-amount` }
							type="text"
							inputMode="decimal"
							autoComplete="off"
							value={ amount }
							onChange={ ( event ) =>
								setAmount( event.target.value )
							}
						/>
					</div>

					<div className="devtask-cc__field">
						<label htmlFor={ `${ idPrefix }-to` }>Send to</label>
						<select
							id={ `${ idPrefix }-to` }
							value={ to }
							onChange={ ( event ) =>
								setTo( event.target.value )
							}
						>
							{ options }
						</select>
					</div>

					<button type="button" className="devtask-cc__button">
						Convert
					</button>
				</div>
			</div>
		</div>
	);
}
