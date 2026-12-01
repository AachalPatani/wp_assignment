export interface CurrencyOption {
	code: string;
	label: string;
}

export interface ConverterConfig {
	restUrl: string;
	currencies: CurrencyOption[];
	defaultFrom: string;
	defaultTo: string;
	idPrefix?: string;
}

export interface ConvertResponse {
	html?: string;
	message?: string;
}
