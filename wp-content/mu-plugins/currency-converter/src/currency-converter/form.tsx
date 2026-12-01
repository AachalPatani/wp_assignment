import { createRoot, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { SubmitEvent } from 'react';
import type { ConverterConfig, ConvertResponse } from './types';

interface Props {
	config: ConverterConfig;
	idPrefix: string;
	navigateOnSubmit?: boolean;
	onConverted: ( html: string ) => void;
}

export interface MountOptions {
	initialSsr?: boolean;
	navigateOnSubmit?: boolean;
}

interface FormValues {
	amount: string;
	from: string;
	to: string;
}

const REQUEST_TIMEOUT = 10000;

/**
 * Navigates to the current page with conversion query parameters so WordPress
 * renders the PHP SSR template into the full HTML document response.
 *
 * @param values Submitted amount and currencies.
 */
function navigateToConversion( values: FormValues ): void {
	const url = new URL( window.location.href );
	url.searchParams.set( 'devtask_amount', values.amount );
	url.searchParams.set( 'devtask_from', values.from );
	url.searchParams.set( 'devtask_to', values.to );
	window.location.assign( url.toString() );
}

/**
 * Sends conversion values to the WordPress REST endpoint and returns the rendered PHP HTML.
 *
 * @param restUrl  REST endpoint URL.
 * @param values   Submitted amount and currencies.
 * @param idPrefix Unique DOM ID prefix for the block instance.
 */
async function fetchConvertedHtml(
	restUrl: string,
	values: FormValues,
	idPrefix: string
): Promise< string > {
	const controller = new AbortController();
	let timeoutId: ReturnType< typeof setTimeout > | undefined;

	try {
		timeoutId = setTimeout( () => {
			controller.abort();
		}, REQUEST_TIMEOUT );

		const response = await fetch( restUrl, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify( { ...values, idPrefix } ),
			signal: controller.signal,
		} );

		let data: ConvertResponse | null;
		try {
			data = ( await response.json() ) as ConvertResponse | null;
		} catch {
			data = null;
		}

		if ( data && typeof data.html === 'string' ) {
			return data.html;
		}

		throw new Error(
			( data && data.message ) ||
				__(
					'Conversion failed. Please try again.',
					'currency-converter'
				)
		);
	} catch ( requestError ) {
		if (
			requestError instanceof Error &&
			requestError.name === 'AbortError'
		) {
			throw new Error(
				__(
					'The request timed out. Please try again.',
					'currency-converter'
				)
			);
		}
		if ( requestError instanceof Error ) {
			throw requestError;
		}
		throw new Error(
			__(
				'A network error occurred. Please try again.',
				'currency-converter'
			)
		);
	} finally {
		if ( timeoutId !== undefined ) {
			clearTimeout( timeoutId );
		}
	}
}

/**
 * Initial form rendered in TypeScript before the first conversion.
 *
 * @param props                  Component props.
 * @param props.config           Converter configuration passed from PHP.
 * @param props.idPrefix         Unique DOM ID prefix for multiple block instances.
 * @param props.navigateOnSubmit Whether submit reloads via URL query params for PHP SSR.
 * @param props.onConverted      Callback invoked with server-rendered PHP HTML on submit.
 */
export function CurrencyConverterForm( {
	config,
	idPrefix,
	navigateOnSubmit = false,
	onConverted,
}: Props ) {
	const [ amount, setAmount ] = useState( '' );
	const [ from, setFrom ] = useState( config.defaultFrom );
	const [ to, setTo ] = useState( config.defaultTo );
	const [ isLoading, setIsLoading ] = useState( false );
	const [ error, setError ] = useState( '' );
	const isSubmitting = useRef( false );

	const handleSubmit = async ( event: SubmitEvent< HTMLFormElement > ) => {
		event.preventDefault();
		if ( isSubmitting.current ) {
			return;
		}

		isSubmitting.current = true;
		setIsLoading( true );
		setError( '' );

		if ( navigateOnSubmit ) {
			navigateToConversion( { amount, from, to } );
			return;
		}

		try {
			const html = await fetchConvertedHtml(
				config.restUrl,
				{ amount, from, to },
				idPrefix
			);
			onConverted( html );
		} catch ( requestError ) {
			setError(
				requestError instanceof Error
					? requestError.message
					: __(
							'A network error occurred. Please try again.',
							'currency-converter'
						)
			);
		} finally {
			isSubmitting.current = false;
			setIsLoading( false );
		}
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
				{ error && <p role="alert">{ error }</p> }
			</div>
		</div>
	);
}

