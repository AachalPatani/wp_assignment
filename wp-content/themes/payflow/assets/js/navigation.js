/**
 * PayFlow responsive mobile menu toggle.
 * IIFE-Immediately Invoked Function Expression.js concept in which function when defined  immediately executes this is done to maintaine defer property in js enque.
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
		nav.style.display = isOpen ? 'block' : 'none';
	}

	toggleButton.addEventListener( 'click', () => {
		const isCurrentlyOpen = nav.style.display === 'block';
		setMobileMenuOpen( ! isCurrentlyOpen );
	} );

	// Close mobile drawer on in-page anchor navigation.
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

	// Clear inline display style when resizing to desktop so CSS handles layout.
	window.addEventListener( 'resize', () => {
		if ( window.innerWidth >= DESKTOP_BREAKPOINT ) {
			nav.style.display = '';
		}
	} );
}() );
