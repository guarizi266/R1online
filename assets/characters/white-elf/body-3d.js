/**
 * Elfo Branco — corpo 3D procedural, etapa 1.
 * Volumes tridimensionais reais construídos com geometrias Three.js.
 * As peças acompanham os segmentos do rig procedural existente.
 *
 * Nesta etapa o corpo é modular (malhas 3D por segmento), não um SkinnedMesh.
 * O skinning contínuo será implementado após validar proporções e movimento.
 */
export function createWhiteElfBody({ THREE, rig, segments, joints }) {
  const skin = new THREE.MeshStandardMaterial({
    color: 0xe8c9bd, roughness: 0.88, metalness: 0
  });
  const skinLight = new THREE.MeshStandardMaterial({
    color: 0xf1d8cc, roughness: 0.9, metalness: 0
  });

  const skeletonVisuals = [];
  const bodyParts = [];

  function mark(object, type) {
    object.userData[type] = true;
    if (type === 'skeletonVisual') skeletonVisuals.push(object);
    if (type === 'elfBodyPart') bodyParts.push(object);
    return object;
  }

  // Registra as peças antigas do esqueleto para permitir alternar entre
  // a visualização do rig e o novo corpo 3D sem alterar suas transformações.
  rig.traverse(object => {
    if (object.isMesh && !object.userData.elfBodyPart) {
      object.userData.skeletonVisual = true;
      skeletonVisuals.push(object);
    }
  });

  function taperedLimb(radius, material = skin) {
    const profile = [
      new THREE.Vector2(radius * 0.58, -0.50),
      new THREE.Vector2(radius * 0.82, -0.39),
      new THREE.Vector2(radius, -0.12),
      new THREE.Vector2(radius * 0.94, 0.13),
      new THREE.Vector2(radius * 0.78, 0.38),
      new THREE.Vector2(radius * 0.55, 0.50)
    ];
    const geometry = new THREE.LatheGeometry(profile, 16);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mark(mesh, 'elfBodyPart');
    return mesh;
  }

  function addLimb(segment, radius, material = skin) {
    const mesh = taperedLimb(radius, material);
    // O segmento já é orientado e escalado pelo IK. A malha local acompanha
    // exatamente a transformação do osso/segmento em cada quadro.
    segment.add(mesh);
    return mesh;
  }

  function addJoint(parent, radiusX, radiusY, radiusZ, material = skin) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 16, 12),
      material
    );
    mesh.scale.set(radiusX, radiusY, radiusZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    mark(mesh, 'elfBodyPart');
    return mesh;
  }

  // Tronco com silhueta humana: tórax mais largo, cintura definida e quadril.
  const torsoProfile = [
    new THREE.Vector2(0.145, -0.50),
    new THREE.Vector2(0.185, -0.39),
    new THREE.Vector2(0.158, -0.19),
    new THREE.Vector2(0.170, 0.02),
    new THREE.Vector2(0.215, 0.28),
    new THREE.Vector2(0.225, 0.43),
    new THREE.Vector2(0.185, 0.50)
  ];
  const torsoGeometry = new THREE.LatheGeometry(torsoProfile, 20);
  torsoGeometry.computeVertexNormals();
  const torso = new THREE.Mesh(torsoGeometry, skin);
  torso.castShadow = true;
  torso.receiveShadow = true;
  rig.add(torso);
  mark(torso, 'elfBodyPart');

  // Volumes independentes ligados aos segmentos do rig já animado.
  addLimb(segments.upperArmL, 0.061);
  addLimb(segments.lowerArmL, 0.047, skinLight);
  addLimb(segments.upperArmR, 0.061);
  addLimb(segments.lowerArmR, 0.047, skinLight);

  addLimb(segments.upperLegL, 0.087);
  addLimb(segments.lowerLegL, 0.061, skinLight);
  addLimb(segments.upperLegR, 0.087);
  addLimb(segments.lowerLegR, 0.061, skinLight);

  // Ombros, cotovelos, quadris, joelhos, mãos e pés fecham as articulações.
  const shoulderL = addJoint(rig, 0.078, 0.080, 0.073);
  const shoulderR = addJoint(rig, 0.078, 0.080, 0.073);
  const elbowL = addJoint(rig, 0.050, 0.052, 0.050, skinLight);
  const elbowR = addJoint(rig, 0.050, 0.052, 0.050, skinLight);
  const hipL = addJoint(rig, 0.087, 0.105, 0.080);
  const hipR = addJoint(rig, 0.087, 0.105, 0.080);
  const kneeL = addJoint(rig, 0.060, 0.064, 0.060, skinLight);
  const kneeR = addJoint(rig, 0.060, 0.064, 0.060, skinLight);
  const handL = addJoint(rig, 0.047, 0.067, 0.030);
  const handR = addJoint(rig, 0.047, 0.067, 0.030);
  const footL = addJoint(rig, 0.050, 0.045, 0.095);
  const footR = addJoint(rig, 0.050, 0.045, 0.095);

  // Pescoço e cabeça tridimensionais simples, sem detalhes faciais nesta etapa.
  const neck = addJoint(rig, 0.060, 0.095, 0.058);
  const head = addJoint(joints.head, 0.112, 0.158, 0.105, skinLight);

  function update() {
    const p = joints.pelvis.position;
    const c = joints.chest.position;
    torso.position.set((p.x + c.x) * 0.5, (p.y + c.y) * 0.5, (p.z + c.z) * 0.5);
    const dy = Math.max(0.001, c.y - p.y);
    const dz = c.z - p.z;
    torso.scale.set(1, Math.sqrt(dy * dy + dz * dz), 0.72);
    torso.rotation.x = -Math.atan2(dz, dy);

    shoulderL.position.copy(joints.shoulderL.position);
    shoulderR.position.copy(joints.shoulderR.position);
    elbowL.position.copy(joints.elbowL.position);
    elbowR.position.copy(joints.elbowR.position);
    hipL.position.copy(joints.hipL.position);
    hipR.position.copy(joints.hipR.position);
    kneeL.position.copy(joints.kneeL.position);
    kneeR.position.copy(joints.kneeR.position);
    handL.position.copy(joints.handL.position);
    handR.position.copy(joints.handR.position);
    footL.position.copy(joints.footL.position);
    footR.position.copy(joints.footR.position);

    neck.position.set(
      joints.chest.position.x,
      joints.chest.position.y + 0.105,
      joints.chest.position.z
    );
  }

  function setBodyVisible(visible) {
    for (const mesh of bodyParts) mesh.visible = visible;
    for (const mesh of skeletonVisuals) mesh.visible = !visible;
  }

  update();
  setBodyVisible(true);

  return { update, setBodyVisible, bodyParts, skeletonVisuals };
}
