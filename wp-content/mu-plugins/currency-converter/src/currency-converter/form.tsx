/**Is file ka kaam hai:
Currency Converter ka UI banana.
User se Amount, From aur To values lena.
Convert button click hone par values collect karna.
URL mein 3 query parameters add karna.
Browser ko naye URL par navigate karwana, jisse page reload ho aur PHP conversion karke result dikhaye. */

/**TypeScript ko isi div ke andar Currency Converter ka UI dikhana hai.
Uske liye createRoot() use hota hai. */
import { createRoot, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { SubmitEvent } from 'react';
import type { ConverterConfig } from './types';

interface Props {
	config: ConverterConfig;
	idPrefix: string;
}

interface FormValues {
	amount: string;
	from: string;
	to: string;
}

/**
 * Navigates to the current page with instance-scoped conversion query parameters
 * so WordPress renders the PHP SSR template only for the submitted block.
 *
 * @param values   Submitted amount and currencies.
 * @param idPrefix Unique DOM ID prefix for the submitted block instance.
 */
function navigateToConversion( values: FormValues, idPrefix: string ): void {
	//yeh functions url,searchparams etc yeh js ke browser Web API ka part hai
	const url = new URL( window.location.href );
	//WordPress ne pehle block ke liye devtask-cc-1 ID prefix generate kiya. ex-devtask-cc-1_amount
	//Agar same key already present hai, toh set() uski value update kar deta hai. Duplicate parameter add nahi karta.
	url.searchParams.set( `${ idPrefix }_amount`, values.amount );
	url.searchParams.set( `${ idPrefix }_from`, values.from );
	url.searchParams.set( `${ idPrefix }_to`, values.to );
	/**window.location.assign() browser ko us URL par navigate karwata hai.
	Browser nayi request bhejta hai aur page reload hota hai. */
	window.location.assign( url.toString() );
}

/**
 * Initial form rendered in TypeScript before the first conversion.
 *
 * @param props          Component props.
 * @param props.config   Converter configuration passed from PHP.
 * @param props.idPrefix Unique DOM ID prefix for multiple block instances.
 */
export function CurrencyConverterForm( { config, idPrefix }: Props ) {
	const [ amount, setAmount ] = useState( '' );
	const [ from, setFrom ] = useState( config.defaultFrom );
	const [ to, setTo ] = useState( config.defaultTo );
	const [ isLoading, setIsLoading ] = useState( false );
	/**Ye variable track karta hai ki form already submit ho raha hai ya nahi.
	Jab user Convert button click karta hai */
	const isSubmitting = useRef( false );

	/**Ye JavaScript ka arrow function hai. */
	const handleSubmit = ( event: SubmitEvent< HTMLFormElement > ) => {
		event.preventDefault();
		//Agar isSubmitting.current ki value true hai, toh stop and return 
		if ( isSubmitting.current ) {
			return;
		}

		isSubmitting.current = true;
		/**isLoading true ho jayega.
		Iske wajah se UI mein loading indicator aur disabled controls show honge. */
		setIsLoading( true );
		navigateToConversion( { amount, from, to }, idPrefix );
	};

	const options = config.currencies.map( ( currency ) => (
		<option key={ currency.code } value={ currency.code }>
			{ currency.label }
		</option>
	) );

	return (
		<div className="devtask-cc">
			<h3 className="devtask-cc__title">
				{ __(
					'Currency Converter — Rendered by TypeScript',
					'currency-converter'
				) }
			</h3>
			<form
				className="devtask-cc__form"
				onSubmit={ handleSubmit }
				noValidate
			>
				<div className="devtask-cc__field">
					<label htmlFor={ `${ idPrefix }-from` }>
						{ __( 'Send from', 'currency-converter' ) }
					</label>
					<select
						id={ `${ idPrefix }-from` }
						value={ from }
						onChange={ ( event ) => setFrom( event.target.value ) }
						disabled={ isLoading }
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
						autoComplete="off"
						value={ amount }
						onChange={ ( event ) =>
							setAmount( event.target.value )
						}
						disabled={ isLoading }
					/>
				</div>

				<div className="devtask-cc__field">
					<label htmlFor={ `${ idPrefix }-to` }>
						{ __( 'Send to', 'currency-converter' ) }
					</label>
					<select
						id={ `${ idPrefix }-to` }
						value={ to }
						onChange={ ( event ) => setTo( event.target.value ) }
						disabled={ isLoading }
					>
						{ options }
					</select>
				</div>

				<button
					type="submit"
					className="devtask-cc__button"
					disabled={ isLoading }
				>
					{ isLoading
						? __( 'Converting…', 'currency-converter' )
						: __( 'Convert', 'currency-converter' ) }
				</button>
			</form>

			<div className="devtask-cc__feedback">
				{ isLoading && (
					<p>
						{ __(
							'Fetching exchange rate…',
							'currency-converter'
						) }
					</p>
				) }
			</div>
		</div>
	);
}

/**
 * Mounts the initial TypeScript form into a container.
 *
 * @param container Target DOM element.
 * @param config    Converter configuration.
 * @param idPrefix  Unique DOM ID prefix for the block instance.
 */
export function mountCurrencyConverter(
	//container	HTML element jahan UI show hogi
	/**HTMLElement kya hai?Ye browser DOM API ka TypeScript type hai.HTML element represent karta hai. */
	container: HTMLElement,
	config: ConverterConfig,
	idPrefix: string
	/**(): () => void ka meaning Ye TypeScript return type hai.
Iska matlab:
- Function ek doosra function return karega.
- Returned function koi value return nahi karega. */
): () => void {
	const root = createRoot( container );
	container.replaceChildren();
	root.render(
		<CurrencyConverterForm config={ config } idPrefix={ idPrefix } />
	);

	return () => {
		/**root.unmount() React API ka method hai.
		Iska kaam React component ko container se remove karna aur uska cleanup karna hai. */
		root.unmount();
	};
}
