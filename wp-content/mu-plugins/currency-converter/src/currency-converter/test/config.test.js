/* global describe, it, expect */
import { parseConfig } from '../config';

describe( 'parseConfig', () => {
	const validConfig = {
		restUrl: 'http://localhost/wp-json/devtask/v1/convert',
		currencies: [
			{ code: 'USD', label: 'United States - USD' },
			{ code: 'INR', label: 'India - INR' },
		],
		defaultFrom: 'USD',
		defaultTo: 'INR',
	};

	it( 'returns parsed config when valid JSON is provided', () => {
		const parsed = parseConfig( JSON.stringify( validConfig ) );
		expect( parsed ).toEqual( validConfig );
	} );

	it( 'returns null for empty or undefined input', () => {
		expect( parseConfig( undefined ) ).toBeNull();
		expect( parseConfig( '' ) ).toBeNull();
	} );

	it( 'returns null for malformed JSON', () => {
		expect( parseConfig( '{bad-json' ) ).toBeNull();
	} );

	it( 'returns null when required fields or currencies are missing', () => {
		expect( parseConfig( JSON.stringify( { restUrl: '/x' } ) ) ).toBeNull();
		expect(
			parseConfig(
				JSON.stringify( {
					...validConfig,
					currencies: [],
				} )
			)
		).toBeNull();
		expect(
			parseConfig(
				JSON.stringify( {
					...validConfig,
					currencies: [ { code: 'USD' } ],
				} )
			)
		).toBeNull();
	} );
} );
