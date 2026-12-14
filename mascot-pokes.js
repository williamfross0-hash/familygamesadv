// Add an effect with mascotPokes.register(id, {label, caption, play(scene)}).
// Use scene.after() for timers and attach visuals to scene.layer for cleanup.
// Call scene.holdAndRecover() when the impact motion finishes.
const mascotPokes = (() => {
  const effects = new Map();
  function register(id, effect) {
    if (effects.has(id) || !effect.label || typeof effect.play !== 'function' || !effect.caption) {
      throw new Error('Invalid or duplicate mascot poke: ' + id);
    }
    effects.set(id, effect);
  }
  return {
    register,
    ids: () => [...effects.keys()].sort((a,b)=>(effects.get(a).order??100)-(effects.get(b).order??100)),
    get(id) { return effects.get(id) || effects.get('bump'); }
  };
})();

function registerLandingVisit(id, label, caption, order, entrance) {
  mascotPokes.register(id, {label, caption, order, stillDuration:7000,
    play(scene) {
      const target = scene.targets[0];
      const x = target?.cx ?? scene.x, y = target?.cy ?? scene.y;
      const size = scene.visitorsize;
      const perch = Math.max(size / 2, y - ((target?.size ?? size) + size) * .33);
      const side = x < scene.width / 2 ? 1 : -1;
      const run = side * Math.min(265, scene.width * .44);
      const lift = Math.max(0, Math.min(150, perch - size / 2));
      if (id === 'tada') scene.layer.classList.add('poke-trick-tada');
      const frames = entrance(scene, {x, perch, run, lift, side});
      scene.move(scene.visitor, x, perch);
      scene.visitor.animate(frames, {duration:5000, fill:'backwards'});
      scene.after(5000, () => {
        scene.impact();
        if (target) {
          target.sprite.style.transformOrigin = 'center bottom';
          target.sprite.animate([{scale:'1 1'}, {scale:'1.17 .77'}, {scale:'1.08 .9'}],
            {duration:300, fill:'forwards'});
        }
      });
      scene.after(7000, scene.stop);
    }
  });
}

function flightFrames(scene, position) {
  return Array.from({length:91}, (_,i) => {
    const t = i / 90;
    return {offset:t, transform:scene.pose(...position(t))};
  });
}

registerLandingVisit('bump','Boop','Booped by',1,(scene,{x,perch,run,lift,side}) =>
  flightFrames(scene,t => {
    const hop = Math.abs(Math.sin(Math.PI * 3 * t));
    return [x + run*(1-t), perch-lift*(.22*(1-t)+.66*hop), side*22*Math.sin(6*Math.PI*t)];
  })
);

registerLandingVisit('cannon','Beep','Beeped by',2,(scene,{x,perch,run,lift,side}) => {
  const gun=document.createElement('div');
  gun.className='poke-cannon';
  gun.innerHTML='<i class="poke-carriage"></i><i class="poke-barrel"></i><i class="poke-wheel"></i><i class="poke-flash"></i>';
  gun.style.left=(x+run+side*24)+'px';gun.style.top=(perch+17)+'px';
  gun.style.setProperty('--face',-side);scene.layer.prepend(gun);
  scene.visitor.hidden=true;
  scene.after(700,()=>{gun.classList.add('fired');scene.visitor.hidden=false;});
  scene.after(5000,()=>gun.remove());
  return flightFrames(scene,t=>{
    const p=Math.max(0,(t-.14)/.86);
    return [x+run*(1-p),perch-lift*4*p*(1-p),-side*720*p];
  });
});

registerLandingVisit('drop','Squish','Squished by',3,(scene,{x,perch,run,lift,side}) =>
  flightFrames(scene,t => {
    const wobble=Math.sin(5*Math.PI*t)*(1-t);
    return [x+run*(.64*(1-t)+.31*wobble),perch-lift*(1-t**3),side*42*wobble];
  })
);

