/**
 * Pure helper functions for frontend carousel state, responsive breakpoints,
 * autoplay conditions, and swipe detection.
 */

export const DESKTOP_MIN_WIDTH = 1024;
export const TABLET_MIN_WIDTH = 768;

/**
 * Parses and clamps an integer attribute with a fallback default.
 *
 * @param {string|number} value    Raw value.
 * @param {number}        fallback Default value.
 * @param {number}        min      Minimum allowed value.
 * @param {number}        max      Maximum allowed value.
 * @return {number} Clamped integer.
 */
export function clampInt( value, fallback, min, max ) {
	const parsed = Number.parseInt( value, 10 );
	if ( Number.isNaN( parsed ) ) {
		return fallback;
	}
	return Math.max( min, Math.min( max, parsed ) );
}

/**
 * Returns the number of visible slides for a viewport width.
 *
 * @param {number} width  Viewport width in pixels.
 * @param {Object} counts Responsive counts { desktop, tablet, mobile }.
 * @return {number} Visible slide count.
 */
export function getSlidesVisible( width, counts ) {
	if ( width >= DESKTOP_MIN_WIDTH ) {
		return clampInt( counts?.desktop, 1, 1, 6 );
	}
	if ( width >= TABLET_MIN_WIDTH ) {
		return clampInt( counts?.tablet, 1, 1, 4 );
	}
	return clampInt( counts?.mobile, 1, 1, 3 );
}

/**
 * Computes the highest valid starting slide index.
 *
 * @param {number} totalSlides   Total number of slides.
 * @param {number} slidesVisible Number of slides visible simultaneously.
 * @return {number} Maximum valid index (>= 0).
 */
export function getMaxIndex( totalSlides, slidesVisible ) {
	if ( ! Number.isInteger( totalSlides ) || totalSlides <= 1 ) {
		return 0;
	}
	const visible = Math.max( 1, slidesVisible || 1 );
	return Math.max( 0, totalSlides - visible );
}

/**
 * Clamps or wraps an index within [0, maxIndex].
 *
 * @param {number}  index    Target index.
 * @param {number}  maxIndex Highest valid index.
 * @param {boolean} wrap     Whether out-of-bounds indices wrap around.
 * @return {number} Valid index.
 */
export function normalizeIndex( index, maxIndex, wrap = false ) {
	if ( maxIndex <= 0 ) {
		return 0;
	}
	if ( wrap ) {
		const span = maxIndex + 1;
		return ( ( index % span ) + span ) % span;
	}
	return Math.max( 0, Math.min( maxIndex, index ) );
}

/**
 * Determines whether autoplay should actively schedule a timer.
 *
 * @param {Object} state Carousel runtime state.
 * @return {boolean} True when autoplay timer should run.
 */
export function shouldAutoplayRun( state ) {
	if ( ! state || ! state.enabled ) {
		return false;
	}
	if ( state.maxIndex <= 0 ) {
		return false;
	}
	if (
		state.isHovered ||
		state.isFocused ||
		state.prefersReducedMotion ||
		state.isDocumentHidden
	) {
		return false;
	}
	return true;
}

/**
 * Evaluates a touch/pointer swipe delta to return navigation direction.
 *
 * @param {number} dx        Horizontal delta (endX - startX).
 * @param {number} dy        Vertical delta (endY - startY).
 * @param {number} threshold Minimum horizontal distance in pixels.
 * @return {number} 1 for next slide (swipe left), -1 for previous (swipe right), 0 otherwise.
 */
export function getSwipeDirection( dx, dy, threshold = 40 ) {
	if ( Math.abs( dx ) < threshold ) {
		return 0;
	}
	if ( Math.abs( dx ) <= Math.abs( dy ) ) {
		return 0;
	}
	return dx < 0 ? 1 : -1;
}