/**
 * Mounts the TypeScript form into a container, and replaces it with the
 * PHP-rendered template HTML when the user converts.
 *
 * @param container Target DOM element.
 * @param config    Converter configuration.
 * @param idPrefix  Unique DOM ID prefix for the block instance.
 * @param options   Optional SSR hydration and navigation flags.
 */
export function mountCurrencyConverter(
	container: HTMLElement,
	config: ConverterConfig,
	idPrefix: string,
	options: MountOptions = {}
): () => void {
	const { initialSsr = false, navigateOnSubmit = false } = options;
	let destroyed = false;
	let inFlight = false;
	let root: ReturnType< typeof createRoot > | null = null;

	const bindPhpForm = () => {
		const form =
			container.querySelector< HTMLFormElement >( '.devtask-cc__form' );
		if ( ! form ) {
			return;
		}

		const button = container.querySelector< HTMLButtonElement >(
			'.devtask-cc__button'
		);
		const feedback = container.querySelector( '.devtask-cc__feedback' );

		form.addEventListener( 'submit', async ( event ) => {
			event.preventDefault();
			if ( inFlight ) {
				return;
			}

			inFlight = true;
			if ( button ) {
				button.disabled = true;
				button.textContent = __( 'Converting…', 'currency-converter' );
			}
			if ( feedback ) {
				feedback.replaceChildren();
				const loadingEl = document.createElement( 'p' );
				loadingEl.textContent = __(
					'Fetching exchange rate…',
					'currency-converter'
				);
				feedback.appendChild( loadingEl );
			}

			const data = new FormData( form );
			const values: FormValues = {
				amount: String( data.get( 'amount' ) ?? '' ),
				from: String( data.get( 'from' ) ?? '' ),
				to: String( data.get( 'to' ) ?? '' ),
			};

			if ( navigateOnSubmit ) {
				navigateToConversion( values );
				return;
			}

			try {
				const nextHtml = await fetchConvertedHtml(
					config.restUrl,
					values,
					idPrefix
				);
				showPhpTemplate( nextHtml );
			} catch ( requestError ) {
				if ( feedback ) {
					feedback.replaceChildren();
					const errorEl = document.createElement( 'p' );
					errorEl.setAttribute( 'role', 'alert' );
					errorEl.textContent =
						requestError instanceof Error
							? requestError.message
							: __(
									'A network error occurred. Please try again.',
									'currency-converter'
								);
					feedback.appendChild( errorEl );
				}
				if ( button ) {
					button.disabled = false;
					button.textContent = __( 'Convert', 'currency-converter' );
				}
			} finally {
				inFlight = false;
			}
		} );
	};

	const showPhpTemplate = ( html: string ) => {
		if ( destroyed ) {
			return;
		}
		if ( root ) {
			root.unmount();
			root = null;
		}
		container.innerHTML = html;
		bindPhpForm();
	};

	if ( initialSsr ) {
		bindPhpForm();
	} else {
		root = createRoot( container );
		container.replaceChildren();
		root.render(
			<CurrencyConverterForm
				config={ config }
				idPrefix={ idPrefix }
				navigateOnSubmit={ navigateOnSubmit }
				onConverted={ showPhpTemplate }
			/>
		);
	}

	return () => {
		destroyed = true;
		if ( root ) {
			root.unmount();
			root = null;
		}
	};
}
