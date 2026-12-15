/**
 * PayFlow responsive mobile menu toggle.
 * IIFE-Immediately Invoked Function Expression.js concept in which function define hote hi immediately execute ho jata hai.
 */
( function () {
	'use strict';

	const DESKTOP_BREAKPOINT = 960;
	const header = document.getElementById( 'masthead' );
	if ( ! header ) {
		return;
	}

	const toggleButton = header.querySelector( '.menu-toggle' );
	const nav = header.querySelector( '#primary-navigation' );
	if ( ! toggleButton || ! nav ) {
		return;
	}

	function setMobileMenuOpen( isOpen ) {
		toggleButton.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );
		nav.classList.toggle( 'is-open', isOpen );
	}

	toggleButton.addEventListener( 'click', () => {
		const isCurrentlyOpen = toggleButton.getAttribute( 'aria-expanded' ) === 'true';
		setMobileMenuOpen( ! isCurrentlyOpen );
	} );

	// Close mobile drawer on anchor navigation within the page.
	/**Kab call hota hai: Jab user mobile menu me kisi # wale link (jaise #carousel, #converter, #faq) par tap kare.
	Kyun chahiye: Same-page #section par scroll karne se page reload nahi hota, isliye agar window.innerWidth < 960 hai toh setMobileMenuOpen( false ) drawer ko automatic band kar deta hai taaki user section dekh sake. */
	nav.querySelectorAll( 'a[href*="#"]' ).forEach( ( link ) => {
		link.addEventListener( 'click', () => {
			if ( window.innerWidth < DESKTOP_BREAKPOINT ) {
				setMobileMenuOpen( false );
			}
		} );
	} );

	// Close mobile menu when clicking outside the header.
	document.addEventListener( 'click', ( event ) => {
		if ( ! header.contains( event.target ) && window.innerWidth < DESKTOP_BREAKPOINT ) {
			setMobileMenuOpen( false );
		}
	} );


	// Reset mobile drawer state when resizing to desktop.

	/**window.innerWidth JavaScript ke built-in window object ki ek property hai jo abhi tumhari browser window (viewport) ki current width pixels (px) me batati hai. */
	window.addEventListener( 'resize', () => {
		if ( window.innerWidth >= DESKTOP_BREAKPOINT && nav.classList.contains( 'is-open' ) ) {
			setMobileMenuOpen( false );
		}
	} );
}() );
