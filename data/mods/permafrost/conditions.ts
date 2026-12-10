export const Conditions: import('../../../sim/dex-conditions').ModdedConditionDataTable = {
	frz: {
		name: 'frz',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			// TODO: Either remove this or add a frost orb.
			if (sourceEffect?.id === 'flameorb') {
				this.add('-status', target, 'frz', '[from] item: Flame Orb');
			} else if (sourceEffect?.effectType === 'Ability') {
				this.add('-status', target, 'frz', '[from] ability: ' + sourceEffect.name, `[of] ${source}`);
			} else {
				this.add('-status', target, 'frz');
			}
		},
		// Damage reduction is handled directly in the sim/battle.js damage function
		onResidualOrder: 10,
		onResidual(pokemon) {
			this.damage(pokemon.baseMaxhp / 16);
		},
	}
}