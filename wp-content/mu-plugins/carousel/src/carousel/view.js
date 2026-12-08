/**
 * Vanilla JavaScript controller for devtask/carousel blocks on the frontend.
 * Loads only on pages containing the block (via block.json viewScript).
 */
import {
	clampInt, //Number ko allowed minimum aur maximum range mein rakhna
	getSlidesVisible, //	Screen size ke according visible slides count nikalna
	getMaxIndex, //	Last possible slide position calculate karna
	normalizeIndex, //Current slide index ko valid range mein rakhna
	shouldAutoplayRun, //Check karna ki autoplay chalna chahiye ya nahi
	getSwipeDirection, //Swipe ki direction identify karna
} from './frontend-utils';

//container ka matlab hai woh HTML element jiske andar hum focusable elements search karna chahte hain
function getFocusableDescendants( container ) {
	return container.querySelectorAll(
		'a[href], button, input, select, textarea, [tabindex]'
	);
}

//initCarousel() ka kaam hai ek carousel ko JavaScript ke control ke liye initialize karna.
//Yahan root ka matlab hai ek complete carousel ka outer HTML element.
//render.php mein ye outer wrapper tha:<div class="devtask-carousel"> ,Isi complete carousel wrapper ko yahan root kaha gaya hai.
function initCarousel( root ) {
	//HTML mein data- se start hone wale custom attributes ko JavaScript dataset ke through access kar sakti hai.
	if ( ! root || root.dataset.initialized === 'true' ) {
		return;
	}
	root.dataset.initialized = 'true';

	//HTML elements ko JavaScript mein find karna
	const viewport = root.querySelector( '.devtask-carousel__viewport' ); //Visible area
	const track = root.querySelector( '.devtask-carousel__track' ); //Saari slides ka container
	//querySelectorAll() ek NodeList deta hai. Array.from() usko normal JavaScript array mein convert karta hai.
	const slides = Array.from(
		root.querySelectorAll( '.devtask-carousel__slide' ) //Individual slides
	);

	if ( ! viewport || ! track || slides.length === 0 ) {
		return;
	}

	const prevBtn = root.querySelector( '.devtask-carousel__arrow--prev' );
	const nextBtn = root.querySelector( '.devtask-carousel__arrow--next' );
	const dotsContainer = root.querySelector( '.devtask-carousel__dots' ); //Saare dots ka parent container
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

	/*
	 * kuch visitors ko website par zyada animations ya movement pasand nahi hota. Kuch log apne computer ya mobile ki accessibility settings mein reduced motion preference ON rakhte hain.
	 * JavaScript check karti hai ki visitor ne reduced motion prefer kiya hai ya nahi.
	 * window.matchMedia() kya karta hai?
	 * Ye browser ki media query check karne ke kaam aata hai.
	 * yahan window.matchMedia( '(prefers-reduced-motion: reduce)' )
	 * Check karti hai ki browser matchMedia support karta hai ya nahi.
	 * - Support hai → preference check karo.
	 * - Support nahi hai → null rakho.
	 */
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

	/*
	 * let kyun use hua, const kyun nahi?
	 * Kyunki in variables ki values aage change hongi.
	 * Example: Pehle currentIndex = 0 tha. Next button click karne par ye 1 ho sakta hai.
	 * const se variable ko dobara assign nahi kar sakte, lekin let se kar sakte hain.
	 */

	/*
	 * Ye check karta hai ki browser ka current page/tab hidden hai ya visible.
	 * Example:
	 * - Tum carousel wali website open karke doosre tab par chale gaye → current tab hidden ho sakta hai.
	 * - Tum wapas us tab par aaye → visible ho jayega.
	 */
	let isDocumentHidden = Boolean( document.hidden );
	let suppressNextClick = false; //Ye variable swipe ke baad hone wale unwanted click ko control karne ke liye hai.

	//Ye function check karta hai ki carousel ki direction RTL hai ya nahi.
	const isRtl = () => window.getComputedStyle( root ).direction === 'rtl';

	//Is function ka kaam hai calculate karna ki kisi particular slide tak pahunchne ke liye track ko kitna move karna padega.
	function getSlideOffset( index ) {
		if ( ! slides[ index ] || ! slides[ 0 ] ) {
			return 0;
		}
		if ( isRtl() ) {
			return slides[ 0 ].offsetLeft - slides[ index ].offsetLeft;
		}
		/*
		 * offsetLeft batata hai ki element apne positioned layout ke left side se kitni door hai.
		 * Example:
		 * - Slide 1 ka offsetLeft = 0
		 * - Slide 2 ka offsetLeft = 300
		 * - Slide 3 ka offsetLeft = 600
		 * Agar humein Slide 2 par jaana hai, toh track ko 300 pixels move karna padega.
		 */
		return slides[ index ].offsetLeft - slides[ 0 ].offsetLeft;
	}

	//Ye function actual slide movement karta hai.
	// offsetPx → kitne pixels move karna hai.
	//animate → movement animation ke saath karna hai ya nahi.
	function applyTransform( offsetPx, animate ) {
		if ( ! animate || prefersReducedMotion ) {
			track.style.transition = 'none';
		} else {
			track.style.transition = '';
		}
		const sign = isRtl() ? 1 : -1;

		//css transformation translate3d(x, y, z) element ko horizontal, vertical aur depth direction mein move kar sakta hai.
		track.style.transform = `translate3d(${ sign * offsetPx }px, 0, 0)`;

		if ( ! animate || prefersReducedMotion ) {
			// Force reflow so subsequent animated transitions re-enable cleanly.
			void track.offsetWidth;
		}
	}

	//Jo slides visitor ko dikh nahi rahi hain, unke andar ke links aur buttons ko keyboard navigation se temporarily inaccessible banana.
	function updateSlideA11y() {
		//ex current index=1 ,visible slides=2, visbile end=1+2-1=2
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

	//Is function ka kaam hai current slide position ke according arrows aur dots update karna.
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

	//Is function ka kaam hai user ko screen reader ke through batana ki abhi kaunsi slide visible hai.
	function announceSlide( userInitiated ) {
		if ( ! statusEl ) {
			return;
		}
		/*
		 * Agar slide automatically autoplay ki wajah se change hui hai toh yahan message announce nahi hoga.
		 * Agar user ne arrow, dot, keyboard ya swipe se slide change ki hai toh message announce ho sakta hai.
		 */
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

	/*
	 * Ye function carousel ka central control function hai.
	 * Jab bhi user Next, Previous, dots, keyboard ya swipe use karta hai, toh goTo() ko call kiya ja sakta hai.
	 * targetIndex = kis slide par jaana hai.
	 * options = movement ke extra options.
	 * options = {} ka matlab agar options nahi diye toh empty object use hoga.
	 */
	function goTo( targetIndex, options = {} ) {
		const { wrap = false, animate = true, userInitiated = false } = options;

		currentIndex = normalizeIndex( targetIndex, maxIndex, wrap ); //Requested slide index ko valid range mein convert karta hai.
		applyTransform( getSlideOffset( currentIndex ), animate ); //Pehle current slide ka offset calculate hota hai,Phir applyTransform() track ko move karta hai.
		/*
		 * Slide change hone ke baad:
		 * - Hidden/visible slides ki accessibility update.
		 * - Arrows aur dots update.
		 * - Screen reader message update, agar user action tha.
		 */
		updateSlideA11y();
		updateControls();
		announceSlide( userInitiated );

		//Agar user ne khud slide change ki, toh autoplay timer reset hota hai.
		if ( userInitiated ) {
			resetAutoplay();
		}
	}

	//Autoplay ko control karna
	//Ye screen reader ke status element ka behaviour update karta hai.
	function updateLiveRegionMode() {
		if ( ! statusEl ) {
			return;
		}
		//shouldAutoplayRun() check karta hai ki autoplay chal sakta hai ya nahi.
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

	//Ye decide karta hai ki autoplay start hona chahiye ya nahi.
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
		//setInterval() ek function ko fixed time interval ke baad baar-baar execute karta hai.
		//wrap: true ka matlab last position ke baad wapas first position par jaana allow hai.
		autoplayTimer = window.setInterval( () => {
			goTo( currentIndex + 1, { wrap: true, animate: true } );
		}, autoplaySpeed );
		updateLiveRegionMode();
	}

	function resetAutoplay() {
		syncAutoplay();
	}

	//Responsive layout calculate karna, screen size ke according carousel ko adjust karta hai.
	function recalculateLayout() {
		//getSlidesVisible() helper function screen width aur responsive settings ke according decide karta hai ki ek saath kitni slides dikhani hain.
		slidesVisible = getSlidesVisible(
			window.innerWidth || document.documentElement.clientWidth,
			responsiveCounts
		);
		maxIndex = getMaxIndex( totalSlides, slidesVisible );
		currentIndex = normalizeIndex( currentIndex, maxIndex, false );

		applyTransform( getSlideOffset( currentIndex ), false );
		//animate = false hai, kyunki layout recalculate ho raha hai. Is situation mein movement animation nahi chahiye.
		updateSlideA11y();
		updateControls();
		syncAutoplay();
	}

	//Ab actual buttons ko click karne par kya hota hai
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
		//Har dot par click listener add hota hai.
		dot.addEventListener( 'click', () => {
			//Dot ke HTML mein data-slide-index attribute hota hai.
			//Number.parseInt() string se integer banata hai.
			const target = Number.parseInt( dot.dataset.slideIndex, 10 );
			if ( ! Number.isNaN( target ) ) {
				goTo( target, { wrap: false, userInitiated: true } );
			}
		} );
	} );

	//Keyboard se carousel control karna
	//Yahan carousel ke outer element par keyboard event listener add ho raha hai.
	root.addEventListener( 'keydown', ( event ) => {
		//Agar user kisi input, textarea ya editable content ke andar typing kar raha hai toh carousel keyboard navigation execute nahi hogi.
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
				//Agar keyboard focus dots ke andar tha aur slide change hui, toh naye active dot par focus le jao.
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

	// Jab keyboard focus carousel ke andar aata hai, autoplay pause ho sakta hai.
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

	// Pause autoplay when Browser tab hidden.
	document.addEventListener( 'visibilitychange', () => {
		isDocumentHidden = Boolean( document.hidden );
		syncAutoplay();
	} );

	// Mobile aur touch swipe.
	let dragStartX = 0; //	Touch/pointer ki starting horizontal position
	let dragStartY = 0; //Touch/pointer ki starting vertical position
	let isDragging = false; //User drag kar raha hai ya nahi
	let isHorizontalSwipe = false; //Horizontal swipe detect hua ya nahi
	let activePointerId = null; //Current active pointer ki identity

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

	/*
	 * Yahan check hota hai ki browser Pointer Events support karta hai ya nahi.
	 * Pointer Events ek common system hai jo mouse, touch aur pen inputs ko handle kar sakta hai.
	 * Agar support hai toh ye section run hoga.
	 */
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
