'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Rush, Practice, nextChallenge, streetPeriod } = require('../dist/game.js');
const dt = 1/120;
function until(g, done, label) {
  for (let i=0; i<120*16 && !done() && !g.outcome; i++) g.tick(dt);
  assert.ok(done(), label+' at '+g.z+', '+g.t);
}
function advance(g, seconds) {
  for (let i=0; i<120*seconds; i++) g.tick(dt);
}
function exit(seed,hour) {
  const g = new Rush(seed, undefined, 54, hour);
  g.waves = g.waves.filter(p => p.part > 0);
  g.z = g.gate.z - 328;
  g.setForward(true);
  g.tick(dt);
  return g;
}
function through(g,lane) {
  g.place(g.gate.xs[lane]);
  until(g,()=>g.needs==='metro','reader');
  assert.ok(g.interact('metro'));
  until(g,()=>g.stage===1,'leave the metro');
}
function arcade(seed,hour) {
  const g = exit(seed,hour);
  through(g,g.gate.direct);
  assert.equal(g.link,null);
  g.setHold(true);
  return g;
}

test('hour boundaries use local time at the start of the run', () => {
  for(let h=0;h<24;h++){
    const expected = h<5?'cleaning':h<10?'morning':h<12?'delivery':
      h<14?'lunch':h<17?'cleaning':h<21?'peak':h<23?'delivery':'cleaning';
    assert.equal(streetPeriod(h),expected);
    const g = nextChallenge(3,undefined,54,h);
    assert.equal(g.period,expected);
    advance(g,2);
    assert.equal(g.period,expected);
    assert.equal(g.limit,54);
  }
  assert.ok(!new Practice().gate.exits);
});

test('late arrivals wait behind the player and leave the metro reader usable', () => {
  for (const hour of [6, 12, 19]) {
    const g = exit(0, hour), gate = g.gate;
    g.place(gate.xs[gate.direct]);
    until(g, () => g.needs === 'metro', 'reader');
    advance(g, 7);
    for (const [i, q] of gate.qs.entries()) {
      assert.equal(q.remaining.length, 0);
      if (gate.exits[i].closed) assert.equal(q.behind, undefined);
      else {
        assert.ok(g.z - q.behind.z >= 59 && g.z - q.behind.z <= 75);
        assert.equal(q.behind.moving, false);
      }
    }
    assert.equal(g.needs, 'metro');
    assert.ok(g.interact('metro'));
    until(g, () => g.stage === 1, 'passed through');
    const age = gate.age;
    advance(g, .25);
    assert.ok(gate.age > age);
  }
});

test('one morning opening requires actual alignment before a scan', () => {
  const sides = new Set();
  for(let s=0;s<16;s++){
    const g=exit(s,8), gate=g.gate;
    sides.add(gate.direct);
    assert.equal(gate.exits.filter(e=>!e.closed).length,1);
    assert.equal(g.precision,true);
    g.place(180);
    until(g,()=>g.z===674,'closed gate');
    assert.equal(g.needs,'');
    assert.equal(g.interact('metro'),false);
    const x=gate.xs[gate.direct], dir=x<180?1:-1;
    g.place(x+dir*18);
    advance(g,.6);
    assert.equal(g.x,x+dir*18);
    assert.equal(g.needs,'','nearby swipe must not snap');
    g.place(x+dir*12);
    advance(g,.1);
    assert.equal(g.needs,'metro');
    assert.ok(g.interact('metro'));
    assert.equal(g.x,x);
    assert.equal(g.link,null);
    assert.equal(g.precision,false);
  }
  assert.deepEqual(sides,new Set([0,2]));
});

