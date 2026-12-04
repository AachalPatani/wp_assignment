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

function getFocusableDescendants( container ) {
	return container.querySelectorAll(
		'a[href], button, input, select, textarea, [tabindex]'
	);
}

function initCarousel( root ) {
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
	const statusEl = root.querySelector( '.devtask-carousel__status' );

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
	let suppressNextClick = false;

	const isRtl = () => window.getComputedStyle( root ).direction === 'rtl';

	function getSlideOffset( index ) {
		if ( ! slides[ index ] || ! slides[ 0 ] ) {
			return 0;
		}
		if ( isRtl() ) {
			return slides[ 0 ].offsetLeft - slides[ index ].offsetLeft;
		}
		return slides[ index ].offsetLeft - slides[ 0 ].offsetLeft;
	}

	function applyTransform( offsetPx, animate ) {
		if ( ! animate || prefersReducedMotion ) {
			track.style.transition = 'none';
		} else {
			track.style.transition = '';
		}
		const sign = isRtl() ? 1 : -1;
		track.style.transform = `translate3d(${ sign * offsetPx }px, 0, 0)`;

		if ( ! animate || prefersReducedMotion ) {
			// Force reflow so subsequent animated transitions re-enable cleanly.
			void track.offsetWidth;
		}
	}

	function updateSlideA11y() {
		const visibleEnd = currentIndex + slidesVisible - 1;
		slides.forEach( ( slide, index ) => {
			const isVisible = index >= currentIndex && index <= visibleEnd;
			slide.setAttribute( 'aria-hidden', isVisible ? 'false' : 'true' );

			getFocusableDescendants( slide ).forEach( ( el ) => {
				if ( isVisible ) {
					if ( el.dataset.prevTabindex !== undefined ) {
						if ( el.dataset.prevTabindex === '' ) {
							el.removeAttribute( 'tabindex' );
						} else {
							el.setAttribute(
								'tabindex',
								el.dataset.prevTabindex
							);
						}
						delete el.dataset.prevTabindex;
					} else if ( el.getAttribute( 'tabindex' ) === '-1' ) {
						el.removeAttribute( 'tabindex' );
					}
				} else {
					if ( el.dataset.prevTabindex === undefined ) {
						el.dataset.prevTabindex =
							el.getAttribute( 'tabindex' ) || '';
					}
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
			dot.setAttribute( 'aria-selected', isActive ? 'true' : 'false' );
			dot.setAttribute( 'tabindex', isActive ? '0' : '-1' );
		} );
	}

	function announceSlide( userInitiated ) {
		if ( ! statusEl ) {
			return;
		}
		if ( ! userInitiated ) {
			return;
		}
		const start = currentIndex + 1;
		const end = Math.min( totalSlides, currentIndex + slidesVisible );
		statusEl.textContent =
			slidesVisible > 1 && end > start
				? `Showing slides ${ start } to ${ end } of ${ totalSlides }`
				: `Slide ${ start } of ${ totalSlides }`;
	}

	function goTo( targetIndex, options = {} ) {
		const { wrap = false, animate = true, userInitiated = false } = options;

		currentIndex = normalizeIndex( targetIndex, maxIndex, wrap );
		applyTransform( getSlideOffset( currentIndex ), animate );
		updateSlideA11y();
		updateControls();
		announceSlide( userInitiated );

		if ( userInitiated ) {
			resetAutoplay();
		}
	}

	function updateLiveRegionMode() {
		if ( ! statusEl ) {
			return;
		}
		const running = shouldAutoplayRun( {
			enabled: autoplayEnabled,
			maxIndex,
			isHovered,
			isFocused,
			prefersReducedMotion,
			isDocumentHidden,
		} );
		statusEl.setAttribute( 'aria-live', running ? 'off' : 'polite' );
	}

	function stopAutoplay() {
		if ( autoplayTimer !== null ) {
			window.clearInterval( autoplayTimer );
			autoplayTimer = null;
		}
		updateLiveRegionMode();
	}

	function syncAutoplay() {
		stopAutoplay();
		const canRun = shouldAutoplayRun( {
			enabled: autoplayEnabled,
			maxIndex,
			isHovered,
			isFocused,
			prefersReducedMotion,
			isDocumentHidden,
		} );
		if ( ! canRun ) {
			return;
		}
		autoplayTimer = window.setInterval( () => {
			goTo( currentIndex + 1, { wrap: true, animate: true } );
		}, autoplaySpeed );
		updateLiveRegionMode();
	}

	function resetAutoplay() {
		syncAutoplay();
	}

	function recalculateLayout() {
		slidesVisible = getSlidesVisible(
			window.innerWidth || document.documentElement.clientWidth,
			responsiveCounts
		);
		maxIndex = getMaxIndex( totalSlides, slidesVisible );
		currentIndex = normalizeIndex( currentIndex, maxIndex, false );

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
		if (
			event.target &&
			( event.target.tagName === 'INPUT' ||
				event.target.tagName === 'TEXTAREA' ||
				event.target.isContentEditable )
		) {
			return;
		}

		const rtl = isRtl();
		if ( event.key === 'ArrowLeft' ) {
			event.preventDefault();
			const step = rtl ? 1 : -1;
			goTo( currentIndex + step, { wrap: true, userInitiated: true } );
			if (
				dotsContainer &&
				dotsContainer.contains( root.ownerDocument.activeElement ) &&
				dots[ currentIndex ]
			) {
				dots[ currentIndex ].focus();
			}
		} else if ( event.key === 'ArrowRight' ) {
			event.preventDefault();
			const step = rtl ? -1 : 1;
			goTo( currentIndex + step, { wrap: true, userInitiated: true } );
			if (
				dotsContainer &&
				dotsContainer.contains( root.ownerDocument.activeElement ) &&
				dots[ currentIndex ]
			) {
				dots[ currentIndex ].focus();
			}
		} else if ( event.key === 'Home' ) {
			event.preventDefault();
			goTo( 0, { wrap: false, userInitiated: true } );
			if (
				dotsContainer &&
				dotsContainer.contains( root.ownerDocument.activeElement ) &&
				dots[ 0 ]
			) {
				dots[ 0 ].focus();
			}
		} else if ( event.key === 'End' ) {
			event.preventDefault();
			goTo( maxIndex, { wrap: false, userInitiated: true } );
			if (
				dotsContainer &&
				dotsContainer.contains( root.ownerDocument.activeElement ) &&
				dots[ maxIndex ]
			) {
				dots[ maxIndex ].focus();
			}
		}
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

	// Pause autoplay on focus within the carousel.
	root.addEventListener( 'focusin', () => {
		isFocused = true;
		syncAutoplay();
	} );
	root.addEventListener( 'focusout', ( event ) => {
		if ( ! event.relatedTarget || ! root.contains( event.relatedTarget ) ) {
			isFocused = false;
			syncAutoplay();
		}
	} );

	// Pause autoplay when reduced motion is preferred.
	if ( reducedMotionQuery ) {
		const handleMotionChange = ( event ) => {
			prefersReducedMotion = event.matches;
			syncAutoplay();
		};
		if ( reducedMotionQuery.addEventListener ) {
			reducedMotionQuery.addEventListener( 'change', handleMotionChange );
		} else if ( reducedMotionQuery.addListener ) {
			reducedMotionQuery.addListener( handleMotionChange );
		}
	}

	// Pause autoplay when tab is backgrounded.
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
			const sign = isRtl() ? 1 : -1;
			track.style.transition = 'none';
			track.style.transform = `translate3d(${
				sign * baseOffset + dx
			}px, 0, 0)`;
		}
	};

	const endSwipe = ( x, y ) => {
		if ( ! isDragging ) {
			return;
		}
		const dx = x - dragStartX;
		const dy = y - dragStartY;
		const wasHorizontal = isHorizontalSwipe;
		isDragging = false;
		isHorizontalSwipe = false;

		if ( wasHorizontal ) {
			suppressNextClick = true;
			window.setTimeout( () => {
				suppressNextClick = false;
			}, 50 );
		}

		const direction = getSwipeDirection( dx, dy, 40 );
		if ( direction !== 0 ) {
			const effectiveDirection = isRtl() ? -direction : direction;
			goTo( currentIndex + effectiveDirection, {
				wrap: true,
				animate: true,
				userInitiated: true,
			} );
		} else {
			applyTransform( getSlideOffset( currentIndex ), true );
			syncAutoplay();
		}
	};

	viewport.addEventListener(
		'click',
		( event ) => {
			if ( suppressNextClick ) {
				event.preventDefault();
				event.stopPropagation();
				suppressNextClick = false;
			}
		},
		true
	);

	if ( 'PointerEvent' in window ) {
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
	} else {
		viewport.addEventListener(
			'touchstart',
			( event ) => {
				if ( event.touches.length === 1 ) {
					startSwipe(
						event.touches[ 0 ].clientX,
						event.touches[ 0 ].clientY
					);
				}
			},
			{ passive: true }
		);

		viewport.addEventListener(
			'touchmove',
			( event ) => {
				if ( event.touches.length === 1 ) {
					moveSwipe(
						event.touches[ 0 ].clientX,
						event.touches[ 0 ].clientY
					);
				}
			},
			{ passive: true }
		);

		viewport.addEventListener( 'touchend', ( event ) => {
			if ( event.changedTouches.length === 1 ) {
				endSwipe(
					event.changedTouches[ 0 ].clientX,
					event.changedTouches[ 0 ].clientY
				);
			}
		} );

		viewport.addEventListener( 'touchcancel', () => {
			isDragging = false;
			isHorizontalSwipe = false;
			applyTransform( getSlideOffset( currentIndex ), true );
			syncAutoplay();
		} );
	}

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
