'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = ['game', 'route', 'hall-view', 'transfer-view', 'junction', 'render'].map(file =>
  fs.readFileSync(require.resolve('../dist/' + file + '.js'), 'utf8')).join('\n');
const { Rush, art, transferView, hallView, drawExitFork } = vm.runInNewContext(code +
  '\n;({ Rush, art, transferView, hallView, drawExitFork })', {person(){}});

test('both routes look tappable immediately and only a lingering choice adds a reminder', () => {
  const g = new Rush(507), h = 383;
  g.crowdedRoute('full');
  g.z = g.gate.z;
  g.t = 9;
  g.passage(g.gate);
  const canvas = {
    save(){}, restore(){}, translate(){}, scale(){}, fillRect(){},
    beginPath(){}, moveTo(){}, lineTo(){}, closePath(){}, fill(){}
  };
  function labels() {
    const text = [];
    drawExitFork({...canvas, fillText: msg => text.push(msg)}, {h}, g);
    return text.join(' ');
  }
  assert.match(labels(), /点此向左.*点此向右/);
  assert.doesNotMatch(labels(), /点一下路牌/);
  for (let i=0; i<160; i++) g.tick(1/120);
  assert.match(labels(), /点一下路牌选方向/);
  g.chooseDirection(1);
  assert.match(labels(), /已选右侧/);
  assert.doesNotMatch(labels(), /点此|点一下路牌/);
});

for (const h of [383, 470, 591]) {
  test('door and fork controls stay over the matching traveller and signs at ' + h, () => {
    for (const seed of [500,505]) {
      const g = new Rush(seed);
      g.crowdedRoute('full');
      const person = g.waves.find(p => p.role === 'yield');
      for (const z of [0, 65]) for (const x of [112, 180, 248]) {
        g.z = z;
        g.x = x;
        const r = art.hotspot(g,h);
        const head = transferView.camera(g,h).cabin(person.x,person.z,75);
        assert.equal(r.kind, 'excuse');
        assert.equal(r.name,'点击喊借过');
        assert.equal(r.x-r.left,r.w/2);assert.equal(r.y-r.top,r.h/2);
        assert(r.w>=160&&r.h>=56);
        assert.ok(Math.abs(r.x - head.x) <= 1 && r.y < head.y);
        assert.ok(r.left >= 0 && r.left + r.w <= 360 && r.top >= 0 && r.top + r.h <= h);
      }
      g.passage(g.gate);
      const left = g.forkSpot(-1,h), right = g.forkSpot(1,h);
      assert.ok(left.left >= 0 && left.left + left.w < right.left && right.left + right.w <= 360);
      assert.ok(left.top >= 0 && left.top + left.h <= h);
      for (const sign of [left,right]) {
        assert.ok(sign.top <= sign.y - 39 && sign.tab + 20 <= sign.top + sign.h);
        assert.ok(sign.left <= sign.x - 66 && sign.x + 66 <= sign.left + sign.w);
      }
      assert.equal(g.forkSpot(g.fork.direct,h).name,'铁路出发');
    }
  });

  test('the camera climbs the stairs and hands off to the hall without moving the runner at ' + h, () => {
    const g=new Rush(501);
    g.crowdedRoute('rush');
    const up=g.gate;
    for (const z of [0,748,980,1130,up.z,up.z+82,up.z+154,2200,2510,2646]){
      for (const x of [50,180,310]){
        g.x=x;g.z=z;
        const v=transferView.camera(g,h),foot=v.project(x,z);
        assert.equal(foot.y,h-85);
        assert.equal(foot.x,hallView.camera(g,h).hero);
        assert.equal(foot.s,1);
        const right=v.project(x+36,z+73),front=v.project(x,z+73);
        assert.ok(Math.abs((right.x-front.x)/front.s-36)<1e-6);
        assert.ok(front.y<foot.y && front.s<foot.s);
        if(z===up.z)assert.ok(front.y<v.Y(front.s)-24);
      }
    }
    g.stage=g.next=2;g.belt=true;g.takeBag();
    assert.ok(g.perspective && g.stage===3);
  });

  test('transit tap targets include the physical pad, stroller and bag on both sides at ' + h, () => {
    for (const side of [0,1]){
      const g=new Rush(501);
      g.crowdedRoute('full');
      function includes(kind,x,z,height){
        const r=art.hotspot(g,h),p=transferView.camera(g,h).project(x,z,height);
        assert.equal(r.kind,kind);
        assert.ok(r.left>=0 && r.left+r.w<=360 && r.top>=0 && r.top+r.h<=h);
        assert.ok(p.x>r.left && p.x<r.left+r.w && p.y>r.top && p.y<r.top+r.h);
      }
      for (const stage of [0,2]){
        g.stage=g.next=stage;
        const gate=g.gate;
        gate.active=true;
        g.lane=stage===0?side*2:side;
        g.x=g.tx=gate.xs[g.lane];g.z=gate.z-74;
        gate.qs[g.lane].remaining=[];
        includes(gate.kind,g.x+34,gate.z,53);
      }
      const check=g.gate;
      check.chosen=side;check.startBelt=1;check.age=3;
      g.belt=true;g.z=check.z+136;
      includes('bag',g.x+(side?54:-54),check.z+168,37);
      g.belt=false;g.stage=g.next=1;
      const up=g.gate,pram={stop:.3};
      g.lane=side*2;g.ride={lane:g.lane,pram};
      g.z=up.z+25;g.x=g.tx=up.xs[g.lane]-20;
      up.riders=[{x:g.x+20,z:g.z+74,event:pram}];
      includes('steady',g.x+20,g.z+74,54);
    }
  });
}
