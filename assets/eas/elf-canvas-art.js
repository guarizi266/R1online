// Eudora Online — articulated Canvas 2D elf renderer.
// Every body part is drawn from live projected rig joints; no reference pixels or pasted image parts.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mid=(a,b)=>({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5});
const point=(p,x,y)=>({x:p.x+x,y:p.y+y});
const INK="#38252b", SKIN="#e8d9d8", LIGHT="#fff7ef", MID="#d6c2c5", SHADE="#9b7b83";
const GREEN="#426b34", GREEN_L="#789653", GREEN_D="#203e25";
const HAIR="#e8e9e8", HAIR_L="#ffffff", HAIR_D="#9ca5aa";
function poly(ctx,pts,fill,stroke=INK,lw=2){ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.lineJoin="miter";ctx.stroke();}}
function ellipse(ctx,p,rx,ry,fill,stroke=INK,lw=2,rot=0){ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(1,rx),Math.max(1,ry),rot,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
function limb(ctx,a,b,w0,w1,kind="skin",highlight=true){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
 const bulge=Math.min(len*.16,Math.max(w0,w1)*.24);
 const p1=point(a,nx*w0*.5,ny*w0*.5),p2=point(b,nx*w1*.5,ny*w1*.5);
 const p3=point(b,-nx*w1*.5,-ny*w1*.5),p4=point(a,-nx*w0*.5,-ny*w0*.5);
 const fill=kind==="cloth"?GREEN:SKIN;
 ctx.beginPath();ctx.moveTo(p1.x,p1.y);
 ctx.quadraticCurveTo(mid(a,b).x+nx*(w0*.52+bulge),mid(a,b).y+ny*(w0*.52+bulge),p2.x,p2.y);
 ctx.lineTo(p3.x,p3.y);
 ctx.quadraticCurveTo(mid(a,b).x-nx*(w0*.52+bulge),mid(a,b).y-ny*(w0*.52+bulge),p4.x,p4.y);
 ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.4,Math.min(w0,w1)*.09);ctx.stroke();
 ctx.save();ctx.clip();
 // Three hard-edged planes: highlight, middle tone, and shadow.
 poly(ctx,[point(a,nx*w0*.24,ny*w0*.24),point(b,nx*w1*.20,ny*w1*.20),point(b,nx*w1*.02,ny*w1*.02),point(a,nx*w0*.04,ny*w0*.04)],kind==="cloth"?GREEN_L:LIGHT,null);
 poly(ctx,[point(a,-nx*w0*.43,-ny*w0*.43),point(b,-nx*w1*.43,-ny*w1*.43),point(b,-nx*w1*.18,-ny*w1*.18),point(a,-nx*w0*.18,-ny*w0*.18)],kind==="cloth"?GREEN_D:SHADE,null);
 ctx.restore();
}
function hairShape(ctx,pts,fill){poly(ctx,pts,fill,INK,1.8);}
export function drawElfCanvas(ctx,P,{front=true,scale=100}={}){
 if(!P||!P.head||!P.chest)return;
 const u=clamp(scale,25,500),s=n=>n*u;
 const shL=P.shoulderL,shR=P.shoulderR,hipL=P.hipL,hipR=P.hipR;
 const shoulderMid=mid(shL,shR),hipMid=mid(hipL,hipR),ch=P.chest,pe=P.pelvis,h=P.head;
 const limbs=[
  {a:hipR,b:P.kneeR,w0:s(.155),w1:s(.105),z:P.kneeR.z,kind:"leg"},
  {a:P.kneeR,b:P.footR,w0:s(.105),w1:s(.060),z:P.footR.z,kind:"leg"},
  {a:shR,b:P.elbowR,w0:s(.115),w1:s(.085),z:P.elbowR.z,kind:"arm"},
  {a:P.elbowR,b:P.handR,w0:s(.085),w1:s(.065),z:P.handR.z,kind:"arm"},
  {a:hipL,b:P.kneeL,w0:s(.155),w1:s(.105),z:P.kneeL.z,kind:"leg"},
  {a:P.kneeL,b:P.footL,w0:s(.105),w1:s(.060),z:P.footL.z,kind:"leg"},
  {a:shL,b:P.elbowL,w0:s(.115),w1:s(.085),z:P.elbowL.z,kind:"arm"},
  {a:P.elbowL,b:P.handL,w0:s(.085),w1:s(.065),z:P.handL.z,kind:"arm"}
 ].filter(x=>x.a&&x.b).sort((a,b)=>a.z-b.z);
 // Back hair hangs behind the shoulders.
 hairShape(ctx,[point(h,-s(.075),-s(.015)),point(h,-s(.13),s(.12)),point(h,-s(.105),s(.48)),point(h,-s(.035),s(.39)),point(h,s(.02),s(.10))],HAIR_D);
 hairShape(ctx,[point(h,s(.075),-s(.015)),point(h,s(.13),s(.12)),point(h,s(.105),s(.48)),point(h,s(.035),s(.39)),point(h,-s(.02),s(.10))],HAIR_D);
 // Draw rear limbs first, sorting by projected depth.
 for(const item of limbs)limb(ctx,item.a,item.b,item.w0,item.w1);
 // Feet and hands follow the moving endpoints.
 for(const key of ["footR","footL"]){const p=P[key];if(p){ellipse(ctx,point(p,0,s(.012)),s(.085),s(.040),SKIN,INK,1.8,-.12);}}
 for(const key of ["handR","handL"]){const p=P[key];if(p){ellipse(ctx,point(p,0,s(.018)),s(.055),s(.075),SKIN,INK,1.8);}}
 // Neck, broad shoulders, chest, tapered waist and abdomen.
 const torsoTop=point(shoulderMid,0,s(.02)),torsoBottom=point(hipMid,0,-s(.015));
 const torso=[
  point(shL,-s(.105),s(.025)),point(shoulderMid,-s(.17),-s(.005)),
  point(shR,s(.105),s(.025)),point(ch,s(.235),s(.10)),
  point(hipR,s(.125),s(.02)),point(hipMid,s(.105),s(.09)),
  point(hipL,-s(.125),s(.02)),point(ch,-s(.235),s(.10))
 ];
 poly(ctx,torso,SKIN,INK,Math.max(1.8,s(.012)));
 // Chest planes and separated abdominal muscle shapes.
 poly(ctx,[point(ch,-s(.225),s(.09)),point(shoulderMid,-s(.025),-s(.015)),point(ch,-s(.012),s(.18)),point(hipMid,-s(.02),-s(.04))],LIGHT,null);
 poly(ctx,[point(shoulderMid,s(.025),-s(.015)),point(ch,s(.225),s(.09)),point(hipMid,s(.02),-s(.04)),point(ch,s(.012),s(.18))],MID,null);
 for(let row=0;row<3;row++){
  const y=mix(ch.y+s(.19),pe.y-s(.07),row/3),w=s(.075-row*.008),hh=s(.045);
  ellipse(ctx,{x:ch.x-w*.72,y},w*.70,hh*.58,row===0?"#eadcda":"#d9c6c8",null,0);
  ellipse(ctx,{x:ch.x+w*.72,y},w*.70,hh*.58,row===0?"#d9c6c8":"#c6adb4",null,0);
 }
 poly(ctx,[point(ch,-s(.20),s(.20)),point(pe.x-s(.025),pe.y-s(.02)),point(pe.x-s(.10),pe.y-s(.02)),point(ch.x-s(.12),ch.y+s(.29))],SHADE,null);
 // Neck.
 limb(ctx,point(ch,0,s(.045)),point(h,0,s(.11)),s(.115),s(.105));
 // Green wrap shorts, with clear waistband and angular folds.
 const shortsTop=point(hipMid,0,s(.035)),shortsBottom=point(hipMid,0,s(.30));
 const shorts=[point(shortsTop,-s(.25),0),point(shortsTop,s(.25),0),point(shortsBottom,s(.29),s(.025)),point(shortsBottom,s(.06),s(.06)),point(shortsBottom,-s(.06),s(.06)),point(shortsBottom,-s(.29),s(.025))];
 poly(ctx,shorts,GREEN,INK,Math.max(1.8,s(.012)));
 poly(ctx,[point(shortsTop,-s(.25),0),point(shortsTop,s(.25),0),point(shortsTop,s(.24),s(.065)),point(shortsTop,-s(.24),s(.065))],GREEN_D,INK,1.2);
 poly(ctx,[point(shortsTop,-s(.04),s(.07)),point(shortsBottom,-s(.19),s(.02)),point(shortsBottom,-s(.04),s(.06))],GREEN_L,null);
 poly(ctx,[point(shortsTop,s(.04),s(.07)),point(shortsBottom,s(.19),s(.02)),point(shortsBottom,s(.04),s(.06))],GREEN_D,null);
 // Head and ears, sized in world units rather than arbitrary joint multipliers.
 const rx=s(.105),ry=s(.135);
 poly(ctx,[point(h,-rx*.58,-s(.005)),point(h,-s(.255),-s(.075)),point(h,-rx*.70,s(.055))],"#edc9c0",INK,1.6);
 poly(ctx,[point(h,rx*.58,-s(.005)),point(h,s(.255),-s(.075)),point(h,rx*.70,s(.055))],"#edc9c0",INK,1.6);
 ellipse(ctx,h,rx,ry,SKIN,INK,Math.max(1.8,s(.012)));
 poly(ctx,[point(h,-rx*.88,-s(.015)),point(h,-s(.012),-s(.055)),point(h,-s(.018),s(.12)),point(h,-rx*.62,s(.105))],LIGHT,null);
 poly(ctx,[point(h,s(.01),-s(.055)),point(h,rx*.88,-s(.015)),point(h,rx*.62,s(.105)),point(h,s(.018),s(.12))],MID,null);
 if(front){
  // Brows, eyes, nose and mouth are deliberately graphic, not photographic.
  poly(ctx,[point(h,-s(.075),-s(.005)),point(h,-s(.018),s(.005)),point(h,-s(.025),s(.018)),point(h,-s(.078),s(.012))],"#49363a",null);
  poly(ctx,[point(h,s(.018),s(.005)),point(h,s(.075),-s(.005)),point(h,s(.078),s(.012)),point(h,s(.025),s(.018))],"#49363a",null);
  ellipse(ctx,point(h,-s(.047),s(.006)),s(.009),s(.009),"#f3eee8",null,0);
  ellipse(ctx,point(h,s(.047),s(.006)),s(.009),s(.009),"#f3eee8",null,0);
  poly(ctx,[point(h,-s(.008),s(.025)),point(h,s(.008),s(.025)),point(h,0,s(.050))],"#b98d8d",null);
  poly(ctx,[point(h,-s(.030),s(.080)),point(h,0,s(.086)),point(h,s(.030),s(.080))],"#9e666e",null);
 }
 // Silver crown, fringe and two long front locks; hard planes give pixel-art facets.
 ellipse(ctx,point(h,0,-s(.075)),s(.125),s(.095),HAIR,INK,Math.max(1.5,s(.01)));
 poly(ctx,[point(h,-s(.115),-s(.075)),point(h,-s(.035),-s(.19)),point(h,s(.025),-s(.18)),point(h,s(.11),-s(.08)),point(h,s(.04),-s(.025)),point(h,-s(.02),-s(.085))],HAIR_L,INK,1.5);
 poly(ctx,[point(h,-s(.09),-s(.11)),point(h,-s(.025),-s(.17)),point(h,s(.005),-s(.045)),point(h,-s(.045),-s(.015))],HAIR_D,null);
 hairShape(ctx,[point(h,-s(.10),-s(.03)),point(h,-s(.12),s(.10)),point(h,-s(.09),s(.48)),point(h,-s(.045),s(.39)),point(h,-s(.035),s(.08))],HAIR);
 hairShape(ctx,[point(h,s(.10),-s(.03)),point(h,s(.12),s(.10)),point(h,s(.09),s(.48)),point(h,s(.045),s(.39)),point(h,s(.035),s(.08))],HAIR);
 poly(ctx,[point(h,-s(.075),s(.12)),point(h,-s(.045),s(.42)),point(h,-s(.06),s(.34))],HAIR_L,null);
 poly(ctx,[point(h,s(.075),s(.12)),point(h,s(.045),s(.42)),point(h,s(.06),s(.34))],HAIR_L,null);
 // Tie at the back of the hair.
 ellipse(ctx,point(h,0,s(.20)),s(.095),s(.025),"#69552e",INK,1.2);
}
function mix(a,b,t){return a+(b-a)*t;}
