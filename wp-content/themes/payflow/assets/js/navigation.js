/**
 * PayFlow responsive navigation, mobile menu drawer, and dropdown interactions.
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

	const submenuItems = Array.from( nav.querySelectorAll( '.menu-item-has-children' ) );

	function closeAllSubmenus( exceptItem ) {
		submenuItems.forEach( ( item ) => {
			if ( item === exceptItem ) {
				return;
			}
			item.classList.remove( 'is-submenu-open' );
			const btn = item.querySelector( ':scope > .submenu-toggle' );
			if ( btn ) {
				btn.setAttribute( 'aria-expanded', 'false' );
			}
		} );
	}

	function setMobileMenuOpen( isOpen ) {
		toggleButton.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );
		nav.classList.toggle( 'is-open', isOpen );
		if ( ! isOpen ) {
			closeAllSubmenus( null );
		}
	}

	toggleButton.addEventListener( 'click', () => {
		const isCurrentlyOpen = toggleButton.getAttribute( 'aria-expanded' ) === 'true';
		setMobileMenuOpen( ! isCurrentlyOpen );
	} );

	submenuItems.forEach( ( item ) => {
		const submenuButton = item.querySelector( ':scope > .submenu-toggle' );
		if ( ! submenuButton ) {
			return;
		}

		submenuButton.addEventListener( 'click', ( event ) => {
			event.preventDefault();
			event.stopPropagation();

			const willOpen = ! item.classList.contains( 'is-submenu-open' );

			// Close unrelated open branches at the same level.
			const parentList = item.parentElement;
			if ( parentList ) {
				Array.from( parentList.children ).forEach( ( sibling ) => {
					if ( sibling !== item && sibling.classList.contains( 'menu-item-has-children' ) ) {
						sibling.classList.remove( 'is-submenu-open' );
						const sibBtn = sibling.querySelector( ':scope > .submenu-toggle' );
						if ( sibBtn ) {
							sibBtn.setAttribute( 'aria-expanded', 'false' );
						}
					}
				} );
			}

			item.classList.toggle( 'is-submenu-open', willOpen );
			submenuButton.setAttribute( 'aria-expanded', willOpen ? 'true' : 'false' );
		} );
	} );

	// Close mobile drawer on anchor navigation within the page.
	nav.querySelectorAll( 'a[href*="#"]' ).forEach( ( link ) => {
		link.addEventListener( 'click', () => {
			if ( window.innerWidth < DESKTOP_BREAKPOINT ) {
				setMobileMenuOpen( false );
			} else {
				closeAllSubmenus( null );
			}
		} );
	} );

	// Close open menus when clicking outside the header.
	document.addEventListener( 'click', ( event ) => {
		if ( ! header.contains( event.target ) ) {
			closeAllSubmenus( null );
			if ( window.innerWidth < DESKTOP_BREAKPOINT ) {
				setMobileMenuOpen( false );
			}
		}
	} );

	// Escape key closes open submenus or mobile menu.
	document.addEventListener( 'keydown', ( event ) => {
		if ( event.key !== 'Escape' ) {
			return;
		}

		const hadOpenSubmenu = submenuItems.some( ( item ) =>
			item.classList.contains( 'is-submenu-open' )
		);
		if ( hadOpenSubmenu ) {
			closeAllSubmenus( null );
		}

		if ( nav.classList.contains( 'is-open' ) ) {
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
