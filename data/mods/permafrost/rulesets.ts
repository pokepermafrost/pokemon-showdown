export const Rulesets: import('../../../sim/dex-formats').ModdedFormatDataTable = {
	// Champions overrides this so we need to override it back.
	standardag: {
		inherit: true,
		ruleset: [
			'Obtainable', 'Team Preview', 'HP Percentage Mod', 'Cancel Mod', 'Endless Battle Clause', 
			// And add this
			'4x to 2.5x',
		],
	},

	'4xto25x': {
		effectType: 'Rule',
		name: '4x to 2.5x',
		desc: "4x super effective hits deal 2.5x damage instead.",
		onModifyDamage(damage, source, target, move) {
			if (target.getMoveHitData(move).typeMod === 2) {
				return this.chainModify(0.625);
			}
		},
	},
};
