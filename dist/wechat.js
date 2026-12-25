// Each run owns its conversations. Arrival times use the simulation clock so
// pausing, starting over and checking in never leave real timers behind.
const contacts={mom:'妈妈',friend:'朋友',advisor:'辅导员'};
// Personal details belong to the selected ticket, not the last playthrough.
const hometowns={
 shanghai:{from:'虹桥',to:'杭州',stop:'东站',photo:'西湖',shop:'虹桥茶铺',tip:['你又在虹桥跑百米？','年年体测都靠它','哈哈哈哈哈']},
 beijing:{from:'北京南',to:'上海',stop:'虹桥',photo:'外滩',shop:'京味茶铺',tip:['南站别光挑短队啊！','我先数数箱子','大箱子过机最慢了。']},
 guangzhou:{from:'广州南',to:'深圳',stop:'北站',photo:'深圳湾',shop:'南站糖水',tip:['你上次卡在楼梯口了吧？','这次有连桥！','绕点路还能少挤一回。']},
 hangzhou:{from:'杭州东',to:'南京',stop:'南站',photo:'秦淮河',shop:'东站龙井',tip:['东站这回别跑错廊了','我看票上字母','好，先看再跑啊。']},
 wuhan:{from:'武汉站',to:'长沙',stop:'南站',photo:'橘子洲',shop:'江城茶铺',tip:['武汉站又把你绕晕了？','我在找出发层','看楼层！别跟着人走。']},
 zhengzhou:{from:'郑州东',to:'西安',stop:'北站',photo:'大雁塔',shop:'东站茶铺',tip:['东站那两边长得一模一样','我对着票找','别把数字看反了啊！']}
};
function routeChats({to,stop,photo,tip}){
 return {
 mom:[
  ['到哪儿啦？赶得上吗？',null,'好，别急，注意看路。'],
  [to+'下雨了，伞带了没？','没带，出站接我嘛','行，我带把大的。'],
  ['晚饭吃了没有呀？','想吃你煮的面','好，给你卧两个蛋。'],
  ['到'+stop+'从哪个口出来？','老地方见！','我知道了，南边那个。'],
  ['上了车给我发个消息啊','好，上车就说'],
  ['别跑太快，鞋带系好！','知道啦！']
 ],
 friend:[
  ['你充电器是不是落寝室了？','帮我收一下！','塞你抽屉啦。'],
  ['周一早八记得带电脑！','靠你叫我了','我自己都起不来哈哈'],
  tip,
  ['食堂二楼那家又开了！','周一一起去？','走！'],
  ['过安检记得拿包啊哈哈','这次忘不了！'],
  ['到'+to+'给我拍张'+photo+'呗','要看夜景吗？']
 ],
 advisor:[
  ['周末离校的同学请报备。','老师，周末回'+to,'收到，路上注意安全。'],
  ['离校登记表发班群了。','好的，老师','到家再填就行。'],
  ['班会教室改到三教了。','收到，谢谢老师'],
  ['周一记得交实习意向表。','好的，周一交'],
  ['还有，到校后记得销假。','收到！'],
  ['到家后报个平安。','好，谢谢老师']
 ]
 }
}
function returnChats({to,from},work){
 return {
  mom:[
   [work.gift?'那袋'+work.gift+'还在吧？':'你那袋吃的，我放冰箱了。',work.gift?'在箱子上，绑好啦':'下次回来吃！','好，先看路。'],
   [work.meal?'还好出门吃了两口。':'饿了就车上买点吃的啊。','知道啦，放心吧'],
   ['出门太急了，电脑带了吗？','在身上呢！','过安检记得拿啊。'],
   ['你爸又在看'+to+'的天气了。','帮我谢谢老爸！'],
   ['现在到哪啦？',null,'好，慢点跑。'],
   ['到了给家里报个平安。','好，一定。']
  ],
  friend:[
   ['你也才到'+from+'？','对，刚下地铁','老板又在群里找你。'],
   [work.gift?'听说你带了'+work.gift+'？':'明早公司楼下吃什么？',work.gift?'明天给你留一份':'老地方见！','我带咖啡！'],
   ['明天的会议室换到三楼了。','谢谢提醒，差点走错。'],
   ['有个行李箱刚被地缝卡了。','我走边上的绿板','别冲太快。'],
   ['明天早高峰要早点走啊。','闹钟已经设了三个！'],
   ['到'+to+'说声，顺路捎你。','行，我上车发你时间。']
  ],
  advisor:[]
 }
}
function visitorChats({to,from},tour){
 const trip=tour.trip;
 return {
  mom:[
   [trip.missed?'你是不是坐过站了？':'都退房了，别错过末班车啊。',trip.missed?'刚坐回来，别急！':'知道啦，我在赶车','别摔着，慢点儿。'],
   ['今天走了两万多步，累坏了吧。','上车就睡一觉'],
   ['到哪儿啦？',null],
   ['别把包落在安检那儿。','我照看着呢！'],
   ['上车再回，先赶车。','好，先收手机！'],
   ['到了'+to+'给我发个消息。','好！']
  ],
  friend:[
   [trip.photo?'最后那张拍到了吗？':trip.asleep?'你刚才是不是睡着了？':'没拍到也别回头啊！',trip.photo?'上车发给你！':trip.asleep?'醒了醒了！':'下回再拍','到家再聊！'],
   [from+'的通道特别绕。','我有站内图！','人多的路不一定对。'],
   ['我箱子轮刚才都差点磕掉了。','我走慢点！'],
   ['要不要给你留杯咖啡？','我赶车，来不及了'],
   ['你看检票口了吗？','这就再核对一次'],
   ['我到家啦，你上车说一声。','好！']
  ],
  advisor:[]
 }
}
class RunChats{
 constructor(random,limit,city,work,tour){
  const place=hometowns[city?.id]||hometowns.shanghai;
  const scripts=tour?visitorChats(place,tour):work?returnChats(place,work):routeChats(place);
  this.work=work;
  this.workCursor=0;
  this.labels=tour?{mom:'妈妈',friend:'旅伴',advisor:'站内图'}:work?{mom:'妈妈',friend:'同事',advisor:'工作群'}:contacts;
  this.threads={};
  this.active='mom';
  this.queue=[];
  this.alert=null;
  for(const id of Object.keys(contacts)){
   const lines=scripts[id].slice();
   // Keep the opening and closing beats, vary the middle of the conversation.
   if(lines.length>2&&random()<.5)[lines[1],lines[2]]=[lines[2],lines[1]];
   if(lines.length>1&&id!=='mom'&&random()<.5)[lines[0],lines[1]]=[lines[1],lines[0]];
   this.threads[id]={lines,history:[],unread:0,lastAt:-1,replied:false}
  }
  this.syncWork();
  this.receive('mom',0);
  if(work?.request)this.alert={at:0,id:'advisor',text:work.log[0].text};
  let at=3.1+random();
  while(at<limit){
   const order=work||tour?['friend','mom']:random()<.5?['friend','advisor','mom']:['advisor','friend','mom'];
   for(const id of order){
    if(at>=limit)break;
    this.queue.push({id,at});
    at+=(work||tour?4.7:3.5)+random()*1.55
   }
  }
 }
 // Only Workday schedules the boss. Copy delivered entries once, including
 // a reply made at home or by phone before the conversation was opened.
 syncWork(){
  const log=this.work?.log;
  if(!log||this.workCursor>=log.length)return false;
  const thread=this.threads.advisor;
  while(this.workCursor<log.length){
   const item=log[this.workCursor++];
   thread.history.push(item);
   thread.lastAt=item.at;
   if(item.mine){
    thread.unread=0;thread.replied=true
   }else{
    this.alert={at:item.at,id:'advisor',text:item.text};
    thread.unread++
   }
  }
  return true
 }
 receive(id,at,followup){
  const thread=this.threads[id];
  const line=followup?[followup]:thread.lines.shift();
  if(!line)return false;
  const [text,reply,answer]=line;
  thread.history.push({text,reply,answer});
  thread.lastAt=at;
  thread.unread++;
  this.alert={at,id,text};
  return true
 }
 tick(t,onCall=false){
  const index=this.queue.findIndex(m=>m.at<=t&&(!onCall||m.id!=='mom'));
  if(index<0)return false;
  const [next]=this.queue.splice(index,1);
  return this.receive(next.id,t,next.followup)
 }
 get current(){return this.threads[this.active]}
 get momReplied(){return this.threads.mom.replied}
 respondToMomCall(byText){
  const mom=this.threads.mom;
  mom.history.push({mine:true,text:byText?'妈，我在过闸，等会儿回你！':'已接听妈妈的语音通话'});
  mom.replied=true;
  mom.unread=0
 }
 get unread(){return Object.values(this.threads).reduce((n,c)=>n+c.unread,0)}
 select(id){
  if(!id&&this.work?.request)id='advisor';
  if(!id){
   const waiting=Object.keys(contacts).filter(k=>this.threads[k].unread);
   id=waiting.sort((a,b)=>this.threads[b].lastAt-this.threads[a].lastAt)[0]||this.active
  }
  this.active=id;this.current.unread=0
 }
 response(location){
  const last=this.current.history.at(-1);
  return last?.reply===null?location:last?.reply
 }
 send(t,location){
  const thread=this.current,last=thread.history.at(-1),text=this.response(location);
  if(!text)return false;
  thread.history.push({text,mine:true});
  thread.replied=true;
  // A reply to an old question must not arrive after a newer topic.
  if(last.answer&&!this.queue.some(m=>m.id===this.active&&m.at<t+2.6)){
   this.queue.push({id:this.active,at:t+1.8,followup:last.answer});
   this.queue.sort((a,b)=>a.at-b.at)
  }
  return true
 }
}
// Local, fictional app notifications. They have their own random stream,
// never become chat messages and never open links.
function notices(from){return [
 ['外卖红包','满 50 减 2，别忘了领！'],
 ['校园运动','你又被室友超越了！'],
 ['相册回忆','去年的今天，你也在'+from],
 ['校园集市','有人收藏了你的高数书'],
 ['周末特惠','你有一张奶茶券待领取'],
 ['校园热帖','食堂阿姨又出新菜了']
]}
function offers(shop){return [
 ['广告 · '+shop,'第二杯半价','凭学生证可再打折'],
 ['广告 · 站前汉堡','学生价 9.9','凭学生证送薯条']
]}
class RunNotices{
 constructor(random,city,work,tour){
  const local=hometowns[city?.id]||hometowns.shanghai;
  this.random=random;
  this.pool=notices(local.from);
  this.offers=offers(local.shop);
  if(tour){
   this.pool=[this.pool[0],this.pool[4],['步数排行','今天已经走了 23,487 步'],['旅行助手','您的退房手续已完成'],['相册回忆','整理好了你的旅行照片'],['天气提醒','明早有小雨，记得带伞']];
   this.offers=[['广告 · '+local.shop,'夜宵半价','凭车票再送一杯'],['广告 · 站前汉堡','末班套餐','加一元换大薯']]
  }else if(work){
   this.pool=[this.pool[0],this.pool[2],this.pool[4],['招聘助手','附近有 3 个新职位'],['小区物业','请及时领取快递'],['运动排行','同事比你多走了 80 步']];
   this.offers=[['广告 · '+local.shop,'第二杯半价','凭车票送珍珠'],['广告 · 站前汉堡','返工套餐','下午六点后送薯条']]
  }
  this.nextAt=5.5+random()*2;
  this.banner=null;
  this.offer=null;
  this.order=random()<.5?[0,1]:[1,0];
  this.opensUntilOffer=random()<.55?1:2;
  this.eligibleAt=0
 }
 open(a,fromChat){
  this.banner=null;
  if(fromChat||(a.needs&&a.needs!=='excuse')||a.time<=4||!this.order.length||a.t<this.eligibleAt)return;
  if(--this.opensUntilOffer>0)return;
  this.offer=this.offers[this.order.shift()];
  this.eligibleAt=a.t+12;
  this.opensUntilOffer=this.random()<.5?1:2
 }
 tick(a,canShow){
  if(!canShow||a.time<=4){this.banner=null;return false}
  if(this.banner&&a.t>=this.banner.until)this.banner=null;
  if(!this.pool.length||a.t<this.nextAt)return false;
  const index=Math.floor(this.random()*this.pool.length);
  const [sender,text]=this.pool.splice(index,1)[0];
  this.banner={sender,text,until:a.t+1.6};
  this.nextAt=a.t+8+this.random()*4;
  return true
 }
}
if(typeof module!=='undefined')module.exports={RunChats,RunNotices};
