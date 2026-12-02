import { useBlockProps } from '@wordpress/block-editor';
import { CurrencyConverterForm } from './form';
import type { ConverterConfig } from './types';
import './editor.scss';

/**
 * Data used by the editor UI preview.
 * Keep the currency list in sync with includes/currencies.php
 * (the frontend gets its list from render.php).
 */
const previewConfig: ConverterConfig = {
	restUrl: '',
	currencies: [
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
	],
	defaultFrom: 'USD',
	defaultTo: 'INR',
};

/**
 * Block editor component rendering a static UI preview of the currency converter.
 *
 * @param props          Block edit props.
 * @param props.clientId Unique block client ID in the editor.
 */
export default function Edit( { clientId }: { clientId: string } ) {
	const blockProps = useBlockProps();

	return (
		<div { ...blockProps }>
			<CurrencyConverterForm
				config={ previewConfig }
				idPrefix={ `devtask-cc-editor-${ clientId }` }
				previewOnly
			/>
		</div>
	);
}
