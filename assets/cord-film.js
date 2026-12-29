(() => {
'use strict';
const film=document.getElementById('walkthrough');
const svg=film.querySelector('#diagram'), list=film.querySelector('ol'), range=film.querySelector('input');
const toggle=film.querySelector('#film-toggle'), timer=film.querySelector('time');
const red='#bd542e', green='#346e64', dark='#242622', gray='#716d64', paper='#faf9f5', line='#d9d5c9';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let en=false, chapters, buttons=[], page=-1, clock=0, anim=0, prev=0, visible=false, running=!reduced.matches, seeking=false;
const L=(zh,eng)=>en?eng:zh;
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
const fmt=t=>'0:'+('0'+Math.floor(t)).slice(-2);
const txt=(x,y,value,size=16,fill=dark,weight=400,anchor='middle',cls='')=>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}" class="${cls}">${value}</text>`;
const box=(x,y,w,h,fill='white',stroke=line,r=10,sw=1.3)=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const stroke=(d,col=line,w=1.6,opts='')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${opts}/>`;
const g=(body,alpha=1,x=0,y=0)=>`<g opacity="${alpha}" transform="translate(${x} ${y})">${body}</g>`;
const draw=(d,f,c=red,w=2.2)=>stroke(d,c,w,`pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-clamp(f)}"`);
const fade=(body,a)=>g(body,a,0,(1-a)*9);
const title=(l1,l2)=>txt(26,43,l1,24,dark,500,'start','literary')+txt(26,74,l2,24,red,500,'start','literary');
const label=(s)=>txt(220,403,s,13,gray);
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const pin=(x,y,c)=>g(stroke('M0 0C-4 -6 -15 -16 -15 -26A15 15 0 1 1 15 -26C15 -16 4 -6 0 0Z',c,2.3,'style="fill:#fff"')+dot(0,-26,5.5,c),1,x,y);
const check=(x,y,k)=>g(dot(0,0,11,green)+draw('M-5 0L-1 4L6 -4',k,'white',2.4),k,x,y);
const center=()=>L('市中心','Centre'), north=()=>L('城北','North');
function first(t){
 const update=ease((t-1.55)/.9), move=ease((t-2.7)/2.4), done=ease((t-5)/.8);
 let out=title(L('用户改了主意。','The guest changes plans.'),L('现在想住在哪儿？','Which area should we keep?'));
 out+=box(26,106,388,193,'#f2f0e7','#e4e0d4',15);
 out+='<clipPath id="map-bounds"><rect x="27" y="107" width="386" height="191" rx="14"/></clipPath><g clip-path="url(#map-bounds)">';
 out+=stroke('M18 259Q100 268 185 213T335 180T440 149','#d6e4df',19);
 out+=stroke('M40 123L208 307 M135 95L307 303 M236 96L419 273 M353 84L173 310 M262 91L86 310 M454 121L304 304 M8 209L424 209 M55 97L47 304','#fffdf9',6);
 out+='</g>';
 out+=g(pin(111,191,gray)+txt(111,136,north(),15,gray,600),1-.48*move);
 out+=stroke('M111 191C134 252 226 143 308 231','#c9c2b3',1.6,'stroke-dasharray="4 5"');
 out+=draw('M111 191C134 252 226 143 308 231',move,red,2.6);
 out+=g(pin(308,231,red)+txt(308,257,center(),16,red,600),.35+.65*update,0,(1-move)*-5);
 out+=g(box(45,316,275,42,'white',line,13)+txt(61,343,L('想找一家城北的旅馆。','A guest house in the north.'),16,dark,450,'start'),1-ease((t-1.4)/.44),0,-12*update);
 out+=fade(box(119,309,275,46,'#f8eae0','#ddb9a7',13)+txt(256,338,L('还是改到市中心吧。','Actually, in the centre.'),16,red,550),update);
 out+=g(txt(202,399,L('酒店区域 → 市中心','Hotel area → Centre'),17,green,600)+check(321,393,done),done);
 if(!done)out+=g(label(L('对话示意 · 改编自图 1','Illustration based on Fig. 1')),1-update);
 return out;
}
function second(t){
 const a=ease((t-.55)/1.15),b=ease((t-2)/1.1),c=ease((t-3.6)/1.05),d=ease((t-4.8)/1.1);
 let out=title(L('用同一段对话，','One dialogue supplies'),L('构造正负两种训练样本。','two training targets.'));
 out+=box(83,107,274,63)+txt(220,132,L('目标槽 · 酒店区域','Target slot · Hotel area'),14,gray)+txt(220,156,north()+'   →   '+center(),18,dark,550);
 for(let j=0;j<2;j++){
   const x=121+j*198,col=j?red:green,r=j?c:a,p=j?d:b;
   out+=draw('M220 170V187Q220 197 '+(j?230:210)+' 197H'+x+'V224',r,col);
   out+=fade(box(x-87,222,174,60,'#fff',col)+txt(x,246,j?L('负向指令','Negative instruction'):L('正向指令','Positive instruction'),14,col,600)+txt(x,268,j?L('故意给出错误值','Give a wrong value'):L('预测当前值','Predict the value'),15),r);
   out+=draw('M'+x+' 283v27',p,col);
   out+=fade(box(x-69,310,138,48,j?'#f9e9df':'#e6f0ea','none',8)+txt(x,341,j?north():center(),21,col,600),p);
 }
 return out+g(label(L('已失效的「城北」就是一个容易混淆的负例。','The old value is a plausible mistake.')),d);
}
function third(t){
 let out=title(L('同一段历史里，','Some turns matter more'),L('哪些轮次更重要？','for the hotel area.'));
 const rows=[L('城北的旅馆','In the north'),L('价格贵一些','High price'),L('改到市中心','In the centre'),L('住三晚','Three nights')];
 const weights=[.549,.494,1,.9];
 out+=txt(32,121,L('对话轮次','Dialogue'),14,gray,500,'start')+txt(275,121,L('排序监督信号','Ranking signal'),14,gray,500,'start');
 rows.forEach((name,i)=>{
   const y=143+51*i, f=ease((t-.2-i*.82)/1.5), h=ease((t-4.3)/1.2);
   out+=box(26,y,388,42,i===2?'#f9ece2':'white',i===2?red:line,7);
   out+=txt(43,y+27,'0'+(i+1),13,gray,500,'start','numerals')+txt(78,y+27,name,16,i===2?red:dark,i===2?600:400,'start');
   out+=box(250,y+16,140,10,'#eeeae2','none',5)+box(250,y+16,140*weights[i]*f,10,i===2?red:'#91aba5','none',5);
   if(i===2)out+=g(draw('M78 278H'+(en?179:157),h,red,1.5),h);
 });
 return out+fade(txt(220,372,L('槽值变化越近，权重通常越高。','Recent changes carry more weight.'),16,green,550)+label(L('排序标签示意 · 训练阶段','Illustrative ranking labels · Training')),ease((t-4.2)/1.3));
}
function fourth(t){
 const a=ease((t-.35)/1.5),b=ease((t-2.25)/1.3),c=ease((t-3.6)/1.5),d=ease((t-5.3)/.85);
 let out=title(L('逐步对比两路预测，','Contrast both predictions'),L('降低错误候选的分数。','to suppress likely errors.'));
 const row=(y,name,col,amount)=>txt(34,y+5,name,16,col,550,'start')+box(127,y-7,265,14,'#eeeae2','none',6)+box(127,y-7,265*amount,14,col,'none',6);
 out+=txt(33,120,L('正向指令','Positive instruction'),14,gray,500,'start')+row(147,north(),red,.7*a)+row(178,center(),green,.66*a);
 out+=fade(txt(33,218,L('负向指令','Negative instruction'),14,gray,500,'start')+row(245,north(),red,.88*b)+row(276,center(),green,.2*b),b);
 out+=stroke('M32 304H405')+fade(txt(33,338,L('对比解码','After contrast'),16,dark,600,'start')+txt(217,339,north(),17,gray)+draw('M185 333h64',c,red)+txt(331,339,center(),19,green,600)+check(394,332,d),c);
 return out+label(L('候选分数示意，非实测概率','Illustrative scores, not measured probabilities'));
}
function last(t){
 const a=ease((t-.4)/1.3),b=ease((t-2)/1.45),c=ease((t-4.1)/1.15);
 let out=title(L('动态对比解码','Dynamic contrastive decoding'),L('带来多大提升？','How much does it help?'));
 out+=txt(28,123,'MultiWOZ 2.4   ·   8B   ·   '+L('10% 训练对话','10% training data'),15,gray,500,'start');
 [62.28,72.22].forEach((score,i)=>{
   const y=164+i*77,col=i?green:'#9a988e',k=i?b:a;
   out+=txt(28,y,i?'CoRD-DST':L('移除动态对比解码','Without DCD'),15,dark,500,'start');
   out+=box(28,y+12,310,19,'#eeeae2','none',5)+box(28,y+12,3.1*score*k,19,col,'none',5);
   out+=g(txt(411,y+29,score.toFixed(2)+'%',18,i?green:dark,600,'end','numerals'),k);
 });
 out+=fade(txt(220,346,L('+9.94 个百分点','+9.94 percentage points'),28,red,500,'middle','literary'),c);
 return out+label(L('联合目标准确率（JGA）· 论文表 3','Joint goal accuracy · Table 3'));
}
const scenes=[first,second,third,fourth,last];
function language(){
 en=document.documentElement.lang==='en';
 chapters=L([
 ['需求变化','用户先说城北，后来改选市中心。模型需要更新酒店区域。'],
 ['对抗样本','用旧值构造负例，让模型学会哪些答案容易出错。'],
 ['上下文排序','训练时，排序任务帮助模型关注用户修改需求的那一轮。'],
 ['动态对比解码','比较正负指令下的预测，逐词元抑制容易混淆的候选。'],
 ['实验结果','在 MultiWOZ 2.4 上，对比移除解码模块前后的准确率。']
 ],[
 ['Changing goals','A guest moves the search from the north to the centre.'],
 ['Adversarial examples','An outdated preference makes a useful negative example.'],
 ['Context ranking','The model learns to focus on the turn that changed the area.'],
 ['Dynamic contrastive decoding','Compare two instructions to suppress misleading tokens.'],
 ['Results','Measure the effect of decoding on MultiWOZ 2.4.']
 ]);
 list.replaceChildren();
 buttons=chapters.map(([name,desc],i)=>{
   const item=document.createElement('li'),b=document.createElement('button');
   b.type='button';b.setAttribute('aria-label',(i+1)+' · '+name);
   b.innerHTML='<span>0'+(i+1)+'</span><b>'+name+'</b><em>'+desc+'</em>';
   item.append(b);list.append(item);
   b.onclick=()=>{clock=i*8+(running?0:6.5);prev=0;paint()};
   return b;
 });
 range.setAttribute('aria-label',L('动画进度','Animation timeline'));
 list.setAttribute('aria-label',L('动画章节','Animation chapters'));
 page=-1;paint();icon();
}
function icon(){
 const msg=running?L('暂停','Pause'):L('播放','Play');
 toggle.setAttribute('aria-label',msg);toggle.title=msg;
 toggle.querySelector('path').setAttribute('d',running?'M4 3H8V17H4ZM12 3H16V17H12Z':'M5 3L17 10L5 17Z');
}
function paint(){
 const i=Math.min(4,Math.floor(clock/8)),t=clock-8*i;
 if(i!==page){
   page=i;
   buttons.forEach((btn,j)=>{
     if(i===j)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current');
     btn.parentElement.style.removeProperty('--elapsed');
   });
   svg.setAttribute('aria-label',chapters[i].join(' · '));
 }
 buttons[i].parentElement.style.setProperty('--elapsed',t/8);
 svg.innerHTML=scenes[i](t);
 range.value=clock;
 range.style.setProperty('--pct',clock*2.5+'%');
 range.setAttribute('aria-valuetext',fmt(clock)+' · '+chapters[i][0]);
 timer.textContent=fmt(clock)+' / 0:40';
}
function frame(now){
 anim=0;
 if(prev && now-prev<32){anim=requestAnimationFrame(frame);return}
 if(prev)clock=(clock+Math.min(now-prev,150)/1000)%40;
 prev=now;paint();
 anim=requestAnimationFrame(frame);
}
function sync(){
 if(anim)cancelAnimationFrame(anim);
 anim=0;prev=0;
 if(running&&visible&&!document.hidden&&!seeking)anim=requestAnimationFrame(frame);
 icon();
}
function playPause(){
 running=!running;
 if(running&&clock>=40)clock=0;
 sync();
}
toggle.onclick=playPause;
svg.onclick=playPause;
range.addEventListener('pointerdown',()=>{seeking=true;sync()});
function release(){if(seeking){seeking=false;sync()}}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
range.addEventListener('blur',release);
range.addEventListener('input',()=>{clock=Number(range.value);prev=0;paint()});
range.addEventListener('keydown',e=>{
 if(e.key===' '){e.preventDefault();playPause()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();clock=Math.max(0,Math.min(40,clock+(e.key==='ArrowRight'?1:-1)));prev=0;paint();
 }
});
document.addEventListener('visibilitychange',sync);
document.getElementById('language').addEventListener('click',language);
reduced.addEventListener('change',()=>{if(reduced.matches){running=false;sync()}});
if(reduced.matches)clock=6.5;
film.hidden=false;language();
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.28;sync()},{threshold:[0,.28]}).observe(svg);
})();
