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
			config.idPrefix || `devtask-cc-${ index }`,
			{
				//data-ssr="1" view.tsx ko signal deta hai ki PHP HTML pehle se present hai, isliye React isse overwrite na kare (sirf dubara Convert submit karne ka handler lagaye).
				initialSsr: element.dataset.ssr === '1',
				navigateOnSubmit: true,
			}
		);
	} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
