/* global describe, it, expect */
import {
	clampInt,
	getSlidesVisible,
	getMaxIndex,
	normalizeIndex,
	shouldAutoplayRun,
	getSwipeDirection,
} from '../frontend-utils';

describe( 'clampInt', () => {
	it( 'parses integers and clamps within bounds', () => {
		expect( clampInt( '3', 1, 1, 6 ) ).toBe( 3 );
		expect( clampInt( '0', 1, 1, 6 ) ).toBe( 1 );
		expect( clampInt( '99', 1, 1, 6 ) ).toBe( 6 );
		expect( clampInt( 'invalid', 5, 1, 10 ) ).toBe( 5 );
	} );
} );

describe( 'getSlidesVisible', () => {
	const counts = { desktop: 3, tablet: 2, mobile: 1 };

	it( 'selects desktop count at >= 1024px', () => {
		expect( getSlidesVisible( 1024, counts ) ).toBe( 3 );
		expect( getSlidesVisible( 1440, counts ) ).toBe( 3 );
	} );

	it( 'selects tablet count between 768px and 1023px', () => {
		expect( getSlidesVisible( 768, counts ) ).toBe( 2 );
		expect( getSlidesVisible( 1023, counts ) ).toBe( 2 );
	} );

	it( 'selects mobile count below 768px', () => {
		expect( getSlidesVisible( 767, counts ) ).toBe( 1 );
		expect( getSlidesVisible( 375, counts ) ).toBe( 1 );
	} );
} );

describe( 'getMaxIndex', () => {
	it( 'computes total minus visible slides, floored at 0', () => {
		expect( getMaxIndex( 5, 1 ) ).toBe( 4 );
		expect( getMaxIndex( 5, 3 ) ).toBe( 2 );
		expect( getMaxIndex( 3, 3 ) ).toBe( 0 );
		expect( getMaxIndex( 2, 4 ) ).toBe( 0 );
		expect( getMaxIndex( 0, 1 ) ).toBe( 0 );
	} );
} );

describe( 'normalizeIndex', () => {
	it( 'clamps when wrap is false', () => {
		expect( normalizeIndex( -1, 3, false ) ).toBe( 0 );
		expect( normalizeIndex( 5, 3, false ) ).toBe( 3 );
		expect( normalizeIndex( 2, 3, false ) ).toBe( 2 );
	} );

	it( 'wraps around when wrap is true', () => {
		expect( normalizeIndex( -1, 3, true ) ).toBe( 3 );
		expect( normalizeIndex( 4, 3, true ) ).toBe( 0 );
		expect( normalizeIndex( 2, 3, true ) ).toBe( 2 );
		expect( normalizeIndex( 2, 0, true ) ).toBe( 0 );
	} );
} );

describe( 'shouldAutoplayRun', () => {
	const base = {
		enabled: true,
		maxIndex: 3,
		isHovered: false,
		isFocused: false,
		prefersReducedMotion: false,
		isDocumentHidden: false,
	};

	it( 'returns true when enabled and unblocked', () => {
		expect( shouldAutoplayRun( base ) ).toBe( true );
	} );

	it( 'returns false when disabled or nothing to scroll', () => {
		expect( shouldAutoplayRun( { ...base, enabled: false } ) ).toBe(
			false
		);
		expect( shouldAutoplayRun( { ...base, maxIndex: 0 } ) ).toBe( false );
	} );

	it( 'pauses on hover, focus, reduced motion, or hidden tab', () => {
		expect( shouldAutoplayRun( { ...base, isHovered: true } ) ).toBe(
			false
		);
		expect( shouldAutoplayRun( { ...base, isFocused: true } ) ).toBe(
			false
		);
		expect(
			shouldAutoplayRun( { ...base, prefersReducedMotion: true } )
		).toBe( false );
		expect( shouldAutoplayRun( { ...base, isDocumentHidden: true } ) ).toBe(
			false
		);
	} );
} );

describe( 'getSwipeDirection', () => {
	it( 'detects horizontal swipes exceeding threshold', () => {
		expect( getSwipeDirection( -60, 10 ) ).toBe( 1 );
		expect( getSwipeDirection( 60, -15 ) ).toBe( -1 );
	} );

	it( 'ignores short movements or vertical scrolls', () => {
		expect( getSwipeDirection( -20, 0 ) ).toBe( 0 );
		expect( getSwipeDirection( -50, 70 ) ).toBe( 0 );
	} );
} );
