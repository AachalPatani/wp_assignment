import { parseConfig } from './config';
import { mountCurrencyConverter } from './form';

function init(): void {
	const mounts = document.querySelectorAll< HTMLElement >(
		'.wp-block-devtask-currency-converter[data-config]'
	);

	mounts.forEach( ( element, index ) => {
		// Skip client mounting when the server already rendered the conversion state.
		if ( element.dataset.ssr === '1' ) {
			return;
		}

		const config = parseConfig( element.dataset.config );

		if ( ! config ) {
			return;
		}

		mountCurrencyConverter(
			element,
			config,
			// Fall back to a deterministic index prefix if idPrefix was omitted.
			config.idPrefix || `devtask-cc-${ index }`
		);
	} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
