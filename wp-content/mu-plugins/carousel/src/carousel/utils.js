/**
 * Pure helper functions for managing carousel slides in the block editor.
 * Every function returns a new array/object and never mutates its inputs.
 */

// createEmptySlide Ye ek JavaScript object hai.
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

// Yahan ( slides = [] ) function ka parameter hai. agr kuch nhi pass kiya to default empty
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

	/*
	 * yaha check hora ki fieldorpatch single value hai kya means string to update it and store in patch varibale
	 * agar vo ek obj hai to patch variable me vo object return karo
	 */
	const patch =
		typeof fieldOrPatch === 'string'
			? { [ fieldOrPatch ]: value }
			: fieldOrPatch;

	if ( ! patch || typeof patch !== 'object' ) {
		return slides;
	}

	/*
	 * Agar current slide ka index wahi hai jise update karna hai toh updated object return karo.
	 * Otherwise existing slide return karo.
	 * spread operator ne old properties copy ki aur patch ne heading ki value overwrite kar di.
	 */
	return slides.map( ( slide, i ) =>
		i === index ? { ...slide, ...patch } : slide
	);
};

export const removeSlide = ( slides, index ) => {
	if ( ! Array.isArray( slides ) || index < 0 || index >= slides.length ) {
		return slides;
	}
	/*
	 * filter() JavaScript ka built-in array method hai.
	 * Iska kaam hai condition ke basis par array ke elements ko select karna.
	 * filter() callback ko do arguments mil rahe hain:
	 * - First: current element.
	 * - Second: current index.
	 *
	 * Lekin tumhe current slide object ki zarurat nahi hai.Tumhe sirf index chahiye.
	 * Isliye first parameter ko _ naam diya hai. Ye ek common convention hai unused parameter ke liye.
	 *
	 * Matlab current index, delete karne wale index ke equal nahi hona chahiye.
	 */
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

	// Yahan spread operator use karke existing array ki new copy banayi.
	const next = [ ...slides ];
	const [ moved ] = next.splice( from, 1 );
	/*
	 * splice() JavaScript array ka built-in method hai.
	 * Iska use array ke andar elements remove, insert ya replace karne ke liye hota hai
	 * array.splice( startIndex, deleteCount );
	 */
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

	/**
	 * WordPress mein har uploaded image ek attachment post hoti hai (wp_posts table mein). media.id us image ki unique
	 * WordPress jab image upload karta hai to uske alag-alag sizes (thumbnail, medium, medium_large, large, full) generate karta hai aur unke URLs media.sizes object mein deta hai
	 */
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
