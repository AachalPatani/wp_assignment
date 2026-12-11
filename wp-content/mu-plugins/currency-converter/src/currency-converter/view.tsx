import { parseConfig } from './config';
import { mountCurrencyConverter } from './form';

function init(): void {
	/**< HTMLElement >
	Ye TypeScript generic type hai. Isse TypeScript ko bataya ja raha hai ki selected elements HTML elements hain. */
	const mounts = document.querySelectorAll< HTMLElement >(
		'.wp-block-devtask-currency-converter[data-config]'
	);

	mounts.forEach( ( element, index ) => {
		// data-ssr="1" ka matlab PHP template pehle se rendered hai, isliye TypeScript mount nahi karega.
		//forEach() ke callback ke andar return sirf current iteration ka callback stop karta hai. Poora forEach() ya doosre blocks ko stop nahi karta.
		if ( element.dataset.ssr === '1' ) {
			return;
		}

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
			config.idPrefix || `devtask-cc-${ index }`
		);
	} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
