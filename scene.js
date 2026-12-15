/* The local clock, changing seasons of snow and touch choreography. */
(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const scene = byId('night'), clock = byId('clock'), emblem = byId('emblem');
  const soldier = byId('soldier'), gifts = byId('gifts'), notice = byId('notice');
  const tree = byId('fir'), figure = byId('figure'), canvas = byId('painting');
  const pen = canvas.getContext('2d', {alpha:false});
  const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
  const {min, max, abs, random} = Math;
  const between = (a,b) => a+(b-a)*random();
  const smooth = x => x*x*(3-2*x);
  const weekdays = 'SUN MON TUE WED THU FRI SAT'.split(' ');
  const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
  const pad = n => (n<10?'0':'') + n;
  let timer, sunset, announceTimer, cursorTimer, chime;
  let layout, paint, lastOffset, paused = reduced.matches, visibleClock = true;
  let request = 0, last = 0, due = 0, frameMs = 1000/24;
  let lag = 0;
  const state = {
    time:0, dt:0, level:.11, frost:0, mode:'rest', poseTime:0, touch:'', touchAge:60,
    offset:0, gait:null, motion:1
  };
  const winter = window.SilverArt && window.SilverArt.winter;

  function updateClock() {
    clearTimeout(timer);
    const date = new Date(), mm = pad(date.getMinutes());
    const hhmm = pad(date.getHours())+':'+mm;
    const calendar = [weekdays[date.getDay()], pad(date.getDate()), months[date.getMonth()]].join(' ');
    byId('digits').textContent = hhmm;
    byId('day').textContent = calendar;
    byId('local').dateTime = [date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('-')+'T'+hhmm;
    clock.setAttribute('aria-label', visibleClock ? hhmm+' '+calendar+' · Hide clock' : 'Show clock');
    if (!document.hidden) timer = setTimeout(updateClock,60030-date.getSeconds()*1000-date.getMilliseconds());
  }

  function message(text) {
    clearTimeout(announceTimer);
    notice.textContent = text;
    notice.classList.add('raised');
    announceTimer = setTimeout(()=>notice.classList.remove('raised'),2200);
  }

  function setBox(el,x,y,w,h) {
    el.style.left = x+'px';
    el.style.top = y+'px';
    if (w) el.style.width = w+'px';
    if (h) el.style.height = h+'px';
  }
  // The gift stays put. The guard's hit area follows him, including when
  // he passes behind the boxes, which are in front of him in the DOM.
  function placeFigure(offset) {
    if (offset===lastOffset) return;
    lastOffset=offset;
    const {px,py,k,w,h}=layout;
    const tap=min(62,h*.145,w*.16);
    const boundary=px-max(tap*.34,70*k);
    const boxWidth=max(tap,boundary-px+379*k);
    const guardWidth=max(tap,220*k);
    const center=px+offset*k;
    const ground=min(h-h*.045,py+max(tap*.12,32*k));
    const boxHeight=max(tap,ground-py+262*k);
    const guardHeight=max(tap,ground-py+498*k);
    setBox(gifts,boundary-boxWidth/2,ground-boxHeight/2,boxWidth,boxHeight);
    setBox(soldier,center,ground-guardHeight/2,guardWidth,guardHeight);
  }

  // Use the browser's content rectangle, not the physical panel resolution.
  // On a portrait centre display the system controls can make the window
  // almost square. Keep one centreline even as those controls appear.
  const badge=byId('badge');
  const viewport=window.visualViewport;
  let measureRequest=0, pixelBudget=1540000;
  function measure() {
    measureRequest=0;
    const unzoomed=viewport && Math.abs(viewport.scale-1)<.02;
    if (unzoomed) {
      scene.style.width=Math.round(viewport.width)+'px';
      scene.style.height=Math.round(viewport.height)+'px';
      scene.style.left=Math.round(viewport.offsetLeft)+'px';
      scene.style.top=Math.round(viewport.offsetTop)+'px';
    }
    const w=scene.clientWidth, h=scene.clientHeight;
    if (!w||!h) return;
    const safe=window.getComputedStyle ? window.getComputedStyle(scene) : {};
    const inset=side=>parseFloat(safe['padding'+side])||0;
    const left=inset('Left'), top=inset('Top');
    const width=w-left-inset('Right'), height=h-top-inset('Bottom');
    if (width<1 || height<1) return;
    const dpr=window.devicePixelRatio||1;
    const density=min(2.5,dpr,Math.sqrt(pixelBudget/(w*h)));
    const short=height<560;
    const upper=short?.239:.216;
    const base=.901;
    const span=(base-upper)*height;
    const scale=min(width/956,span/(1331-284));
    const extra=max(0,span-(1331-284)*scale);
    const cx=left+width*.5;
    const cy=top+height*(short?.098:.088)+extra*.183;
    const font=min(width*.159,height*.083);
    const starY=top+height*upper+extra*.58;
    const x=cx-544*scale, y=starY-284*scale;
    const k=scale*(scale<.43?.493:.465);
    layout={w,h,x,y,scale,k,px:x+493*scale,py:y+1331*scale,
      clock:{x:cx,y:cy,w:font*2.16,h:font*1.12}};
    const pixelsW=Math.round(w*density), pixelsH=Math.round(h*density);
    if (canvas.width!==pixelsW || canvas.height!==pixelsH) {
      canvas.width=pixelsW;
      canvas.height=pixelsH;
    }
    pen.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    pen.imageSmoothingEnabled=true;
    pen.imageSmoothingQuality='low';
    setBox(clock,cx,cy);
    clock.style.fontSize=font+'px';
    // A square vector sits above the adaptive-resolution animation. Lowering
    // the snow resolution never reduces the definition of the dial or star.
    const diameter=Math.round(99*scale*dpr)/dpr;
    const hit=min(height*.142,max(62,diameter*1.59));
    setBox(emblem,cx,starY,hit,hit);
    badge.style.width=badge.style.height=diameter+'px';
    scene.classList.add('fitted');
    lastOffset=null;
    placeFigure(0);
    tree.style.width=1086*scale+'px';
    tree.style.height=1252*scale+'px';
    tree.style.left=x+543*scale+'px';
    tree.style.top=y+196*scale+'px';
    tree.style.bottom='auto';
    renderStill();
  }

  function fitWindow() {
    if (!measureRequest) measureRequest=requestAnimationFrame(measure);
  }

  // Weather has memory. Its strength and crosswind drift slowly toward the next front.
  // A clear interval is always followed by some snow. There is no storm state.
  let weatherStart=0, weatherEnd=12, weatherFrom=.11, weatherTo=between(.34,.47);
  let windFrom=.42, windTo=between(.6,.91);
  let swingSpeed=0, initialGaze=0;
  let nextIdle=between(7,11), nextShake=between(32,54);
  const swipeSide=mode=>mode==='left'?-1:mode==='right'?1:0;
  function crosswind(dt) {
    const side=swipeSide(state.mode);
    if (!side && abs(winter.gust)+abs(winter.swing)+abs(swingSpeed)<.001) {
      winter.gust=winter.swing=swingSpeed=0;
      return;
    }
    const elapsed=state.time-actionStarted;
    if (side) {
      const turn=smooth(min(1,elapsed/.36));
      const relax=smooth(min(1,max(0,(elapsed-1.05)/.92)));
      winter.gaze=(initialGaze+(side-initialGaze)*turn)*(1-relax);
    }
    // Let a new swipe redirect the existing breeze. The crystals trail
    // the snow, then swing freely until their motion dies away.
    const target=side*(1-smooth(min(1,max(0,(elapsed-.32)/.78))));
    winter.gust+=(target-winter.gust)*(1-Math.exp(-dt*7));
    for (let left=dt;left>0;left-=1/60) {
      const h=min(left,1/60);
      swingSpeed+=(48*(winter.gust-winter.swing)-5.8*swingSpeed)*h;
      winter.swing+=swingSpeed*h;
    }
  }
  function changeWeather(t) {
    const roll=random();
    weatherStart=t;
    weatherEnd=t+between(17,39);
    weatherFrom=weatherTo;
    windFrom=windTo;
    if (weatherFrom>.44) weatherTo=between(.02,.19);
    else if (roll<.20 && weatherFrom>.09) weatherTo=0;
    else if (roll<.56) weatherTo=between(.11,.25);
    else weatherTo=between(.31,.59);
    windTo=between(.16,.32)+weatherTo*1.28;
  }
  function atmosphere(dt) {
    const t=state.time;
    if (t>=weatherEnd) changeWeather(t);
    const transition=smooth(min(1,(t-weatherStart)/min(12,weatherEnd-weatherStart)));
    state.level=weatherFrom+(weatherTo-weatherFrom)*transition;
    winter.wind=windFrom+(windTo-windFrom)*transition;
    crosswind(dt);
    winter.snow=max(0,min(1,winter.snow+dt*(state.level*.068-.005)));
    state.frost=max(0,min(.88,state.frost+dt*(state.level*.076-.003)));
    if (state.mode!=='rest' || queued || pendingTap || (origin && origin.toy)) return;
    if (state.frost>.44 && t>nextShake && state.level>.1) {
      begin('snow');
    } else if (t>nextIdle) {
      wander();
    }
  }

  // The figure uses a separate cue sheet, never a repeating movie timeline.
  const clips={
    salute:[1.42,3.89,2.42],
    march:[4.9,7.47,5.94],
    peek:[7.62,8.85,8.13],
    snow:[9.66,16.96,11.4],
    gift:[17.34,25.25,21],
    wave:[0,2.45,1.19],
    left:[0,2.05,.72],
    right:[0,2.05,.72],
    toss:[0,3.2,1.21],
    heart:[0,4.65,2.41],
    nap:[0,6.45,3.4],
    watch:[0,4.9,2.4]
  };
  const taps=['wave','salute','march','peek'];
  let actionStarted=0, startFrost=0, tapIndex=0;
  let lastBreak='', visits=0, pendingTap=0;
  // A single pending intention replaces older input. Never restart the
  // visible clip on repeated taps or blend two copies of the figure.
  let queued='', settle=null, rate=1, readyAt=0;
  function play(action) {
    if (action==='gift') walkTo(0,'gift');
    else if (action==='walk') wander();
    else begin(action);
  }
  function command(action) {
    if (paused) {
      if (state.mode===action && action==='gift') rest();
      else play(action);
      return;
    }
    const mode=state.mode;
    if (mode==='rest' && state.time>=readyAt) {
      queued='';
      play(action);
      return;
    }
    if (mode==='walk' && state.gait.arrival==='gift' && action==='gift') {
      queued='';
      return;
    }
    if (action===mode && mode!=='walk' && !settle) {
      queued='';
      return;
    }
    queued=action;
    if (mode==='rest' || settle) return;
    if (mode==='walk') {
      const path=state.gait;
      if (action==='gift' && path.to===0) {
        path.arrival='gift';
        queued='';
        return;
      }
      // Keep the current support and landing points. Shorten the trip at
      // a future footfall, leaving room to put both feet down and turn.
      const q=max(0,(state.poseTime-.28)/path.pace);
      let count=min(path.count,Math.floor(q+.78)+2);
      const target=n=>path.from+path.stride*(n-1);
      while(count<path.count && target(count)<-66 && target(count)>-392) count++;
      if (count<path.count) {
        path.arrival='watch';
        path.count=count;
        path.to=target(count);
        path.duration=.56+count*path.pace;
      }
    } else if (mode!=='gift' && mode!=='snow' && mode!=='march') {
      // Free upper-body gestures can lower their arms and return the
      // head to centre while the underlying animation loses momentum.
      settle={start:state.time,duration:(mode==='heart'||mode==='salute') ? .48 : .36};
    }
  }
  function finishAction() {
    rest();
    readyAt=state.time+.075;
  }
  function walkTo(destination,arrival) {
    const travel=destination-state.offset;
    if (paused || abs(travel)<12) {
      state.offset=destination;
      begin(arrival);
      return 0;
    }
    // The first and final steps cover half a stride each.
    const count=max(2,Math.round(abs(travel)/70)+1);
    const pace=between(.32,.39);
    const duration=.56+count*pace;
    state.gait={from:state.offset,to:destination,count,pace,duration,arrival,
      stride:travel/(count-1),direction:Math.sign(travel)};
    state.mode='walk';
    state.poseTime=0;
    winter.gaze=0;
    actionStarted=state.time;
    return duration;
  }
  function wander() {
    if (paused) { begin('watch');return; }
    const x=state.offset;
    let to;
    if (abs(x)<160) to=random()<.4?-between(548,647):between(322,651);
    else if (x>0 && x<420 && random()<.45) to=between(591,660);
    else to=0;
    const choices=['watch','nap','peek'].filter(a=>a!==lastBreak);
    const arrival=visits++===0?'watch':lastBreak==='watch'?'nap':choices[Math.floor(random()*choices.length)];
    lastBreak=arrival;
    walkTo(to,arrival);
  }
  function advanceWalk() {
    const g=state.gait, t=state.time-actionStarted;
    state.poseTime=t;
    if (t>=g.duration) {
      state.offset=g.to;
      if (queued) finishAction();
      else begin(g.arrival);
      return;
    }
    const steps=max(0,min(g.count,(t-.28)/g.pace));
    // Ease only at departure and arrival. The centre of mass keeps
    // travelling through each intermediate footfall.
    const left=g.count-steps;
    const progress=steps<1?steps*steps*.5:left<1?g.count-1-left*left*.5:steps-.5;
    state.offset=g.from+g.stride*progress;
  }
  function begin(mode) {
    clearTimeout(sunset);
    state.motion=1;
    rate=1;
    settle=null;
    state.gait=null;
    initialGaze=winter.gaze;
    const side=swipeSide(mode);
    if (!side || paused) winter.gaze=side;
    state.mode=mode;
    actionStarted=state.time;
    startFrost=state.frost;
    if (mode==='snow') nextShake=state.time+between(86,165);
    if (mode==='gift') christmasChime();
    state.poseTime=clips[mode][paused?2:0];
    if (paused) {
      renderStill();
      sunset=setTimeout(()=>{ rest();renderStill(); },2200);
    }
  }
  function rest() {
    state.mode='rest';
    state.gait=null;
    state.motion=1;
    settle=null;
    rate=1;
    nextIdle=state.time+between(9,19);
    // Let him settle after a visitor wakes him, even when snow is due.
    nextShake=max(nextShake,state.time+4);
    winter.gaze=0;
    state.poseTime=0;
    state.touchAge=60;
  }
  function animate(dt) {
    state.time+=dt;
    state.dt=dt;
    state.touchAge+=dt;
    winter.sinceLight+=dt;
    winter.charge=winter.lit?min(1.22,winter.charge+dt*.49):max(0,winter.charge-dt*1.13);
    atmosphere(dt);
    if (state.mode==='rest' && queued && state.time>=readyAt) {
      const action=queued;
      queued='';
      play(action);
      return;
    }
    if (state.mode==='walk') { advanceWalk();return; }
    if (state.mode!=='rest') {
      const clip=clips[state.mode];
      if (settle) {
        const progress=min(1,(state.time-settle.start)/settle.duration);
        state.motion=1-smooth(progress);
        winter.gaze*=state.motion;
        if (progress>=1) { finishAction();return; }
      }
      // Props and footwork have contact constraints. Ease their tempo
      // up a little if a visitor is waiting, without skipping keyframes.
      const tempo=queued && !settle?1.24:1;
      rate+=(tempo-rate)*(1-Math.exp(-dt*5));
      state.poseTime+=dt*rate*state.motion*(state.mode==='gift'?1.14:1);
      const cue=state.poseTime;
      if (state.mode==='snow') {
        if (cue>10.45 && cue<12.39) {
          state.frost=startFrost+(1-startFrost)*min(1,(cue-10.45)/.29);
        } else if (cue>=12.39 && cue<13.23) {
          state.frost=max(.014,1-(cue-12.39)*2.26);
        }
      }
      if (cue>=clip[1]) finishAction();
    }
  }

  function renderStill() {
    if (!paint||!layout) return;
    state.dt=0;
    placeFigure(paint(pen,layout,state));
  }
  function frame(now) {
    request=0;
    if (paused || document.hidden || !paint) return;
    if (now+.7>=due) {
      const dt=last?min(.15,max(0,(now-last)/1000)):0;
      last=now;
      due=due>0 && now-due<frameMs ? due+frameMs : now+frameMs;
      animate(dt);
      placeFigure(paint(pen,layout,state));
      // Avoid trying to catch up after a slow draw on a head unit.
      lag=dt>.075?lag+1:max(0,lag-1);
      if (lag>14) {
        frameMs=50;
        lag=0;
        if (pixelBudget>970000) {
          pixelBudget=970000;
          fitWindow();
        }
      }
    }
    request=requestAnimationFrame(frame);
  }
  function run() {
    if (request) cancelAnimationFrame(request);
    request=0;
    last=due=0;
    if (!document.hidden && !paused && paint) request=requestAnimationFrame(frame);
    else if (!document.hidden) renderStill();
  }
  function setPaused(value) {
    paused=value;
    clearTimeout(sunset);
    if (paused) {
      cancelTap();
      queued='';
      readyAt=0;
      winter.gust=winter.swing=swingSpeed=0;
      winter.charge=winter.lit?1.22:0;
      winter.sinceLight=100;
      rest();
    }
    run();
  }

  // All audio is synthesized locally, and only follows a Christmas Day gift tap.
  function prepareChime() {
    const today=new Date(), Sound=window.AudioContext||window.webkitAudioContext;
    if (!Sound || today.getMonth()!==11 || today.getDate()!==25) return;
    try {
      if (!chime) chime=new Sound();
      if (chime.state==='suspended') chime.resume().catch(()=>{});
    } catch (_) { /* Sound is optional. */ }
  }
  function christmasChime() {
    if (!chime) return;
    try {
      const start=chime.currentTime+(paused?.02:1.81);
      const notes=[523.25,783.99,987.77,1174.66,1046.50,783.99,659.25,1046.50];
      notes.forEach((hz,i)=>{
        const startAt=start+.245*i;
        [1,2.016,3.94].forEach((ratio,partial)=>{
          const tone=chime.createOscillator(),gain=chime.createGain();
          tone.frequency.value=hz*ratio;
          gain.gain.setValueAtTime(.0001,startAt);
          gain.gain.exponentialRampToValueAtTime([.041,.011,.003][partial],startAt+.009);
          gain.gain.exponentialRampToValueAtTime(.0001,startAt+1.37/(1+partial*.56));
          tone.connect(gain);gain.connect(chime.destination);
          tone.start(startAt);tone.stop(startAt+1.42);
        });
      });
    } catch (_) { /* Audio is optional on a head unit. */ }
  }
  function lights() {
    if (!winter) return;
    cancelTap();
    winter.lit=!winter.lit;
    winter.sinceLight=paused?100:0;
    if (paused) winter.charge=winter.lit?1.22:0;
    emblem.setAttribute('aria-pressed',String(winter.lit));
    if (winter.lit && !queued && !['walk','snow','gift','heart'].includes(state.mode)) command('salute');
    renderStill();
  }
  function wake(kind,gesture) {
    cancelTap();
    state.touchAge=0;
    state.touch=swipeSide(gesture)||gesture==='walk'?'':kind;
    if (kind==='gifts') {
      prepareChime();
      command('gift');
    } else {
      let action=gesture;
      if (!action && state.mode==='nap') action='salute';
      if (!action && state.frost>.4 && state.mode!=='snow') action='snow';
      if (!action) action=taps[tapIndex++ % taps.length];
      command(action);
    }
    renderStill();
  }
  clock.addEventListener('click',()=>{
    visibleClock=!visibleClock;
    clock.setAttribute('aria-pressed',String(visibleClock));
    updateClock();
  });
  emblem.addEventListener('click', lights);
  function cancelTap() {
    clearTimeout(pendingTap);
    pendingTap=0;
  }
  soldier.addEventListener('click', e=>{
    // The browser may send a synthetic click after a swipe or hold.
    if (!toyGesture || e.detail===0) {
      if (pendingTap) wake('soldier','walk');
      else if (e.detail===0) wake('soldier');
      else pendingTap=setTimeout(()=>wake('soldier'),300);
    }
    toyGesture=false;
  });
  gifts.addEventListener('click', ()=>wake('gifts'));

  function fullscreen() {
    const root=document.documentElement;
    const enter=root.requestFullscreen||root.webkitRequestFullscreen;
    const leave=document.exitFullscreen||document.webkitExitFullscreen;
    const isFull=document.fullscreenElement||document.webkitFullscreenElement;
    const unavailable=()=>message('Fullscreen is unavailable in this browser');
    try {
      if (!enter || (!leave&&isFull)) return unavailable();
      const result=isFull?leave.call(document):enter.call(root);
      if (result && result.catch) result.catch(unavailable);
    } catch (_) { unavailable(); }
  }

  // Recognize gestures at their starting point, even if the finger crosses
  // the presents or leaves the moving figure. Empty space keeps fullscreen.
  let hold, origin, toyGesture=false;
  const directions={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'toss',ArrowDown:'snow',
    h:'heart',H:'heart',w:'walk',W:'walk'};
  function release() {
    clearTimeout(hold);
    origin=null;
  }
  function performGesture(action) {
    toyGesture=true;
    release();
    wake('soldier',action);
  }
  function press(e) {
    release();
    const toy=e.target===soldier;
    if ((!toy && e.target!==scene) || (e.touches && e.touches.length!==1) ||
        e.isPrimary===false || e.button>0) return;
    const p=e.touches?e.touches[0]:e;
    origin={x:p.clientX,y:p.clientY,began:Date.now(),toy};
    if (toy) {
      toyGesture=false;
      if (soldier.setPointerCapture && e.pointerId!=null) soldier.setPointerCapture(e.pointerId);
      hold=setTimeout(()=>performGesture('heart'),620);
      return;
    }
    // Touch browsers only grant fullscreen activation on release.
    const touchPress=e.touches || e.pointerType==='touch' || e.pointerType==='pen';
    if (!touchPress) hold=setTimeout(()=>{ release();fullscreen(); },715);
  }
  function finish(e) {
    if (origin && origin.toy) {
      moved(e);
      release();
      return;
    }
    const held=origin && Date.now()-origin.began>=700;
    release();
    if (held) fullscreen();
  }
  function moved(e) {
    if (!origin) return;
    const p=e.changedTouches?e.changedTouches[0]:e;
    if (!p) return release();
    const dx=p.clientX-origin.x, dy=p.clientY-origin.y;
    if (!origin.toy) {
      if (abs(dx)+abs(dy)>17) release();
      return;
    }
    if (max(abs(dx),abs(dy))<22) return;
    if (abs(dx)>abs(dy)) performGesture(dx<0?'left':'right');
    else performGesture(dy<0?'toss':'snow');
  }
  const pointer='PointerEvent' in window;
  const touch='ontouchstart' in window;
  const events=pointer?['pointerdown','pointermove','pointerup','pointercancel']:
                       touch?['touchstart','touchmove','touchend','touchcancel']:['mousedown','mousemove','mouseup','mouseleave'];
  [press,moved,finish,release].forEach((fn,i)=>window.addEventListener(events[i],fn,{passive:true}));
  scene.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',release);
  window.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    scene.classList.remove('quiet');
    if (e.target===soldier && directions[e.key]) {
      e.preventDefault();
      wake('soldier',directions[e.key]);
      return;
    }
    if (e.key==='f' || e.key==='F') fullscreen();
    if (e.code==='Space' && e.target.tagName!=='BUTTON') {
      e.preventDefault();
      setPaused(!paused);
    }
  });
  function cursor() {
    clearTimeout(cursorTimer);
    scene.classList.remove('quiet');
    cursorTimer=setTimeout(()=>scene.classList.add('quiet'),2800);
  }
  scene.addEventListener('mousemove',cursor);
  window.addEventListener('resize',fitWindow);
  window.addEventListener('orientationchange',fitWindow);
  if (viewport && viewport.addEventListener) {
    viewport.addEventListener('resize',fitWindow);
    viewport.addEventListener('scroll',fitWindow);
  }
  document.addEventListener('fullscreenchange',fitWindow);
  document.addEventListener('webkitfullscreenchange',fitWindow);
  document.addEventListener('visibilitychange',()=>{
    cancelTap();
    release();
    updateClock();
    if (!document.hidden) fitWindow();
    if (chime) {
      if(document.hidden) chime.suspend().catch(()=>{});
      else chime.resume().catch(()=>{});
    }
    run();
  });
  window.addEventListener('pageshow',()=>{updateClock();measure();run();});
  const prefer=e=>setPaused(e.matches);
  if (reduced.addEventListener) reduced.addEventListener('change',prefer);
  else if(reduced.addListener) reduced.addListener(prefer);

  function ready(img) {
    return new Promise((resolve,reject)=>{
      if(img.complete) { img.naturalWidth ? resolve() : reject(); return; }
      img.addEventListener('load',resolve,{once:true});
      img.addEventListener('error',reject,{once:true});
    });
  }
  updateClock();
  cursor();
  if (!pen || !winter) return;
  measure();
  Promise.all([ready(tree),ready(figure)]).then(()=>{
    paint=window.SilverArt.create(tree,figure);
    if (paused) setPaused(true);
    renderStill();
    tree.hidden=true;
    run();
    if ('serviceWorker' in navigator && location.protocol==='https:') {
      navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
    }
  }).catch(()=>{
    tree.hidden=false;
    canvas.hidden=true;
    if(!tree.naturalWidth) message('Check your connection and reload to see the tree');
  });
})();
