/**
 * Pure helper functions for managing carousel slides in the block editor.
 * Every function returns a new array/object and never mutates its inputs.
 */

export const createEmptySlide = () => ( {
	imageId: 0,
	imageUrl: '',
	imageAlt: '',
	heading: '',
	text: '',
	buttonText: '',
	buttonUrl: '',
	buttonNewTab: false,
} );

export const addSlide = ( slides = [] ) => [ ...slides, createEmptySlide() ];

/**
 * Updates one or more fields on a single slide.
 *
 * @param {Array}                 slides       List of slides.
 * @param {number}                index        Target slide index.
 * @param {string|Object}         fieldOrPatch Field name or object of field updates.
 * @param {string|number|boolean} [value]      New field value when fieldOrPatch is a string.
 * @return {Array} Updated slides array.
 */
export const updateSlide = ( slides, index, fieldOrPatch, value ) => {
	if ( ! Array.isArray( slides ) || index < 0 || index >= slides.length ) {
		return slides;
	}

	const patch =
		typeof fieldOrPatch === 'string'
			? { [ fieldOrPatch ]: value }
			: fieldOrPatch;

	if ( ! patch || typeof patch !== 'object' ) {
		return slides;
	}

	return slides.map( ( slide, i ) =>
		i === index ? { ...slide, ...patch } : slide
	);
};

export const removeSlide = ( slides, index ) => {
	if ( ! Array.isArray( slides ) || index < 0 || index >= slides.length ) {
		return slides;
	}
	return slides.filter( ( _, i ) => i !== index );
};

/**
 * Moves a slide from one index to another.
 * Returns the original array reference if nothing changes.
 *
 * @param {Array}  slides List of slides.
 * @param {number} from   Source index.
 * @param {number} to     Destination index.
 * @return {Array} Reordered slides array.
 */
export const reorderSlides = ( slides, from, to ) => {
	if (
		! Array.isArray( slides ) ||
		! Number.isInteger( from ) ||
		! Number.isInteger( to ) ||
		from === to ||
		from < 0 ||
		from >= slides.length ||
		to < 0 ||
		to >= slides.length
	) {
		return slides;
	}

	const next = [ ...slides ];
	const [ moved ] = next.splice( from, 1 );
	next.splice( to, 0, moved );
	return next;
};

export const isSlideEmpty = ( slide ) => {
	if ( ! slide || typeof slide !== 'object' ) {
		return true;
	}
	return (
		! slide.imageId &&
		! slide.imageUrl &&
		! slide.heading &&
		! slide.text &&
		! slide.buttonText &&
		! slide.buttonUrl
	);
};

/**
 * Extracts normalized slide image attributes from a Media Library item.
 *
 * @param {Object|null} media Media Library attachment object.
 * @return {Object} Image attributes patch.
 */
export const extractMediaData = ( media ) => {
	if ( ! media || typeof media !== 'object' ) {
		return {
			imageId: 0,
			imageUrl: '',
			imageAlt: '',
		};
	}

	const imageId = Number.isInteger( media.id ) && media.id > 0 ? media.id : 0;
	const imageUrl =
		media?.sizes?.large?.url ||
		media?.sizes?.medium_large?.url ||
		media?.sizes?.full?.url ||
		media?.url ||
		'';
	const imageAlt = typeof media.alt === 'string' ? media.alt : '';

	return {
		imageId,
		imageUrl,
		imageAlt,
	};
};
