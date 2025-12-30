// @ts-check

(() => {
	document.documentElement.classList.remove('no-js');
	document.documentElement.classList.add('js');

	const GROUPS = {
		Length: {
			in: 'Inches',
			cm: 'Centimeters',
			ft: 'Feet',
		},
		Weight: {
			lbs: 'Pounds',
			kg: 'Kilograms',
			oz: 'Ounces',
		},
		Temperature: {
			f: 'Fahrenheit',
			c: 'Celsius',
		},
	};

	const FT_M = 1200 / 3937;
	const IN_CM = 2.54;
	const FT_CM = FT_M * 100;
	const FT_IN = 12;
	const LBS_KG = 0.45359237;
	const LBS_OZ = 16;
	const OZ_KG = LBS_KG / LBS_OZ;
	/** @type {Object.<string, (v: number) => number>} */
	const CONVERSIONS = {
		// Length
		'in-cm': (v) => v * IN_CM,
		'cm-in': (v) => v * (1 / IN_CM),
		'ft-cm': (v) => v * FT_CM,
		'cm-ft': (v) => v * (1 / FT_CM),
		'ft-in': (v) => v * FT_IN,
		'in-ft': (v) => v * (1 / FT_IN),
		// Weight
		'lbs-kg': (v) => v * LBS_KG,
		'kg-lbs': (v) => v * (1 / LBS_KG),
		'oz-kg': (v) => v * OZ_KG,
		'kg-oz': (v) => v * (1 / OZ_KG),
		'lbs-oz': (v) => v * LBS_OZ,
		'oz-lbs': (v) => v * (1 / LBS_OZ),
		// Temperature
		'c-f': (v) => v * (9 / 5) + 32,
		'f-c': (v) => (v - 32) * (5 / 9),
	};

	/**
	 * Digits, optionally followed by a separator and more digits.
	 *
	 * Space characters: https://stackoverflow.com/a/51399843
	 */
	const NUMBERS_REGEXP =
		/\d+(?:[., \u00A0\u1680\u180E\u2000-\u200B\u202F\u205F\u3000\uFEFF]\d+)*/g;
	const WHITESPACE_REGEXP =
		/[ \u00A0\u1680\u180E\u2000-\u200B\u202F\u205F\u3000\uFEFF]+/g;

	const inputTextarea = /** @type {HTMLTextAreaElement} */ (
		document.getElementById('input')
	);
	const outputTextarea = /** @type {HTMLTextAreaElement} */ (
		document.getElementById('output')
	);
	const fromSelect = /** @type {HTMLSelectElement} */ (
		document.getElementById('from')
	);
	const toSelect = /** @type {HTMLSelectElement} */ (
		document.getElementById('to')
	);
	const precisionInput = /** @type {HTMLInputElement} */ (
		document.getElementById('precision')
	);

	/**
	 * @param {number} num
	 * @param {number} [precision]
	 * @returns {number}
	 */
	function round(num, precision = 0) {
		const factor = 10 ** precision;
		return Math.round((num + Number.EPSILON) * factor) / factor;
	}

	/** Create groups and options for each conversion. */
	function populateSelects() {
		let fromVal = '';
		let toVal = '';
		[fromSelect, toSelect].forEach((select) => {
			Object.entries(GROUPS).forEach(([groupLabel, items], i) => {
				const optgroup = document.createElement('optgroup');
				optgroup.label = groupLabel;
				Object.entries(items).forEach(([unit, label], j) => {
					const option = document.createElement('option');
					option.value = unit;
					option.textContent = label;
					optgroup.appendChild(option);
					if (i === 0) {
						if (select === fromSelect && j === 0) {
							fromVal = unit;
						}
						if (select === toSelect && j === 1) {
							toVal = unit;
						}
					}
				});
				select?.appendChild(optgroup);
			});
		});
		fromSelect.value = fromVal;
		toSelect.value = toVal;
	}

	/** Disable invalid conversion groups and auto switch when values are the same. */
	function refreshSelectOptions() {
		const fromGroup = getValueOptGroup(fromSelect);
		toSelect.querySelectorAll('optgroup').forEach((group) => {
			group.disabled = group.label !== fromGroup?.label;
		});
		if (
			getValueOptGroup(toSelect)?.label !== fromGroup?.label ||
			fromSelect.value === toSelect.value
		) {
			const newToGroupOptions = /** @type {HTMLOptionElement[]} */ (
				toSelect.querySelector(`optgroup[label="${fromGroup?.label}"]`)
					?.childNodes ?? []
			);
			for (const option of newToGroupOptions) {
				if (option.value !== fromSelect.value) {
					toSelect.value = option.value;
					break;
				}
			}
		}
	}

	/**
	 * @param {string} num
	 * @returns {number}
	 */
	function parseNumber(num) {
		return Number.parseFloat(
			num.replaceAll(WHITESPACE_REGEXP, '').replaceAll(/,/g, '.'),
		);
	}

	/**
	 * @param {number} num
	 * @returns {number}
	 */
	function convertNumber(num) {
		if (fromSelect.value === toSelect.value) {
			return num;
		}
		const precision = Number.parseInt(precisionInput.value);
		return round(
			CONVERSIONS[`${fromSelect.value}-${toSelect.value}`]?.(num),
			precision,
		);
	}

	function updateResult() {
		outputTextarea.value = inputTextarea.value.replace(NUMBERS_REGEXP, (num) =>
			String(convertNumber(parseNumber(num))),
		);
	}

	/**
	 * @param {HTMLSelectElement} select
	 * @returns {HTMLOptGroupElement | null}
	 */
	function getValueOptGroup(select) {
		return /** @type {HTMLOptGroupElement | null} */ (
			select.querySelector(`option[value="${select.value}"]`)?.parentElement
		);
	}

	function onFromChange() {
		refreshSelectOptions();
		updateResult();
	}

	function bindEvents() {
		inputTextarea.addEventListener('input', updateResult);
		fromSelect.addEventListener('change', onFromChange);
		toSelect.addEventListener('change', updateResult);
		precisionInput.addEventListener('input', updateResult);
	}

	populateSelects();
	refreshSelectOptions();
	bindEvents();
	updateResult();
})();
