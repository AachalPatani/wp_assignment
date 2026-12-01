import type { ConverterConfig } from './types';

//Ye function check karta hai ki diya gaya data ek object hai ya nahi.
//value: unknown Matlab function ko kisi bhi type ka data mil sakta hai.
/**value is Record<string, unknown> kya hai?
Yeh TypeScript ka Type Predicate hai.
Record<string, unknown> samjho
Iska matlab hai:
Object ki keys strings hongi.
Values kisi bhi type ki ho sakti hain. */

function isRecord( value: unknown ): value is Record< string, unknown > {
	return typeof value === 'object' && value !== null;
}

/**isRecord() sirf check karta hai ki data object hai.
Lekin isConfig() check karta hai ki object ke andar required properties bhi hain ya nahi. */

/**Yahan bhi Type Predicate use hua hai:
value is ConverterConfig
Matlab agar function true return karega, toh TypeScript value ko ConverterConfig type maan lega. */
function isConfig( value: unknown ): value is ConverterConfig {
	if ( ! isRecord( value ) ) {
		return false;
	}

	//Object Destructuring
	const { restUrl, currencies, defaultFrom, defaultTo } = value;

	return (
		typeof restUrl === 'string' &&
		typeof defaultFrom === 'string' &&
		typeof defaultTo === 'string' &&
		Array.isArray( currencies ) &&
		currencies.length > 0 &&
		currencies.every(
			( item ) =>
				isRecord( item ) &&
				typeof item.code === 'string' &&
				typeof item.label === 'string'
		)
	);
}

/**
 * Reads the JSON from the data-config attribute.
 * Returns null when it is missing or has the wrong shape.
 *
 * @param raw Raw JSON string from the data-config attribute.
 */
export function parseConfig( raw: string | undefined ): ConverterConfig | null {
	//raw: Raw JSON string receive karta hai
	/**string | undefined: Value string bhi ho sakti hai aur undefined bhi.
	ConverterConfig | null: Return mein valid configuration ya null milega. */

	if ( ! raw ) {
		return null;
	}

	try {
		//PHP se jo JSON string aayi thi usko JavaScript object mein convert kar raha hai.
		//Yahan data: unknown ka matlab hai ki parsed data ko abhi trusted configuration nahi maana gaya hai.
		const data: unknown = JSON.parse( raw );
		return isConfig( data ) ? data : null;
	} catch {
		/**Maan lo PHP se invalid JSON aa gaya: JSON.parse() error throw karega.
		catch us error ko handle karega aur null return karega */
		return null;
	}
}

/**parseConfig() ek safety layer hai jo PHP se aane wale raw JSON ko blindly React component mein bhejne ke bajaye pehle parse aur validate karta hai.
 *  Isse invalid configuration ki wajah se frontend mein errors aane ka risk kam hota hai. */
