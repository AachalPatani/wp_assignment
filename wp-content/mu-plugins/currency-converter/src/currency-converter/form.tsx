import { useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { SubmitEvent } from 'react';
import type { ConverterConfig, ConvertResponse } from './types';

// Props ek blueprint hai jo batata hai ki component ko kaunsa data milega
interface Props {
	config: ConverterConfig; // PHP se aaya data: currency list, REST URL, defaults
	idPrefix: string; // Har block ka alag prefix (devtask-cc-0, devtask-cc-1) taaki ids na takrayein
}

/**
 * The three values the user enters.
 * Both the React form and the form rendered by PHP give us this same shape.
 */
interface FormValues {
	amount: string;
	from: string;
	to: string;
}

// Browser server ka kitna intezaar karega: 10 second.
const REQUEST_TIMEOUT = 10000;

/**: Props
Ye TypeScript batata hai ki component ke props ka structure Props interface ke according hona chahiye */
export function CurrencyConverterForm( { config, idPrefix }: Props ) {
	const [ amount, setAmount ] = useState( '' );
	const [ from, setFrom ] = useState( config.defaultFrom );
	const [ to, setTo ] = useState( config.defaultTo );

	// API request chal rahi hai ya nahi, ye store karta hai.
	const [ isLoading, setIsLoading ] = useState( false );

	// PHP template se bana poora card ka HTML yahan store hota hai.
	const [ ssrView, setSsrView ] = useState< string | null >( null );

	// Sirf browser ke errors yahan store hote hain (network band, timeout, server ne JSON hi nahi diya).
	const [ error, setError ] = useState( '' );

	// Duplicate request rokne ka guard.
	const isSubmitting = useRef( false );
	//Ye us <div> ka direct DOM reference pakadne ke liye hai jisme PHP se aaya HTML (dangerouslySetInnerHTML) daala gaya hai
	const hostRef = useRef< HTMLDivElement | null >( null );

    //useEffect() Jab pehli conversion ke baad UI PHP-rendered HTML (ssrView !== null) par switch ho jaata hai, tab React JSX wala button hat jaata hai aur calculator.php wala <button class="devtask-cc__button">Convert</button> aa jaata hai.
	//useEffect React ka hook hai jo component ke DOM mein render hone ke baad chalta hai.
	useEffect( () => {
		if ( ssrView === null || ! hostRef.current ) {
			return;
		}
		const button = hostRef.current.querySelector< HTMLButtonElement >(
			'.devtask-cc__button'
		);
		if ( button ) {
			button.disabled = isLoading;
			button.textContent = isLoading
				? __( 'Converting…', 'currency-converter' )
				: __( 'Convert', 'currency-converter' );
		}
	}, [ ssrView, isLoading ] );
	//[ ssrView, isLoading ] dependency array ka matlab hai ki ye effect tab-tab chalega jab ya toh naya PHP HTML aaye (ssrView badle) ya loading state (isLoading) badle.

	/**
	 * Sends the values to the REST endpoint and stores the HTML it returns.
	 * Used by both the React form and the form rendered by PHP.
	 *
	 * @param values Amount and currencies to convert.
	 */
	// Ye ek hi function hai jo API request bhejta hai. React wala form bhi isse chalata hai
	// aur PHP wala form bhi. Isliye duplicate-submit guard aur timeout ek hi jagah likhe hain.
	// async ki wajah se hum andar await use kar sakte hain (API ka response aane me time lagta hai).
	const convert = async ( values: FormValues ) => {
		// Ye check karta hai ki pehle se koi request chal rahi hai ya nahi.
		if ( isSubmitting.current ) {
			return;
		}

		isSubmitting.current = true; // Duplicate request rokna
		setIsLoading( true ); // Loading start karna
		setError( '' ); // Purana error clear karna

		/**
		 * AbortController browser ka built-in feature hai.
		 * Iska use API request ko cancel karne ke liye hota hai.
		 */
		const controller = new AbortController();
		let timeoutId: ReturnType< typeof setTimeout > | undefined;

		// Ab actual API connection
		try {
			timeoutId = setTimeout( () => {
				controller.abort(); // 10 second baad request cancel
			}, REQUEST_TIMEOUT );
			// fetch() browser ka built-in function hai jo server ko HTTP request bhejta hai.
			const response = await fetch( config.restUrl, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				// JSON.stringify() JavaScript object ko JSON string me badalta hai.
				// idPrefix bhi bhejte hain, taaki PHP template ke ids is block ke liye unique rahein.
				body: JSON.stringify( { ...values, idPrefix } ),
				signal: controller.signal, // AbortController ko fetch se connect karta hai
			} );

			// Server ka jawab JSON se JavaScript object me badlo.
			// Agar JSON hi nahi hai (jaise server ne error page bheja), to data null rakho.
			let data: ConvertResponse | null;

			try {
				//response.json()-Server ne jo response bheja hai, usko JSON mein read karta hai.
				data = ( await response.json() ) as ConvertResponse | null;
			} catch {
				data = null;
			}

			// Server ne HTML diya (success ho ya validation/API error, dono me deta hai):
			// to usse state me rakho. Card ab us HTML se replace ho jayega.
			if ( data && typeof data.html === 'string' ) {
				setSsrView( data.html );
				return;
			}

			// HTML nahi mila: server ka message dikhao, warna default message.
			throw new Error(
				( data && data.message ) ||
					__(
						'Conversion failed. Please try again.',
						'currency-converter'
					)
			);
		} catch ( requestError ) {
			// catch: agar API fail ho gayi to
			// Situation 1: Request timeout
			if (
				requestError instanceof Error &&
				requestError.name === 'AbortError'
			) {
				setError(
					__(
						'The request timed out. Please try again.',
						'currency-converter'
					)
				);
			} else if ( requestError instanceof Error ) {
				// requestError instanceof Error check karta hai ki requestError Error object hai ya nahi.
				// Situation 2: Normal JavaScript error
				setError( requestError.message );
			} else {
				// Situation 3: Unknown error
				setError(
					__(
						'A network error occurred. Please try again.',
						'currency-converter'
					)
				);
			}
		} finally {
			// Request complete hone ke baad (success ho ya fail)
			clearTimeout( timeoutId );
			isSubmitting.current = false;
			setIsLoading( false );
		}
	};

	// Submit of the React form (first render).
	// Pehle wale React form ka submit. State me rakhi values bhejta hai.
	const handleSubmit = ( event: SubmitEvent< HTMLFormElement > ) => {
		// Page reload nahi hone dena
		event.preventDefault();
		convert( { amount, from, to } );
	};

	// Submit of the form rendered by PHP (after the first conversion).
	// PHP wale form ka submit (pehli conversion ke baad). Is form ke fields React ke state me
	// nahi hain, isliye hum FormData se seedha form ki values padhte hain.
	// PHP template me fields ke name="amount", name="from", name="to" isi liye likhe the.
	const handleHostSubmit = ( event: SubmitEvent< HTMLDivElement > ) => {
		event.preventDefault();

		// "as HTMLFormElement" cast hai, instanceof nahi, kyunki WordPress editor kabhi kabhi
		// block ko iframe me dikhata hai, aur wahan instanceof galat result de sakta hai.
		const data = new FormData( event.target as HTMLFormElement );

		convert( {
			amount: String( data.get( 'amount' ) ?? '' ),
			from: String( data.get( 'from' ) ?? '' ),
			to: String( data.get( 'to' ) ?? '' ),
		} );
	};

	// Messages that only the browser can know about (loading, network errors).
	// Wo messages jo sirf browser jaanta hai: "loading ho raha hai" aur network/timeout ke errors.
	// Server ke errors (jaise "amount negative hai") PHP ke HTML me aate hain.
	const status = (
		<>
			{ isLoading && (
				<p>{ __( 'Fetching exchange rate…', 'currency-converter' ) }</p>
			) }

			{ error && <p role="alert">{ error }</p> }
		</>
	);

	// After the first conversion the whole card comes from the PHP template.
	if ( ssrView !== null ) {
		return (
			<>
				<div
					ref={ hostRef }
					// onSubmit yahan div par hai: form ka submit event upar tak "bubble" hota hai,
					// to PHP ke HTML wale form ka submit bhi yahan pakda jata hai.
					onSubmit={ handleHostSubmit }
					// dangerouslySetInnerHTML React ko bolta hai: is div me ye HTML seedha daal do.
					// Ye HTML hamare apne PHP template se aata hai, jo har value escape karta hai,
					// isliye safe hai.
					dangerouslySetInnerHTML={ { __html: ssrView } }
				/>
				<div className="devtask-cc__feedback">{ status }</div>
			</>
		);
	}

	// Currency dropdown ke options ban rahe hain
	const options = config.currencies.map( ( currency ) => (
		<option key={ currency.code } value={ currency.code }>
			{ currency.label }
		</option>
	) );

	// Pehla render: React wala form (jab tak server se HTML nahi aata)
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
				noValidate // Browser ki default HTML validation disable karta hai.
			>
				<div className="devtask-cc__field">
					<label htmlFor={ `${ idPrefix }-from` }>
						{ __( 'Send from', 'currency-converter' ) }
					</label>
					<select
						id={ `${ idPrefix }-from` }
						// Dropdown me jo selected currency hai, wo from variable se control hoti hai.
						value={ from }
						// event.target = jis element par event hua (yahan <select>),
						// event.target.value = us dropdown me selected option ki value.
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
						// text use kiya hai, taaki amount ko string ke roop me handle kiya ja sake
						// aur server ke validation errors (jaise "abc") dikh sakein.
						type="text"
						inputMode="decimal"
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
					// Agar API request chal rahi hai to button disable kar do.
					disabled={ isLoading }
				>
					{ isLoading
						? __( 'Converting…', 'currency-converter' )
						: __( 'Convert', 'currency-converter' ) }
				</button>
			</form>

			<div className="devtask-cc__feedback">{ status }</div>
		</div>
	);
}
