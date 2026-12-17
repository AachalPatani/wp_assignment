/**
 * Vanilla JavaScript controller for devtask/carousel blocks on the frontend.
 * Loads only on pages containing the block (via block.json viewScript).
 */
import {
	clampInt,
	getSlidesVisible,
	getMaxIndex,
	normalizeIndex,
	shouldAutoplayRun,
	getSwipeDirection,
} from './frontend-utils';

function initCarousel( root ) {
	// Guard against duplicate event binding if initialization runs more than once.
	if ( ! root || root.dataset.initialized === 'true' ) {
		return;
	}
	root.dataset.initialized = 'true';

	const viewport = root.querySelector( '.devtask-carousel__viewport' );
	const track = root.querySelector( '.devtask-carousel__track' );
	const slides = Array.from(
		root.querySelectorAll( '.devtask-carousel__slide' )
	);

	if ( ! viewport || ! track || slides.length === 0 ) {
		return;
	}

	const prevBtn = root.querySelector( '.devtask-carousel__arrow--prev' );
	const nextBtn = root.querySelector( '.devtask-carousel__arrow--next' );
	const dotsContainer = root.querySelector( '.devtask-carousel__dots' );
	const dots = dotsContainer
		? Array.from(
				dotsContainer.querySelectorAll( '.devtask-carousel__dot' )
			)
		: [];

	const totalSlides = slides.length;
	const autoplayEnabled = root.dataset.autoplay === 'true';
	const autoplaySpeed = clampInt(
		root.dataset.autoplaySpeed,
		5000,
		1000,
		15000
	);
	const responsiveCounts = {
		desktop: clampInt( root.dataset.slidesDesktop, 1, 1, 6 ),
		tablet: clampInt( root.dataset.slidesTablet, 1, 1, 4 ),
		mobile: clampInt( root.dataset.slidesMobile, 1, 1, 3 ),
	};

	const reducedMotionQuery = window.matchMedia
		? window.matchMedia( '(prefers-reduced-motion: reduce)' )
		: null;

	let currentIndex = 0;
	let slidesVisible = 1;
	let maxIndex = 0;
	let autoplayTimer = null;
	let isHovered = false;
	let isFocused = false;
	let prefersReducedMotion = reducedMotionQuery
		? reducedMotionQuery.matches
		: false;

	let isDocumentHidden = Boolean( document.hidden );

	function getSlideOffset( index ) {
		if ( ! slides[ index ] || ! slides[ 0 ] ) {
			return 0;
		}
		return slides[ index ].offsetLeft - slides[ 0 ].offsetLeft;
	}

	function applyTransform( offsetPx, animate = true ) {
		track.style.transition = animate ? '' : 'none';
		track.style.transform = `translate3d(${ -offsetPx }px, 0, 0)`;

		if ( ! animate ) {
			// Force reflow so subsequent animated transitions do not get skipped.
			void track.offsetWidth;
		}
	}

	// Keep off-screen slides out of the keyboard tab order and screen reader tree.
	function updateSlideA11y() {
		const visibleEnd = currentIndex + slidesVisible - 1;
		slides.forEach( ( slide, index ) => {
			const isVisible = index >= currentIndex && index <= visibleEnd;
			slide.setAttribute( 'aria-hidden', isVisible ? 'false' : 'true' );

			slide.querySelectorAll( 'a[href], button' ).forEach( ( el ) => {
				if ( isVisible ) {
					el.removeAttribute( 'tabindex' );
				} else {
					el.setAttribute( 'tabindex', '-1' );
				}
			} );
		} );
	}

	function updateControls() {
		const hasScrollableRange = maxIndex > 0;

		if ( prevBtn ) {
			prevBtn.hidden = ! hasScrollableRange;
			prevBtn.disabled = ! hasScrollableRange;
		}
		if ( nextBtn ) {
			nextBtn.hidden = ! hasScrollableRange;
			nextBtn.disabled = ! hasScrollableRange;
		}
		if ( dotsContainer ) {
			dotsContainer.hidden = ! hasScrollableRange;
		}

		dots.forEach( ( dot, index ) => {
			const isDotVisible = hasScrollableRange && index <= maxIndex;
			dot.hidden = ! isDotVisible;
			const isActive = index === currentIndex;
			dot.classList.toggle( 'is-active', isActive );
			if ( isActive ) {
				dot.setAttribute( 'aria-current', 'true' );
			} else {
				dot.removeAttribute( 'aria-current' );
			}
		} );
	}

	function goTo( targetIndex, options = {} ) {
		const { wrap = false, animate = true, userInitiated = false } = options;

		currentIndex = normalizeIndex( targetIndex, maxIndex, wrap );
		applyTransform( getSlideOffset( currentIndex ), animate );
		updateSlideA11y();
		updateControls();

		// Reset the autoplay interval after manual navigation so the next slide does not jump immediately.
		if ( userInitiated ) {
			syncAutoplay();
		}
	}

	const canRunAutoplay = () =>
		shouldAutoplayRun( {
			enabled: autoplayEnabled,
			maxIndex,
			isHovered,
			isFocused,
			prefersReducedMotion,
			isDocumentHidden,
		} );

	function stopAutoplay() {
		if ( autoplayTimer !== null ) {
			window.clearInterval( autoplayTimer );
			autoplayTimer = null;
		}
	}

	function syncAutoplay() {
		stopAutoplay();
		if ( ! canRunAutoplay() ) {
			return;
		}
		autoplayTimer = window.setInterval( () => {
			goTo( currentIndex + 1, { wrap: true, animate: true } );
		}, autoplaySpeed );
	}

	function recalculateLayout() {
		slidesVisible = getSlidesVisible(
			window.innerWidth || document.documentElement.clientWidth,
			responsiveCounts
		);
		maxIndex = getMaxIndex( totalSlides, slidesVisible );
		currentIndex = normalizeIndex( currentIndex, maxIndex, false );

		// Suppress transition animation while recalculating offsets on resize.
		applyTransform( getSlideOffset( currentIndex ), false );
		updateSlideA11y();
		updateControls();
		syncAutoplay();
	}

	if ( prevBtn ) {
		prevBtn.addEventListener( 'click', () => {
			goTo( currentIndex - 1, { wrap: true, userInitiated: true } );
		} );
	}

	if ( nextBtn ) {
		nextBtn.addEventListener( 'click', () => {
			goTo( currentIndex + 1, { wrap: true, userInitiated: true } );
		} );
	}

	dots.forEach( ( dot ) => {
		dot.addEventListener( 'click', () => {
			const target = Number.parseInt( dot.dataset.slideIndex, 10 );
			if ( ! Number.isNaN( target ) ) {
				goTo( target, { wrap: false, userInitiated: true } );
			}
		} );
	} );

	root.addEventListener( 'keydown', ( event ) => {
		if ( event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' ) {
			return;
		}
		event.preventDefault();
		const step = event.key === 'ArrowLeft' ? -1 : 1;
		goTo( currentIndex + step, { wrap: true, userInitiated: true } );
	} );

	// Pause autoplay on hover.
	root.addEventListener( 'mouseenter', () => {
		isHovered = true;
		syncAutoplay();
	} );
	root.addEventListener( 'mouseleave', () => {
		isHovered = false;
		syncAutoplay();
	} );

	// Pause autoplay while focus stays inside the carousel.
	root.addEventListener( 'focusin', () => {
		isFocused = true;
		syncAutoplay();
	} );

	// Resume autoplay only when focus leaves the entire carousel container.
	root.addEventListener( 'focusout', ( event ) => {
		if ( ! event.relatedTarget || ! root.contains( event.relatedTarget ) ) {
			isFocused = false;
			syncAutoplay();
		}
	} );

	// Pause autoplay when reduced motion is preferred.
	if ( reducedMotionQuery && reducedMotionQuery.addEventListener ) {
		reducedMotionQuery.addEventListener( 'change', ( event ) => {
			prefersReducedMotion = event.matches;
			syncAutoplay();
		} );
	}

	// Pause autoplay when the browser tab is hidden.
	document.addEventListener( 'visibilitychange', () => {
		isDocumentHidden = Boolean( document.hidden );
		syncAutoplay();
	} );

	// Touch and pointer swipe handling.
	let dragStartX = 0;
	let dragStartY = 0;
	let isDragging = false;
	let isHorizontalSwipe = false;
	let activePointerId = null;

	const startSwipe = ( x, y ) => {
		dragStartX = x;
		dragStartY = y;
		isDragging = true;
		isHorizontalSwipe = false;
	};

	const moveSwipe = ( x, y ) => {
		if ( ! isDragging || maxIndex <= 0 ) {
			return;
		}
		const dx = x - dragStartX;
		const dy = y - dragStartY;

		if ( ! isHorizontalSwipe ) {
			if ( Math.abs( dx ) > 8 && Math.abs( dx ) > Math.abs( dy ) ) {
				isHorizontalSwipe = true;
				stopAutoplay();
			} else if ( Math.abs( dy ) > 10 ) {
				isDragging = false;
				return;
			}
		}

		if ( isHorizontalSwipe ) {
			const baseOffset = getSlideOffset( currentIndex );
			track.style.transition = 'none';
			track.style.transform = `translate3d(${ -baseOffset + dx }px, 0, 0)`;
		}
	};

	const endSwipe = ( x, y ) => {
		if ( ! isDragging ) {
			return;
		}
		const dx = x - dragStartX;
		const dy = y - dragStartY;
		isDragging = false;
		isHorizontalSwipe = false;

		const direction = getSwipeDirection( dx, dy, 40 );
		if ( direction !== 0 ) {
			goTo( currentIndex + direction, {
				wrap: true,
				animate: true,
				userInitiated: true,
			} );
		} else {
			applyTransform( getSlideOffset( currentIndex ), true );
			syncAutoplay();
		}
	};

	viewport.addEventListener( 'pointerdown', ( event ) => {
		if ( event.button !== 0 && event.pointerType === 'mouse' ) {
			return;
		}
		activePointerId = event.pointerId;
		startSwipe( event.clientX, event.clientY );
	} );

	viewport.addEventListener( 'pointermove', ( event ) => {
		if ( event.pointerId !== activePointerId ) {
			return;
		}
		moveSwipe( event.clientX, event.clientY );
	} );

	const finishPointer = ( event ) => {
		if ( event.pointerId !== activePointerId ) {
			return;
		}
		activePointerId = null;
		endSwipe( event.clientX, event.clientY );
	};

	viewport.addEventListener( 'pointerup', finishPointer );
	viewport.addEventListener( 'pointercancel', finishPointer );

	// Recalculate slide widths and track offset when the viewport container resizes.
	if ( 'ResizeObserver' in window ) {
		const observer = new window.ResizeObserver( () => {
			recalculateLayout();
		} );
		observer.observe( viewport );
	} else {
		window.addEventListener( 'resize', recalculateLayout );
	}

	recalculateLayout();
}

function initAllCarousels() {
	const carousels = document.querySelectorAll( '.wp-block-devtask-carousel' );
	carousels.forEach( initCarousel );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initAllCarousels );
} else {
	initAllCarousels();
}
