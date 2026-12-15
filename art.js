/* Silver Christmas • artwork and articulated animation */
window.SilverArt = (function () {
'use strict';
const winter={wind:.52,gust:0,swing:0,gaze:0,snow:0,charge:0,sinceLight:100,lit:false};
function roundedBox(g,x,y,w,h,r) {
 if (g.roundRect) {g.roundRect(x,y,w,h,r);return;}
 r=Math.min(w/2,h/2,r);
 g.moveTo(x+r,y);
 g.arcTo(x+w,y,x+w,y+h,r);
 g.arcTo(x+w,y+h,x,y+h,r);
 g.arcTo(x,y+h,x,y,r);
 g.arcTo(x,y,x+w,y,r);
 g.closePath();
}


const {cos,sin,PI:pi,pow,sqrt,max,min,exp,abs}=Math;
const clamp=a=>max(0,min(1,a)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(a,b,x)=>smooth((x-a)/(b-a)),win=(a,b,c,d,x)=>ease(a,b,x)*(1-ease(c,d,x)),gauss=x=>exp(-x*x);
function generator(input){let i=input;return ()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296)}
function make(w,h,f){let c=document.createElement("canvas"); c.width=w; c.height=h; const g=c.getContext("2d");if(f)f(g);return c}
function sprite(g,asset,path,x,y,w,h){
  let c=make(w,h,s=>{s.translate(-x,-y);s.clip(new Path2D(path));s.drawImage(asset,0,0)});
  return (dx=0,dy=0)=>g.drawImage(c,x+dx,y+dy);
}
function grad(g,x,y,a,b,stops){let c=g.createLinearGradient(x,y,a,b);for(let i=0;i<stops.length;i++)c.addColorStop(i/(stops.length-1),stops[i]);return c}
function glint(color,feather=1,cross=false){
 const k=128;
 return make(k,k,c=>{
  c.translate(k/2,k/2);const g=c.createRadialGradient(0,0,0,0,0,64);
  for(let i=0;i<=36;i++){
    let s=i/36,v=feather==0?exp(-s*s*6):feather==1?.5*exp(-s*5.7)+.5*exp(-s*s*88):exp(-s*s*14);
    g.addColorStop(s,'rgba('+color+','+v*clamp((1-s)*4)+')');
  }
  c.fillStyle=g;c.fillRect(-64,-64,128,128);
  if(cross){c.globalCompositeOperation='lighter';for(let i=0;i<8;i++){
    let len=(i%2)?25:61;let m=c.createLinearGradient(0,0,len,0);m.addColorStop(0,'#ffffff');m.addColorStop(.35,'rgba(255,255,255,.40)');m.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=m;c.beginPath();c.moveTo(0,3.7);c.quadraticCurveTo(6,.75,len,0);c.quadraticCurveTo(6,-.75,0,-3.7);c.fill();c.rotate(pi/4)
  }}
 })
}
let soft=glint('211,227,255',0),pearl=glint('255,254,238',0),warm=glint('255,194,112'),ice=glint('165,206,255'),hot=glint('255,251,234',1,true),star=glint('223,237,255',1,true);
function mark(g,s,x,y,dx,a,dy=dx){if(a<.006||dx<=0||dy<=0)return;g.globalAlpha=min(1,a);g.drawImage(s,x-dx*.5,y-dy*.5,dx,dy)}
const point=(g,x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
const ellipse=(g,x,y,r,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,ry,0,0,pi*2);g.fill()};

const tau=2*pi;
const rhythm=t=>tau*t/30;
// Breeze, ice load and the travelling front of the lights are independent.
function breeze(t) {
  return winter.wind*(.46*sin(.87*t)+.33*sin(1.56*t-1)+.11*sin(2.78*t+1)+.33*sin(.39*t+2));
}
function light(y) {
  return ease(0,.23,winter.charge-.99*clamp((y-245)/1090));
}
const hotSpots=[[544,363],[552,405],[515,440],[574,468],[490,469],[512,516],[593,525],[542,553],[490,571],[459,593],[543,582],[581,590],[658,568],[511,617],[601,666],[471,698],[547,676],[425,688],[661,685],[696,746],[582,727],[479,744],[448,770],[441,821],[515,791],[570,821],[683,786],[620,742],[754,770],[414,866],[358,842],[335,924],[374,929],[432,910],[488,884],[554,872],[583,915],[646,902],[685,861],[747,940],[817,896],[283,867],[397,972],[297,1012],[455,1032],[540,1015],[614,974],[675,1022],[734,1066],[758,1094],[653,1100],[835,1086],[245,1053],[315,1110],[400,1041],[367,1089],[491,1098],[526,1043],[285,1167],[239,1213],[321,1206],[379,1177],[484,1150],[594,1148],[663,1164],[732,1154],[765,1184],[846,1142],[891,1186],[217,1255],[263,1260],[457,1246],[652,1278],[743,1256],[819,1211],[910,1267],[720,1217],[600,1254],[511,1285],[391,1266],[565,440],[527,477],[609,510],[436,563],[622,633],[502,673],[584,689],[440,736],[530,775],[347,713],[660,809],[478,869],[763,894],[578,938],[330,989],[836,1013],[591,1111],[686,1095],[474,1175],[422,1183],[672,1214],[162,1262],[196,1162],[592,1281],[349,1235]];
const boughs=[
 [495,461,430,441, 'M505 426L503 476L455 507L410 508L410 425Z',[[435,450,501,8],[447,451,490,5]]],
 [588,469,649,472,'M575 435L686 435L687 547L630 535L627 504L597 487Z',[[648,480,532,8],[638,479,517,5]]],
 [478,559,355,560,'M485 546L453 535L333 530L328 677L394 673L398 628L413 626L425 588L472 581Z',[[362,561,631,9],[375,558,618,6],[388,560,668,10],[406,577,624,6]]],
 [621,566,715,558,'M618 555L678 528L743 529L739 660L676 660L674 603L643 590L618 587Z',[[710,572,641,9],[697,566,620,6],[681,575,643,6]]],
 [411,703,300,700,'M419 692L371 664L332 662L275 677L271 821L334 818L347 740L381 715L398 721Z',[[302,705,742,6],[319,709,808,10],[328,702,754,4],[339,720,776,6]]],
 [670,716,786,718,'M665 706L747 676L808 679L807 823L769 848L752 851L746 824L738 745L674 739Z',[[783,725,808,9],[771,718,773,7],[757,727,845,8]]],
 [389,853,223,868,'M391 852L321 813L201 824L201 1005L270 1002L286 966L309 886L353 886L382 876Z',[[239,868,956,8],[257,875,993,11],[276,876,958,8]]],
 [722,898,883,920,'M708 875L778 851L917 872L910 1041L829 1066L809 997L793 984L785 929L719 916Z',[[862,923,1027,10],[852,909,980,5],[839,911,1054,9],[819,931,1001,6]]],
 [300,1023,143,1067,'M313 1009L277 984L98 1022L103 1203L189 1184L211 1121L262 1077L302 1053Z',[[158,1069,1188,12],[175,1077,1147,6]]],
 [796,1100,944,1133,'M794 1060L892 1050L973 1120L967 1246L893 1225L871 1173L867 1136L797 1116Z',[[935,1135,1204,6],[916,1125,1226,9],[896,1128,1191,6]]]
];
function assembleTree(art){
 let rnd=generator(636);
 const pivotBranches=boughs.map(([ox,oy,tx,ty,path,pendants],i)=>{
   const p=new Path2D(path);
   const coords=path.match(/\d+/g).map(Number);
   const xs=coords.filter((_,i)=>i%2===0),ys=coords.filter((_,i)=>i%2===1);
   const x0=min(...xs),y0=min(...ys),x1=max(...xs),y1=max(...ys);
   let img=make(x1-x0+2,y1-y0+2,g=>{
     g.translate(-x0,-y0);g.clip(p);g.drawImage(art,0,196);g.globalCompositeOperation='destination-in';
     let m=g.createLinearGradient(ox,0,ox+(tx-ox)*.55,0);m.addColorStop(0,'#0000');m.addColorStop(1,'#000');g.fillStyle=m;g.fillRect(x0,y0,x1-x0+1,y1-y0+1);
   });
   return (g,t)=>{
     let c=winter.snow,b=breeze(t-i*.068),s=tx<ox?-1:1;
     let a=(.012*b+.0037*sin(rhythm(t)*11+i*2.3)+s*c*.021);
     g.save();g.translate(ox,oy);g.rotate(a);g.translate(-ox,-oy);g.drawImage(img,x0,y0);
     let j=0;
     for(let [x,y,end,w] of pendants){
       const drift=winter.swing*ease(435,960,y)*(.086+.00048*(end-y));
       let sway=-.034*breeze(t-.21-.09*i)+.011*sin(rhythm(t)*14+i*1.7+j*.95)-a-drift;
       g.save();g.translate(x,y);g.rotate(sway);
       g.drawImage(art,x-w,y-196,w*2,end-y+4,-w,0,w*2,end-y+4);
       let shine=pow(.5+.5*cos(rhythm(t)*(6+i%4)+i*1.7+j*4),12)*light(end,t);
       g.globalCompositeOperation='lighter';mark(g,star,-1,end-y-7,16+19*shine,.7*shine);
       g.restore();j++;
     }
     g.restore();
   };
 });
 const points=hotSpots.map(([x,y],i)=>({x,y,z:.43+.61*rnd(),phase:rnd()*tau,f:Math.floor(3+4*rnd()),ice:rnd()>.54,accent:rnd()>.76}));
 function shimmer(g,t){
    let p=rhythm(t);g.save();g.globalCompositeOperation='lighter';
    for(let {x,y,z,phase,f,ice:cool,accent} of points) {
       let k=light(y,t),pulse=winter.lit*gauss((winter.charge-.115-.99*clamp((y-245)/1090))/.084);
       if(k+pulse<.01)continue;
       let brightness=k*(.76+.21*cos(p*f+phase)+.07*cos(p*13+phase*6));
       let twinkle=pow(.5+.5*sin(p*(f+4)+phase*2),15);
       let peak=accent?1:.26;
       let a=z*(brightness+pulse*.62);
       mark(g,cool?ice:warm,x,y,(49+41*z)*z,a*(cool?.43:.68));
       mark(g,pearl,x,y,11*z+4,a*1.34);
       mark(g,cool?star:hot,x,y,(19+twinkle*51*peak+pulse*19)*z,(pulse*.32+.19+twinkle*peak)*a);
    }
    for(let [x,w] of [[157,6],[198,8],[338,6],[412,12],[570,10],[588,6],[680,6],[695,10],[752,7],[837,6],[857,7]]){
      let a=light(1310,t)*(.36+.12*sin(p*4+x));mark(g,pearl,x,1367,3*w,a,217);
      mark(g,warm,x,1346,7*w,a*.7,176);
    }g.restore()
 }
 return function drawTree(g,t){
   let p=rhythm(t);
   // Leave out the old raster emblem entirely. Attach the new roundel to the fir.
   g.drawImage(art,0,145,1086,1107,0,341,1086,1107);
   // Feather the cut at the very top, preserving the snowy leader below it.
   g.fillStyle=grad(g,0,340,0,349,['#000','#0005','#0000']);
   g.fillRect(0,340,1086,10);
   g.fillStyle=grad(g,540.7,0,547.3,0,['#49515a','#d5dfe8','#fff','#808a93','#c6d0d7']);
   g.fillRect(540.7,331,6.6,13);
   for(let b of pivotBranches)b(g,t);
   g.save();let dim=g.createLinearGradient(0,202,0,1448);dim.addColorStop(0,"rgba(0,0,0,0)");
   for(let i=1;i<=34;i++){let v=i/34,y=202+1246*v;dim.addColorStop(v,'rgba(0,0,0,'+((.41-.382*light(y,t))*ease(190,310,y))+')')}
   g.fillStyle=dim;g.fillRect(0,202,1086,1246);g.restore();
   shimmer(g,t);
   let hue=gauss((winter.sinceLight-.19)/.31),halo=light(294,t);
   g.save();g.globalCompositeOperation='lighter';
   mark(g,ice,544,284,217,.075*halo+.19*hue);
   mark(g,soft,544,284,149,.13*hue);
   mark(g,star,544,234.5,62+hue*62,.39+.12*sin(p*5)+hue*.34);
   mark(g,soft,544,234.5,86+hue*159,.46*hue+.16*halo,5);
   mark(g,star,544,333.5,28,.37*halo);
   let orbit=ease(0,1.22,winter.sinceLight);
   for(let i=0;i<2;i++){
     let q=orbit*2*pi;
     let a=sin(q)*49.5*(i?-1:1),b=-cos(q)*49.5;
     let level=sin(orbit*pi);
     mark(g,star,544+a,284+b,28+27*level,.68*level);
   }
   
   let move=winter.lit ? (winter.charge-.11)*1090+245 : -10;
   if(move<1520 && move>255 && winter.charge<1.22)mark(g,pearl,541,move,119+(move-200)*.97,.14*win(255,400,1160,1440,move),281);
   g.restore();
 }
}

const tHit=10.55,tOpen=19.35;
const rad=pi/180;
// The moving figure, the two stationary boxes and their reflection share
// the same coordinate system, including the space on either side of the fir.
const stageX=-550,stageY=160,stageW=1900,stageH=720;
const floorDrop=x=>8*ease(16,78,abs(x));
// Each limb rotates about a joint in the original illustration's coordinate space.
function assembleFigure(texture) {
 const art=make(420,820,c=>c.drawImage(texture,0,300));

 const c=make(stageW,stageH),g=c.getContext('2d');g.translate(-stageX,-stageY);
 const part=(...args)=>sprite(g,art,...args);
 const leg=part('M303 609L330 609L329 688L326 694L327 754Q337 766 326 779L305 779Q295 771 303 757L304 697L302 692Z',294,604,47,178);
 function base() {
   g.fillStyle=grad(g,265,0,405,0,['#060608','#302d2d','#080808','#020203','#18181a','#050507']);
   g.beginPath();roundedBox(g,265,787,140,19,7);g.fill();
   ellipse(g,335,803,68,6,'#09090a');ellipse(g,335,787,70,8,'#6e6664');
   ellipse(g,335,786,68,7,grad(g,267,0,402,0,['#141212','#f4e8dc','#706967','#2f2523','#ded5d3','#725d52','#100d0d']));
   ellipse(g,335,786,66,5.6,'#150f10');
   ellipse(g,327,794,42,.65,'rgba(238,227,215,.7)');
   g.fillStyle='#999494';g.fillRect(278,795,1.4,9);g.fillRect(396,793,1,8)
 }
 const coat=part('M295 499Q334 485 375 499L375 551L370 576L376 625L349 626L338 605L326 626L294 625L301 576L295 548Z',290,482,96,146);

 const head=part('M289 340Q332 324 379 340L373 425Q381 425 378 434L373 435Q395 442 397 470L399 490L389 494L377 500L369 493L302 493L292 500L275 490L271 495Q267 453 295 435Q284 432 295 424Z',260,321,144,184)
 const eye=part('M296 440Q331 416 369 441L368 475Q361 498 352 495L346 507H323L320 493Q301 499 295 475Z',291,424,86,87)
 const moustache=part('M321 492H348Q361 526 336 565Q316 542 321 492Z',310,488,50,83)
 // A turned guard has a round shako, a carved head and an oval jacket.
 // Project each decoration onto its own surface. Keep the silhouettes
 // independent of the angle, including the silver rings and belt.
 const views=new Map();
 function turnView(turn) {
   const key=Math.round(turn*24);
   if (views.has(key)) return views.get(key);
   const a=key/24,side=Math.sign(a),amount=abs(a);
   const jacketAngle=a*.94,headAngle=a*1.01;
   const faceX=335+sin(headAngle)*5;
   const projected=(radius,angle,front)=>335+radius*sin(angle+Math.asin(front/radius));
   function wrap(ctx,cx,radius,angle,top,bottom,sourceRadius,start,end) {
     for(let x=Math.floor(cx-radius);x<cx+radius;x++){
       const normal=Math.asin(max(-1,min(1,(x+.5-cx)/radius)));
       const theta=normal-angle;
       if (abs(theta)>=pi/2) continue;
       const sx=335+sourceRadius*sin(theta);
       if (sx<start || sx>end) continue;
       ctx.globalAlpha=ease(0,5,min(sx-start,end-sx));
       ctx.drawImage(art,sx-.5,top,1,bottom-top,x,top,1,bottom-top);
     }
     ctx.globalAlpha=1;
   }
   const jacket=make(120,155,h=>{
     h.translate(-275,-481);
     const profile=new Path2D('M291 505Q297 489 335 489Q373 489 379 505L377 542L372 573L379 623Q338 633 291 623L298 573L293 542Z');
     h.clip(profile);
     h.fillStyle=grad(h,291,0,379,0,['#1b0409','#540b17','#841e2b','#5f1221','#31060d','#240409','#4a0c16','#180306']);
     h.fillRect(289,488,92,145);
     h.fillStyle=grad(h,0,486,0,628,['#100206c9','#14050817','#08000466','#42071011','#1b030798']);
     h.fillRect(289,488,92,145);
     const silver=grad(h,292,0,378,0,['#594449','#ece2db','#a99892','#fff6df','#a4908c','#eee5d9','#604e49']);
     h.fillStyle=silver;
     ellipse(h,335,495,45,5.5,silver);
     h.fillStyle='#43101a';h.fillRect(289,498,92,5);
     const trim=grad(h,0,498,0,503,['#b9aaa1','#fffbeb','#534343']);
     h.fillStyle=trim;h.fillRect(292,500,87,3);
     h.lineWidth=2;
     h.strokeStyle=silver;
     h.beginPath();h.moveTo(290,621);h.quadraticCurveTo(330,632,380,621);h.stroke();
     for (const y of [513,528,543,557]) {
       const r=44-(y-510)*.11;
       const left=max(-pi/2,jacketAngle-.79),right=min(pi/2,jacketAngle+.79);
       h.beginPath();
       for(let j=0;j<=12;j++) {
         const q=left+(right-left)*j/12;
         h.lineTo(335+r*sin(q),y+3.8*cos(q));
       }
       h.stroke();
       for (const q of [jacketAngle-.79,jacketAngle+.79]) if(abs(q)<pi/2) {
         ellipse(h,335+r*sin(q),y+3.8*cos(q),2.7*cos(q)+.85,3.3,silver);
         ellipse(h,335+r*sin(q),y+3.8*cos(q),1.55*cos(q)+.5,1.9,'#4b1d1f');
       }
     }
     const seam=projected(42,jacketAngle,0);
     h.fillStyle='#160e0d';h.beginPath();h.moveTo(seam,586);
     h.lineTo(seam+12,628);h.lineTo(seam-12,628);h.closePath();h.fill();h.stroke();
     h.fillStyle=grad(h,296,0,375,0,['#060506','#291e1c','#504848','#141113','#040407','#262023']);
     h.beginPath();h.moveTo(294,566);h.quadraticCurveTo(335,572,376,566);
     h.lineTo(376,581);h.quadraticCurveTo(335,587,294,581);h.fill();
     const buckle=projected(38,jacketAngle,0),width=19*cos(jacketAngle);
     h.fillStyle=silver;h.fillRect(buckle-width/2,566, width,18);
     h.fillStyle='#211918';h.fillRect(buckle-width/2+2.6,569,width-5.2,12);
     h.fillStyle=silver;h.fillRect(buckle-1,570,1.4,8);
     // The near sleeve casts a soft contact shadow on the tunic.
     const shoulder=335-side*55*cos(jacketAngle);
     h.fillStyle=grad(h,shoulder-23,0,shoulder+23,0,['#0000','#0a0405b5','#0000']);
     h.fillRect(shoulder-23,501,46,115);
   });
   const portrait=make(156,249,h=>{
     h.translate(-257,-320);
     const hat=new Path2D('M291 348Q332 339 378 348L373 416Q336 411 296 416Z');
     h.save();h.clip(hat);
     h.fillStyle=grad(h,291,0,378,0,['#080808','#343537','#161617','#070606','#110e0f','#080708','#262528','#030305']);
     h.fillRect(289,338,92,84);
     h.globalCompositeOperation='lighten';
     wrap(h,335,43,headAngle,352,411,43,311,359);
     h.restore();
     h.save();
     h.beginPath();h.moveTo(294,436);h.quadraticCurveTo(335,431,376,436);
     h.lineTo(385,497);h.lineTo(286,497);h.closePath();h.clip();
     h.fillStyle=grad(h,283,0,385,0,['#665d56','#cfc8c1','#f0eadf','#b9aea5','#dfd9cf','#62564f']);
     h.fillRect(283,430,104,72);
     h.save();
     h.beginPath();h.ellipse(faceX,460,40,39,0,0,tau);h.clip();
     h.fillStyle=grad(h,faceX-40,0,faceX+40,0,['#705343','#bc886a','#ebc6a5','#eac5aa','#9a7059']);
     h.fillRect(289,432,92,69);
     wrap(h,faceX,40,headAngle,435,495,39,298,372);
     h.fillStyle=grad(h,faceX-40,0,faceX+40,0,['#33150988','#ae562400','#fff6de17','#35120500','#441d0da1']);
     h.fillRect(289,432,92,69);
     h.fillStyle=grad(h,0,434,0,449,['#130a09b8','#180c0800']);
     h.fillRect(289,434,92,17);
     h.restore();
     // Turn the silver side curls into the space left behind the cheek.
     const lockWidth=7+31*amount;
     h.save();h.translate(335-side*46,435);h.scale(side,1);
     for(let j=0;j<54;j++) {
       const z=j/53, end=60+4*sin(j*.9);
       h.beginPath();h.moveTo(8+z*lockWidth*.68,0);
       h.quadraticCurveTo(-9+z*lockWidth*1.1,end*.33,z*lockWidth-10+sin(1.4*j)*2,end);
       h.lineWidth=2;
       h.strokeStyle=['#a8a098','#d5cdc4','#e2dbd4','#bcb4ab','#f2eae1'][j%5];
       h.stroke();
     }
     const ear=2+lockWidth*.82;
     ellipse(h,ear,27,6*amount,9*amount,
       grad(h,ear-6,21,ear+6,33,['#784634','#edc09c','#995b40']));
     h.restore();h.restore();
     const nose=faceX+sin(headAngle)*40;
     h.save();h.translate(nose,457);h.scale(side,1);
     h.globalAlpha=amount;
     h.fillStyle=grad(h,1,1,7,17,['#dda97e','#ffe6cb','#d4a27d','#764731']);
     h.beginPath();h.moveTo(-2,-1);h.bezierCurveTo(6,0,3+10*amount,6,6+10*amount,10);
     h.quadraticCurveTo(9+9*amount,17,-3,15);h.fill();
     h.restore();
     // The beard lies in front of the turned collar, below the wooden jaw.
     const chin=335+43*sin(headAngle);
     h.save();h.translate(chin,492);h.rotate(-headAngle*.07);
     h.beginPath();h.moveTo(-10,-6);h.lineTo(10,-6);h.lineTo(11,7);
     h.quadraticCurveTo(23,37,0,71);h.quadraticCurveTo(-22,38,-11,7);h.clip();
     h.drawImage(art,315,486,40,79,-20,-6,40,79);h.restore();
   });
   const view={jacket,portrait};
   views.set(key,view);
   return view;
 }
 const blackGift=part('M9 639L51 630C-7 611 51 552 96 610L110 610C148 551 224 604 159 630L212 643L218 674L213 776L132 789L30 791L10 779Z M88 620 Q55 598 39 597Q14 630 88 620Z M113 620Q180 637 172 599Q159 589 113 620Z',3,569,218,230)
 const smallGift=part('M125 724L261 724L264 789L249 796L155 798L125 788Z',122,713,145,91)
 const lid=part('M123 718L158 711C120 697 159 658 193 685L200 685C241 661 268 699 234 711L263 718L263 734L155 737L123 732Z M153 694Q145 713 181 705Q170 679 153 694Z M211 705Q238 713 242 692Q232 680 211 705Z',119,665,155,80)
 const giftShadow=make(282,231,k=>{
    let shine=grad(k,126,620-570,213,620-570,['#282529','#19171a','#201e20','#39383d']);
    k.fillStyle=shine;k.fillRect(135,101,78,112);
    // Continue the material of the vertical ribbon without a second baked-in bow.
    k.drawImage(art,133,649,78,25,133,79,78,135);
    k.fillStyle=grad(k,99,0,132,0,['#9f9c97','#c0bdb9','#bcb8b5','#b3b0ae','#aaa7a4','#c1bdb8']);k.fillRect(99,87,33,127);
    let silk=generator(56);
    for(let i=0;i<2450;i++){k.fillStyle=silk()>.5?'#fff3':'#0002';k.fillRect(99+silk()*32,87+silk()*126,.92,.95);}
    k.fillStyle=grad(k,0,94,0,216,['#0000','#0002','#0007']);k.fillRect(99,94,113,120);
    k.globalCompositeOperation='destination-in';
    k.fillStyle=grad(k,0,79,0,131,['#0000','#000','#000']);k.fillRect(0,0,282,231);
 });
 const snow=generator(106);
 let salt=Array.from({length:120},()=>[snow()*2-1,snow(),snow(),snow()]);
 function mound(x,y,w,d,z,pers=0){
  if(z<.025)return;
  g.save();g.translate(x,y);let q=d*z;
  g.globalAlpha=clamp(z*5);
  let color=grad(g,0,-q,0,2,['#f7fcff','#e3ebf6','#9ca8bb']);
  g.fillStyle=color;g.beginPath();g.moveTo(-w,0);
  for(let i=-w;i<=w;i+=1.5){let v=i/w;let r=-q*pow(max(0,1-v*v),.38)*(1+.083*sin(i*.31)+.051*cos(i*.9));g.lineTo(i,r+pers*v*v)}
  g.lineTo(w,1+pers);g.quadraticCurveTo(0,2.8-pers,-w,1+pers);g.fill();
  for(let i=0;i<min(120,w*3);i++){let [v,j,b,s]=salt[i];let py=-q*pow(max(0,1-v*v),.34)*(.2+.85*j)+pers*v*v;
   point(g,v*w,py,.54+b*1.22,s>.45?'rgba(250,253,255,.94)':'rgba(198,216,232,.77)')}
  g.restore()
 }
 function sleeve(x,y,len,w,rot,hand){
  g.save();g.translate(x,y);g.rotate(rot*rad);
  g.fillStyle=grad(g,-w*.5,0,w*.5,0,['#28060a','#721a25','#53131d','#25060b','#45171c']);
  g.beginPath();roundedBox(g,-w/2,-w*.47,w,len+w*.8,w*.48);g.fill();
  g.fillStyle=grad(g,-w*.5,0,w*.5,0,['#898178','#fff8eb','#aca297','#595154','#f2e4cf']);
  if(hand){
    g.fillRect(-w/2-1,len-16,w+2,19);
    for(let i=0;i<5;i++){g.fillStyle='rgba(36,24,26,.59)';g.fillRect(-w/2-1,len-16+4*i,w+2,1)}
    var gl=g.createRadialGradient(-4,len+8,1,0,len+12,17);
    gl.addColorStop(0,'#ffe9d9');gl.addColorStop(.64,'#c69e81');gl.addColorStop(1,'#704d39');
    ellipse(g,0,len+13,12.2,14,gl);
  }
  g.restore();
 }
 function arm(s,angle,bend,frost,rotation=0){
  const depth=-s*sin(rotation);
  const x=335+s*57*cos(rotation),y=514+depth*3;
  g.save();g.translate(x,y);g.rotate(angle*rad);
  g.scale(1+.09*depth+.03*abs(rotation),1+.11*ease(30,114,angle)+.035*depth);
  sleeve(0,0,48,26,0,false);sleeve(0,47,48,25,bend,true);
  g.rotate(-angle*.67*rad);
  let silver=grad(g,-18,0,18,0,['#605654','#edeae3','#ada79f','#776f68','#eee8df']);
  g.fillStyle=silver;g.beginPath();roundedBox(g,-16.5,-17,33,14,6);g.fill();
  for(let k=-15;k<=16;k+=3.1){g.fillStyle='#dad2c9';g.fillRect(k,-7,1.8,20);g.fillStyle='#766663';g.fillRect(k+1.8,-7,.8,16)}
  g.fillStyle=silver;g.fillRect(-17,-12,34,3);mound(0,-17,16,8,frost,2);
  g.restore()
 }
 function foot(s,a,up){
  g.save();g.translate(335+s*19,622-up);g.rotate(a*rad);g.scale(-s,1);g.translate(-316,-622);leg();g.restore()
 }
 // Fit the painted thigh and shin between the hip, knee and ankle. The
 // sole rotates separately so a planted boot stays flat on the floor.
 function section(s,top,bottom,x,y,endX,endY) {
   g.save();
   g.translate(x,y);
   g.rotate(Math.atan2(x-endX,endY-y));
   g.scale(-s,Math.hypot(endX-x,endY-y)/(bottom-top));
   g.translate(-316,-top);
   g.beginPath();g.rect(292,top-2,48,bottom-top+4);g.clip();leg();
   g.restore();
 }
 function walkingLeg(s,route,x,bob,n,phase,turn) {
   const {from,stride,count,direction}=route;
   const moving=s===(n%2?-direction:direction);
   const start=moving?max(0,n-1):n;
   const end=moving?min(n+1,count-1):n;
   const place=i=>from+stride*i+s*(i===0||i===count-1?19:8);
   const p=moving?ease(.04,.94,phase):0;
   const lift=sin(pi*p);
   const sole=place(start)+(place(end)-place(start))*p;
   const ax=335+sole-x, ay=755+floorDrop(sole)-floorDrop(x)-bob-25*lift;
   const hx=335+s*(19-11*turn), hy=622;
   const dx=ax-hx, dy=ay-hy, distance=Math.hypot(dx,dy);
   const flex=direction*sqrt(max(0,67*67-distance*distance*.25))/distance;
   const kx=hx+dx*.5+dy*flex, ky=hy+dy*.5-dx*flex;
   section(s,620,691,hx,hy-2,kx,ky);
   section(s,691,755,kx,ky,ax,ay);
   g.save();g.translate(ax,ay);g.rotate(-direction*lift*.14);
   if (turn>0) {
     g.save();g.scale(direction,1);
     const length=15+16*turn;
     const leather=grad(g,0,6,0,24,['#121116','#363333','#171517','#020204','#0a090a']);
     ellipse(g,length-14,15,15,9,leather);
     ellipse(g,length-11,11,8,1.5,'#e1d7c580');
     g.fillStyle='#100e11';roundedSole(g,length);
     g.restore();
   }
   g.scale(-s,1);
   g.translate(-316,-755);g.beginPath();g.rect(292,752,48,31);g.clip();leg();g.restore();
 }
 function roundedSole(ctx,end){
   ctx.beginPath();roundedBox(ctx,-13,20,13+end,4,2);ctx.fill();
 }
 const dust=Array.from({length:170},(_,i)=>({s:(snow()-.5)*2,r:1.3+snow()*3,del:snow()*.12,vx:45+snow()*129,vy:18+snow()*141,fade:.42+snow()*.7}));
 function poof(t,x,y,span,polarity=0){
    for(let j=0;j<dust.length;j++){
      let a=dust[j],dt=t-a.del;if(dt<0||dt>a.fade)continue;
      let dx=(a.s+polarity)*a.vx*dt;
      mark(g,soft,x+a.s*span+dx,y-a.vy*dt+400*dt*dt,a.r*2.35,.86*(1-smooth(dt/a.fade)));
    }
    g.globalAlpha=1;
 }
 function draw(time, action, frost, gestureTime, offset, route, motion=1) {
   const t=action==="snow"?min(time,15.7):time;
   const u=gestureTime;
   // Interpolate the joints to their neutral angles, not the rendered frames.
   const wave=action==='wave'?motion*win(0,.48,1.89,2.39,u):0;
   const cup=action==='heart'?motion*win(0,.43,.69,1.08,u):0;
   const send=action==='heart'?motion*win(.69,1.16,2.87,3.65,u):0;
   const scoop=action==='toss'?motion*win(0,.24,.28,.55,u):0;
   const toss=action==='toss'?motion*win(.24,.59,.92,1.46,u):0;
   const drowse=action==='nap'?motion*win(.18,1.58,5.66,6.28,u):0;
   const nod=drowse*(.87+.13*cos(4*u))+.21*drowse*gauss((u-3.94)/.24);
   const wakeUp=action==='nap'?motion*gauss((u-5.98)/.14):0;
   const watching=action==='watch'?motion*win(0,.92,3.55,4.67,u):0;
   const inward=offset<0?1:-1;
   g.clearRect(stageX,stageY,stageW,stageH);
   const salute=motion*win(1.46,1.98,3.15,3.86,t),impact=t-tHit;
   const flinch=gauss((impact-.12)/.16), glance=win(10.89,11.3,11.92,12.33,t);
   const shiver=sin((t-12.28)*20)*win(12.15,12.45,12.9,13.13,t);
   const shake=sin((t-12.34)*13.4)*win(12.24,12.5,13.06,13.2,t);
   let x=offset,bob=0,step=0,upA=0,upB=0;
   let turn=0,n=0,phase=0,swing=0;
   if (route) {
     const q=clamp((u-.28)/(route.pace*route.count))*route.count;
     n=min(route.count-1,Math.floor(q));
     phase=q-n;
     turn=win(0,.29,route.duration-.29,route.duration,u);
     const weight=turn*ease(0,.65,q)*ease(route.count,route.count-.65,q);
     bob=weight*(2.9*cos(tau*phase)+1.6);
     swing=-weight*cos(q*pi);
   }
   function walk(start,end,n,dist,sign=1){
     let s=clamp((time-start)/(end-start))*n;
     let f=s-Math.floor(s),l=sin(f*pi),p=sin(s*pi);
     x+=dist*(Math.floor(s)+smooth(f))/n;
     step+=sign*p;bob-=6*l*l;
     upA+=max(0,p)*21;upB+=max(0,-p)*21
   }
   walk(5.7,6.91,4,0);
   if (action === 'snow') {
     walk(13.28,14.4,2,126);
     walk(15.7,16.9,2,-126,-1);
   } else if (action === 'gift') {
     walk(17.45,18.55,2,-59,-1);
     walk(24.06,25.22,2,59);
   }
   let inspect=win(4.91,5.5,6.93,7.43,t),fix=win(14.45,14.91,15.18,15.68,t);
   let bend=win(18.63,19.22,19.56,20.14,t),shine=win(19.7,20.42,22.87,23.61,t);
   let peek=motion*win(7.65,7.99,8.23,8.83,t), armLift=salute+.95*fix;
   let yaw=-.45*inspect+.5*glance+.33*win(13,13.34,14.12,14.57,t)-.52*win(17.34,17.95,23.92,24.46,t);
   let lean=step*2.6+2.2*shiver-14*bend+3*shine;
   let tilt=shake*9+7*peek-11*glance-7*inspect+8*fix-7*shine;
   let cap=frost, snowCoat=frost*.88;
   let drop=flinch*15+5*shiver+38*bend;
   yaw+=.18*wave;
   tilt+=winter.gaze*4.6+wave*(6+3*sin(8*u))-6*send-4*toss;
   lean-=5*wave;
   drop+=scoop*24+cup*9;
   const facing=route?route.direction*turn:0;
   const view=turn>.02?turnView(facing):null;
   const rotateIn=ease(.02,.39,turn);
   yaw+=inward*.45*watching;
   lean+=facing*1.25+nod*4-1.6*wakeUp;
   tilt+=inward*7*watching+nod*10-4*wakeUp;
   drop+=nod*22-6*wakeUp;
   ellipse(g,335+x,798,79,10,'rgba(0,0,0,.68)');
   base();
   g.save();g.translate(x,bob+9+floorDrop(x));
   if (route) {
     walkingLeg(route.direction,route,x,bob,n,phase,turn);
     walkingLeg(-route.direction,route,x,bob,n,phase,turn);
   }
   g.translate(335,617);g.scale(1-abs(yaw)*.18,1);g.translate(-335,-617);
   if (!route) {
     foot(-1,6.4*step+2*flinch,upA);foot(1,-6.4*step-2*flinch,upB);
   }
   g.translate(335,621);g.rotate(lean*rad);g.scale(1,1-drop/200);g.translate(-335,-621);
   const shift=yaw*27;
   function walkingArm(s) {
     arm(s,s*23*swing-2*facing,-10*facing,snowCoat,.92*facing);
   }
   if (route) walkingArm(route.direction);
   if (rotateIn<1) {
     g.save();g.translate(shift*.2,0);coat();g.restore();
   }
   if (view) {
     g.save();g.globalAlpha=rotateIn;g.drawImage(view.jacket,275,481);g.restore();
   }
   // Only the neck and face turn with the breeze. Both boots stay planted.
   g.save();g.translate(335+4*winter.gaze,490+flinch*9-glance*6-shine*7+8*nod-6*watching);g.rotate(tilt*rad);
   g.scale(1-.065*abs(winter.gaze),1);
   g.translate(-335,-490);head();
   if (rotateIn<1) {
     yaw+=.65*winter.gaze;
     g.save();
     g.beginPath();g.moveTo(298,435);g.lineTo(371,435);g.quadraticCurveTo(386,482,362,492);g.lineTo(309,492);g.quadraticCurveTo(288,481,298,435);g.clip();
     g.fillStyle=grad(g,294,0,378,0,['#a18977','#eed0b9','#e8d0bc','#e7cbb4','#dfbfaa','#816555']);g.fillRect(291,434,90,60);
     g.translate(yaw*10+shake*1.9+peek*2,1+flinch*2-(glance+shine)*2-4*watching+5*nod);g.translate(335,463);g.scale(1.045,1);g.translate(-335,-463);eye();
     if (drowse>.32) {
       g.globalAlpha=ease(.32,.73,drowse);
       for (const ex of [315,355]) {
         ellipse(g,ex,455,9,8,ex<335?'#e7c5a9':'#dab295');
         g.strokeStyle='#3c221c';g.lineWidth=2.3;
         g.beginPath();g.moveTo(ex-6,455);g.quadraticCurveTo(ex,461,ex+6,455);g.stroke();
       }
     }
     g.restore();
     g.save();g.translate(yaw*10+shake*2+peek*2,flinch*1-(glance+shine)*2);moustache();g.restore();
   }
   if (view) {
     g.save();g.globalAlpha=rotateIn;g.drawImage(view.portrait,257,320);g.restore();
   }
   mound(333,334,44,20,cap,6);mound(334,423,39,6,.85*cap,3);
   g.restore();
   // Fold the hands together at the chest, then sweep the wrists upward.
   const spread=20*cup+88*send+112*toss+15*scoop+16*drowse;
   const elbow=-111*cup+29*send+25*toss-37*scoop-105*drowse;
   const left=()=>arm(-1,123*armLift+7*fix+step*10+flinch*23+14*glance+7*shiver+11*bend+spread,99*armLift+16*fix+6*step+12*glance+12*bend+elbow,snowCoat*(1-armLift));
   const armMatrix=g.getTransform ? g.getTransform() : null;
   if (route) {
     walkingArm(-route.direction);
   } else {
     left();
     arm(1,step*10-flinch*21-12*glance-9*shiver-7*bend-spread-79*wave,
         5*step-10*glance-elbow-(84+30*sin(11*u))*wave,snowCoat);
   }
   g.restore();
   poof(t-10.58,335+offset,350,35);poof(t-12.45,343+offset,342,47,.25);
   poof(t-12.63,278+offset,515,10,-.9);poof(t-12.69,392+offset,516,10,.9);
   // Soft shadow and two silk-wrapped boxes. The foreground lid swings out on its hinge.
   blackGift();g.drawImage(giftShadow,0,570);
   if(bend>.004 && armMatrix){g.save();g.globalAlpha=ease(0,.36,bend);g.setTransform(armMatrix.a,armMatrix.b,armMatrix.c,armMatrix.d,armMatrix.e,armMatrix.f);left();g.restore();}
   smallGift();let open=win(tOpen,20.1,22.92,23.7,t);
   if(open>.001){
      ellipse(g,196,722,68,9,'#382829');ellipse(g,196,718,65,9,'#fff0c7');
      g.save();g.globalCompositeOperation='lighter';
      mark(g,warm,195,699,253,open,165);mark(g,pearl,195,712,136,open,38);g.restore();
   }
   g.save();g.translate(127,724);g.rotate(-open*1.31);g.translate(-127,-724);lid();g.restore();
   c.stepOffset=x;
   return c;
 }
 return draw;
}

const crystal=make(64,64,g=>{
  let r=g.createRadialGradient(30,30,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#f7fcff');r.addColorStop(.45,'#e8f2ffd4');r.addColorStop(.72,'#d2e2f54d');r.addColorStop(1,'#bbcef100');g.fillStyle=r;g.fillRect(0,0,64,64)
});
function makeEffects(){
 const rnd=generator(331);
 let spill=Array.from({length:76},(_,i)=>{
   let x=(rnd()-.5)*48,z=(rnd()-.5)*32,f=rnd()*2*pi;
   return {x,z,f,r:(1.4+rnd()*5.1),d:rnd()*.13-0.07,spin:(rnd()-.5)*19};
 });
 let fire=Array.from({length:231},(_,i)=>{
   let r=rnd(),a=rnd()*tau;
   return {time:rnd()*3.0,offset:rnd()*68-34,speed:115+rnd()*390,theta:a,v:(rnd()-.57)*276,k:rnd()*5,r:.64+4.3*pow(r,3),life:1.1+rnd()*1.16,rare:i%14===0};
 });
 let snowOnRug=Array.from({length:340},(_,i)=>[rnd()*816-94,790+81*rnd(),rnd(),rnd()]);
 return function effects(g,t,front,offset){
   g.save();
   if(!front){
      let a=winter.snow;
      for(let [x,y,k,r] of snowOnRug){
       g.globalAlpha=.57*clamp(4*(a-r));if(g.globalAlpha>.01)ellipse(g,x,y,k*1.65,.4+.45*k,'#f7fdff');
      }
      g.globalCompositeOperation='lighter';
      let open=win(19.39,20.01,22.99,23.66,t);
      mark(g,warm,187,620,540,open*.56);mark(g,pearl,205,801,197,open*.55,10);
      mark(g,warm,182,844,167,open*.68,246);
      mark(g,warm,193,722,147,open*.94,100);
   }else{
      g.globalCompositeOperation='lighter';
      mark(g,star,335+offset,390,108,.97*gauss((t-5.32)/.19));
      mark(g,hot,196,697,119,.97*gauss((t-17.50)/.21));
      let cue=ease(19.04,19.52,t);
      let cueX=217-19*cue, cueY=620+77*cue;
      let spark=win(18.86,19.18,19.53,19.89,t);
      mark(g,hot,cueX,cueY,44+23*spark,.89*spark);
      mark(g,warm,cueX,cueY,105,.71*spark);
      mark(g,hot,196,697,115,.77*gauss((t-19.53)/.25));
      mark(g,warm,195,690,247,.28*win(19.4,19.94,22.89,23.55,t));
      mark(g,warm,252,502,363,.23*win(19.4,19.94,22.89,23.58,t));
      mark(g,pearl,196,715,137,.75*win(19.44,19.94,22.83,23.41,t),35);
      for(let {time,offset,speed,theta,v,k,r,life,rare} of fire){
         let dt=t-time-19.55,u=dt/life;
         if(u<=0||u>=1)continue;
         let opacity=win(0,.09,.58,1,u)*(.71+.29*sin(theta+dt*5.91));
         let x=191+offset*(1-u)+v*(1-exp(-dt*1.05))+20*dt*sin(theta+dt*2);
         let y=718-speed*dt*.85+56*dt*dt;
         let amp=.74*opacity*ease(719,694,y)*ease(6,70,y);
         if(amp<=.009)continue;
         mark(g,k<2?pearl:warm,x,y,4.2*r,amp*.65);
         mark(g,crystal,x,y,1.7*r,amp*1.37);
         if(rare)mark(g,hot,x,y,27+19*sin(theta+dt*7),amp*1.5);
      }
      if(t>9.37&&t<10.7){
        let u=(t-9.78)/.77;
        for(let {x,z,f,r,d,spin} of spill){
          let v=u+d;
          if(v<0||v>1.04)continue;
          let px=offset+309+30*v+x*(1-.35*v)+spin*v+6*sin(f+v*5);
          let py=(24+314*v*v)+z+v*spin;
          let alpha=win(0,.23,.95,1.05,v);
          mark(g,crystal,px,py,r*1.64,.67*alpha,r*2.04);
        }
      }
   }
   g.restore();
 }
}

function makeGestures() {
  const rand=generator(2543);
  const gold=glint('255,169,72',0);
  const shade=make(128,128,g=>{
    const fade=g.createRadialGradient(64,64,0,64,64,64);
    fade.addColorStop(0,'#070403');
    fade.addColorStop(.5,'rgba(7,4,3,.86)');
    fade.addColorStop(1,'rgba(7,4,3,0)');
    g.fillStyle=fade;
    g.fillRect(0,0,128,128);
  });
  const spray=Array.from({length:78},(_,i)=>({
    side:i%2?1:-1, delay:rand()*.18, vx:rand()*310-165,
    vy:380+rand()*440, size:4+rand()*10, phase:rand()*tau
  }));
  // Two trails from the nutcracker's palms meet above his hat. Each
  // point follows a fixed trajectory, including during a paused frame.
  const sparks=Array.from({length:128},(_,i)=>{
    const side=i%2?1:-1, a=pi*(i>>1)/64;
    return {side,x:side*148*pow(sin(a),3),
      y:-9*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),
      delay:rand()*.31,phase:rand()*tau,r:5+8*rand(),
      vx:rand()*185-92,vy:20+rand()*160};
  });
  function heart(g,t,motion) {
    const gather=motion*win(.16,.54,.7,1.02,t);
    mark(g,warm,335,560,207,.89*gather);
    mark(g,hot,335,560,118,.98*gather);
    const beat=1+.087*gauss((t-2.26)/.13)+.048*gauss((t-2.6)/.129);
    const rise=112-23*ease(1.22,3.53,t);
    const hold=motion*win(1.26,2.04,3.19,3.86,t);
    g.globalCompositeOperation='source-over';
    mark(g,shade,335,rise,668,(.44+.33*light(1110))*hold,605);
    g.globalCompositeOperation='lighter';
    mark(g,warm,335,rise,470,.38*hold,355);
    for (let i=0;i<sparks.length;i++) {
      const s=sparks[i], life=t-.57-s.delay;
      if (life<=0) continue;
      const v=ease(0,1.15,life), drift=max(0,t-3.11-s.delay);
      const alpha=motion*ease(0,.13,life)*(1-ease(.04,1.08,drift));
      const x=335+s.x*v*beat+s.side*135*sin(pi*v)+drift*s.vx;
      const y=558+(rise+s.y*beat-558)*v-drift*s.vy+drift*drift*105;
      const glow=.73+.27*cos(s.phase+t*6);
      mark(g,gold,x,y,s.r*3.75,alpha*.54*glow);
      mark(g,pearl,x,y,s.r*1.41,alpha*glow);
      if (i%11===0) mark(g,hot,x,y,61,alpha*glow*glow*.93);
    }
  }
  function snowToss(g,t,motion) {
    for (const s of spray) {
      const dt=t-.46-s.delay;
      if (dt<0) continue;
      const x=335+s.side*(142+s.vx*dt)+dt*18*winter.wind;
      const y=466-s.vy*dt+362*dt*dt;
      const opacity=motion*win(0,.09,1.45,2.46,dt)*ease(789,627,y);
      if (opacity<=0) continue;
      mark(g,crystal,x,y,s.size*1.65,opacity*(.72+.25*sin(s.phase+7*t)));
      if (s.size>12) mark(g,star,x,y,36,.79*opacity);
    }
  }
  return (g,mode,t,motion)=>{
    if (mode!=='heart' && mode!=='toss') return;
    g.save();
    g.globalCompositeOperation='lighter';
    if (mode==='heart') heart(g,t,motion);
    else snowToss(g,t,motion);
    g.restore();
  };
}

// Warm and cool flecks at different depths. The same crosswind moves the
// bough tips and their pendants, with a short lag for the hanging crystals.
function makeSnow() {
  const rand = Math.random;
  const drifts = Array.from({length:630}, () => {
    const depth = Math.pow(rand(),1.6);
    return {
      x:rand(), y:rand(), depth, weight:rand(),
      opacity:.55+rand()*.43, wave:rand()*tau, speed:.45+rand()*.45,
      size:(.83+rand()*.68)*(1.14+depth*depth*3.2)
    };
  });
  return function snowfall(g,time,dt,width,height,level,clock,front) {
    level=max(level,.145*abs(winter.gust));
    if (level < .001) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const gust = breeze(time-.35);
    const density = min(.57,level*min(1.05,.74+width/height*.35));
    const unit = min(width,height*.89)/934;
    for (let flake of drifts) {
      let d=flake.depth;
      if ((d>.62)!==front) continue;
      flake.y += (0.039+.114*d)*dt*flake.speed*1.6;
      if (flake.y>1.03) {
        flake.y=-.03;
        flake.x=Math.random();
      }
      if (flake.weight>density+.075) continue;
      // Advect each flake so it keeps its new position after the gust.
      const travel=winter.gust*dt*min(1,height/width)*(.075+.22*d)*ease(.12,.68,flake.y);
      flake.x=(flake.x+travel+1)%1;
      const wobble=sin(flake.wave+time*flake.speed);
      let x=flake.x+.012*wobble+d*.031*gust;
      x=(x+1)%1*width;
      const y=flake.y*height;
      const keepClear=clamp(Math.hypot((x-clock.x)/clock.w,(y-clock.y)/clock.h));
      const a=ease(flake.weight-.074,flake.weight+.022,density)*ease(0,.085,level);
      const opacity=a*flake.opacity*(.84+.16*wobble)*win(0,.07,.88,.96,flake.y)*(.028+.972*keepClear*keepClear);
      const blurred=d>.939;
      const size=max(1.40,flake.size*unit*(blurred?3.41:1.63));
      mark(g,blurred||d<.24?soft:crystal,x,y,size,opacity*(blurred?.38:d>.32?.85:.62),size*(blurred?1:1.15));
    }
    g.restore();
  };
}

function create(tree,figure) {
  const paintTree=assembleTree(tree);
  const pose=assembleFigure(figure);
  const effects=makeEffects();
  const gestures=makeGestures();
  const snow=makeSnow();
  const reflection=make(stageW,150), mirror=reflection.getContext('2d');
  const glass=grad(mirror,0,0,0,150,['#000b','#0005','#0002','#0000']);
  let lastPose,actor;
  return function draw(g, layout, state) {
    const {w,h,x,y,scale,clock,k,px,py}=layout;
    const {time,dt,mode,poseTime,frost,offset,gait}=state;
    g.fillStyle='#000';
    g.fillRect(0,0,w,h);
    g.save();
    g.translate(x,y);
    g.scale(scale,scale);
    paintTree(g,time);
    // Taper the reflection before the artwork ends on extra-tall displays.
    if (y+1448*scale<h+1) {
      g.fillStyle=grad(g,0,1365,0,1447,['#0000','#0004','#000b','#000']);
      g.fillRect(0,1365,1086,84);
    }
    g.restore();
    snow(g,time,dt,w,h,state.level,clock,false);
    // Keep the figure's shoulders, coat, arms, boots and hat on their own
    // joints. Idle poses are cached to keep the cost low on small screens.
    // The new gestures each have a local clock. Keep them out of the
    // original shared timeline so they never trigger unrelated cues.
    const local=mode==='heart'||mode==='wave'||mode==='toss'||mode==='left'||mode==='right'||
      mode==='walk'||mode==='watch'||mode==='nap';
    const cue=local?0:poseTime;
    const key=mode==='rest'?Math.round(frost*60):null;
    if(key===null||lastPose!==key) {
      actor=pose(cue,mode,frost,local?poseTime:0,offset,gait,state.motion);
      lastPose=key;
      mirror.clearRect(0,0,stageW,150);
      mirror.save();
      mirror.scale(1,-.81);
      mirror.drawImage(actor,0,stageY-799);
      mirror.restore();
      mirror.save();
      mirror.globalCompositeOperation='destination-in';
      mirror.fillStyle=glass;
      mirror.fillRect(0,0,stageW,150);
      mirror.restore();
    }
    g.save();
    g.translate(px,py);
    g.scale(k,k);
    g.translate(-335,-795);
    g.save();
    g.globalAlpha=.58;
    g.drawImage(reflection,stageX,798);
    g.restore();
    ellipse(g,161,797,201,9,'rgba(0,0,0,.43)');
    ellipse(g,335,805,85,10,'rgba(0,0,0,.62)');
    effects(g,cue,false,offset);
    g.drawImage(actor,stageX,stageY);
    effects(g,cue,true,offset);
    if (local) {
      g.save();g.translate(offset,floorDrop(offset));gestures(g,mode,poseTime,state.motion);g.restore();
    }
    if(state.touchAge<.6) {
      g.globalCompositeOperation='lighter';
      const shine=1-ease(.04,.59,state.touchAge);
      if(state.touch==='soldier') mark(g,star,335+actor.stepOffset,390,128,shine*.97);
      if(state.touch==='gifts') mark(g,hot,196,697,146,shine*.96);
    }
    g.restore();
    snow(g,time,dt,w,h,state.level,clock,true);
    return actor.stepOffset;
  };
}
return {create,winter};
})();
