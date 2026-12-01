import { useBlockProps } from '@wordpress/block-editor';
import { useEffect, useRef } from '@wordpress/element';
import { mountCurrencyConverter } from './form';
import type { ConverterConfig } from './types';
import './editor.scss';

/**
 * Builds the REST URL from the editor address, for example
 * http://localhost/site/wp-admin/post.php  ->  http://localhost/site/?rest_route=/devtask/v1/convert
 */
function getRestUrl(): string {
	const { origin, pathname } = window.location;
	const adminIndex = pathname.indexOf( '/wp-admin/' );
	const sitePath = adminIndex === -1 ? '' : pathname.slice( 0, adminIndex );

	return `${ origin }${ sitePath }/?rest_route=/devtask/v1/convert`;
}

/**
 * Data used by the editor preview.
 * Keep the currency list in sync with includes/currencies.php
 * (the frontend gets its list from render.php).
 */
const previewConfig: ConverterConfig = {
	restUrl: getRestUrl(),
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
 * Block editor component rendering a functional preview of the currency converter.
 *
 * @param props          Block edit props.
 * @param props.clientId Unique block client ID in the editor.
 */
export default function Edit( { clientId }: { clientId: string } ) {
	const blockProps = useBlockProps();
	const mountRef = useRef< HTMLDivElement | null >( null );

	useEffect( () => {
		if ( ! mountRef.current ) {
			return;
		}
		return mountCurrencyConverter(
			mountRef.current,
			previewConfig,
			`devtask-cc-editor-${ clientId }`
		);
	}, [ clientId ] );

	return (
		<div { ...blockProps }>
			<div ref={ mountRef } />
		</div>
	);
}