test('reading signs, changing queues before scanning and restarting', () => {
  for (const h of [6,11,13,16,19,23]) {
    const g=exit(51,h);
    const next=nextChallenge(g.seed,undefined,54,h);
    assert.notEqual(next.gate.direct,g.gate.direct);
    if(g.precision)continue;
    assert.equal(g.gate.exits.filter(e=>!e.closed).length,3);
    const wrong=(g.gate.direct+1)%3;
    g.place(g.gate.xs[wrong]);
    until(g,()=>g.needs==='metro','reconsider at reader');
    assert.equal(g.link,null);
    through(g,g.gate.direct);
    assert.equal(g.link,null);
    assert.equal(g.events[0].exit,'铁路出发');
  }
});

test('both wrong exits insert walkable distance, a barrier and a return to the same arcade', () => {
  for (const length of [336,432])for(const seed of [0,5,8,11]){
    const g=exit(seed,11);
    const lane=g.gate.exits.findIndex(p=>p.length===length);
    through(g,lane);
    const link=g.link,truck=g.waves.find(p=>p.type==='delivery');
    assert.ok(g.detouring);
    assert.equal(g.landmark,'联络通道');
    assert.equal(g.left,Math.ceil((5230-748+length)/12));
    assert.equal(g.events[0].extra,length);
    assert.ok(g.canCheckGate && g.checkGate());
    assert.equal(g.ticketGate,g.gates[3].labels[g.gates[3].correct]);
    const progress=g.progress;
    g.setHold(true);
    until(g,()=>g.block===link,'barrier');
    assert.ok(g.progress>progress);
    const stopped=link.travelled;
    advance(g,.4);
    assert.equal(link.travelled,stopped);
    g.setForward(false);
    advance(g,.3);
    assert.equal(link.travelled,stopped);
    assert.equal(truck.age,0);
    g.setForward(true);
    g.place(180+link.side*100);
    until(g,()=>!g.detouring,'back to arcade');
    assert.equal(g.left,Math.ceil((5230-748)/12));
    assert.equal(g.landmark,'商业街');
    assert.equal(g.z,748);
    assert.equal(link.travelled,length);
    assert.equal(g.events.length,1);
    until(g,()=>truck.age>0,'truck arrives after the return');
  }
});

test('the delivery vehicle stops, leaves on its own and has room behind it', () => {
  for (const dodge of [false,true])for(const seed of [5,17,45]){
    const g=arcade(seed,11);
    const truck=g.waves.find(p=>p.type==='delivery');
    g.place(180);
    until(g,()=>g.block===truck,'stopped behind the truck');
    assert.ok(truck.stopped);
    const start=g.t;
    if(dodge)g.place(180-truck.dir*120);
    until(g,()=>g.z>truck.z,'truck cleared');
    assert.ok(dodge ? g.t-start<1.4 : g.t-start>2);
  }
});

test('mop water halves walking speed and leaves the dry lane unchanged', () => {
  for (const sprint of [true,false])for (const dry of [true,false])for(const seed of [21,34,56]){
    if(sprint&&!dry)continue;
    const g=arcade(seed,15);
    g.setHold(sprint);
    g.place(dry?180-g.cleaner.dir*116:180);
    until(g,()=>g.z>g.cleaner.z-70,'approach on dry tiles');
    const pace=g.speed;
    assert.equal(pace,sprint?154:84);
    until(g,()=>g.z>g.cleaner.z-35,'approach the mop');
    const before=g.energy,z=g.z;
    advance(g,.2);
    assert.equal(g.wet,!dry);
    assert.equal(g.canSprint,dry);
    assert.equal(g.running,dry&&sprint);
    assert.equal(g.speed,dry?pace:pace/2);
    assert.ok(Math.abs(g.z-z-.2*g.speed)<1e-8);
    assert.equal(g.energy<before,dry&&sprint);
    assert.ok(!g.fall&&g.bump===0);
    until(g,()=>g.z>g.cleaner.z+55,'leave wet tiles');
    assert.ok(!g.wet&&g.canSprint);
    assert.equal(g.running,sprint);
    assert.equal(g.speed,pace);
  }
});

