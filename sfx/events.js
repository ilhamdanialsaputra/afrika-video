// Ekspor daftar kejadian bunyi dari timeline.js (waktu absolut, detik)
const fs=require('fs'),vm=require('vm');const w={window:{}};vm.runInNewContext(fs.readFileSync(process.argv[2],'utf8'),w);const TL=w.window.TL;
let T=0;TL.scenes.forEach(s=>{s.t0=T;T+=s.d;s.t1=T});
const ev=[];const add=(t,type,extra)=>ev.push(Object.assign({t:+t.toFixed(3),type},extra||{}));
const CYCLE=['page','drop','dive','tear'];let nc=0;   // harus sama dengan engine.js
TL.scenes.forEach((s,si)=>{
  const prev=TL.scenes[si-1];
  const wipe=si>0&&s.wipe!==false&&(s.wipe===true||prev.ch!==s.ch||(prev.theme||'paper')!==(s.theme||'paper'));
  if(wipe){add(s.t0,'wipe',{newCh:prev.ch!==s.ch,toCoal:s.theme==='coal'});}
  else if(si>0){add(s.t0,s.tr||CYCLE[nc++%CYCLE.length]);}
  (s.gl||[]).forEach(g=>add(s.t0+g,'glitch'));
  s.layers.forEach(L=>{
    const at=s.t0+(L.at||0);
    if(L.type==='photo'){add(at,'photo',{x:(L.x+L.w/2)/960-1});add(at+.7,'tape');}
    else if(L.type==='bar')add(at,'draw',{d:L.ad||.7});
    else if(L.type==='text'){
      if(L.stamp)add(at,'stamp');
      else if(L.a==='chars'&&L.size>=100){add(at,'boom');if(L.size>=180)add(at,'riser');}
      else if(L.tag)add(at,'blip');
      else if(L.a==='type')add(at,'type',{n:L.t.length});
    }
    else if(L.type==='cards'){L.items.forEach((it,i)=>{const t=at+i*(L.step||.35);add(t,'card',{hi:!!it.hi});if(/^\d{4}$/.test(it.b||''))add(t+.1,'roll');})}
    else if(L.type==='steps'){const st=L.step||.8;add(at,'draw',{d:st*L.items.length});L.items.forEach((it,i)=>add(at+i*st,'click',{hi:!!it.hi}))}
    else if(L.type==='tally'){const n=L.items.length,o=s.t0+(L.at||0);
      add(o+.35,'intro');add(o+2.1,'dolly');
      L.items.forEach((it,i)=>add(o+L.t0+(L.t1-L.t0)*(1-Math.pow(1-(n>1?i/(n-1):0),1.5)),'tally',{i,n,name:it[0]}));
      add(o+L.t1+.25,'finale');}
  });
});
ev.sort((a,b)=>a.t-b.t);
const coal=[];TL.scenes.forEach(s=>{if(s.theme==='coal'){const l=coal[coal.length-1];if(l&&Math.abs(l[1]-s.t0)<1e-6)l[1]=s.t1;else coal.push([s.t0,s.t1])}});
fs.writeFileSync('events.json',JSON.stringify({total:T,events:ev,coal},null,1));
const c={};ev.forEach(e=>c[e.type]=(c[e.type]||0)+1);console.log(T,c,JSON.stringify(coal));
