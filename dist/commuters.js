// Side profiles on the concourse. Each pose has a common origin on the floor.
const commuters = (() => {
  const cache = new Map()
  const color = {
    k:'#192438', n:'#30394c', v:'#485572', z:'#758397',
    h:'#453744', d:'#6e4a4b', b:'#b16c56', i:'#dc916c', a:'#f6c193', w:'#ffe4b1',
    p:'#673449', r:'#943e53', R:'#ba5962', q:'#ee9072',
    j:'#20414a', g:'#23615f', m:'#438677', u:'#9bb8a4',
    f:'#677382', s:'#929fa6', l:'#c5c6bf', e:'#f0dbc2',
    y:'#ce8946', o:'#f5b355', G:'#ffce64', C:'#d14332', D:'#982e2b',
    B:'#42668c', L:'#8199b3'
  }
  const heads = {
    aunt:[
      '...kkk.kkkkk','..khddkhddddkk','.khdhhdhhdddbdk','.khhhhhhhdhhdhhk',
      'khhdhhkhhhkhhdbk','khhhkhhhhkaihhk','.khhhhkhkiiaawk',
      'khhhkiiihiaakak','khhdkaaiiaaakak','.khhkiiiiaaaaawk','khhkhkwiaaaqiak',
      '.kkhkhkiiaaaaak','..kkkkiiiaaakk','......kbbkkk'
    ],
    case:[
      '.....kkkkkkk','...knnnvvvvnkk','..knvvnnnnnnndk','.knnnnnnknnnnddk',
      '.knnnnnkinnnnnk','knnnnnnkiakkndk','knnnnnnkiaaaak','knnnkiiniaakak',
      '.knnkaaiiaakak','.knnkiiiiaaaawk','..knnkiiiiaaak','..kkkkiiiaaaak',
      '.....kiiiaaak','.....kbbikkk'
    ],
    phone:[
      '....kkkkkk','..knnnvvnnkk','.knvvnnnnnnnkk','knnnnnnnnnnnddk',
      'knnnnnnknnnndddk','knnnnnkikknnnnkk','knnnnnkiaakknnk','.knnkiiiaaaakk',
      '.knnkaaiiaaakak','..knkiiiiaafkkk','..kkkkiiiiaakak','...kiiiiaaaawk',
      '...kbbiiaaaak','....kkkiiaak','.......kkkk'
    ]
  }
  const coats = {
    aunt:[
      '...kkpppppkk','..krrroyoRqk','.kprRRryoyqRk','.kprrrrryyrRk',
      'kprrrrrryprRqk','kprrrrrrprroRk','kpprrrrppprrRk','kppprrrrrrrrRk',
      'kpprrrrppproRk','kprrrppprrrrRk','kprrprrrrrrrRk','kppprrrrrrpoRk',
      'kpppprrppppprk','.kkkkkkkkkkkk'
    ],
    case:[
      '....kkkkkkk','..kkflleesk','.kflssllefek','.kflsslllssek',
      '.kfsslllsflek','.kfssllslsllek','.kfssslsslvlek','.kffsslsllllek',
      '.kffssssssllek','kffssslssslllk','kfsssssllsvllk','kfsssfssllllek',
      'kfsffsssslllek','kfsssssllsllek','kfsssslllslllk','kffssssssslkk',
      '.kkkkkkkkkk'
    ],
    phone:[
      '....kkkkkkk','...kseeesfk','..ksllleskfk','.ksllllslkvk',
      '.kslllsllkvk','.kfsslllskvnk','.kfsllllskvnk','.kfslllllsfnk',
      '.kfslllsllfnk','.kfsslssslfnk','.kfssssslllfk','.knnnnnnknnnk',
      '..kkkkkkkkkk'
    ]
  }
  // One stride covers 24 pixels. The planted foot moves back two pixels per pose.
  const feet = [6,4,2,0,-2,-4,-6,-6,-4,-1,2,5]
  const lift = [0,0,0,0,0,0,0,1,2,3,2,1]
  function paint(c, kind, frame) {
    const aunt = kind === 'aunt', phone = kind === 'phone'
    const step = frame % 6
    const bob = phone ? 0 : step >= 2 && step <= 4 ? -1 : 0
    const top = (aunt ? -28 : -30) + bob
    function box(x,y,w,h,ink) {
      c.fillStyle = color[ink]
      c.fillRect(x,y,w,h)
    }
    function stamp(x,y,rows) {
      rows.forEach((row,j)=>{
        for(let i=0, end; i<row.length; i=end){
          end=i+1
          while(row[end]===row[i]) end++
          if(row[i]!=='.') box(x+i,y+j,end-i,1,row[i])
        }
      })
    }
    function limb(x,y,dx,dy,w,h,ink) {
      const count = Math.max(1,Math.abs(dx),Math.abs(dy))
      for(let i=0;i<=count;i++) box(x+Math.round(dx*i/count),y+Math.round(dy*i/count),w,h,ink)
    }
    function leg(near) {
      const pose = (frame + (near ? 0 : 6)) % 12
      const x = phone ? (near ? -4 : 3) : feet[pose], y = phone ? -3 : -3-lift[pose]
      const hip = near ? -2 : 1
      const knee = Math.round((hip+x)/2) + (phone ? 0 : 1+lift[pose])
      for(const inset of [0,1]){
        const ink = inset ? near ? 'v':'n' : 'k'
        const w = 6-inset*2
        limb(hip-3+inset,top+10+inset,knee-hip,-19-top,w,w,ink)
        limb(knee-3+inset,-9+inset,x-knee,y+6,w,4-inset*2,ink)
      }
      if(near) box(x-1,y-2,3,2,'n')
      stamp(x-3,y,['kkkkkk','.khhhddk','.kkkkkkk'])
    }
    leg(false)
    leg(true)
    if(kind==='case'){
      limb(-21,-13,9,top+26,3,2,'k')
      limb(-20,-13,9,top+26,1,1,'s')
      stamp(-29,-16,[
        '.....kkkkkk','...kkmummggk','..kmmggggmgk','..kgjggmgjmgk','..kgjggmgjggk',
        '.kmgjggmgjggk','.kggggmgggmgk','.kgjggmgggmgk','.kgjggmgggmgk',
        'kmgjggmgggmgk','kggjggggggmgk','kjjgggggwwygk','kjjjjjggyygk',
        '.kkkkkkkkkkk','.kk......kk','.kk......kk'
      ])
      // Striped market bag strapped to the case, just below the pull handle.
      stamp(-28,-25,[
        '.....kkkkkk','....kn....nk','..kkknkkkknk',
        '.kLLBvLLLBvBk','.kleeveellvlk','.kRCCpRRCCpDk',
        'kleelvleelvllk','kBBBLvBLLBvBBk','kllllvlellvllk',
        'kDCRRpCRCCpDk','.kkkkkkkkkkkk'
      ])
      const swing = 3 + Math.round(feet[frame]/2)
      limb(2,top+5,swing,7,5,5,'k')
      limb(3,top+6,swing,7,3,3,'s')
      box(swing+3,top+13,3,3,'i')
    }
    stamp(-7,top,coats[kind])
    stamp(phone?-5:-7,top-(phone?13:12)+(phone && frame===2?1:0),heads[kind])
    if(aunt){
      const bag = 6 - Math.round(feet[frame]/3)
      const by = top+13+(step===0?1:0)
      limb(bag+1,by,2,-6,2,2,'h')
      limb(bag+8,by,-3,-6,2,2,'h')
      // Gold diamond stays legible when the traveller turns the other way.
      stamp(bag,by,[
        'kkkkkkkkkkk','kpqCCCCCCqk','kDyGGGGGGyk',
        'kDDCCCwCCCk','kDDCCGCGCCk','kDDCGCwCGCk',
        'kDDCCGCGCCk','kDpDDDoDDDk','kkkkkkkkkkk'
      ])
      limb(-3,top+7,bag+4,-2,5,5,'k')
      limb(-2,top+8,bag+4,-2,3,3,'r')
      stamp(-6,top+3,['.krrRk','kprrRRk','kprrrRk','kprrrrk','kprrrrk','kpprrrk','.kppprk','..kkkk'])
      stamp(bag+2,top+5,['.kkk','kiaak','kiiak','.kkk'])
    }else if(phone){
      stamp(-5,top-1,[
        '.kkkk','kdbbbkkk','kdddbbybbkk','.khdddddbdk',
        '..kkkkkhbdk','.......kdbk','.......kbyk','.......kdkk'
      ])
      const y=top+3+(frame===1?-1:0)
      stamp(8,y,['..kkkk','..kugk','.kugk','.kmgk','kmgk','kgk','kk'])
      limb(-3,top+8,10,y-top-5,5,5,'k')
      limb(-2,top+9,10,y-top-5,3,3,'a')
      stamp(-5,top+2,['..kkk','.klllek','kslllek','kslllek','kslllek','kfssssk','kslllek','.kkkkk','.kiaak','..kiia','...kkk'])
      stamp(6,y+3,['.kak','kaak','kiak','.kk'])
    }else{
      limb(-6,top+3,-6,7,7,6,'k')
      limb(-5,top+4,-6,7,5,4,'s')
      limb(-4,top+4,-6,7,3,2,'l')
      box(-10,top+12,3,1,'f')
      stamp(-14,top+12,['.kkkk','kiaaak','kiibk','.kkk'])
    }
  }
  function draw(c,kind,x,y,k=1,t=0,dir=1) {
    const phase = Math.floor(t * (kind==='phone' ? 2 : kind==='aunt' ? 12 : 16))
    const frame = kind==='phone' ? [0,0,0,1,0,2,2,0][phase & 7] : (phase%12+12)%12
    const key=kind+frame
    c.save()
    c.translate(Math.round(x),Math.round(y))
    c.scale(dir<0?-k:k,k)
    c.imageSmoothingEnabled=false
    if(typeof document==='undefined' || !document.createElement) paint(c,kind,frame)
    else {
      if(!cache.has(key)){
        const tile=document.createElement('canvas')
        tile.width=50
        tile.height=45
        const ctx=tile.getContext('2d')
        ctx.translate(30,45)
        paint(ctx,kind,frame)
        cache.set(key,tile)
      }
      c.drawImage(cache.get(key),-30,-45)
    }
    c.restore()
  }
  // Two quiet side profiles for the rows of seats. Stamp at native size
  // before projection, so fractional scale doesn't split adjacent pixels.
  function waiting(c,x,y,k,dir,coat){
    const reading=coat%2===0,key='seat'+coat
    if(!cache.has(key)){
      const tile=document.createElement('canvas')
      tile.width=40;tile.height=42
      const p=tile.getContext('2d')
      p.translate(16,40)
      const box=(x,y,w,h,t)=>{p.fillStyle=color[t];p.fillRect(x,y,w,h)}
      const stamp=(x,y,rows)=>rows.forEach((s,j)=>{
        for(let i=0;i<s.length;i++)if(s[i]!=='.')box(x+i,y+j,1,1,s[i])
      })
      const [dark,cloth,light]=[['j','g','m'],['d','b','y'],['v','z','s'],['p','r','R']][coat]
      box(-6,-24,13,13,'k');box(-7,-22,14,10,'k')
      box(-6,-21,12,9,dark);box(-5,-23,10,9,cloth);box(-3,-23,6,2,light)
      stamp(-7,-36,heads[reading?'phone':'case'])
      box(5,-13,9,12,'k');box(6,-12,7,9,'n')
      box(11,-4,6,4,'k');box(13,-3,3,1,'s')
      box(-5,-14,15,7,'k');box(-4,-13,13,4,'v');box(4,-11,6,10,'k')
      box(5,-12,4,10,'v');box(5,-4,8,4,'k');box(6,-3,6,2,'l')
      if(reading){
        stamp(6,-22,['.........kkkkk','...kkkkkklleek','kkkleeleekleek','klleeffeekleek',
         '.kleeeeleklek','.klefffeeklek','..kleeelleklk','..kklllleklk','....kkkkkkk'])
      }else{
        stamp(8,-20,['...kkk','..kmgk','..kgk','.kgk','kkk'])
      }
      box(-5,-20,6,7,'k');box(-4,-20,4,5,light);box(-4,-18,4,4,cloth)
      box(-3,-17,13,5,'k');box(-3,-16,10,3,cloth);box(5,-16,4,3,'a')
      cache.set(key,tile)
    }
    c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y))
    c.scale(dir*k,k);c.drawImage(cache.get(key),-16,-40);c.restore()
  }
  function reset(){ cache.clear() }
  return {draw,waiting,reset}
})();
