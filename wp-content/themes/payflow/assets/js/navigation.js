/**
 * PayFlow responsive mobile menu toggle.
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

	// Escape key closes mobile menu.
	document.addEventListener( 'keydown', ( event ) => {
		if ( event.key === 'Escape' && nav.classList.contains( 'is-open' ) ) {
			setMobileMenuOpen( false );
			toggleButton.focus();
		}
	} );

	// Reset mobile drawer state when resizing to desktop.
	window.addEventListener( 'resize', () => {
		if ( window.innerWidth >= DESKTOP_BREAKPOINT && nav.classList.contains( 'is-open' ) ) {
			setMobileMenuOpen( false );
		}
	} );
}() );
