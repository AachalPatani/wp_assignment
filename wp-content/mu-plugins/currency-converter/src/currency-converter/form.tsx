import { createRoot, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { SubmitEvent } from 'react';
import type { ConverterConfig } from './types';

interface Props {
	config: ConverterConfig;
	idPrefix: string;
	previewOnly?: boolean;
}

export interface MountOptions {
	initialSsr?: boolean;
}

interface FormValues {
	amount: string;
	from: string;
	to: string;
}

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
 * Initial form rendered in TypeScript before the first conversion.
 *
 * @param props             Component props.
 * @param props.config      Converter configuration passed from PHP.
 * @param props.idPrefix    Unique DOM ID prefix for multiple block instances.
 * @param props.previewOnly Disables conversion actions when rendered as an editor UI preview.
 */
export function CurrencyConverterForm( {
	config,
	idPrefix,
	previewOnly = false,
}: Props ) {
	const [ amount, setAmount ] = useState( '' );
	const [ from, setFrom ] = useState( config.defaultFrom );
	const [ to, setTo ] = useState( config.defaultTo );
	const [ isLoading, setIsLoading ] = useState( false );
	const isSubmitting = useRef( false );

	const handleSubmit = ( event: SubmitEvent< HTMLFormElement > ) => {
		event.preventDefault();
		if ( previewOnly || isSubmitting.current ) {
			return;
		}

		isSubmitting.current = true;
		setIsLoading( true );
		navigateToConversion( { amount, from, to } );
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
					type={ previewOnly ? 'button' : 'submit' }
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
 * Mounts the TypeScript form into a container, or binds submit navigation onto
 * the PHP-rendered SSR template when already present.
 *
 * @param container Target DOM element.
 * @param config    Converter configuration.
 * @param idPrefix  Unique DOM ID prefix for the block instance.
 * @param options   Optional SSR hydration flag.
 */
export function mountCurrencyConverter(
	container: HTMLElement,
	config: ConverterConfig,
	idPrefix: string,
	options: MountOptions = {}
): () => void {
	const { initialSsr = false } = options;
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

		form.addEventListener( 'submit', ( event ) => {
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
			navigateToConversion( {
				amount: String( data.get( 'amount' ) ?? '' ),
				from: String( data.get( 'from' ) ?? '' ),
				to: String( data.get( 'to' ) ?? '' ),
			} );
		} );
	};

	if ( initialSsr ) {
		bindPhpForm();
	} else {
		root = createRoot( container );
		container.replaceChildren();
		root.render(
			<CurrencyConverterForm config={ config } idPrefix={ idPrefix } />
		);
	}

	return () => {
		if ( root ) {
			root.unmount();
			root = null;
		}
	};
}
