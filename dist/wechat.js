// Each run owns its conversations. Arrival times use the simulation clock so
// pausing, starting over and checking in never leave real timers behind.
const contacts={mom:'妈妈',friend:'朋友',advisor:'辅导员'};
const scripts={
 mom:[
  ['到哪儿啦？赶得上吗？',null,'好，别急，注意看路。'],
  ['杭州下雨了，伞带了没？','没带，出站接我嘛','行，我带把大的。'],
  ['晚饭吃了没有呀？','想吃你煮的面','好，给你卧两个蛋。'],
  ['到东站从哪个口出来？','老地方见！','我知道了，南边那个。'],
  ['上了车给我发个消息啊','好，上车就说'],
  ['别跑太快，鞋带系好！','知道啦！']
 ],
 friend:[
  ['你充电器是不是落寝室了？','帮我收一下！','塞你抽屉啦。'],
  ['周一早八记得带电脑！','靠你叫我了','我自己都起不来哈哈'],
  ['你又在虹桥跑百米？','年年体测都靠它','哈哈哈哈哈'],
  ['食堂二楼那家又开了！','周一一起去？','走！'],
  ['过安检记得拿包啊哈哈','这次忘不了！'],
  ['到杭州给我拍张西湖呗','要看夜景吗？']
 ],
 advisor:[
  ['周末离沪的同学请报备。','老师，周末回杭州','收到，路上注意安全。'],
  ['离校登记表发班群了。','好的，老师','到家再填就行。'],
  ['班会教室改到三教了。','收到，谢谢老师'],
  ['周一记得交实习意向表。','好的，周一交'],
  ['还有，到校后记得销假。','收到！'],
  ['到家后报个平安。','好，谢谢老师']
 ]
};
class RunChats{
 constructor(random,limit){
  this.threads={};
  this.active='mom';
  this.queue=[];
  this.alert=null;
  for(const id of Object.keys(contacts)){
   const lines=scripts[id].slice();
   // Keep the opening and closing beats, vary the middle of the conversation.
   if(random()<.5)[lines[1],lines[2]]=[lines[2],lines[1]];
   if(id!=='mom'&&random()<.5)[lines[0],lines[1]]=[lines[1],lines[0]];
   this.threads[id]={lines,history:[],unread:0,lastAt:-1,replied:false}
  }
  this.receive('mom',0);
  let at=3.1+random();
  while(at<limit){
   const order=random()<.5?['friend','advisor','mom']:['advisor','friend','mom'];
   for(const id of order){
    if(at>=limit)break;
    this.queue.push({id,at});
    at+=3.5+random()*1.55
   }
  }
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
 tick(t){
  const next=this.queue[0];
  if(!next||t<next.at)return false;
  this.queue.shift();
  return this.receive(next.id,t,next.followup)
 }
 get current(){return this.threads[this.active]}
 get unread(){return Object.values(this.threads).reduce((n,c)=>n+c.unread,0)}
 select(id){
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
if(typeof module!=='undefined')module.exports={RunChats};
