/* The local clock, changing seasons of snow and touch choreography. */
(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const scene = byId('night'), clock = byId('clock'), emblem = byId('emblem');
  const soldier = byId('soldier'), gifts = byId('gifts'), notice = byId('notice');
  const tree = byId('fir'), figure = byId('figure'), canvas = byId('painting');
  const pen = canvas.getContext('2d', {alpha:false});
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const {min, max, abs, random} = Math;
  const between = (a,b) => a+(b-a)*random();
  const smooth = x => x*x*(3-2*x);
  const weekdays = 'SUN MON TUE WED THU FRI SAT'.split(' ');
  const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
  const pad = n => (n<10?'0':'') + n;
  let timer, sunset, announceTimer, cursorTimer, chime;
  let layout, paint, lastOffset, paused = reduced.matches, visibleClock = true;
  let request = 0, last = 0, due = 0, frameMs = 1000/30;
  let lag = 0;
  const state = {
    time:0, dt:0, level:.11, frost:0, mode:'rest', poseTime:0, touch:'', touchAge:60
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
  function placeFigure(offset) {
    if (offset===lastOffset) return;
    lastOffset=offset;
    const {px,py,k}=layout;
    const right=px+max(0,offset*k);
    const guardWidth=max(46,199*k);
    const boundary=px-guardWidth*.5;
    const giftWidth=max(48, boundary-(px-351*k));
    setBox(gifts,boundary-giftWidth/2,py-k*111,giftWidth,max(48,275*k));
    setBox(soldier,(px+right)/2,py-k*228,guardWidth+right-px,max(58,k*514));
  }
  function measure() {
    const w=scene.clientWidth, h=scene.clientHeight;
    if (!w||!h) return;
    const wide=w/h>=1.20;
    const density=min(2.65,window.devicePixelRatio||1,Math.sqrt(2080000/(w*h)));
    const scale=wide?min(h/1290,w/1590):min(w/939,h/1448);
    const spare=h-1448*scale;
    const center=wide ? w*.693 : w*.5;
    const x=center-543*scale, y=wide ? spare : .63*spare;
    const font=wide ? min(w*.106,h*.177) : min(w*.154,h*.0735);
    const cx=wide ? w*.249 : w*.5;
    const cy=wide ? h*.47 : h*.074+max(0,spare)*.208;
    // A small increase in relative figure size keeps the hat and hands readable on phones.
    const k=scale*(scale<.52?.454:.396);
    layout={w,h,x,y,scale,k,px:x+494*scale,py:y+1331*scale,
      clock:{x:cx,y:cy,w:font*2.16,h:font*1.02}};
    canvas.width=Math.round(w*density);
    canvas.height=Math.round(h*density);
    pen.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    pen.imageSmoothingEnabled=true;
    pen.imageSmoothingQuality='low';
    setBox(clock,cx,cy);
    clock.style.fontSize=font+'px';
    const hit=max(49,scale*138);
    setBox(emblem,x+544*scale,y+291*scale,hit,hit);
    lastOffset=null;
    placeFigure(0);
    // Matching still artwork during image decoding and on older browsers.
    tree.style.width=1086*scale+'px';
    tree.style.height=1252*scale+'px';
    tree.style.left=center+'px';
    tree.style.top=y+196*scale+'px';
    tree.style.bottom='auto';
    renderStill();
  }

  // Weather has memory. Its strength and crosswind drift slowly toward the next front.
  // A clear interval is always followed by some snow. There is no storm state.
  let weatherStart=0, weatherEnd=12, weatherFrom=.11, weatherTo=between(.34,.47);
  let windFrom=.42, windTo=between(.6,.91);
  let nextIdle=between(62,112), nextShake=between(26,37);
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
    winter.snow=max(0,min(1,winter.snow+dt*(state.level*.068-.005)));
    state.frost=max(0,min(.88,state.frost+dt*(state.level*.076-.003)));
    if (state.mode==='rest' && state.frost>.44 && t>nextShake && state.level>.1) {
      begin('snow');
    } else if (t>nextIdle && state.mode==='rest') {
      begin(random()<.55?'peek':'march');
    }
  }

  // The figure uses a separate cue sheet, never a repeating movie timeline.
  const clips={
    salute:[1.42,3.89,2.42],
    march:[4.9,7.47,5.94],
    peek:[7.62,8.85,8.13],
    snow:[9.66,16.96,11.4],
    gift:[17.34,25.25,21]
  };
  let opening=true, actionStarted=0, startFrost=0, previousToy='salute';
  function begin(mode) {
    clearTimeout(sunset);
    state.mode=mode;
    nextIdle=state.time+between(83,162);
    actionStarted=state.time;
    startFrost=state.frost;
    if (mode==='snow') nextShake=state.time+between(86,165);
    state.poseTime=clips[mode][paused?2:0];
    if (paused) {
      renderStill();
      sunset=setTimeout(()=>{ rest();renderStill(); },2200);
    }
  }
  function rest() {
    state.mode='rest';
    state.poseTime=0;
    state.touchAge=60;
  }
  function animate(dt) {
    state.time+=dt;
    state.dt=dt;
    state.touchAge+=dt;
    winter.sinceLight+=dt;
    if (opening && state.time>=.87) {
      opening=false;
      winter.sinceLight=0;
      if (state.mode==='rest') begin('salute');
    }
    if (!opening) {
      winter.charge=winter.lit?min(1.22,winter.charge+dt*.49):max(0,winter.charge-dt*1.13);
    }
    atmosphere(dt);
    if (state.mode!=='rest') {
      const clip=clips[state.mode];
      state.poseTime=clip[0]+(state.time-actionStarted)*(state.mode==='gift'?1.14:1);
      const cue=state.poseTime;
      if (state.mode==='snow') {
        if (cue>10.45 && cue<12.39) {
          state.frost=startFrost+(1-startFrost)*min(1,(cue-10.45)/.29);
        } else if (cue>=12.39 && cue<13.23) {
          state.frost=max(.014,1-(cue-12.39)*2.26);
        }
      }
      if (cue>=clip[1]) rest();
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
      lag=dt>.06?lag+1:max(0,lag-1);
      if (lag>10) { frameMs=50; lag=0; }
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
      opening=false;
      winter.charge=winter.lit?1.22:0;
      winter.sinceLight=100;
      rest();
    }
    run();
  }

  // All audio is synthesized locally, and only follows a Christmas Day gift tap.
  function christmasChime() {
    const today=new Date(), Sound=window.AudioContext||window.webkitAudioContext;
    if (!Sound || today.getMonth()!==11 || today.getDate()!==25) return;
    try {
      if (!chime) chime=new Sound();
      if (chime.state==='suspended') chime.resume().catch(()=>{});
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
    const stillDark=opening || (winter.charge<.07 && winter.lit && winter.sinceLight>.35);
    opening=false;
    winter.lit=stillDark || !winter.lit;
    winter.sinceLight=paused?100:0;
    if (paused) winter.charge=winter.lit?1.22:0;
    emblem.setAttribute('aria-pressed',String(winter.lit));
    if (winter.lit && !['snow','gift'].includes(state.mode)) begin('salute');
    renderStill();
  }
  function wake(kind) {
    state.touchAge=0;
    state.touch=kind;
    if (kind==='gifts') {
      if(state.mode!=='gift') {
        begin('gift');
        christmasChime();
      } else if (paused) rest();
    } else {
      const choices=['march','peek','salute'].filter(c=>c!==previousToy);
      const action=state.frost>.4?'snow':choices[Math.floor(random()*choices.length)];
      previousToy=action;
      begin(action);
    }
    renderStill();
  }
  clock.addEventListener('click',()=>{
    visibleClock=!visibleClock;
    clock.setAttribute('aria-pressed',String(visibleClock));
    updateClock();
  });
  emblem.addEventListener('click', lights);
  soldier.addEventListener('click', ()=>wake('soldier'));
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

  // The entire empty field is a long-press target. Moving or starting a
  // second touch cancels it. No overlay competes with the clock or the fir.
  let hold, origin;
  function release() {
    clearTimeout(hold);
    origin=null;
  }
  function press(e) {
    release();
    if (e.target!==scene || (e.touches && e.touches.length!==1) ||
        e.isPrimary===false || e.button>0) return;
    const p=e.touches?e.touches[0]:e;
    origin={x:p.clientX,y:p.clientY,began:Date.now()};
    // Touch browsers only grant fullscreen activation on release.
    const touchPress=e.touches || e.pointerType==='touch' || e.pointerType==='pen';
    if (!touchPress) hold=setTimeout(()=>{ release();fullscreen(); },715);
  }
  function finish() {
    const held=origin && Date.now()-origin.began>=700;
    release();
    if (held) fullscreen();
  }
  function moved(e) {
    if (!origin) return;
    const p=e.touches?e.touches[0]:e;
    if (!p || abs(p.clientX-origin.x)+abs(p.clientY-origin.y)>17) release();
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
  window.addEventListener('resize',measure);
  document.addEventListener('fullscreenchange',measure);
  document.addEventListener('visibilitychange',()=>{
    release();
    updateClock();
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
      navigator.serviceWorker.register('./sw.js').catch(()=>{});
    }
  }).catch(()=>{
    tree.hidden=false;
    canvas.hidden=true;
    if(!tree.naturalWidth) message('Check your connection and reload to see the tree');
  });
})();
