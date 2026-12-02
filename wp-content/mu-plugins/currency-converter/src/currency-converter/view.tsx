import { parseConfig } from './config';
import { mountCurrencyConverter } from './form';

function init(): void {
	/**< HTMLElement >
	Ye TypeScript generic type hai. Isse TypeScript ko bataya ja raha hai ki selected elements HTML elements hain. */
	const mounts = document.querySelectorAll< HTMLElement >(
		'.wp-block-devtask-currency-converter[data-config]'
	);

	mounts.forEach( ( element, index ) => {
		//HTML ke data-* attributes ko access karne ka tarika hai dataset.
		const config = parseConfig( element.dataset.config );

		if ( ! config ) {
			return;
		}

		mountCurrencyConverter(
			element,
			config,
			/**Agar config.idPrefix available hai, toh wahi use karo.
			Agar available nahi hai, toh fallback ID use karo. */
			config.idPrefix || `devtask-cc-${ index }`,
			{
				//Iska matlab HTML element check karo ki usmein data-ssr="1" hai ya nahi.
				//data-ssr="1" view.tsx ko signal deta hai ki PHP HTML pehle se present hai, isliye React isse overwrite na kare (sirf dubara Convert submit karne ka handler lagaye).
				initialSsr: element.dataset.ssr === '1',
			}
		);
	} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
