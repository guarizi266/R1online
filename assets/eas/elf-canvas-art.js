// Eudora Online — procedural 2D pixel-art character renderer.
// Draws articulated volumes from projected 3D rig joints; no reference-image pixels are used.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;

function path(ctx,pts){ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.closePath();}
function polygon(ctx,pts,fill,stroke='#38252b',line=2){path(ctx,pts);ctx.fillStyle=fill;ctx.fill();ctx.lineJoin='miter';ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke();}
function ellipse(ctx,p,rx,ry,fill,stroke='#38252b',line=2,rot=0){ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(1,rx),Math.max(1,ry),rot,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke();}
function limb(ctx,a,b,widthA,widthB,kind,depth=0){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
 const wa=widthA/2,wb=widthB/2;
 const pts=[{x:a.x+nx*wa,y:a.y+ny*wa},{x:b.x+nx*wb,y:b.y+ny*wb},{x:b.x-nx*wb,y:b.y-ny*wb},{x:a.x-nx*wa,y:a.y-ny*wa}];
 const palette=kind==='cloth'?['#173b20','#416b32','#6f9148']:['#876f75','#d9c9ca','#fff3e9'];
 polygon(ctx,pts,palette[1],'#39272d',Math.max(1.5,widthA*.075));
 // Hard-edged shadow and highlight bands, clipped to the limb volume.
 ctx.save();path(ctx,pts);ctx.clip();
 const grad=ctx.createLinearGradient(a.x+nx*wa,a.y+ny*wa,a.x-nx*wa,a.y-ny*wa);
 grad.addColorStop(0,palette[2]);grad.addColorStop(.34,palette[1]);grad.addColorStop(1,palette[0]);
 ctx.fillStyle=grad;ctx.fillRect(Math.min(a.x,b.x)-widthA,Math.min(a.y,b.y)-widthA,widthA*2+len,widthA*2+len);
 ctx.fillStyle=kind==='cloth'?'#183b20':'#fff7ee';
 path(ctx,[{x:a.x+nx*wa*.66,y:a.y+ny*wa*.66},{x:b.x+nx*wb*.42,y:b.y+ny*wb*.42},{x:b.x+nx*wb*.10,y:b.y+ny*wb*.10},{x:a.x+nx*wa*.18,y:a.y+ny*wa*.18}]);ctx.fill();
 ctx.fillStyle=kind==='cloth'?'#254728':'#aa8e96';
 path(ctx,[{x:a.x-nx*wa*.82,y:a.y-ny*wa*.82},{x:b.x-nx*wb*.82,y:b.y-ny*wb*.82},{x:b.x-nx*wb*.28,y:b.y-ny*wb*.28},{x:a.x-nx*wa*.25,y:a.y-ny*wa*.25}]);ctx.fill();
 ctx.restore();
}
function band(ctx,pts,color){path(ctx,pts);ctx.fillStyle=color;ctx.fill();}
function hairLock(ctx,pts,fill='#e8e9e8'){polygon(ctx,pts,fill,'#51444a',1.7);}

