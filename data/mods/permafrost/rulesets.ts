export const Rulesets: import('../../../sim/dex-formats').ModdedFormatDataTable = {
	// Champions overrides this so we need to override it back.
	standardag: {
		inherit: true,
		ruleset: [
			'Obtainable', 'Team Preview', 'HP Percentage Mod', 'Cancel Mod', 'Endless Battle Clause',
		],
	},
};
