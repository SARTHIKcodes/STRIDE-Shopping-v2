export const COUNTRIES = {
	IN: {
		code: "IN",
		name: "India",
		currency: "INR",
		symbol: "₹",
		rate: 1,
		taxRate: 0.12,
		taxLabel: "Incl. 12% GST",
		freeShippingThreshold: 2999,
		standardShipping: 149,
		expressShipping: 349,
		promoText: "INDIA EXCLUSIVE: EXTRA 15% OFF ON ORDERS OVER ₹3,999 · USE CODE STRIDE15",
		deliveryDays: [2, 4],
		postalLabel: "PIN Code",
		postalPlaceholder: "e.g. 560001",
		postalRegex: /^\d{6}$/,
	},
	US: {
		code: "US",
		name: "United States",
		currency: "USD",
		symbol: "$",
		rate: 0.012,
		taxRate: 0.08,
		taxLabel: "Est. 8% Sales Tax",
		freeShippingThreshold: 99,
		standardShipping: 8,
		expressShipping: 18,
		promoText: "US MEMBERS: FREE 2-DAY EXPRESS SHIPPING ON ORDERS OVER $99",
		deliveryDays: [2, 3],
		postalLabel: "ZIP Code",
		postalPlaceholder: "e.g. 10001",
		postalRegex: /^\d{5}(-\d{4})?$/,
	},
	GB: {
		code: "GB",
		name: "United Kingdom",
		currency: "GBP",
		symbol: "£",
		rate: 0.0095,
		taxRate: 0.2,
		taxLabel: "Incl. 20% VAT",
		freeShippingThreshold: 80,
		standardShipping: 6,
		expressShipping: 14,
		promoText: "UK STUDIO DROP: COMPLIMENTARY 30-DAY RETURNS & EXPRESS DISPATCH",
		deliveryDays: [2, 4],
		postalLabel: "Postcode",
		postalPlaceholder: "e.g. SW1A 1AA",
		postalRegex: /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i,
	},
	DE: {
		code: "DE",
		name: "Europe (DE)",
		currency: "EUR",
		symbol: "€",
		rate: 0.011,
		taxRate: 0.19,
		taxLabel: "Incl. 19% VAT",
		freeShippingThreshold: 90,
		standardShipping: 7,
		expressShipping: 16,
		promoText: "EU ARCHIVE ACCESS: CARBON-NEUTRAL COURIER INCLUDED OVER €90",
		deliveryDays: [3, 5],
		postalLabel: "Postal Code",
		postalPlaceholder: "e.g. 10115",
		postalRegex: /^\d{5}$/,
	},
};

export function convertPrice(inrAmount, countryCode = "IN") {
	const cfg = COUNTRIES[countryCode] || COUNTRIES.IN;
	const converted = Number(inrAmount) * cfg.rate;
	if (cfg.code === "IN") {
		return Math.round(converted);
	}
	return Math.round(converted * 100) / 100;
}

export function formatPrice(inrAmount, countryCode = "IN") {
	const cfg = COUNTRIES[countryCode] || COUNTRIES.IN;
	const val = convertPrice(inrAmount, countryCode);
	if (cfg.code === "IN") {
		return `${cfg.symbol}${val.toLocaleString("en-IN")}`;
	}
	return `${cfg.symbol}${val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatRawCurrency(amountInCountryCurrency, countryCode = "IN") {
	const cfg = COUNTRIES[countryCode] || COUNTRIES.IN;
	if (cfg.code === "IN") {
		return `${cfg.symbol}${Math.round(amountInCountryCurrency).toLocaleString("en-IN")}`;
	}
	return `${cfg.symbol}${Number(amountInCountryCurrency).toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	})}`;
}
