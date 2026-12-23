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
    // Perfil anatômico mais cheio e arredondado: ombro/coxa mais largos,
    // estreitamento gradual nos cotovelos, punhos, joelhos e tornozelos.
    const profile = [
      new THREE.Vector2(radius * 0.34, -0.50),
      new THREE.Vector2(radius * 0.62, -0.47),
      new THREE.Vector2(radius * 0.88, -0.37),
      new THREE.Vector2(radius, -0.20),
      new THREE.Vector2(radius * 0.96, -0.02),
      new THREE.Vector2(radius * 0.88, 0.17),
      new THREE.Vector2(radius * 0.72, 0.34),
      new THREE.Vector2(radius * 0.48, 0.46),
      new THREE.Vector2(radius * 0.28, 0.50)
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


  // Anatomia superficial do tronco: volumes discretos integrados à silhueta.
  // A frente do personagem é calculada a partir da inclinação atual do tórax,
  // para que os detalhes acompanhem a inclinação durante a corrida.
  const pectoralL = addJoint(rig, 0.112, 0.071, 0.036, skinLight);
  const pectoralR = addJoint(rig, 0.112, 0.071, 0.036, skinLight);
  const abdominal = [];
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1]) {
      abdominal.push({
        side,
        t: 0.43 + row * 0.075,
        mesh: addJoint(rig, 0.043, 0.045, 0.018, skin)
      });
    }
  }
  const obliqueL = addJoint(rig, 0.043, 0.105, 0.026, skin);
  const obliqueR = addJoint(rig, 0.043, 0.105, 0.026, skin);

  // Volumes independentes ligados aos segmentos do rig já animado.
  addLimb(segments.upperArmL, 0.061);
  addLimb(segments.lowerArmL, 0.047, skinLight);
  addLimb(segments.upperArmR, 0.061);

  addLimb(segments.lowerArmR, 0.047, skinLight);

  // Anatomia dos braços: massas musculares suaves, presas aos próprios
  // segmentos para acompanhar o IK sem criar animações independentes.
  function addArmMuscle(segment, sx, sy, sz, zOffset, material = skinLight) {
    const muscle = addJoint(segment, sx, sy, sz, material);
    muscle.position.set(0, 0, zOffset);
    return muscle;
  }
  const bicepsL = addArmMuscle(segments.upperArmL, 0.038, 0.285, 0.027, 0.026);
  const tricepsL = addArmMuscle(segments.upperArmL, 0.036, 0.290, 0.026, -0.024, skin);
  const bicepsR = addArmMuscle(segments.upperArmR, 0.038, 0.285, 0.027, 0.026);
  const tricepsR = addArmMuscle(segments.upperArmR, 0.036, 0.290, 0.026, -0.024, skin);
  const forearmFlexL = addArmMuscle(segments.lowerArmL, 0.031, 0.300, 0.025, 0.019);
  const forearmExtL = addArmMuscle(segments.lowerArmL, 0.030, 0.285, 0.024, -0.018, skin);
  const forearmFlexR = addArmMuscle(segments.lowerArmR, 0.031, 0.300, 0.025, 0.019);
  const forearmExtR = addArmMuscle(segments.lowerArmR, 0.030, 0.285, 0.024, -0.018, skin);

  addLimb(segments.upperLegL, 0.087);
  addLimb(segments.lowerLegL, 0.061, skinLight);
  addLimb(segments.upperLegR, 0.087);
  addLimb(segments.lowerLegR, 0.061, skinLight);

  // Anatomia das pernas: volumes musculares discretos presos aos segmentos
  // do IK. O eixo Y local acompanha o comprimento de cada membro.
  function addLegMuscle(segment, sx, sy, sz, xOffset, zOffset, material = skinLight) {
    const muscle = addJoint(segment, sx, sy, sz, material);
    muscle.position.set(xOffset, 0, zOffset);
    return muscle;
  }
  // Coxas: quadríceps na frente e posteriores atrás.
  const quadricepsL = addLegMuscle(segments.upperLegL, 0.050, 0.315, 0.030, 0, 0.031);
  const hamstringsL = addLegMuscle(segments.upperLegL, 0.046, 0.300, 0.027, 0, -0.027, skin);
  const quadricepsR = addLegMuscle(segments.upperLegR, 0.050, 0.315, 0.030, 0, 0.031);
  const hamstringsR = addLegMuscle(segments.upperLegR, 0.046, 0.300, 0.027, 0, -0.027, skin);
  // Panturrilhas: gastrocnêmio posterior e volumes laterais suaves.
  const calfBackL = addLegMuscle(segments.lowerLegL, 0.043, 0.285, 0.031, 0, -0.018, skinLight);
  const calfSideL = addLegMuscle(segments.lowerLegL, 0.025, 0.245, 0.027, 0.027, -0.002, skin);
  const calfBackR = addLegMuscle(segments.lowerLegR, 0.043, 0.285, 0.031, 0, -0.018, skinLight);
  const calfSideR = addLegMuscle(segments.lowerLegR, 0.025, 0.245, 0.027, -0.027, -0.002, skin);

  // Ombros, cotovelos, quadris, joelhos, mãos e pés fecham as articulações.
  const shoulderL = addJoint(rig, 0.078, 0.080, 0.073);

  const shoulderR = addJoint(rig, 0.078, 0.080, 0.073);
  const deltoidL = addJoint(rig, 0.078, 0.105, 0.076, skinLight);
  const deltoidR = addJoint(rig, 0.078, 0.105, 0.076, skinLight);
  const elbowL = addJoint(rig, 0.050, 0.052, 0.050, skinLight);
  const elbowR = addJoint(rig, 0.050, 0.052, 0.050, skinLight);
  const hipL = addJoint(rig, 0.087, 0.105, 0.080);
  const hipR = addJoint(rig, 0.087, 0.105, 0.080);
  const kneeL = addJoint(rig, 0.060, 0.064, 0.060, skinLight);
  const kneeR = addJoint(rig, 0.060, 0.064, 0.060, skinLight);
  const kneecapL = addJoint(rig, 0.045, 0.052, 0.025, skinLight);
  const kneecapR = addJoint(rig, 0.045, 0.052, 0.025, skinLight);
  const handL = addJoint(rig, 0.047, 0.067, 0.030);
  const handR = addJoint(rig, 0.047, 0.067, 0.030);
  const footL = addJoint(rig, 0.050, 0.045, 0.095);
  const footR = addJoint(rig, 0.050, 0.045, 0.095);

  // Cintura escapular: volumes contínuos para preencher a transição entre
  // tórax, clavículas, base do pescoço e ombros.
  const upperChest = addJoint(rig, 0.285, 0.135, 0.145);
  const clavicleL = addJoint(rig, 0.155, 0.034, 0.038, skinLight);
  const clavicleR = addJoint(rig, 0.155, 0.034, 0.038, skinLight);
  const neckBase = addJoint(rig, 0.095, 0.075, 0.085);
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
    torso.rotation.x = Math.atan2(dz, dy);

    shoulderL.position.copy(joints.shoulderL.position);

    shoulderR.position.copy(joints.shoulderR.position);
    const shoulderAxis = new THREE.Vector3(0, 1, 0);
    function placeDeltoid(mesh, shoulderJoint, elbowJoint) {
      const direction = elbowJoint.position.clone().sub(shoulderJoint.position).normalize();
      mesh.position.copy(shoulderJoint.position).add(direction.clone().multiplyScalar(0.035));
      mesh.quaternion.setFromUnitVectors(shoulderAxis, direction);
    }
    placeDeltoid(deltoidL, joints.shoulderL, joints.elbowL);
    placeDeltoid(deltoidR, joints.shoulderR, joints.elbowR);
    elbowL.position.copy(joints.elbowL.position);
    elbowR.position.copy(joints.elbowR.position);
    hipL.position.copy(joints.hipL.position);
    hipR.position.copy(joints.hipR.position);
    kneeL.position.copy(joints.kneeL.position);
    kneeR.position.copy(joints.kneeR.position);
    // Patelas acompanham a junta do joelho e ficam discretamente à frente.
    kneecapL.position.copy(joints.kneeL.position).add(new THREE.Vector3(0, 0, 0.046));
    kneecapR.position.copy(joints.kneeR.position).add(new THREE.Vector3(0, 0, 0.046));
    const legAxisL = joints.kneeL.position.clone().sub(joints.hipL.position).normalize();
    const legAxisR = joints.kneeR.position.clone().sub(joints.hipR.position).normalize();
    kneecapL.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), legAxisL);
    kneecapR.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), legAxisR);
    handL.position.copy(joints.handL.position);
    handR.position.copy(joints.handR.position);
    footL.position.copy(joints.footL.position);
    footR.position.copy(joints.footR.position);


    const chest = joints.chest.position;
    const torsoAxis = chest.clone().sub(p);
    const front = new THREE.Vector3(0, -Math.sin(Math.atan2(dz, dy)), Math.cos(Math.atan2(dz, dy)));
    const widthAxis = new THREE.Vector3(1, 0, 0);
    const pointOnTorso = (t, side = 0, frontOffset = 0) => {
      return p.clone()
        .add(torsoAxis.clone().multiplyScalar(t))
        .add(widthAxis.clone().multiplyScalar(side))
        .add(front.clone().multiplyScalar(frontOffset));
    };

    // Peitorais acompanham a parte superior do tórax, sem formar bolas soltas.
    pectoralL.position.copy(pointOnTorso(0.80, -0.105, 0.112));
    pectoralR.position.copy(pointOnTorso(0.80, 0.105, 0.112));
    pectoralL.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), torsoAxis.clone().normalize());
    pectoralR.quaternion.copy(pectoralL.quaternion);

    // Seis volumes abdominais baixos e sutis, posicionados sobre a linha frontal.
    for (const item of abdominal) {
      item.mesh.position.copy(pointOnTorso(item.t, item.side * 0.044, 0.118));
      item.mesh.quaternion.copy(pectoralL.quaternion);
    }
    obliqueL.position.copy(pointOnTorso(0.54, -0.128, 0.082));
    obliqueR.position.copy(pointOnTorso(0.54, 0.128, 0.082));
    obliqueL.quaternion.copy(pectoralL.quaternion);
    obliqueR.quaternion.copy(pectoralL.quaternion);

    const leftShoulder = joints.shoulderL.position;
    const rightShoulder = joints.shoulderR.position;

    upperChest.position.set(chest.x, chest.y + 0.015, chest.z);
    neckBase.position.set(chest.x, chest.y + 0.105, chest.z);
    neck.position.set(chest.x, chest.y + 0.145, chest.z);

    // As clavículas seguem a posição real dos ombros e ligam cada ombro
    // ao centro do tórax. O eixo longo da elipse aponta para a lateral.
    const center = new THREE.Vector3(chest.x, chest.y + 0.045, chest.z);
    function placeClavicle(mesh, shoulder) {
      const end = new THREE.Vector3(shoulder.x * 0.90, shoulder.y + 0.015, shoulder.z);
      const direction = end.clone().sub(center);
      mesh.position.copy(center).add(end).multiplyScalar(0.5);
      mesh.scale.set(Math.max(0.09, direction.length() * 0.62), 0.034, 0.038);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), direction.normalize());
    }
    placeClavicle(clavicleL, leftShoulder);
    placeClavicle(clavicleR, rightShoulder);
  }

  function setBodyVisible(visible) {
    for (const mesh of bodyParts) mesh.visible = visible;
    for (const mesh of skeletonVisuals) mesh.visible = !visible;
  }

  update();
  setBodyVisible(true);

  return { update, setBodyVisible, bodyParts, skeletonVisuals };
}