// Fly toward the recipient from the side with more open space.
function flyToSeat(scene, style) {
  const target = scene.targets[0];
  const x = target?.cx ?? scene.x, y = target?.cy ?? scene.y;
  const dx = (x < scene.width / 2 ? 1 : -1) * Math.min(scene.width * .42, 300);
  const dy = (y < scene.height / 2 ? 1 : -1) * Math.min(scene.height * .28, 135);
  const frames = Array.from({length:61}, (_, i) => {
    const t = i / 60, angle = t * Math.PI * 2;
    const waves = style === 'ufo' ? 2 : 1;
    const px = x + dx * (1-t) * (.74 + .26 * Math.cos(angle));
    const py = y + dy * (1-t) * (.57 + .41 * Math.sin(angle * waves));
    const rotation = style === 'twirl' ? 360*t : 12*Math.sin(angle);
    return {offset:t,transform:scene.pose(px,py,rotation)};
  });
  scene.visitor.animate(frames,{duration:2000,easing:'ease-in-out'});
}
function registerShortVisit(id,label,caption,choreograph){
  const flies = ['bubble','twirl','ufo'].includes(id);
  mascotPokes.register(id,{
    label,caption,captionDuration:3000,stillDuration:5000,
    play(scene){
      scene.layer.classList.add('poke-trick-'+id);
      function land(){
        scene.impact();
        choreograph(scene);
        scene.after(3000,()=>scene.balloon.remove());
        scene.after(5000,scene.stop);
      }
      if(flies){
        flyToSeat(scene,id);
        scene.after(2000,land);
      }else land();
    }
  });
}

function settleVisitor(scene) {
  const target = scene.targets[0];
  scene.visitor.animate([
    {transform:scene.pose(target?.cx ?? scene.x,target?.cy ?? scene.y)},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:450,easing:'ease-out'});
}

registerShortVisit('bubble','Bubble','Bubbled away by',scene=>{
  for(const [i,{sprite,cx,cy}] of scene.targets.entries()){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.55,transform:scene.pose(cx+(i%2?20:-20),cy-35,12)},
      {transform:scene.pose(cx,cy-82,-12)+' scale(.1)',opacity:0}
    ],{duration:700,fill:'forwards',easing:'ease-in'});
  }
  settleVisitor(scene);
});

registerShortVisit('twirl','Twirl','Spun silly by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.5,transform:scene.pose(scene.x,scene.y,210)+' scale(.7)'},
      {transform:scene.pose(scene.x,scene.y,540)+' scale(.03)',opacity:0}
    ],{duration:570,fill:'forwards',easing:'ease-in'});
  }
  settleVisitor(scene);
});

registerLandingVisit('tada','Ta-da','Upstaged by',100,(scene,{x,perch,run,lift,side}) =>
  flightFrames(scene,t => {
    const angle=2*Math.PI*t;
    return [x+run*((1-t)*.72+.23*Math.sin(angle)),
      perch-lift*(.42*(1-t)+.52*Math.sin(Math.PI*t)**2),side*360*t];
  })
);

registerShortVisit('ufo','UFO','Beamed up by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.35,transform:scene.pose(cx,cy-8,-9)},
      {transform:scene.pose(scene.x,scene.y-25)+' scale(.05)',opacity:0}
    ],{duration:680,fill:'forwards',easing:'ease-in'});
  }
  settleVisitor(scene);
});

registerShortVisit('photo','Photo Bomb','Photobombed by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy),filter:'grayscale(0)'},
      {offset:.3,transform:scene.pose(cx,cy,-6),filter:'grayscale(1)'},
      {transform:scene.pose(scene.x+45,scene.y+32,25)+' scale(.13)',opacity:0}
    ],{duration:520,fill:'forwards'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x-60,scene.y+40,-22)+' scale(.7)',opacity:0},
    {offset:.75,transform:scene.pose(scene.x+3,scene.y-3,8),opacity:1},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:550,easing:'ease-out'});
});

registerShortVisit('popcorn','Popcorn','Outpopped by',scene=>{
  for(const [i,{sprite,cx,cy}] of scene.targets.entries()){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.4,transform:scene.pose(cx+(i%2?12:-12),cy-26,(i%2?1:-1)*36)},
      {transform:scene.pose(scene.x,scene.y+10)+' scale(.08)',opacity:0}
    ],{duration:630,fill:'forwards'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x,scene.y+12)+' scale(.2)'},
    {offset:.58,transform:scene.pose(scene.x,scene.y-15)+' scale(1.12)'},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:610,easing:'ease-out'});
});

registerShortVisit('yoyo','Yo-yo','Taken for a spin by',scene=>{
  for(const {sprite,cx,cy} of scene.targets){
    sprite.animate([
      {transform:scene.pose(cx,cy)},
      {offset:.48,transform:scene.pose(cx,cy+16,95)+' scale(.8)'},
      {transform:scene.pose(scene.x,scene.y-40,350)+' scale(.1)',opacity:0}
    ],{duration:650,fill:'forwards',easing:'ease-in'});
  }
  scene.visitor.animate([
    {transform:scene.pose(scene.x,scene.y-50, -100),opacity:0},
    {offset:.72,transform:scene.pose(scene.x,scene.y+8,18),opacity:1},
    {transform:scene.pose(scene.x,scene.y)}
  ],{duration:620,easing:'ease-out'});
});
