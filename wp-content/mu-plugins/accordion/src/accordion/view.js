/**
 * Frontend toggle behavior for the devtask/accordion block.
 */
( function () {
	'use strict';

	function initAccordion( root ) {
		if ( root.dataset.initialized === 'true' ) {
			return;
		}
		root.dataset.initialized = 'true';

		const allowMultiple = root.dataset.allowMultiple === 'true';
		const triggers = Array.from(
			root.querySelectorAll( '.devtask-accordion__trigger' )
		);

		triggers.forEach( ( trigger ) => {
			trigger.addEventListener( 'click', () => {
				const item = trigger.closest( '.devtask-accordion__item' );
				const panelId = trigger.getAttribute( 'aria-controls' );
				const panel = panelId
					? document.getElementById( panelId )
					: null;
				if ( ! item || ! panel ) {
					return;
				}

				const willOpen =
					trigger.getAttribute( 'aria-expanded' ) !== 'true';

				if ( willOpen && ! allowMultiple ) {
					triggers.forEach( ( otherTrigger ) => {
						if ( otherTrigger === trigger ) {
							return;
						}
						const otherItem = otherTrigger.closest(
							'.devtask-accordion__item'
						);
						const otherId =
							otherTrigger.getAttribute( 'aria-controls' );
						const otherPanel = otherId
							? document.getElementById( otherId )
							: null;

						otherTrigger.setAttribute( 'aria-expanded', 'false' );
						if ( otherItem ) {
							otherItem.classList.remove( 'is-open' );
						}
						if ( otherPanel ) {
							otherPanel.hidden = true;
						}
					} );
				}

				trigger.setAttribute(
					'aria-expanded',
					willOpen ? 'true' : 'false'
				);
				item.classList.toggle( 'is-open', willOpen );
				panel.hidden = ! willOpen;
			} );
		} );
	}

	function initAllAccordions() {
		document
			.querySelectorAll( '.wp-block-devtask-accordion' )
			.forEach( initAccordion );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', initAllAccordions );
	} else {
		initAllAccordions();
	}
} )();
