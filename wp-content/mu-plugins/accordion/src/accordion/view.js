/**
 * Frontend toggle behavior for the devtask/accordion block.
 */
function initAccordion( root ) {
	if ( root.dataset.initialized === 'true' ) {
		return;
	}
	root.dataset.initialized = 'true';

	const triggers = Array.from(
		root.querySelectorAll( '.devtask-accordion__trigger' )
	);

	triggers.forEach( ( trigger ) => {
		trigger.addEventListener( 'click', () => {
			const item = trigger.closest( '.devtask-accordion__item' );
			const panel = item
				? item.querySelector( '.devtask-accordion__panel' )
				: null;
			if ( ! item || ! panel ) {
				return;
			}

			const willOpen = ! item.classList.contains( 'is-open' );

			if ( willOpen ) {
				root.querySelectorAll( '.devtask-accordion__item' ).forEach(
					( otherItem ) => {
						if ( otherItem === item ) {
							return;
						}
						const otherPanel = otherItem.querySelector(
							'.devtask-accordion__panel'
						);
						otherItem.classList.remove( 'is-open' );
						if ( otherPanel ) {
							otherPanel.hidden = true;
						}
					}
				);
			}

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
