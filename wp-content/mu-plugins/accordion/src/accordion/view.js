/**
 * Updates visual and ARIA state for a single accordion item.
 *
 * @param {HTMLElement} item   Accordion item element.
 * @param {boolean}     isOpen Whether the item should be expanded.
 */
function setItemState( item, isOpen ) {
	const trigger = item.querySelector( '.devtask-accordion__trigger' );
	const panel = item.querySelector( '.devtask-accordion__panel' );

	item.classList.toggle( 'is-open', isOpen );
	if ( trigger ) {
		trigger.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );
	}
	if ( panel ) {
		panel.hidden = ! isOpen;
	}
}

/**
 * Frontend toggle behavior for the devtask/accordion block.
 *
 * @param {HTMLElement} root Accordion block wrapper element.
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

			//use when if current item is open close other items of same group
			if ( willOpen ) {
				root.querySelectorAll( '.devtask-accordion__item' ).forEach(
					( otherItem ) => {
						if ( otherItem !== item ) {
							setItemState( otherItem, false );
						}
					}
				);
			}

			setItemState( item, willOpen );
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
