import { createRoot, useRef, useState } from '@wordpress/element';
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
	const url = new URL( window.location.href );
	// Scope query parameters to idPrefix so multiple converters on the same page stay independent.
	url.searchParams.set( `${ idPrefix }_amount`, values.amount );
	url.searchParams.set( `${ idPrefix }_from`, values.from );
	url.searchParams.set( `${ idPrefix }_to`, values.to );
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
	// Guard against duplicate submissions while navigation is in flight.
	const isSubmitting = useRef( false );

	const handleSubmit = ( event: SubmitEvent< HTMLFormElement > ) => {
		event.preventDefault();
		if ( isSubmitting.current ) {
			return;
		}

		isSubmitting.current = true;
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
				Currency Converter — Rendered by TypeScript
			</h3>
			<form
				id={ `${ idPrefix }-form` }
				className="devtask-cc__form"
				onSubmit={ handleSubmit }
				noValidate
			>
				<div className="devtask-cc__field">
					<label htmlFor={ `${ idPrefix }-from` }>Send from</label>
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
					<label htmlFor={ `${ idPrefix }-amount` }>Amount</label>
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
					<label htmlFor={ `${ idPrefix }-to` }>Send to</label>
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
					id={ `${ idPrefix }-submit` }
					type="submit"
					className="devtask-cc__button"
					disabled={ isLoading }
				>
					{ isLoading ? 'Converting…' : 'Convert' }
				</button>
			</form>

			<div className="devtask-cc__feedback"></div>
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
	container: HTMLElement,
	config: ConverterConfig,
	idPrefix: string
): () => void {
	const root = createRoot( container );
	container.replaceChildren();
	root.render(
		<CurrencyConverterForm config={ config } idPrefix={ idPrefix } />
	);

	return () => {
		root.unmount();
	};
}
