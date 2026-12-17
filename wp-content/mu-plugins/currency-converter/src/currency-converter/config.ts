import type { ConverterConfig } from './types';

function isRecord( value: unknown ): value is Record< string, unknown > {
	return typeof value === 'object' && value !== null;
}

function isConfig( value: unknown ): value is ConverterConfig {
	if ( ! isRecord( value ) ) {
		return false;
	}

	const { currencies, defaultFrom, defaultTo } = value;

	return (
		typeof defaultFrom === 'string' &&
		typeof defaultTo === 'string' &&
		Array.isArray( currencies ) &&
		currencies.length > 0 &&
		currencies.every(
			( item ) =>
				isRecord( item ) &&
				typeof item.code === 'string' &&
				typeof item.label === 'string'
		)
	);
}

/**
 * Parses and validates the JSON configuration passed via the data-config attribute.
 *
 * @param raw Raw JSON string from the data-config attribute.
 */
export function parseConfig( raw: string | undefined ): ConverterConfig | null {
	if ( ! raw ) {
		return null;
	}

	try {
		// Treat parsed JSON as untrusted until validated by isConfig().
		const data: unknown = JSON.parse( raw );
		return isConfig( data ) ? data : null;
	} catch {
		return null;
	}
}
