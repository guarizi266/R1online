# Eudora Animation System (EAS)

**Version:** 0.1.0  
**Status:** foundational runtime integrated with the approved player rig.

## Goal

EAS is the shared animation layer for Eudora Online. Characters should not own separate copies of the locomotion system. They register an adapter and a profile with the central runtime.

## Current integration

- The existing approved procedural player rig is registered as `player`.
- The current idle/run pose implementation remains unchanged and is invoked through the EAS adapter.
- EAS owns character registration, profile defaults, and a common update contract.
- The approved movement, camera, terrain, IK, run cycle, arm swing, knee flexion, knee lift and body lean remain in the existing player implementation.

## Standard humanoid bone contract

External rigs should map their bones to these canonical names:

`root, hips, spine, chest, neck, head`, left/right shoulder, upper arm, elbow, hand, hip, knee and foot.

Use a per-character profile to describe height and segment proportions. Different source skeletons should be adapted/retargeted to this contract rather than creating a new animation system for each character.

## Adding a character

1. Import its model and inspect its skeleton.
2. Map source bone names to the canonical EAS names.
3. Validate the map with `EudoraAnimationSystem.validateBoneMap(bones)`.
4. Create an adapter that translates EAS animation context into that rig's bone transforms.
5. Register it with a unique id and a profile containing its height and proportions.
6. Test idle and run at multiple directions and speeds before approving the character.

## Important limitation of this first foundation

The current stick-character rig is procedural and does not yet have a skinned character mesh. EAS now provides the shared runtime and compatibility contract, but each imported model still needs a one-time rig adapter (and skinning/retargeting where applicable). This avoids falsely claiming that arbitrary FBX/GLB rigs are automatically compatible.

## Compatibility principles

- Do not edit the approved locomotion tuning as part of character onboarding.
- Keep character-specific proportions in profiles/adapters, not in duplicated animation code.
- Keep visual assets separate from locomotion logic.
- Validate each new rig before it is used in gameplay.

## Procedural 2D elf appearance

- `elf-canvas-art.js` draws a stylized elf directly with Canvas 2D paths and hard-edged color planes; it does not paste or sample pixels from the reference images.
- The drawing is driven by the projected positions of the live procedural 3D rig joints, so arms and legs follow the same idle/run IK pose.
- The top-right **Ver arte do personagem / Ver esqueleto 3D** control switches between the Canvas 2D appearance and the original 3D skeleton for comparison.
- The current pass includes pale skin with ink outlines, angular light/shadow planes, long silver hair, pointed ears and green shorts. Facial detail is simplified and the 2D silhouette is a first procedural approximation, not a hand-painted sprite sheet.


## Canvas 2D elf renderer — refinement

- The renderer uses the live projected joint positions and derives its pixel scale from a one-world-unit camera projection, so proportions remain consistent with camera zoom and viewport size.
- Torso, abdomen, arms, legs, hands, feet, ears, face, shorts and layered hair are procedural Canvas paths with hard-edged light, mid-tone and shadow planes.
- Limb painter order is far-to-near using projected depth. Facial features are only drawn when the character faces the camera; the silhouette remains articulated in side and rear views.
- The 3D skeleton remains the motion source and can be toggled against the 2D appearance.
