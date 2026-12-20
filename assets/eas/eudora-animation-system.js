/**
 * Eudora Animation System (EAS)
 * Shared animation runtime and character-rig compatibility contract.
 * The runtime is renderer-agnostic except for the optional Three.js adapter.
 */

export const EAS_VERSION = '0.1.0';

export const STANDARD_SKELETON = Object.freeze([
  'root', 'hips', 'spine', 'chest', 'neck', 'head',
  'leftShoulder', 'leftUpperArm', 'leftElbow', 'leftHand',
  'rightShoulder', 'rightUpperArm', 'rightElbow', 'rightHand',
  'leftHip', 'leftKnee', 'leftFoot',
  'rightHip', 'rightKnee', 'rightFoot'
]);

export const DEFAULT_CHARACTER_PROFILE = Object.freeze({
  height: 1.8,
  proportions: Object.freeze({
    torso: 0.36,
    upperArm: 0.19,
    lowerArm: 0.18,
    upperLeg: 0.25,
    lowerLeg: 0.25
  }),
  capabilities: Object.freeze(['idle', 'run'])
});

export class EudoraAnimationSystem {
  constructor() {
    this.characters = new Map();
  }

  registerCharacter(id, adapter, profile = {}) {
    if (!id || typeof id !== 'string') throw new Error('EAS: character id must be a non-empty string.');
    if (!adapter || typeof adapter.update !== 'function') {
      throw new Error('EAS: adapter must provide update(context).');
    }
    if (this.characters.has(id)) throw new Error('EAS: character already registered: ' + id);

    const mergedProfile = {
      ...DEFAULT_CHARACTER_PROFILE,
      ...profile,
      proportions: { ...DEFAULT_CHARACTER_PROFILE.proportions, ...(profile.proportions || {}) },
      capabilities: profile.capabilities || DEFAULT_CHARACTER_PROFILE.capabilities
    };

    this.characters.set(id, { adapter, profile: mergedProfile });
    return this.getCharacter(id);
  }

  unregisterCharacter(id) {
    return this.characters.delete(id);
  }

  getCharacter(id) {
    const entry = this.characters.get(id);
    return entry ? { id, profile: entry.profile, adapter: entry.adapter } : null;
  }

  updateCharacter(id, context) {
    const entry = this.characters.get(id);
    if (!entry) throw new Error('EAS: unknown character: ' + id);
    entry.adapter.update(context, entry.profile);
  }

  updateAll(context) {
    for (const entry of this.characters.values()) {
      entry.adapter.update(context, entry.profile);
    }
  }

  static validateBoneMap(bones) {
    const missing = STANDARD_SKELETON.filter(name => !bones || !bones[name]);
    return { valid: missing.length === 0, missing };
  }
}

/**
 * Adapter for the current procedural Three.js character.
 * The animation implementation remains in the character rig while EAS owns
 * registration, shared profiles and the common update contract.
 */
export function createProceduralThreeAdapter(root, applyPose) {
  if (!root) throw new Error('EAS: a Three.js root group is required.');
  if (typeof applyPose !== 'function') throw new Error('EAS: applyPose callback is required.');
  return {
    root,
    update(context) {
      applyPose(context);
    }
  };
}
