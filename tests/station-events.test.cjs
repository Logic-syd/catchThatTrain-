'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rush,CITIES,nextChallenge}=require('../dist/game.js');
const {Workday,Packing}=require('../dist/work.js');
const {Tourist,NightTrip}=require('../dist/tourist.js');
const cities=Object.keys(CITIES);
const cars=['beijing','shanghai','guangzhou'];
const dt=1/120;

function route(city,seed=500,hour=12,role='student'){
  const a=new Rush(seed,()=>{},54,hour);
  a.crowdedRoute('full',city);
  if(role==='worker'){
    const pack=new Packing(a.city);
    [true,false,true].forEach((answer,i)=>pack.choose(i,answer));
    new Workday(a,pack);
  }
  if(role==='tourist'){
    const trip=new NightTrip(a.city);
    trip.act('watch');trip.tick(2.2);trip.act('shutter');
    new Tourist(a,trip);
  }
  return a;
}

test('only three stations start inside a crowded carriage, with no free movement on the others',()=>{
  for(const city of cities)for(const role of ['student','worker','tourist']){
    const a=route(city,517,7,role),car=cars.includes(city);
    assert.equal(a.progress,0);
    assert.equal(a.inDoor,car);
    assert.equal(a.opening.rows.length,car?3:0);
    assert.equal(a.waves.some(p=>p.cabin),car);
    assert.equal(a.gates[0].single,true);
    assert.equal(a.needs,car?'excuse':'');
    const start=a.z;
    for(let i=0;i<36;i++)a.tick(dt);
    assert.equal(a.z,start);
    assert.equal(a.interact('excuse'),car);
    if(!car){
      assert.equal(a.landmark,city==='wuhan'?'B1 站台':'地铁站台');
      a.setForward(true);a.tick(dt);
      assert.ok(a.progress>0 && a.z>start);
      assert.ok(!a.events.some(e=>['excuse','squeeze','door'].includes(e.name)));
    }
  }
});

test('rare events move to playable stretches without changing the draw or repeating on retry',()=>{
  const types=a=>a.waves.filter(p=>p.incident).map(p=>p.type).sort();
  for(const city of cities)for(let seed=0;seed<90;seed++){
    const hour=[7,10,12,16,19][seed%5],a=route(city,seed,hour);
    const rare=a.waves.filter(p=>p.incident);
    assert.deepEqual(types(a),types(new Rush(seed,undefined,54,hour)));
    assert.equal(rare.length,new Set(rare.map(p=>p.part)).size);
    assert.ok(rare.every(p=>p.part>0||cars.includes(city)));
    assert.ok(rare.every(p=>p.part!==1||city==='hangzhou'));
    if(city==='hangzhou')assert.ok(rare.every(p=>p.part===1||p.part===3));
    const b=nextChallenge(seed,undefined,54,hour,CITIES[city]);
    b.crowdedRoute('full',city);
    assert.ok(types(a).length||types(b).length);
    assert.ok(!types(b).some(t=>types(a).includes(t)));
  }
});

test('ordinary stops may recur, while each character sees their own party on the same route',()=>{
  let recurring=false;
  for(let seed=0;seed<80;seed++){
    const a=route('shanghai',seed);
    const phones=a.waves.filter(p=>!p.cabin&&!p.crowd&&p.type==='phone');
    if(new Set(phones.map(p=>p.part)).size>1)recurring=true;
    assert.ok(!a.entrance);
  }
  assert.ok(recurring);
  for(const [role,id] of [['student','classmates'],['worker','commuters'],['tourist','tourGroup']]){
    const a=route('hangzhou',500,12,role);
    const row=a.waves.filter(p=>p.part===2);
    assert.equal(row.length,4);
    assert.ok(row.every(p=>p.crowd===a.entrance&&p.crowd.party===id&&p.clearance>0));
    assert.equal(a.entrance.exitX,route('hangzhou').entrance.exitX);
    assert.equal(row.filter(p=>p.type==='case').length,{student:0,worker:1,tourist:2}[role]);
    if(a.work)assert.ok(a.work.joint.z>a.gates[2].z+136);
  }
});

test('the 50 extra metres at Hangzhou East are before the stairs and count only once',()=>{
  const a=route('hangzhou'),b=route('wuhan');
  const [metro,up,check,end]=a.gates;
  assert.equal(up.z-metro.z,b.gates[1].z-b.gates[0].z+50*12);
  assert.equal(check.z-up.z,b.gates[2].z-b.gates[1].z);
  assert.equal(end.z,a.city.end+600);
  assert.ok(up.riders.every(p=>p.z===up.z+p.base));
  assert.equal(a.waves.find(p=>p.crowd?.kind==='boarding').crowd.z,end.z-390);
  assert.equal(a.progressAt(end.z),1);
  a.z=metro.z;a.stage=a.next=1;
  const before=a.left;
  a.place(a.waves.find(p=>p.part===1&&p.crowd).crowd.exitX);
  a.setForward(true);
  for(let i=0;i<2000&&a.z<metro.z+600;i++)a.tick(dt);
  assert.equal(before-a.left,50);
  assert.ok(a.t>0 && a.progress<a.progressAt(up.z));
});

test('the entrance has an actual gap on either side, with one contact per blocked row',()=>{
  const sides=new Set();
  for(const seed of [500,502])for(const enterMiddle of [false,true]){
    const a=route('hangzhou',seed),row=a.entrance;
    sides.add(row.side);
    a.stage=a.next=2;a.z=a.gates[1].z+a.gates[1].length;
    assert.equal(a.landmark,'进厅口');
    a.setForward(true);a.setHold(true);
    if(enterMiddle){
      for(let i=0;i<420&&!a.block;i++)a.tick(dt);
      assert.equal(a.block?.crowd,row);
      const z=a.z;
      for(let i=0;i<30;i++)a.tick(dt);
      assert.equal(a.z,z);
      assert.ok(!a.caught&&!a.locked&&!a.gate.active);
    }
    a.place(row.exitX);
    for(let i=0;i<500&&a.z<row.z+54;i++)a.tick(dt);
    assert.ok(a.z>=row.z+54&&row.age<row.delay);
    assert.equal(a.bump,Number(enterMiddle));
    assert.equal(a.events.filter(e=>e.group==='entrance').length,Number(enterMiddle));
    assert.equal(a.landmark,'进站安检');
  }
  assert.equal(sides.size,2);
});