export function drawElfCanvas(ctx,points,opts={}){
 const {front=true,scale=1}=opts;
 const P=points;
 const width=Math.max(.5,scale*.01);
 const skin='#e7d9d8',skinLight='#fff5eb',skinMid='#d5c0c4',skinShade='#9c7e86',ink='#39272d';
 const cloth='#365d2d',clothLight='#668447',clothShade='#203e25';
 const hair='#e5e7e7',hairLight='#fffefe',hairShade='#9da5aa';
 // painter ordering: far limbs, torso/shorts, near limbs, head and hair.
 const limbItems=[
  {a:P.hipR,b:P.kneeR,wa:Math.max(7,width*17),wb:Math.max(5,width*12),k:'skin',z:P.kneeR.z},
  {a:P.kneeR,b:P.footR,wa:Math.max(6,width*11),wb:Math.max(4,width*7),k:'skin',z:P.footR.z},
  {a:P.shoulderR,b:P.elbowR,wa:Math.max(7,width*13),wb:Math.max(6,width*10),k:'skin',z:P.elbowR.z},
  {a:P.elbowR,b:P.handR,wa:Math.max(6,width*10),wb:Math.max(4,width*7),k:'skin',z:P.handR.z},
  {a:P.hipL,b:P.kneeL,wa:Math.max(7,width*17),wb:Math.max(5,width*12),k:'skin',z:P.kneeL.z},
  {a:P.kneeL,b:P.footL,wa:Math.max(6,width*11),wb:Math.max(4,width*7),k:'skin',z:P.footL.z},
  {a:P.shoulderL,b:P.elbowL,wa:Math.max(7,width*13),wb:Math.max(6,width*10),k:'skin',z:P.elbowL.z},
  {a:P.elbowL,b:P.handL,wa:Math.max(6,width*10),wb:Math.max(4,width*7),k:'skin',z:P.handL.z}
 ].filter(s=>s.a&&s.b).sort((a,b)=>b.z-a.z);
 for(const s of limbItems)limb(ctx,s.a,s.b,s.wa,s.wb,'skin');
 // Hands and feet are separate rounded polygonal volumes.
 for(const key of ['handR','handL'])if(P[key])ellipse(ctx,P[key],width*4.4,width*6.2,skin,ink,1.7);
 for(const key of ['footR','footL'])if(P[key])ellipse(ctx,{x:P[key].x,y:P[key].y+width*2},width*5.5,width*3.1,skin,ink,1.5,-.12);
 // Anatomical torso silhouette: shoulders, waist and pelvis derived from the rig.
 const shL=P.shoulderL,shR=P.shoulderR,hipL=P.hipL,hipR=P.hipR,ch=P.chest,pe=P.pelvis;
 if(shL&&shR&&hipL&&hipR&&ch&&pe){
  const torso=[{x:shL.x-width*8,y:shL.y+width*1},{x:ch.x+width*8,y:ch.y-width*5},{x:shR.x+width*8,y:shR.y+width*1},{x:hipR.x+width*7,y:hipR.y+width*1},{x:pe.x+width*8,y:pe.y+width*7},{x:hipL.x-width*7,y:hipL.y+width*1},{x:pe.x-width*8,y:pe.y+width*7}];
  polygon(ctx,torso,skin,ink,width*0.22);
  // Broad hard-edged planes define chest, abdomen and obliques.
  band(ctx,[{x:shL.x+width*2,y:shL.y+width*5},{x:ch.x-width*2,y:ch.y+width*1},{x:ch.x-width*1,y:ch.y+width*17},{x:shL.x+width*7,y:shL.y+width*17}],skinLight);
  band(ctx,[{x:ch.x+width*2,y:ch.y+width*2},{x:shR.x-width*2,y:shR.y+width*5},{x:shR.x-width*7,y:shR.y+width*17},{x:ch.x+width*1,y:ch.y+width*17}],skinMid);
  band(ctx,[{x:ch.x-width*5,y:ch.y+width*16},{x:ch.x+width*5,y:ch.y+width*16},{x:pe.x+width*5,y:pe.y-width*1},{x:pe.x-width*5,y:pe.y-width*1}],skinShade);
  for(let i=0;i<3;i++){
   const y=mix(ch.y+width*19,pe.y-width*4,i/3);
   band(ctx,[{x:ch.x-width*(8-i),y},{x:ch.x-width*1,y:y+width*4},{x:ch.x-width*2,y:y+width*6},{x:ch.x-width*(10-i),y:y+width*3}],'#f5e9e6');
   band(ctx,[{x:ch.x+width*(8-i),y},{x:ch.x+width*1,y:y+width*4},{x:ch.x+width*2,y:y+width*6},{x:ch.x+width*(10-i),y:y+width*3}],'#c8afb5');
  }
  // Green wrap shorts with a dark waistband and folded triangular panels.
  const top=pe.y+width*4,bottom=top+width*27;
  const shorts=[{x:hipL.x-width*7,y:top},{x:hipR.x+width*7,y:top},{x:hipR.x+width*9,y:bottom},{x:pe.x+width*2,y:bottom+width*3},{x:pe.x-width*2,y:bottom+width*3},{x:hipL.x-width*9,y:bottom}];
  polygon(ctx,shorts,cloth,ink,width*.24);
  band(ctx,[{x:hipL.x-width*7,y:top},{x:hipR.x+width*7,y:top},{x:hipR.x+width*7,y:top+width*5},{x:hipL.x-width*7,y:top+width*5}],clothShade);
  band(ctx,[{x:pe.x,y:top+width*5},{x:hipL.x-width*5,y:top+width*10},{x:pe.x-width*2,y:bottom+width*2}],clothLight);
  band(ctx,[{x:pe.x,y:top+width*5},{x:hipR.x+width*5,y:top+width*10},{x:pe.x+width*2,y:bottom+width*2}],clothShade);
  band(ctx,[{x:pe.x-width*1,y:top+width*8},{x:pe.x+width*1,y:top+width*8},{x:pe.x+width*7,y:bottom+width*1},{x:pe.x-width*7,y:bottom+width*1}], '#456b35');
 }
 // Neck and head.
 if(P.head&&P.chest){
  const neckTop={x:P.head.x,y:P.head.y+width*10},neckBottom={x:P.chest.x,y:P.chest.y-width*2};
  limb(ctx,neckBottom,neckTop,width*9,width*7,'skin');
  const h=P.head,rx=width*10,ry=width*14;
  // Pointed elf ears change orientation naturally with the projected head direction.
  const dir=front?1:-1;
  polygon(ctx,[{x:h.x-dir*rx*.55,y:h.y-width*1},{x:h.x-dir*rx*1.85,y:h.y-width*ry*.32},{x:h.x-dir*rx*.72,y:h.y+width*ry*.20}], '#e9c9c1',ink,width*.18);
  polygon(ctx,[{x:h.x+dir*rx*.55,y:h.y-width*1},{x:h.x+dir*rx*1.85,y:h.y-width*ry*.32},{x:h.x+dir*rx*.72,y:h.y+width*ry*.20}], '#e9c9c1',ink,width*.18);
  ellipse(ctx,{x:h.x,y:h.y},rx,ry,skin,ink,width*.24);
  // Three hard planes on face; facial marks only on front-facing and three-quarter views.
  band(ctx,[{x:h.x-rx*.82,y:h.y-width*2},{x:h.x-width*1,y:h.y-width*4},{x:h.x-width*2,y:h.y+ry*.78},{x:h.x-rx*.55,y:h.y+ry*.55}],skinLight);
  band(ctx,[{x:h.x+width*1,y:h.y-width*4},{x:h.x+rx*.82,y:h.y-width*2},{x:h.x+rx*.55,y:h.y+ry*.55},{x:h.x+width*2,y:h.y+ry*.78}],skinMid);
  if(front){
   ellipse(ctx,{x:h.x-width*3.5,y:h.y-width*1},width*1.9,width*.75,'#49363a',null,0);
   ellipse(ctx,{x:h.x+width*3.5,y:h.y-width*1},width*1.9,width*.75,'#49363a',null,0);
   ellipse(ctx,{x:h.x-width*3.5,y:h.y-width*1},width*.55,width*.55,'#e9f0e8',null,0);
   ellipse(ctx,{x:h.x+width*3.5,y:h.y-width*1},width*.55,width*.55,'#e9f0e8',null,0);
   band(ctx,[{x:h.x-width*2,y:h.y+width*5},{x:h.x+width*2,y:h.y+width*5},{x:h.x,y:h.y+width*6}], '#a96f72');
  }
  // Long silver hair: rear curtain plus two front locks framing the face.
  hairLock(ctx,[{x:h.x-rx*.82,y:h.y-width*7},{x:h.x-rx*1.02,y:h.y+ry*.15},{x:h.x-rx*.78,y:h.y+ry*2.25},{x:h.x-rx*.34,y:h.y+ry*1.55},{x:h.x-rx*.42,y:h.y+width*2}],hairShade);
  hairLock(ctx,[{x:h.x+rx*.82,y:h.y-width*7},{x:h.x+rx*1.02,y:h.y+ry*.15},{x:h.x+rx*.78,y:h.y+ry*2.25},{x:h.x+rx*.34,y:h.y+ry*1.55},{x:h.x+rx*.42,y:h.y+width*2}],hairShade);
  ellipse(ctx,{x:h.x,y:h.y-ry*.58},rx*1.02,ry*.62,hair,ink,width*.22);
  band(ctx,[{x:h.x-rx*.72,y:h.y-ry*.63},{x:h.x-width*1,y:h.y-ry*1.03},{x:h.x+rx*.48,y:h.y-ry*.88},{x:h.x+width*1,y:h.y-ry*.35}],hairLight);
  hairLock(ctx,[{x:h.x-width*1,y:h.y-ry*.95},{x:h.x+rx*.78,y:h.y-ry*.68},{x:h.x+rx*.24,y:h.y-width*1},{x:h.x-width*2,y:h.y-width*2}],hairLight);
  hairLock(ctx,[{x:h.x-rx*.52,y:h.y-width*1},{x:h.x-rx*.95,y:h.y+ry*.05},{x:h.x-rx*.55,y:h.y+ry*1.9},{x:h.x-rx*.25,y:h.y+ry*1.55}],hair);
  hairLock(ctx,[{x:h.x+rx*.52,y:h.y-width*1},{x:h.x+rx*.95,y:h.y+ry*.05},{x:h.x+rx*.55,y:h.y+ry*1.9},{x:h.x+rx*.25,y:h.y+ry*1.55}],hair);
  // Fine angular highlight strokes keep the hair readable at small mobile sizes.
  ctx.strokeStyle=hairLight;ctx.lineWidth=Math.max(1,width*.55);ctx.beginPath();
  ctx.moveTo(h.x-width*1,h.y-ry*1.05);ctx.lineTo(h.x-rx*.45,h.y-ry*.5);ctx.lineTo(h.x-rx*.22,h.y+ry*.3);
  ctx.moveTo(h.x+width*1,h.y-ry*1.05);ctx.lineTo(h.x+rx*.45,h.y-ry*.5);ctx.lineTo(h.x+rx*.22,h.y+ry*.3);ctx.stroke();
 }
}
