import { parseConfig } from './config';
import { mountCurrencyConverter } from './form';

function init(): void {
	const mounts = document.querySelectorAll< HTMLElement >(
		'.wp-block-devtask-currency-converter[data-config]'
	);

	mounts.forEach( ( element, index ) => {
		const config = parseConfig( element.dataset.config );

		if ( ! config ) {
			return;
		}

		mountCurrencyConverter(
			element,
			config,
			config.idPrefix || `devtask-cc-${ index }`
		);
	} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
