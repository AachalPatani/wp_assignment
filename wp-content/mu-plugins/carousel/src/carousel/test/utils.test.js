/* global describe, it, expect */
import {
	createEmptySlide,
	addSlide,
	updateSlide,
	removeSlide,
	reorderSlides,
	isSlideEmpty,
	extractMediaData,
} from '../utils';

const sampleSlides = () => [
	{
		...createEmptySlide(),
		imageId: 10,
		imageUrl: 'https://example.com/1.jpg',
		imageAlt: 'First',
		heading: 'Slide 1',
	},
	{
		...createEmptySlide(),
		heading: 'Slide 2',
		text: 'Description 2',
	},
	{
		...createEmptySlide(),
		heading: 'Slide 3',
		buttonText: 'Go',
		buttonUrl: 'https://example.com',
	},
];

describe( 'addSlide', () => {
	it( 'appends an empty slide without mutating input', () => {
		const original = sampleSlides();
		const result = addSlide( original );
		expect( result ).toHaveLength( 4 );
		expect( result[ 3 ] ).toEqual( createEmptySlide() );
		expect( original ).toHaveLength( 3 );
	} );

	it( 'works on an empty list', () => {
		expect( addSlide( [] ) ).toEqual( [ createEmptySlide() ] );
	} );
} );

describe( 'updateSlide', () => {
	it( 'updates a single field on the target slide', () => {
		const original = sampleSlides();
		const result = updateSlide( original, 1, 'heading', 'Updated 2' );
		expect( result[ 1 ].heading ).toBe( 'Updated 2' );
		expect( result[ 0 ].heading ).toBe( 'Slide 1' );
		expect( original[ 1 ].heading ).toBe( 'Slide 2' );
	} );

	it( 'updates multiple fields with a patch object', () => {
		const original = sampleSlides();
		const result = updateSlide( original, 1, {
			imageId: 99,
			imageUrl: 'https://example.com/99.jpg',
			imageAlt: 'Ninety nine',
		} );
		expect( result[ 1 ] ).toMatchObject( {
			imageId: 99,
			imageUrl: 'https://example.com/99.jpg',
			imageAlt: 'Ninety nine',
			heading: 'Slide 2',
		} );
	} );

	it( 'returns original array when index is out of range', () => {
		const original = sampleSlides();
		expect( updateSlide( original, -1, 'heading', 'X' ) ).toBe( original );
		expect( updateSlide( original, 5, 'heading', 'X' ) ).toBe( original );
	} );
} );

describe( 'removeSlide', () => {
	it( 'removes the target slide without mutating original', () => {
		const original = sampleSlides();
		const result = removeSlide( original, 1 );
		expect( result.map( ( s ) => s.heading ) ).toEqual( [
			'Slide 1',
			'Slide 3',
		] );
		expect( original ).toHaveLength( 3 );
	} );

	it( 'returns original array for invalid index', () => {
		const original = sampleSlides();
		expect( removeSlide( original, -1 ) ).toBe( original );
		expect( removeSlide( original, 3 ) ).toBe( original );
	} );
} );

describe( 'reorderSlides', () => {
	it( 'moves a slide from any position to any position', () => {
		const original = sampleSlides();
		expect(
			reorderSlides( original, 0, 2 ).map( ( s ) => s.heading )
		).toEqual( [ 'Slide 2', 'Slide 3', 'Slide 1' ] );
		expect(
			reorderSlides( original, 2, 0 ).map( ( s ) => s.heading )
		).toEqual( [ 'Slide 3', 'Slide 1', 'Slide 2' ] );
		expect( original.map( ( s ) => s.heading ) ).toEqual( [
			'Slide 1',
			'Slide 2',
			'Slide 3',
		] );
	} );

	it( 'returns same reference for no-op or invalid indices', () => {
		const original = sampleSlides();
		expect( reorderSlides( original, 1, 1 ) ).toBe( original );
		expect( reorderSlides( original, -1, 1 ) ).toBe( original );
		expect( reorderSlides( original, 0, 5 ) ).toBe( original );
		expect( reorderSlides( original, null, 1 ) ).toBe( original );
	} );
} );

describe( 'isSlideEmpty', () => {
	it( 'returns true for empty or missing slides', () => {
		expect( isSlideEmpty( createEmptySlide() ) ).toBe( true );
		expect( isSlideEmpty( undefined ) ).toBe( true );
	} );

	it( 'returns false when any content field is populated', () => {
		expect( isSlideEmpty( { ...createEmptySlide(), heading: 'Hi' } ) ).toBe(
			false
		);
		expect( isSlideEmpty( { ...createEmptySlide(), imageId: 12 } ) ).toBe(
			false
		);
		expect(
			isSlideEmpty( {
				...createEmptySlide(),
				buttonUrl: 'https://example.com',
			} )
		).toBe( false );
	} );
} );

describe( 'extractMediaData', () => {
	it( 'prefers large URL and extracts id and alt text', () => {
		const media = {
			id: 42,
			url: 'https://example.com/full.jpg',
			alt: 'Banner alt',
			sizes: {
				large: { url: 'https://example.com/large.jpg' },
			},
		};
		expect( extractMediaData( media ) ).toEqual( {
			imageId: 42,
			imageUrl: 'https://example.com/large.jpg',
			imageAlt: 'Banner alt',
		} );
	} );

	it( 'falls back gracefully on missing fields', () => {
		expect( extractMediaData( null ) ).toEqual( {
			imageId: 0,
			imageUrl: '',
			imageAlt: '',
		} );
		expect(
			extractMediaData( { id: 7, url: 'https://example.com/raw.jpg' } )
		).toEqual( {
			imageId: 7,
			imageUrl: 'https://example.com/raw.jpg',
			imageAlt: '',
		} );
	} );
} );
