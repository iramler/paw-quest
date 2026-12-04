// Review-only values. Production retains first-defeat disclosure.
export const previewThresholds={descriptionSeen:1,combatDetailsDefeated:3};

export function previewDisclosure(entry,foe,{descriptionSeen,combatDetailsDefeated}=previewThresholds) {
  return {
    description:entry.seen>=descriptionSeen?foe.description:null,
    actions:entry.observed??[],
    combatDetails:entry.defeated>=combatDetailsDefeated?{hp:foe.stats.hp,mp:foe.stats.mp,xp:foe.xp}:null,
    remaining:Math.max(0,combatDetailsDefeated-entry.defeated),
  };
}
