// src/config/landUnitsConfig.ts
/**
* Exact standard conversion constants:
* - 1 Acre = 43,560 sq ft
* - 1 Acre = 100 Cents -> 1 Cent = 435.6 sq ft
* - 1 Square Yard (Gajam) = 9 sq ft
* - 1 Gunta = 1,089 sq ft (121 sq yd; 40 Guntas = 1 Acre)
* - 1 Hectare = 10,000 sq m; 1 sq m = 1 / (0.3048^2) sq ft = 10.763910416709722 sq ft
*   -> 1 Hectare = 107,639.10416709722 sq ft
*/
var SQ_FT_PER_SQ_METRE = 1 / .09290304;
var LAND_REGION_PRESETS = {
	"tirupati-rayalaseema": {
		id: "tirupati-rayalaseema",
		name: "Tirupati / Rayalaseema (AP)",
		subtitle: "Chittoor, Tirupati, Kadapa, Nellore & Rayalaseema conventions",
		defaultAnkanamSqFt: 36,
		defaultBighaSqFt: 27225,
		featuredUnits: [
			"ankanam",
			"sq_ft",
			"sq_yd",
			"cent",
			"acre",
			"gunta",
			"sq_m",
			"hectare"
		],
		regionalNote: "In Tirupati, Chittoor, and parts of Nellore/Rayalaseema, 1 Ankanam is commonly measured as 36 sq ft (6 ft × 6 ft) in urban layouts, while 72 sq ft is used in other pockets of Andhra Pradesh. Select the exact local convention used in your sale deed or survey record."
	},
	"other-andhra-pradesh": {
		id: "other-andhra-pradesh",
		name: "Other Andhra Pradesh Regions",
		subtitle: "Coastal AP, Guntur, Krishna, Visakhapatnam & Godavari districts",
		defaultAnkanamSqFt: 72,
		defaultBighaSqFt: 27225,
		featuredUnits: [
			"cent",
			"sq_yd",
			"sq_ft",
			"acre",
			"ankanam",
			"gunta",
			"sq_m",
			"hectare"
		],
		regionalNote: "Across Coastal Andhra Pradesh, Cents and Square Yards (Gajalu) are standard for residential plots, while Ankanam may follow either 72 sq ft or 36 sq ft depending on the municipality and historical document."
	},
	telangana: {
		id: "telangana",
		name: "Telangana",
		subtitle: "Hyderabad, Warangal, Karimnagar & Telangana districts",
		defaultAnkanamSqFt: 72,
		defaultBighaSqFt: 27225,
		featuredUnits: [
			"sq_yd",
			"sq_ft",
			"gunta",
			"acre",
			"cent",
			"sq_m",
			"hectare"
		],
		regionalNote: "In Telangana, urban plots are standardly measured in Square Yards (Gajalu = 9 sq ft) and agricultural land in Acres and Guntas (1 Gunta = 1,089 sq ft = 121 sq yd; 40 Guntas = 1 Acre)."
	},
	"north-india-bigha": {
		id: "north-india-bigha",
		name: "Other Indian Regional Units",
		subtitle: "Includes Bigha, Katha, Marla, Kanal, Ground & Biswa",
		defaultAnkanamSqFt: 72,
		defaultBighaSqFt: 27225,
		featuredUnits: [
			"sq_ft",
			"sq_yd",
			"acre",
			"hectare",
			"bigha",
			"katha",
			"ground",
			"marla",
			"kanal"
		],
		regionalNote: "Regional units such as Bigha, Katha, and Biswa vary significantly by state and district. Default values here use common reference standards (e.g., Pucca Bigha = 27,225 sq ft) and can be customized."
	},
	custom: {
		id: "custom",
		name: "Custom Regional Conversion",
		subtitle: "Define your exact local sq ft factor for Ankanam and Bigha",
		defaultAnkanamSqFt: 36,
		defaultBighaSqFt: 27225,
		featuredUnits: [
			"ankanam",
			"sq_ft",
			"sq_yd",
			"cent",
			"gunta",
			"acre",
			"sq_m",
			"hectare",
			"bigha"
		],
		regionalNote: "Use custom regional factors directly from your official title deed, FMB sketch, or licensed surveyor measurement."
	}
};
function getLandUnits(ankanamSqFt, bighaSqFt = 27225) {
	const safeAnkanam = Number.isFinite(ankanamSqFt) && ankanamSqFt > 0 ? ankanamSqFt : 36;
	const safeBigha = Number.isFinite(bighaSqFt) && bighaSqFt > 0 ? bighaSqFt : 27225;
	return [
		{
			id: "sq_ft",
			label: "Square Feet",
			symbol: "sq ft",
			sqFtFactor: 1
		},
		{
			id: "sq_yd",
			label: "Square Yards (Gajam / Gajalu)",
			symbol: "sq yd",
			sqFtFactor: 9
		},
		{
			id: "sq_m",
			label: "Square Metres",
			symbol: "sq m",
			sqFtFactor: SQ_FT_PER_SQ_METRE
		},
		{
			id: "acre",
			label: "Acres",
			symbol: "acre",
			sqFtFactor: 43560
		},
		{
			id: "cent",
			label: "Cents",
			symbol: "cent",
			sqFtFactor: 435.6
		},
		{
			id: "gunta",
			label: "Guntas",
			symbol: "gunta",
			sqFtFactor: 1089
		},
		{
			id: "hectare",
			label: "Hectares",
			symbol: "ha",
			sqFtFactor: 1e4 * SQ_FT_PER_SQ_METRE
		},
		{
			id: "ankanam",
			label: `Ankanam (${safeAnkanam} sq ft)`,
			symbol: "ankanam",
			sqFtFactor: safeAnkanam,
			isRegional: true,
			regionHint: `Active convention: 1 Ankanam = ${safeAnkanam} sq ft`
		},
		{
			id: "ground",
			label: "Ground (Tamil Nadu / South India)",
			symbol: "ground",
			sqFtFactor: 2400,
			isRegional: true,
			regionHint: "1 Ground = 2,400 sq ft"
		},
		{
			id: "bigha",
			label: `Bigha (${safeBigha.toLocaleString("en-IN")} sq ft)`,
			symbol: "bigha",
			sqFtFactor: safeBigha,
			isRegional: true,
			regionHint: `Active convention: 1 Bigha = ${safeBigha} sq ft`
		},
		{
			id: "katha",
			label: "Katha (1,361.25 sq ft)",
			symbol: "katha",
			sqFtFactor: 1361.25,
			isRegional: true,
			regionHint: "1 Katha ≈ 1,361.25 sq ft (Bihar/Bengal reference)"
		},
		{
			id: "marla",
			label: "Marla (272.25 sq ft)",
			symbol: "marla",
			sqFtFactor: 272.25,
			isRegional: true,
			regionHint: "1 Marla = 272.25 sq ft (Punjab/Haryana standard)"
		},
		{
			id: "kanal",
			label: "Kanal (5,445 sq ft)",
			symbol: "kanal",
			sqFtFactor: 5445,
			isRegional: true,
			regionHint: "1 Kanal = 20 Marlas = 5,445 sq ft"
		}
	];
}
var LAND_LEGAL_DISCLAIMER = "Local land measurement conventions (especially Ankanam, Bigha, and Katha) can differ across mandals, municipalities, and historical sale deeds. Always verify official revenue records, FMB sketches, and registered land documents before any property transaction.";
// src/features/land-converter/unitEngine.ts
function formatUnitNumber(value) {
	if (!Number.isFinite(value)) return "0";
	if (value === 0) return "0";
	const abs = Math.abs(value);
	if (abs >= 1e6) return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
	if (abs >= 1) return value.toLocaleString("en-IN", { maximumFractionDigits: 4 });
	if (abs >= 1e-4) return value.toFixed(6).replace(/\.?0+$/, "");
	return value.toExponential(4);
}
function convertLandArea(value, fromUnitId, toUnitId, ankanamSqFt, bighaSqFt = 27225) {
	const units = getLandUnits(ankanamSqFt, bighaSqFt);
	const fromUnit = units.find((u) => u.id === fromUnitId);
	const toUnit = units.find((u) => u.id === toUnitId);
	if (!fromUnit || !toUnit || !Number.isFinite(value)) return 0;
	return value * fromUnit.sqFtFactor / toUnit.sqFtFactor;
}
function convertLandAreaToAll(value, fromUnitId, ankanamSqFt, bighaSqFt = 27225) {
	const units = getLandUnits(ankanamSqFt, bighaSqFt);
	const fromUnit = units.find((u) => u.id === fromUnitId) || units[0];
	const valueInSqFt = (Number.isFinite(value) ? value : 0) * fromUnit.sqFtFactor;
	return units.map((unit) => {
		const converted = valueInSqFt / unit.sqFtFactor;
		return {
			unit,
			value: converted,
			formatted: formatUnitNumber(converted)
		};
	});
}
var STANDARD_UNIT_CATEGORIES = {
	length: {
		id: "length",
		name: "Length",
		baseUnitName: "Metre",
		units: [
			{
				id: "mm",
				label: "Millimetre",
				symbol: "mm",
				toBaseFactor: .001
			},
			{
				id: "cm",
				label: "Centimetre",
				symbol: "cm",
				toBaseFactor: .01
			},
			{
				id: "m",
				label: "Metre",
				symbol: "m",
				toBaseFactor: 1
			},
			{
				id: "km",
				label: "Kilometre",
				symbol: "km",
				toBaseFactor: 1e3
			},
			{
				id: "in",
				label: "Inch",
				symbol: "in",
				toBaseFactor: .0254
			},
			{
				id: "ft",
				label: "Foot",
				symbol: "ft",
				toBaseFactor: .3048
			},
			{
				id: "yd",
				label: "Yard",
				symbol: "yd",
				toBaseFactor: .9144
			},
			{
				id: "mi",
				label: "Mile",
				symbol: "mi",
				toBaseFactor: 1609.344
			},
			{
				id: "nmi",
				label: "Nautical Mile",
				symbol: "nmi",
				toBaseFactor: 1852
			}
		]
	},
	distance: {
		id: "distance",
		name: "Distance",
		baseUnitName: "Kilometre",
		units: [
			{
				id: "m",
				label: "Metre",
				symbol: "m",
				toBaseFactor: .001
			},
			{
				id: "km",
				label: "Kilometre",
				symbol: "km",
				toBaseFactor: 1
			},
			{
				id: "mi",
				label: "Statute Mile",
				symbol: "mi",
				toBaseFactor: 1.609344
			},
			{
				id: "nmi",
				label: "Nautical Mile",
				symbol: "nmi",
				toBaseFactor: 1.852
			},
			{
				id: "ft",
				label: "Foot",
				symbol: "ft",
				toBaseFactor: 3048e-7
			},
			{
				id: "yd",
				label: "Yard",
				symbol: "yd",
				toBaseFactor: 9144e-7
			}
		]
	},
	weight: {
		id: "weight",
		name: "Weight & Mass",
		baseUnitName: "Kilogram",
		units: [
			{
				id: "mg",
				label: "Milligram",
				symbol: "mg",
				toBaseFactor: 1e-6
			},
			{
				id: "g",
				label: "Gram",
				symbol: "g",
				toBaseFactor: .001
			},
			{
				id: "kg",
				label: "Kilogram",
				symbol: "kg",
				toBaseFactor: 1
			},
			{
				id: "t",
				label: "Metric Tonne",
				symbol: "t",
				toBaseFactor: 1e3
			},
			{
				id: "oz",
				label: "Ounce",
				symbol: "oz",
				toBaseFactor: .028349523125
			},
			{
				id: "lb",
				label: "Pound",
				symbol: "lb",
				toBaseFactor: .45359237
			},
			{
				id: "st",
				label: "Stone",
				symbol: "st",
				toBaseFactor: 6.35029318
			},
			{
				id: "qtl",
				label: "Quintal (India)",
				symbol: "qtl",
				toBaseFactor: 100
			}
		]
	},
	temperature: {
		id: "temperature",
		name: "Temperature",
		baseUnitName: "Celsius",
		units: [
			{
				id: "c",
				label: "Celsius",
				symbol: "°C",
				toBaseFactor: 1
			},
			{
				id: "f",
				label: "Fahrenheit",
				symbol: "°F",
				toBaseFactor: 1
			},
			{
				id: "k",
				label: "Kelvin",
				symbol: "K",
				toBaseFactor: 1
			}
		]
	},
	area: {
		id: "area",
		name: "Area",
		baseUnitName: "Square Metre",
		units: [
			{
				id: "sq_mm",
				label: "Square Millimetre",
				symbol: "mm²",
				toBaseFactor: 1e-6
			},
			{
				id: "sq_cm",
				label: "Square Centimetre",
				symbol: "cm²",
				toBaseFactor: 1e-4
			},
			{
				id: "sq_m",
				label: "Square Metre",
				symbol: "m²",
				toBaseFactor: 1
			},
			{
				id: "sq_km",
				label: "Square Kilometre",
				symbol: "km²",
				toBaseFactor: 1e6
			},
			{
				id: "sq_ft",
				label: "Square Foot",
				symbol: "ft²",
				toBaseFactor: .09290304
			},
			{
				id: "sq_yd",
				label: "Square Yard",
				symbol: "yd²",
				toBaseFactor: .83612736
			},
			{
				id: "acre",
				label: "Acre",
				symbol: "ac",
				toBaseFactor: 4046.8564224
			},
			{
				id: "ha",
				label: "Hectare",
				symbol: "ha",
				toBaseFactor: 1e4
			}
		]
	},
	volume: {
		id: "volume",
		name: "Volume",
		baseUnitName: "Litre",
		units: [
			{
				id: "ml",
				label: "Millilitre",
				symbol: "mL",
				toBaseFactor: .001
			},
			{
				id: "l",
				label: "Litre",
				symbol: "L",
				toBaseFactor: 1
			},
			{
				id: "m3",
				label: "Cubic Metre",
				symbol: "m³",
				toBaseFactor: 1e3
			},
			{
				id: "ft3",
				label: "Cubic Foot",
				symbol: "ft³",
				toBaseFactor: 28.316846592
			},
			{
				id: "gal_us",
				label: "US Gallon",
				symbol: "gal (US)",
				toBaseFactor: 3.785411784
			},
			{
				id: "gal_uk",
				label: "Imperial Gallon",
				symbol: "gal (UK)",
				toBaseFactor: 4.54609
			},
			{
				id: "cup",
				label: "Metric Cup (250 mL)",
				symbol: "cup",
				toBaseFactor: .25
			},
			{
				id: "fl_oz",
				label: "US Fluid Ounce",
				symbol: "fl oz",
				toBaseFactor: .0295735295625
			}
		]
	},
	speed: {
		id: "speed",
		name: "Speed",
		baseUnitName: "Metres per second",
		units: [
			{
				id: "mps",
				label: "Metres / Second",
				symbol: "m/s",
				toBaseFactor: 1
			},
			{
				id: "kph",
				label: "Kilometres / Hour",
				symbol: "km/h",
				toBaseFactor: 1 / 3.6
			},
			{
				id: "mph",
				label: "Miles / Hour",
				symbol: "mph",
				toBaseFactor: .44704
			},
			{
				id: "knot",
				label: "Knot",
				symbol: "kn",
				toBaseFactor: 1852 / 3600
			},
			{
				id: "fps",
				label: "Feet / Second",
				symbol: "ft/s",
				toBaseFactor: .3048
			}
		]
	},
	time: {
		id: "time",
		name: "Time",
		baseUnitName: "Second",
		units: [
			{
				id: "ms",
				label: "Millisecond",
				symbol: "ms",
				toBaseFactor: .001
			},
			{
				id: "s",
				label: "Second",
				symbol: "s",
				toBaseFactor: 1
			},
			{
				id: "min",
				label: "Minute",
				symbol: "min",
				toBaseFactor: 60
			},
			{
				id: "hr",
				label: "Hour",
				symbol: "hr",
				toBaseFactor: 3600
			},
			{
				id: "day",
				label: "Day",
				symbol: "d",
				toBaseFactor: 86400
			},
			{
				id: "wk",
				label: "Week",
				symbol: "wk",
				toBaseFactor: 604800
			},
			{
				id: "mo",
				label: "Month (30.4375 d avg)",
				symbol: "mo",
				toBaseFactor: 2629800
			},
			{
				id: "yr",
				label: "Year (365.25 d avg)",
				symbol: "yr",
				toBaseFactor: 31557600
			}
		]
	},
	"data-storage": {
		id: "data-storage",
		name: "Data Storage (Binary IEC / Decimal)",
		baseUnitName: "Byte",
		units: [
			{
				id: "bit",
				label: "Bit",
				symbol: "b",
				toBaseFactor: .125
			},
			{
				id: "B",
				label: "Byte",
				symbol: "B",
				toBaseFactor: 1
			},
			{
				id: "KB",
				label: "Kilobyte (1,024 B)",
				symbol: "KB",
				toBaseFactor: 1024
			},
			{
				id: "MB",
				label: "Megabyte (1,024 KB)",
				symbol: "MB",
				toBaseFactor: 1024 ** 2
			},
			{
				id: "GB",
				label: "Gigabyte (1,024 MB)",
				symbol: "GB",
				toBaseFactor: 1024 ** 3
			},
			{
				id: "TB",
				label: "Terabyte (1,024 GB)",
				symbol: "TB",
				toBaseFactor: 1024 ** 4
			},
			{
				id: "PB",
				label: "Petabyte (1,024 TB)",
				symbol: "PB",
				toBaseFactor: 1024 ** 5
			}
		]
	},
	pressure: {
		id: "pressure",
		name: "Pressure",
		baseUnitName: "Pascal",
		units: [
			{
				id: "pa",
				label: "Pascal",
				symbol: "Pa",
				toBaseFactor: 1
			},
			{
				id: "kpa",
				label: "Kilopascal",
				symbol: "kPa",
				toBaseFactor: 1e3
			},
			{
				id: "bar",
				label: "Bar",
				symbol: "bar",
				toBaseFactor: 1e5
			},
			{
				id: "atm",
				label: "Standard Atmosphere",
				symbol: "atm",
				toBaseFactor: 101325
			},
			{
				id: "psi",
				label: "Pounds per sq inch",
				symbol: "psi",
				toBaseFactor: 6894.757293168
			},
			{
				id: "mmhg",
				label: "Millimetre of Mercury",
				symbol: "mmHg",
				toBaseFactor: 133.322387415
			}
		]
	}
};
function convertStandardUnit(category, value, fromUnitId, toUnitId) {
	if (!Number.isFinite(value)) return 0;
	if (fromUnitId === toUnitId) return value;
	if (category === "temperature") {
		let celsius = value;
		if (fromUnitId === "f") celsius = (value - 32) * 5 / 9;
		else if (fromUnitId === "k") celsius = value - 273.15;
		if (toUnitId === "f") return celsius * 9 / 5 + 32;
		if (toUnitId === "k") return celsius + 273.15;
		return celsius;
	}
	const spec = STANDARD_UNIT_CATEGORIES[category];
	const fromUnit = spec.units.find((u) => u.id === fromUnitId);
	const toUnit = spec.units.find((u) => u.id === toUnitId);
	if (!fromUnit || !toUnit) return 0;
	return value * fromUnit.toBaseFactor / toUnit.toBaseFactor;
}
export { formatUnitNumber as a, getLandUnits as c, convertStandardUnit as i, convertLandArea as n, LAND_LEGAL_DISCLAIMER as o, convertLandAreaToAll as r, LAND_REGION_PRESETS as s, STANDARD_UNIT_CATEGORIES as t };