test('a step crossing the water boundary slows only for the wet part', () => {
  const g=arcade(21,15);
  g.setHold(false);
  g.x=g.tx=180;
  const start=g.cleaner.z-51;
  g.z=start-84*dt/2;
  g.tick(dt);
  assert.ok(Math.abs(g.z-(start+42*dt/2))<1e-8);
  assert.equal(g.speed,42);
});

test('sprinting onto wet tiles or trying to sprint in water causes one fall per press', () => {
  for(const approach of ['sprint','walk'])for(const stop of [false,true]){
    const g=arcade(21,15);
    const sounds=[];
    g.notify=tag=>sounds.push(tag);
    g.setHold(approach==='sprint');
    g.place(180);
    until(g,()=>g.wet,'enter water');
    if(approach==='walk'){
      advance(g,.25);
      assert.equal(g.speed,42);
      assert.ok(g.risksSlip&&!g.fall);
      g.setHold(true);
    }
    assert.ok(g.fall?.water&&g.locked&&!g.running&&!g.canSprint);
    assert.equal(g.bump,1);
    const {x,z,t,energy}=g;
    if(stop)g.setForward(false);
    for(let i=0;i<186;i++){
      g.place(310);
      g.setHold(true);
      g.tick(dt);
      assert.deepEqual([g.x,g.z,g.speed],[x,z,0]);
    }
    assert.ok(Math.abs(g.t-t-1.55)<1e-8);
    assert.ok(!g.fall&&!g.locked&&g.energy>=energy);
    assert.deepEqual(sounds,['skid','land']);
    if(stop){
      advance(g,.3);
      assert.equal(g.z,z);
      assert.equal(g.speed,0);
      g.setForward(true);
    }
    g.tick(dt);
    assert.equal(g.speed,42);
    until(g,()=>!g.wet,'step onto dry tiles');
    assert.equal(g.speed,154);
    assert.equal(g.bump,1);
  }
});

test('releasing and pressing sprint again on the same water is a new attempt', () => {
  const g=arcade(21,15);
  g.place(180);
  until(g,()=>!!g.fall,'first fall');
  until(g,()=>!g.fall,'get up');
  g.setHold(false);
  advance(g,.2);
  assert.ok(g.wet&&g.risksSlip);
  g.setHold(true);
  assert.ok(g.fall?.water);
  assert.equal(g.bump,2);
});

test('sideways entry slips during a sprint and only halves speed during a walk', () => {
  for(const sprint of [true,false])
  for(const seed of [21,34,56]){
    const g=arcade(seed,15),dry=180-g.cleaner.dir*116;
    g.setHold(sprint);
    g.place(dry);
    until(g,()=>g.z>g.cleaner.z-40,'dry side');
    g.place(180);
    until(g,()=>g.wet,'sidestep into water');
    if(sprint){
      assert.ok(g.fall?.water);
      until(g,()=>!g.fall,'stand');
    }else assert.equal(g.speed,42);
    g.place(dry);
    until(g,()=>!g.wet,'sidestep out of water');
    assert.equal(g.speed,sprint?154:84);
    assert.equal(g.running,sprint);
  }
});

test('evening commuters keep walking and leave room to weave between them', () => {
  const g=arcade(512,18);
  const crowd=g.waves.filter(p=>p.commuter);
  assert.ok(crowd.length>=16);
  g.setForward(false);
  advance(g,1);
  assert.ok(crowd.every(p=>p.z>p.z0));
  g.setForward(true);
  for(let i=0;i<100&&!g.focus;i++){
    const front=crowd.filter(p=>!p.met&&p.z>=g.z&&p.z-g.z<144);
    const score=x=>front.reduce((s,p)=>s+Math.max(0,43-Math.abs(x-p.x))*12,Math.abs(x-g.x));
    g.place([60,100,140,180,220,260,300].sort((a,b)=>score(a)-score(b))[0]);
    advance(g,.1);
  }
  assert.equal(g.focus,true);
  assert.equal(g.gate.kind,'up');
});
