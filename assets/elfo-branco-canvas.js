// Arte procedural 2D do Elfo Branco: desenhada por Canvas, sem recortes das referências.
export function createElfCanvasArt({ THREE, actor, rig, camera, joints }) {
  const canvas = document.createElement('canvas');
  canvas.id = 'elf-canvas-art';
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '3', display: 'none'
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 1, height = 1, dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const V = new THREE.Vector3();
  const Q = new THREE.Quaternion();
  function projectObject(object) {
    object.getWorldPosition(V);
    const p = V.clone().project(camera);
    return { x: (p.x * .5 + .5) * width, y: (-p.y * .5 + .5) * height, z: p.z };
  }
  function projectLocal(x, y, z = 0) {
    const p = rig.localToWorld(new THREE.Vector3(x, y, z)).project(camera);
    return { x: (p.x * .5 + .5) * width, y: (-p.y * .5 + .5) * height, z: p.z };
  }
  function mix(a, b, t) { return { x: a.x + (b.x-a.x)*t, y: a.y + (b.y-a.y)*t, z: (a.z+b.z)*.5 }; }
  function path(points, close = true) {
    ctx.beginPath();
    if (!points.length) return;
    ctx.moveTo(points[0].x, points[0].y);
    for (let i=1;i<points.length;i++) ctx.lineTo(points[i].x, points[i].y);
    if (close) ctx.closePath();
  }
  function outlinedShape(points, fill, stroke = '#49343a', line = 2.4) {
    path(points); ctx.fillStyle=fill; ctx.fill();
    ctx.strokeStyle=stroke; ctx.lineWidth=line; ctx.lineJoin='round'; ctx.lineCap='round'; ctx.stroke();
  }
  function capsule(a, b, wa, wb, colors = {}) {
    if (!a || !b) return;
    const dx=b.x-a.x, dy=b.y-a.y, len=Math.max(1,Math.hypot(dx,dy));
    const nx=-dy/len, ny=dx/len;
    const rA=Math.max(1,wa), rB=Math.max(1,wb);
    ctx.beginPath();
    ctx.moveTo(a.x+nx*rA,a.y+ny*rA);
    ctx.lineTo(b.x+nx*rB,b.y+ny*rB);
    ctx.quadraticCurveTo(b.x+dx/len*rB,b.y+dy/len*rB,b.x-nx*rB,b.y-ny*rB);
    ctx.lineTo(a.x-nx*rA,a.y-ny*rA);
    ctx.quadraticCurveTo(a.x-dx/len*rA,a.y-dy/len*rA,a.x+nx*rA,a.y+ny*rA);
    ctx.closePath();
    ctx.fillStyle=colors.base||'#e9dadd';ctx.fill();
    ctx.strokeStyle=colors.outline||'#49343a';ctx.lineWidth=Math.max(1.6,Math.min(3.2,rA*.22));ctx.lineJoin='round';ctx.stroke();
    // Faixas duras de sombra e luz, no estilo pixel-art pintado.
    ctx.beginPath();ctx.moveTo(a.x-nx*rA*.48,a.y-ny*rA*.48);ctx.lineTo(b.x-nx*rB*.48,b.y-ny*rB*.48);
    ctx.strokeStyle=colors.shadow||'#b98f98';ctx.lineWidth=Math.max(2,rA*.48);ctx.lineCap='round';ctx.stroke();
    ctx.beginPath();ctx.moveTo(a.x+nx*rA*.48,a.y+ny*rA*.48);ctx.lineTo(b.x+nx*rB*.48,b.y+ny*rB*.48);
    ctx.strokeStyle=colors.light||'#fff4ed';ctx.lineWidth=Math.max(1.5,rA*.28);ctx.lineCap='round';ctx.stroke();
  }
  function ellipse(p, rx, ry, fill, stroke='#49343a', line=2) {
    ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();
  }
  function drawTorso(Ls,Rs,Lh,Rh,H) {
    const shoulderMid=mix(Ls,Rs,.5), hipMid=mix(Lh,Rh,.5);
    const sw=Math.max(7,Math.hypot(Rs.x-Ls.x,Rs.y-Ls.y)*.5);
    const hw=Math.max(4,Math.hypot(Rh.x-Lh.x,Rh.y-Lh.y)*.5);
    const neckTop={x:shoulderMid.x,y:shoulderMid.y-H*.12};
    const leftWaist=mix(Ls,Lh,.76), rightWaist=mix(Rs,Rh,.76);
    ctx.beginPath();
    ctx.moveTo(Ls.x,Ls.y);
    ctx.quadraticCurveTo(shoulderMid.x-sw*.72,shoulderMid.y-H*.08,leftWaist.x,leftWaist.y);
    ctx.quadraticCurveTo(hipMid.x-hw*.7,hipMid.y-H*.03,Lh.x,Lh.y);
    ctx.quadraticCurveTo(hipMid.x,hipMid.y+H*.045,Rh.x,Rh.y);
    ctx.quadraticCurveTo(hipMid.x+hw*.7,hipMid.y-H*.03,rightWaist.x,rightWaist.y);
    ctx.quadraticCurveTo(shoulderMid.x+sw*.72,shoulderMid.y-H*.08,Rs.x,Rs.y);
    ctx.quadraticCurveTo(shoulderMid.x,neckTop.y, Ls.x,Ls.y);
    ctx.closePath();
    ctx.fillStyle='#ead9dc';ctx.fill();ctx.strokeStyle='#49343a';ctx.lineWidth=2.7;ctx.lineJoin='round';ctx.stroke();
    // Sombra central e planos musculares em recortes sólidos, sem degradês.
    outlinedShape([
      {x:shoulderMid.x-sw*.16,y:shoulderMid.y-H*.015},
      {x:shoulderMid.x+sw*.08,y:shoulderMid.y-H*.005},
      {x:hipMid.x+hw*.22,y:hipMid.y-H*.02},
      {x:hipMid.x-hw*.08,y:hipMid.y+H*.015}
    ],'#c9aab2','#c9aab2',.5);
    outlinedShape([
      {x:shoulderMid.x-sw*.82,y:shoulderMid.y+H*.035},
      {x:shoulderMid.x-sw*.38,y:shoulderMid.y+H*.075},
      {x:hipMid.x-hw*.2,y:hipMid.y-H*.02},
      {x:hipMid.x-hw*.72,y:hipMid.y-H*.01}
    ],'#fff1e9','#fff1e9',.5);
    outlinedShape([
      {x:shoulderMid.x+sw*.36,y:shoulderMid.y+H*.07},
      {x:shoulderMid.x+sw*.78,y:shoulderMid.y+H*.035},
      {x:hipMid.x+hw*.68,y:hipMid.y-H*.015},
      {x:hipMid.x+hw*.12,y:hipMid.y+H*.01}
    ],'#b9949e','#b9949e',.5);
    // Marcas discretas de peitoral e abdômen.
    ctx.strokeStyle='#c5a3ac';ctx.lineWidth=Math.max(1.3,H*.008);ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(shoulderMid.x,shoulderMid.y+H*.12);ctx.lineTo(hipMid.x,hipMid.y-H*.12);ctx.stroke();
    for(let i=0;i<2;i++){
      const y=shoulderMid.y+H*(.20+i*.085);
      ctx.beginPath();ctx.moveTo(shoulderMid.x-sw*.20,y);ctx.lineTo(shoulderMid.x-sw*.045,y+H*.018);
      ctx.moveTo(shoulderMid.x+sw*.045,y+H*.018);ctx.lineTo(shoulderMid.x+sw*.20,y);ctx.stroke();
    }
  }
  function drawShorts(Lh,Rh,Lk,Rk,H) {
    const topL=mix(Lh,Rh,-.12), topR=mix(Rh,Lh,-.12);
    const mid=mix(Lh,Rh,.5), hemY=(Lk.y+Rk.y)*.5-H*.09;
    const w=Math.max(8,Math.hypot(Rh.x-Lh.x,Rh.y-Lh.y)*.76);
    const pts=[
      {x:mid.x-w*.52,y:mid.y-H*.015},{x:mid.x+w*.52,y:mid.y-H*.015},
      {x:mid.x+w*.48,y:hemY},{x:mid.x+w*.08,y:hemY+H*.018},
      {x:mid.x-w*.10,y:hemY-H*.005},{x:mid.x-w*.49,y:hemY+H*.012}
    ];
    outlinedShape(pts,'#35532e','#263b29',2.8);
    outlinedShape([
      {x:mid.x-w*.48,y:mid.y+H*.035},{x:mid.x-w*.05,y:mid.y+H*.055},
      {x:mid.x-w*.12,y:hemY-H*.005},{x:mid.x-w*.46,y:hemY+H*.005}
    ],'#587642','#587642',.5);
    outlinedShape([
      {x:mid.x+w*.08,y:mid.y+H*.035},{x:mid.x+w*.46,y:mid.y+H*.02},
      {x:mid.x+w*.43,y:hemY-H*.005},{x:mid.x+w*.12,y:hemY+H*.012}
    ],'#243e29','#243e29',.5);
    ctx.strokeStyle='#71864b';ctx.lineWidth=Math.max(2,H*.012);
    ctx.beginPath();ctx.moveTo(mid.x-w*.49,mid.y+H*.015);ctx.quadraticCurveTo(mid.x,mid.y+H*.065,mid.x+w*.49,mid.y+H*.012);ctx.stroke();
    ctx.strokeStyle='#1e3326';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(mid.x,mid.y+H*.04);ctx.lineTo(mid.x+H*.015,hemY);ctx.stroke();
  }
  function drawHairBack(headP, shoulderMid, H, headW, backFacing) {
    const top=headP.y-H*.075, bottom=shoulderMid.y+H*.12;
    const cx=headP.x;
    ctx.beginPath();
    ctx.moveTo(cx-headW*.43,headP.y-H*.015);
    ctx.quadraticCurveTo(cx-headW*.65,top-H*.02,cx,top);
    ctx.quadraticCurveTo(cx+headW*.62,top-H*.02,cx+headW*.43,headP.y-H*.015);
    ctx.quadraticCurveTo(cx+headW*.55,headP.y+H*.16,cx+headW*.34,bottom);
    ctx.quadraticCurveTo(cx+headW*.08,bottom+H*.04,cx+headW*.02,bottom-H*.02);
    ctx.quadraticCurveTo(cx-headW*.16,bottom+H*.045,cx-headW*.37,bottom-H*.015);
    ctx.quadraticCurveTo(cx-headW*.55,headP.y+H*.15,cx-headW*.43,headP.y-H*.015);
    ctx.closePath();ctx.fillStyle='#dce0e5';ctx.fill();ctx.strokeStyle='#49343a';ctx.lineWidth=2.4;ctx.stroke();
    outlinedShape([
      {x:cx-headW*.36,y:headP.y+H*.02},{x:cx-headW*.18,y:headP.y+H*.10},
      {x:cx-headW*.13,y:bottom-H*.03},{x:cx-headW*.34,y:bottom+H*.005}
    ],'#f5f5f0','#f5f5f0',.4);
    outlinedShape([
      {x:cx+headW*.08,y:headP.y+H*.08},{x:cx+headW*.36,y:headP.y+.02*H},
      {x:cx+headW*.34,y:bottom-H*.01},{x:cx+headW*.14,y:bottom+H*.015}
    ],'#aeb8c4','#aeb8c4',.4);
    ctx.strokeStyle='#fffefa';ctx.lineWidth=Math.max(1.4,H*.012);ctx.lineCap='round';
    for(let i=-2;i<=2;i++){
      ctx.beginPath();ctx.moveTo(cx+i*headW*.11,headP.y+H*.015);ctx.quadraticCurveTo(cx+i*headW*.10,bottom-H*.10,cx+i*headW*.08,bottom-H*.025);ctx.stroke();
    }
    // Amarração castanha visível atrás da cabeça.
    if(backFacing){
      ctx.strokeStyle='#76552d';ctx.lineWidth=Math.max(2,H*.018);
      ctx.beginPath();ctx.moveTo(cx-headW*.23,headP.y+H*.065);ctx.lineTo(cx+headW*.23,headP.y+H*.065);ctx.stroke();
      ctx.strokeStyle='#b38a48';ctx.lineWidth=Math.max(1,H*.006);
      ctx.beginPath();ctx.moveTo(cx-headW*.19,headP.y+H*.055);ctx.lineTo(cx+headW*.19,headP.y+H*.055);ctx.stroke();
    }
  }
  function drawHead(headP, shoulderMid, H, shoulderWidth, frontFacing, sideFacing) {
    const headW=Math.max(H*.045,shoulderWidth*.43), headH=H*.082;
    const faceY=headP.y-H*.008;
    // Orelhas pontudas, desenhadas em ambos os lados da cabeça.
    const earY=faceY+H*.005, spread=headW*.72;
    outlinedShape([
      {x:headP.x-headW*.30,y:earY},
      {x:headP.x-spread*1.35,y:earY-H*.018},
      {x:headP.x-headW*.40,y:earY+H*.035}
    ],'#d9a9a6','#49343a',2);
    outlinedShape([
      {x:headP.x+headW*.30,y:earY},
      {x:headP.x+spread*1.35,y:earY-H*.018},
      {x:headP.x+headW*.40,y:earY+H*.035}
    ],'#e7b9b3','#49343a',2);
    outlinedShape([
      {x:headP.x-headW*.30,y:earY+H*.004},
      {x:headP.x-spread*1.05,y:earY-H*.012},
      {x:headP.x-headW*.37,y:earY+H*.025}
    ],'#f4d1c7','#f4d1c7',.4);
    outlinedShape([
      {x:headP.x+headW*.30,y:earY+H*.004},
      {x:headP.x+spread*1.05,y:earY-H*.012},
      {x:headP.x+headW*.37,y:earY+H*.025}
    ],'#f4d1c7','#f4d1c7',.4);
    // Face afilada; quando visto por trás, o cabelo cobre a face.
    if(frontFacing || sideFacing){
      const faceScale=sideFacing ? .62 : 1;
      ctx.beginPath();
      ctx.moveTo(headP.x,faceY-headH*.52);
      ctx.quadraticCurveTo(headP.x+headW*.54*faceScale,faceY-headH*.36,headP.x+headW*.39*faceScale,faceY+headH*.20);
      ctx.lineTo(headP.x,faceY+headH*.56);
      ctx.lineTo(headP.x-headW*.39*faceScale,faceY+headH*.20);
      ctx.quadraticCurveTo(headP.x-headW*.54*faceScale,faceY-headH*.36,headP.x,faceY-headH*.52);
      ctx.closePath();ctx.fillStyle='#f0d7d3';ctx.fill();ctx.strokeStyle='#49343a';ctx.lineWidth=2.2;ctx.stroke();
      outlinedShape([
        {x:headP.x-headW*.36,y:faceY-headH*.10},{x:headP.x-headW*.04,y:faceY-headH*.02},
        {x:headP.x-headW*.08,y:faceY+headH*.24},{x:headP.x-headW*.28,y:faceY+headH*.15}
      ],'#c99e9e','#c99e9e',.4);
      ctx.strokeStyle='#60414a';ctx.lineWidth=Math.max(1.2,H*.008);
      ctx.beginPath();if(frontFacing){
        ctx.moveTo(headP.x-headW*.23,faceY-H*.002);ctx.lineTo(headP.x-headW*.04,faceY+H*.002);
        ctx.moveTo(headP.x+headW*.04,faceY+H*.002);ctx.lineTo(headP.x+headW*.23,faceY-H*.002);
      } else {
        ctx.moveTo(headP.x+headW*.03,faceY-H*.002);ctx.lineTo(headP.x+headW*.20,faceY-H*.006);
      }
      ctx.stroke();
      ctx.fillStyle='#4a343a';ctx.beginPath();
      if(frontFacing){ctx.ellipse(headP.x-headW*.13,faceY+H*.004,headW*.035,H*.006,0,0,Math.PI*2);ctx.ellipse(headP.x+headW*.13,faceY+H*.004,headW*.035,H*.006,0,0,Math.PI*2);}
      else ctx.ellipse(headP.x+headW*.13,faceY+H*.004,headW*.035,H*.006,0,0,Math.PI*2);
      ctx.fill();
      ctx.strokeStyle='#a56f76';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(headP.x,faceY+H*.012);ctx.lineTo(headP.x-H*.003,faceY+H*.028);ctx.lineTo(headP.x+H*.006,faceY+H*.03);ctx.stroke();
      ctx.beginPath();ctx.moveTo(headP.x-headW*.07,faceY+H*.042);ctx.quadraticCurveTo(headP.x,faceY+H*.05,headP.x+headW*.07,faceY+H*.042);ctx.stroke();
    } else {
      ellipse({x:headP.x,y:faceY},headW*.42,headH*.48,'#dfe2e5','#49343a',2);
    }
    // Touca de cabelo branco-prateado e mechas frontais.
    ctx.beginPath();ctx.moveTo(headP.x-headW*.43,faceY+H*.01);
    ctx.quadraticCurveTo(headP.x-headW*.60,faceY-headH*.55,headP.x,faceY-headH*.78);
    ctx.quadraticCurveTo(headP.x+headW*.62,faceY-headH*.60,headP.x+headW*.43,faceY+H*.005);
    ctx.quadraticCurveTo(headP.x+headW*.12,faceY-H*.01,headP.x,faceY+H*.012);
    ctx.quadraticCurveTo(headP.x-headW*.18,faceY-H*.01,headP.x-headW*.43,faceY+H*.01);
    ctx.closePath();ctx.fillStyle='#eef0ee';ctx.fill();ctx.strokeStyle='#49343a';ctx.lineWidth=2.4;ctx.stroke();
    outlinedShape([
      {x:headP.x-headW*.36,y:faceY-H*.015},{x:headP.x-headW*.08,y:faceY-headH*.62},
      {x:headP.x+headW*.03,y:faceY-H*.005},{x:headP.x-headW*.19,y:faceY+H*.015}
    ],'#fffefa','#fffefa',.4);
    outlinedShape([
      {x:headP.x+headW*.06,y:faceY-headH*.60},{x:headP.x+headW*.38,y:faceY-H*.015},
      {x:headP.x+headW*.18,y:faceY+H*.02},{x:headP.x-headW*.02,y:faceY+H*.005}
    ],'#bfc8d0','#bfc8d0',.4);
    if(frontFacing){
      capsule({x:headP.x-headW*.27,y:faceY-H*.04},{x:headP.x-headW*.34,y:faceY+H*.13},headW*.11,headW*.08,{base:'#e8eaeb',shadow:'#9eaab6',light:'#fff'});
      capsule({x:headP.x+headW*.26,y:faceY-H*.035},{x:headP.x+headW*.34,y:faceY+H*.13},headW*.10,headW*.075,{base:'#e1e5e8',shadow:'#9eaab6',light:'#fff'});
    }
  }

  function render() {
    if (canvas.style.display === 'none') return;
    ctx.clearRect(0,0,width,height);
    actor.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const p = {
      chest:projectObject(joints.chest), pelvis:projectObject(joints.pelvis),
      shoulderL:projectObject(joints.shoulderL), shoulderR:projectObject(joints.shoulderR),
      hipL:projectObject(joints.hipL), hipR:projectObject(joints.hipR),
      kneeL:projectObject(joints.kneeL), kneeR:projectObject(joints.kneeR),
      elbowL:projectObject(joints.elbowL), elbowR:projectObject(joints.elbowR),
      handL:projectObject(joints.handL), handR:projectObject(joints.handR),
      footL:projectObject(joints.footL), footR:projectObject(joints.footR),
      head:projectObject(joints.head)
    };
    const topY=p.head.y- Math.max(8,Math.abs(p.chest.y-p.head.y)*.45);
    const bottomY=Math.max(p.footL.y,p.footR.y);
    const H=Math.max(80,bottomY-topY);
    const shoulderWidth=Math.max(8,Math.hypot(p.shoulderR.x-p.shoulderL.x,p.shoulderR.y-p.shoulderL.y));
    const shoulderMid=mix(p.shoulderL,p.shoulderR,.5);
    const headW=Math.max(H*.045,shoulderWidth*.43);
    const viewToCamera=new THREE.Vector3().subVectors(camera.position,actor.getWorldPosition(new THREE.Vector3())).normalize();
    const actorFront=new THREE.Vector3(0,0,-1).applyQuaternion(actor.getWorldQuaternion(Q)).normalize();
    const frontDot=actorFront.dot(viewToCamera);
    const frontFacing=frontDot>.25;
    const sideFacing=frontDot>=-.25 && frontDot<=.25;
    const backFacing=frontDot<-.25;

    // Cabelos posteriores ficam atrás dos membros e do tronco.
    drawHairBack(p.head,shoulderMid,H,headW,backFacing);

    // Partes móveis ordenadas pela profundidade da câmera: primeiro as mais distantes.
    const limbItems=[
      {z:(p.hipL.z+p.kneeL.z)*.5,fn:()=>capsule(p.hipL,p.kneeL,H*.047,H*.038)},
      {z:(p.kneeL.z+p.footL.z)*.5,fn:()=>capsule(p.kneeL,p.footL,H*.038,H*.026)},
      {z:(p.hipR.z+p.kneeR.z)*.5,fn:()=>capsule(p.hipR,p.kneeR,H*.047,H*.038)},
      {z:(p.kneeR.z+p.footR.z)*.5,fn:()=>capsule(p.kneeR,p.footR,H*.038,H*.026)},
      {z:(p.shoulderL.z+p.elbowL.z)*.5,fn:()=>capsule(p.shoulderL,p.elbowL,H*.040,H*.031)},
      {z:(p.elbowL.z+p.handL.z)*.5,fn:()=>capsule(p.elbowL,p.handL,H*.031,H*.024)},
      {z:(p.shoulderR.z+p.elbowR.z)*.5,fn:()=>capsule(p.shoulderR,p.elbowR,H*.040,H*.031)},
      {z:(p.elbowR.z+p.handR.z)*.5,fn:()=>capsule(p.elbowR,p.handR,H*.031,H*.024)}
    ];
    limbItems.sort((a,b)=>b.z-a.z);
    const torsoDepth=(p.chest.z+p.pelvis.z)*.5;
    limbItems.filter(item=>item.z>torsoDepth).forEach(item=>item.fn());

    // O tronco e o short cobrem apenas os segmentos que ficam atrás deles.
    drawTorso(p.shoulderL,p.shoulderR,p.hipL,p.hipR,H);
    drawShorts(p.hipL,p.hipR,p.kneeL,p.kneeR,H);
    limbItems.filter(item=>item.z<=torsoDepth).forEach(item=>item.fn());

    // Pés e mãos como volumes simples, acompanhando as articulações.
    capsule(p.footL,{x:p.footL.x+(p.footL.x-shoulderMid.x)*.22,y:p.footL.y+H*.012,z:p.footL.z},H*.026,H*.020,{base:'#ead6d2',shadow:'#b68e94',light:'#fff0e9'});
    capsule(p.footR,{x:p.footR.x+(p.footR.x-shoulderMid.x)*.22,y:p.footR.y+H*.012,z:p.footR.z},H*.026,H*.020,{base:'#ead6d2',shadow:'#b68e94',light:'#fff0e9'});
    ellipse(p.handL,H*.020,H*.025,'#e8d1cf');
    ellipse(p.handR,H*.020,H*.025,'#e8d1cf');
    drawHead(p.head,shoulderMid,H,shoulderWidth,frontFacing,sideFacing);
  }

  function setVisible(visible) {
    canvas.style.display = visible ? 'block' : 'none';
    rig.visible = !visible;
    if (visible) render();
  }
  return { render, resize, setVisible, canvas };
}
