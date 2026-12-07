export const Abilities: import('../../../sim/dex-abilities').ModdedAbilityDataTable = {
  checkmate: {
    onModifyTypePriority: -1,
    onModifyType(move, pokemon) {
      const noModifyType = [
        "judgment",
        "multiattack",
        "naturalgift",
        "revelationdance",
        "technoblast",
        "terrainpulse",
        "weatherball",
      ];
      if (
        move.type === "Normal" &&
        (!noModifyType.includes(move.id) || this.activeMove?.isMax) &&
        !(move.isZ && move.category !== "Status") &&
        !(move.name === "Tera Blast" && pokemon.terastallized)
      ) {
        move.type = "Fighting";
        move.typeChangerBoosted = this.effect;
      }
    },
    onBasePowerPriority: 23,
    onBasePower(basePower, pokemon, target, move) {
      if (move.typeChangerBoosted === this.effect)
        return this.chainModify([4915, 4096]);
    },
    flags: {},
    name: "Checkmate",
    rating: 4,
    num: 2001,
  },

  castling: {
    onAnyRedirectTarget(target, source, source2, move) {
      const holder: Pokemon = this.effectState.target;

      if (
        this.gameType !== "doubles" ||
        holder.m.castlingUsed ||
        !holder.isActive ||
        holder.fainted ||
        target === holder ||
        !target.isAlly(holder) ||
        source === holder ||
        !["normal", "any", "adjacentFoe"].includes(move.target) ||
        // prettier-ignore
        move.priority > 0.1 &&
        (source.hasAbility(["armortail", "queenlymajesty", "dazzling"]) ||
          this.field.isTerrain("psychicterrain"))
      ) {
        return;
      }

      holder.m.castlingUsed = true;
      this.add("-activate", holder, "ability: Castling");
      this.swapPosition(
        holder,
        target.position,
        "[from] ability: Castling"
      );

      return holder;
    },
    flags: { breakable: 1 },
    name: "Castling",
    rating: 2.5,
    num: 214,
  },

  detonate: {
    onModifyTypePriority: -1,
    onModifyType(move, pokemon) {
      const noModifyType = [
        "judgment",
        "multiattack",
        "naturalgift",
        "revelationdance",
        "technoblast",
        "terrainpulse",
        "weatherball",
      ];
      if (
        move.type === "Normal" &&
        (!noModifyType.includes(move.id) || this.activeMove?.isMax) &&
        !(move.isZ && move.category !== "Status") &&
        !(move.name === "Tera Blast" && pokemon.terastallized)
      ) {
        move.type = "Fire";
        move.typeChangerBoosted = this.effect;
      }
    },
    onBasePowerPriority: 23,
    onBasePower(basePower, pokemon, target, move) {
      if (move.typeChangerBoosted === this.effect)
        return this.chainModify([4915, 4096]);
    },
    flags: {},
    name: "Detonate",
    rating: 4,
    num: 2003,
  },

  bloodbattery: {
    onTryHealPriority: 1,
    onTryHeal(damage, target, source, effect) {
      const heals = [
        "drain",
        "leechseed",
        "ingrain",
        "aquaring",
        "strengthsap",
        "plasmaeater",
      ];
      if (heals.includes(effect.id)) {
        this.chainModify([4915, 4096]);
        target.addVolatile("charge");
      }
    },
    flags: {},
    name: "Blood Battery",
    rating: 3,
    num: 2004,
  },

  icyambush: {
    onDamagePriority: 1,
    onDamage(damage, target, source, effect) {
      if (
        effect?.effectType === "Move" &&
        ["cryosect", "stalacmite", "stalacmitemega"].includes(
          target.species.id
        )
      ) {
        this.add("-activate", target, "ability: Icy Ambush");
        this.effectState.busted = true;
        return 0;
      }
    },
    onCriticalHit(target, source, move) {
      if (!target) return;
      if (
        !["cryosect", "stalacmite", "stalacmitemega"].includes(
          target.species.id
        )
      ) {
        return;
      }
      const hitSub =
        target.volatiles["substitute"] &&
        !move.flags["bypasssub"] &&
        !(move.infiltrates && this.gen >= 6);
      if (hitSub) return;

      if (!target.runImmunity(move)) return;
      return false;
    },
    onEffectiveness(typeMod, target, type, move) {
      if (!target || move.category === "Status") return;
      if (
        !["cryosect", "stalacmite", "stalacmitemega"].includes(
          target.species.id
        )
      ) {
        return;
      }

      const hitSub =
        target.volatiles["substitute"] &&
        !move.flags["bypasssub"] &&
        !(move.infiltrates && this.gen >= 6);
      if (hitSub) return;

      if (!target.runImmunity(move)) return;
      return 0;
    },
    onUpdate(pokemon) {
      if (
        ["cryosect", "stalacmite", "stalacmitemega"].includes(
          pokemon.species.id
        ) &&
        this.effectState.busted
      ) {
        const newSpecies = pokemon.species.name + "-Revealed";
        pokemon.formeChange(newSpecies, this.effect, true);

        for (const target of pokemon.foes()) {
          const typeMod = this.clampIntRange(
            target.runEffectiveness(
              this.dex.getActiveMove("powdersnow")
            ),
            -6,
            6
          );
          this.damage(
            (target.maxhp * 2 ** typeMod) / 8,
            target,
            pokemon
          );
        }

        this.damage(
          pokemon.baseMaxhp / 4,
          pokemon,
          pokemon,
          this.dex.species.get(newSpecies)
        );
      } else if (
        [
          "cryosectrevealed",
          "stalacmiterevealed",
          "stalacmitemegarevealed",
        ].includes(pokemon.species.id) &&
        // Can't check if busted here because effectState is ephemeral, assume that if we're
        // in this form then we're busted.
        pokemon.hp === pokemon.maxhp
      ) {
        const newSpecies = pokemon.species.name.replace("-Revealed", "");
        pokemon.formeChange(newSpecies, this.effect, true);
        this.effectState.busted = false;
        // TODO: Add a message for this.
      }
    },
    flags: {
      failroleplay: 1,
      noreceiver: 1,
      noentrain: 1,
      notrace: 1,
      failskillswap: 1,
      cantsuppress: 1,
      breakable: 1,
      notransform: 1,
    },
    name: "Icy Ambush",
    rating: 3,
    num: 2005,
  },

  carburization: {
    onTryHit(target, source, move) {
      if (target !== source && move.type === "Fire") {
        if (!this.boost({ def: 1 })) {
          this.add("-immune", target, "[from] ability: Carburization");
        }
        return null;
      }
    },
    onAnyRedirectTarget(target, source, source2, move) {
      if (move.type !== "Fire" || move.flags["pledgecombo"]) return;
      // prettier-ignore
      const redirectTarget = ["randomNormal", "adjacentFoe"].includes(
        move.target
      ) ? "normal" : move.target;
      if (
        this.validTarget(this.effectState.target, source, redirectTarget)
      ) {
        if (move.smartTarget) move.smartTarget = false;
        if (this.effectState.target !== target) {
          this.add(
            "-activate",
            this.effectState.target,
            "ability: Carburization"
          );
        }
        return this.effectState.target;
      }
    },
    flags: { breakable: 1 },
    name: "Carburization",
    rating: 3,
    num: 114,
  },
};
