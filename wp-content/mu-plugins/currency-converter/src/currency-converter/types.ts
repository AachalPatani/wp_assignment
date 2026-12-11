export interface CurrencyOption {
	code: string;
	label: string;
}

export interface ConverterConfig {
	currencies: CurrencyOption[];
	defaultFrom: string;
	defaultTo: string;
	idPrefix?: string;
}
