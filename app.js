/* 方向 14 · 文档生成器 + 可操作线框 demo（无依赖） */
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
document.querySelectorAll('img[data-img]').forEach(function(im){var k=im.getAttribute('data-img');if(window.IMG&&IMG[k])im.src=IMG[k];});
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function tw(s){var w=0;for(var i=0;i<s.length;i++)w+=s.charCodeAt(i)<128?6.2:11;return w;}
// ---------- 三分支总图 ----------
var PATHS={n:['in','gen','human','chk','gate','out'],t:['in','gen','local','human','chk','gate','out'],r:['in','gen','human','chk','gate','regen','chk','gate','out']};
var NOTE={n:'正常：选类型和平台、勾选页面 → 远程模型补漏掉的异常态（只列不判）→ 人定默认焦点、越界和返回规则 → 状态机随机测试 + 伪本地化自动检查 → 人工评审 → 导出 Markdown / JSON。',
 t:'模型超时：补异常态这一步超过 20 秒（建议值）没有返回，就直接用本地的四类异常模板（存档失败 / 网络断开 / 购买失败 / 文本超长）由人填写，流程不中断。',
 r:'人工退回：评审发现返回规则和状态机测试对不上、默认焦点不合理或检查项没法验收，就只重写被退回的这一页，重新跑自动检查后再评审。'};
var bsvg=document.querySelector('.branch-svg'),bcur='n',btimer=null;
function lit(b,upto){if(!bsvg)return;var p=PATHS[b],n=upto==null?p.length:upto;
 bsvg.querySelectorAll('.e').forEach(function(e){e.classList.remove('lit-n','lit-t','lit-r');});
 bsvg.querySelectorAll('.nd').forEach(function(g){g.classList.remove('lit','warn','cur');});
 for(var i=0;i<n;i++){var g=bsvg.querySelector('.nd[data-n="'+p[i]+'"]');if(g){g.classList.add('lit');if(i===n-1)g.classList.add('cur');if((b==='t'&&p[i]==='gen')||(b==='r'&&p[i]==='regen'))g.classList.add('warn');}
  if(i>0){var e=bsvg.querySelector('.e[data-a="'+p[i-1]+'"][data-b="'+p[i]+'"]');if(e)e.classList.add('lit-'+b);}}
 var nt=$('branchNote');if(nt)nt.textContent=NOTE[b];}
document.querySelectorAll('#branch [data-b]').forEach(function(bt){bt.onclick=function(){bcur=bt.getAttribute('data-b');clearInterval(btimer);
 document.querySelectorAll('#branch [data-b]').forEach(function(x){x.classList.toggle('on',x===bt);x.setAttribute('aria-selected',String(x===bt));});lit(bcur);};});
var sbt=$('stepBtn');if(sbt)sbt.onclick=function(){clearInterval(btimer);var i=1,n=PATHS[bcur].length;if(RM){lit(bcur);return;}lit(bcur,1);btimer=setInterval(function(){i++;lit(bcur,i);if(i>=n)clearInterval(btimer);},650);};
lit('n');
var S=window.SYS;if(!S||!$('genForm'))return;
// ---------- 线框渲染 ----------
var INK='#1b1a17',OR='#f05a14',GR='#8a8172',PA='#fbf1cf';
function T(x,y,s,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+(o.fs||10)+'" fill="'+(o.c||INK)+'"'+(o.a?' text-anchor="'+o.a+'"':'')+(o.b?' font-weight="700"':'')+'>'+esc(s)+'</text>';}
function R(x,y,w,h,f,s,extra){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(f||'none')+'" stroke="'+(s||INK)+'"'+(extra||'')+'/>';}
function wf(list,label){var o=['<svg viewBox="0 0 320 180" role="img" aria-label="'+esc(label)+' 线框（自绘）" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC,Noto Sans SC,sans-serif">'+R(0,0,320,180,'#fff','#fff')];
 list.forEach(function(w){var k=w[0];
  if(k==='logo')o.push(R(w[1],w[2],w[3],w[4],'#e9e2cf',INK)+T(w[1]+w[3]/2,w[2]+w[4]/2+4,'LOGO',{a:'middle',b:1}));
  else if(k==='btn')o.push(R(w[1],w[2],w[3],w[4],w[6]?OR:'#fff',INK,w[6]?' stroke-width="2"':'')+T(w[1]+6,w[2]+w[4]/2+3.5,w[5],{b:w[6]}));
  else if(k==='art')o.push(R(w[1],w[2],w[3],w[4],'#f4efe2',GR)+'<line x1="'+w[1]+'" y1="'+w[2]+'" x2="'+(w[1]+w[3])+'" y2="'+(w[2]+w[4])+'" stroke="'+GR+'"/><line x1="'+(w[1]+w[3])+'" y1="'+w[2]+'" x2="'+w[1]+'" y2="'+(w[2]+w[4])+'" stroke="'+GR+'"/>');
  else if(k==='prompt')o.push(T(w[1],w[2],w[3],{fs:9,c:'#3b3833'}));
  else if(k==='tabs'){var x=w[1];w[3].forEach(function(t,i){var ww=tw(t)+12;o.push(R(x,w[2],ww,18,i===w[4]?OR:'#fff',INK)+T(x+6,w[2]+12.5,t,{b:i===w[4]}));x+=ww+4;});}
  else if(k==='row')o.push(T(w[1],w[2]+12,w[3],{b:w[5]})+R(w[1]+150,w[2]+5,120,6,'#eee',INK)+R(w[1]+150,w[2]+5,120*w[4],6,w[5]?OR:GR,'none')+(w[5]?R(w[1]-4,w[2],292,20,'none',OR,' stroke-width="2"'):''));
  else if(k==='dim')o.push(R(w[1],w[2],w[3],w[4],'#3b3833','none',' opacity=".35"'));
  else if(k==='panel')o.push(R(w[1],w[2],w[3],w[4],PA,INK));
  else if(k==='text')o.push(T(w[1],w[2],w[3]));
  else if(k==='grid'){for(var r=0;r<w[4];r++)for(var c=0;c<w[3];c++){var i=r*w[3]+c,f=i===w[6];o.push(R(w[1]+c*(w[5]+4),w[2]+r*(w[5]+4),w[5],w[5],f?OR:'#fff',INK,f?' stroke-width="2"':''));}}
  else if(k==='lines'){for(var j=0;j<w[4];j++)o.push(R(w[1],w[2]+j*9,w[3]*(j===w[4]-1?.6:1),4,'#cfc6b0','none'));}
  else if(k==='list')w[3].forEach(function(t,i){o.push(R(w[1],w[2]+i*22,170,18,i===w[4]?OR:'#fff',INK)+T(w[1]+6,w[2]+i*22+12.5,t,{b:i===w[4]}));});
  else if(k==='bar')o.push(R(w[1],w[2],w[3],8,'#eee',INK)+R(w[1],w[2],w[3]*w[4],8,OR,'none'));
  else if(k==='toast')o.push(R(w[1],w[2],130,20,PA,OR,' stroke-width="2"')+T(w[1]+6,w[2]+13.5,w[3]));
  else if(k==='slot')o.push(R(w[1],w[2],150,36,w[5]?OR:'#fff',INK,w[5]?' stroke-width="2"':'')+R(w[1]+4,w[2]+4,34,28,'#e9e2cf',GR)+T(w[1]+44,w[2]+15,w[3],{b:1})+T(w[1]+44,w[2]+29,w[4],{fs:9}));
  else if(k==='modal')o.push(R(w[1],w[2],w[3],w[4],PA,INK,' stroke-width="2"')+T(w[1]+8,w[2]+18,'⚠ '+w[5],{b:1})+T(w[1]+8,w[2]+36,w[6],{fs:9})+R(w[1]+8,w[2]+w[4]-26,50,18,OR,INK)+T(w[1]+14,w[2]+w[4]-13,'重试',{b:1})+R(w[1]+64,w[2]+w[4]-26,50,18,'#fff',INK)+T(w[1]+70,w[2]+w[4]-13,'取消'));
  else if(k==='hl')o.push(R(w[1],w[2],w[3],w[4],'none',OR,' stroke-width="3" stroke-dasharray="5 3"'));
  else if(k==='callout')o.push(R(w[1],w[2],tw(w[3])+16,22,PA,INK,' stroke-width="2"')+T(w[1]+8,w[2]+15,w[3],{b:1}));
  else if(k==='arrow')o.push('<path d="M'+w[1]+' '+w[2]+' l24 0 m-6 -6 l6 6 l-6 6" stroke="'+OR+'" stroke-width="3" fill="none"/>');
 });o.push('</svg>');return o.join('');}
// ---------- 生成器 ----------
var PG={};S.pages.forEach(function(p){PG[p.id]=p;});
var POS={title:[20,150],game:[200,150],pause:[380,150],settings:[600,20],save:[600,85],achieve:[600,150],inventory:[600,215],quest:[600,280],shop:[380,290],tutorial:[200,20]};
var EDGES=[['title','game','开始 / 继续'],['title','settings',''],['title','achieve',''],['title','save','读档'],['game','pause','Esc / Start'],['game','inventory','快捷键'],['game','quest','快捷键'],['game','shop','NPC'],['game','tutorial','首次遇到'],['pause','settings',''],['pause','save',''],['pause','inventory',''],['pause','quest',''],['pause','achieve',''],['pause','title','确认后']];
function form(){var f=$('genForm');var g=f.querySelector('input[name=genre]:checked').value;
 var pl=[].slice.call(f.querySelectorAll('input[name=plat]:checked')).map(function(x){return x.value;});
 var pg=[].slice.call(f.querySelectorAll('input[name=pg]:checked')).map(function(x){return x.value;});return {genre:g,platforms:pl,pages:pg};}
function rec(){var g=$('genForm').querySelector('input[name=genre]:checked').value,d=S.genre_default[g];$('genForm').querySelectorAll('input[name=pg]').forEach(function(x){x.checked=d.indexOf(x.value)>=0;});}
function flowSvg(sel){var nodes=['game'].concat(sel.filter(function(id){return POS[id];}));if(sel.indexOf('title')<0)nodes.unshift('title');
 var o=['<svg viewBox="0 0 760 340" role="img" aria-label="页面跳转与返回栈图" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC,Noto Sans SC,sans-serif"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="'+INK+'"/></marker></defs>'];
 var has=function(id){return nodes.indexOf(id)>=0;};
 EDGES.forEach(function(e){if(!has(e[0])||!has(e[1]))return;var a=POS[e[0]],b=POS[e[1]];var x1=a[0]+120,y1=a[1]+18,x2=b[0],y2=b[1]+18;if(b[0]<a[0]){x1=a[0];x2=b[0]+120;y1+=8;y2+=8;}if(b[0]===a[0]){x1=a[0]+60;x2=b[0]+60;y1=a[1]+(b[1]>a[1]?36:0);y2=b[1]+(b[1]>a[1]?0:36);}
  o.push('<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+INK+'" stroke-width="1.4" marker-end="url(#ah)"'+(e[1]==='title'?' stroke-dasharray="5 3"':'')+'/>');if(e[2])o.push(T((x1+x2)/2,(y1+y2)/2-4,e[2],{fs:9,a:'middle',c:'#3b3833'}));});
 nodes.forEach(function(id){var p=POS[id],nm=id==='game'?'游戏中':PG[id].name;o.push(R(p[0],p[1],120,36,id==='title'||id==='pause'?'#fbd7bd':'#fff',INK,' stroke-width="2"')+T(p[0]+60,p[1]+22,nm,{a:'middle',b:1,fs:12}));});
 o.push(T(20,330,'实线：前进（压栈）· 虚线：清空返回栈回主菜单 · 浅橙：返回栈的底（主菜单 / 暂停）',{fs:10,c:'#3b3833'}));o.push('</svg>');return o.join('');}
function exItems(st){var items=[];S.global_ex.forEach(function(g){if(g[0]==='购买失败'&&st.pages.indexOf('shop')<0)return;items.push({cat:'全局 · '+g[0],list:g[1]});});
 st.pages.forEach(function(id){var p=PG[id];items.push({cat:'页面 · '+p.name,list:p.states.map(function(s){return s[0]+'：'+s[1];})});});
 st.platforms.forEach(function(pl){items.push({cat:'平台 · '+pl,list:S.platform_ex[pl]});});
 items.push({cat:'输入所有权（t2）',list:['返回键只关闭最上层：弹窗 > 写入中 > 子页 > 页面','弹窗打开或存档写入中，页面栈不响应返回 / 打开 / 回主菜单','同一次按键不被两层同时处理']});return items;}
function gen(){var st=form(),sel=st.pages;
 $('genSum').textContent=st.genre+' · '+(st.platforms.join(' + ')||'未选平台')+' · '+sel.length+' 个页面';
 $('o-wf').innerHTML=sel.length?'<div class="wfgrid">'+sel.map(function(id,i){var p=PG[id];return '<div class="wfc"><h4><span class="cn">'+String(i+1).padStart(2,'0')+'</span>'+esc(p.name)+'</h4>'+wf(p.wf,p.name)+'<p class="small"><b>目的</b>：'+esc(p.purpose)+'</p><p class="small"><b>进入</b>：'+esc(p.enter.join('、'))+'</p></div>';}).join('')+'</div>':'<p>请至少勾选一个系统页面。</p>';
 $('o-flow').innerHTML='<div class="flowsvg">'+flowSvg(sel)+'</div><div class="tw"><table class="ledger dense"><thead><tr><th>页面</th><th>从哪进</th><th>按返回</th></tr></thead><tbody>'+sel.map(function(id){var p=PG[id];return '<tr><td><b>'+esc(p.name)+'</b></td><td>'+esc(p.enter.join('、'))+'</td><td>'+esc(p.back)+'</td></tr>';}).join('')+'</tbody></table></div>';
 $('o-focus').innerHTML=sel.map(function(id){var p=PG[id];return '<h4>'+esc(p.name)+'</h4><ol>'+p.focus.map(function(f){return '<li>'+esc(f)+'</li>';}).join('')+'</ol><ul class="small">'+st.platforms.map(function(pl){return '<li><b>'+esc(pl)+'</b>：'+esc(p.ctrl[pl])+'</li>';}).join('')+'</ul>';}).join('')||'<p>请至少勾选一个系统页面。</p>';
 $('o-ex').innerHTML=exItems(st).map(function(g,gi){return '<h4>'+esc(g.cat)+'</h4><ul class="chk">'+g.list.map(function(x,i){var id='ex'+gi+'_'+i;return '<li><label><input type="checkbox" id="'+id+'">'+esc(x)+'</label></li>';}).join('')+'</ul>';}).join('');
 return st;}
function md(){var st=form(),L=['# 系统 UI 交互文档 · '+st.genre,'','平台：'+(st.platforms.join('、')||'—')+' · 生成：方向 14 文档生成器（https://wulinjun007.github.io/sidebiz-14-indie-game-system-ui-kit/）','','> 模板来自公开指南与个人整理，不代表任何平台的认证要求。',''];
 L.push('## 页面清单','');st.pages.forEach(function(id,i){var p=PG[id];L.push((i+1)+'. '+p.name+'（'+p.group+'）：'+p.purpose);});L.push('');
 L.push('## 跳转与返回栈','','| 页面 | 从哪进 | 按返回 |','|---|---|---|');st.pages.forEach(function(id){var p=PG[id];L.push('| '+p.name+' | '+p.enter.join('、')+' | '+p.back.replace(/\|/g,'/')+' |');});L.push('');
 L.push('## 焦点与操作','');st.pages.forEach(function(id){var p=PG[id];L.push('### '+p.name,'');p.focus.forEach(function(f){L.push('- '+f);});st.platforms.forEach(function(pl){L.push('- **'+pl+'**：'+p.ctrl[pl]);});L.push('','常见错误：'+p.anti,'','检查项：');p.checks.forEach(function(c){L.push('- [ ] '+c);});L.push('','HMI 迁移：'+p.hmi,'');});
 L.push('## 异常态检查表','');exItems(st).forEach(function(g){L.push('### '+g.cat,'');g.list.forEach(function(x){L.push('- [ ] '+x);});L.push('');});return L.join('\n');}
function json(){var st=form();return JSON.stringify({generator:'sidebiz-14',genre:st.genre,platforms:st.platforms,pages:st.pages.map(function(id){var p=PG[id];return {id:p.id,name:p.name,purpose:p.purpose,enter:p.enter,back:p.back,focus:p.focus,controls:st.platforms.reduce(function(a,pl){a[pl]=p.ctrl[pl];return a;},{}),states:p.states,checks:p.checks};}),edges:EDGES.filter(function(e){return (st.pages.indexOf(e[0])>=0||e[0]==='game')&&(st.pages.indexOf(e[1])>=0||e[1]==='game');}).map(function(e){return {from:e[0],to:e[1],label:e[2]};}),exceptions:exItems(st)},null,2);}
function today(){return new Date(Date.now()+8*3600e3).toISOString().slice(0,10);}
function dl(name,text,type){var b=new Blob([text],{type:type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove();},500);}
$('dlMd').onclick=function(){dl('system-ui-doc-'+today()+'.md',md(),'text/markdown;charset=utf-8');};
$('dlJson').onclick=function(){dl('system-ui-doc-'+today()+'.json',json(),'application/json');};
$('genForm').addEventListener('change',function(e){if(e.target.name==='genre')rec();gen();});
$('recBtn').onclick=function(){rec();gen();};
var tabs=[].slice.call(document.querySelectorAll('.out-tabs [role=tab]'));
function selTab(t){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;$(x.getAttribute('aria-controls')).hidden=!on;});}
tabs.forEach(function(t,i){t.onclick=function(){selTab(t);};t.onkeydown=function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();var n=tabs[(i+d+tabs.length)%tabs.length];selTab(n);n.focus();};});
rec();gen();
window.SYS14={md:md,json:json};
// ---------- demo ----------
var scr=$('screen');if(!scr)return;
var stack=['title'],mem={},hasSave=false,saving=false,modalOpen=false,dev='kbm',lastFocus=null,vals={vol:70,sub:50},tab=0,modalReturn=null;
var grid=$('invGrid');for(var i=0;i<15;i++){var b=document.createElement('button');b.className='gbtn';b.id='it'+i;b.setAttribute('data-g','grid');b.setAttribute('data-l','格'+(i+1));b.textContent='格'+(i+1);b.setAttribute('aria-label','物品格 '+(i+1));grid.appendChild(b);}
function log(s){var l=$('log');var d=document.createElement('div');d.textContent=s;l.appendChild(d);l.scrollTop=l.scrollHeight;}
function toast(s,ms){var t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){t.hidden=true;},ms||1400);}
function top(){return stack[stack.length-1];}
function scrEl(id){return $('s-'+id);}
function layer(){return modalOpen?$('dm'):scrEl(top());}
function cands(){return [].slice.call(layer().querySelectorAll('button')).filter(function(b){return !b.disabled&&b.offsetParent!==null;});}
function defFocus(id){if(mem[id]&&document.getElementById(mem[id])&&!document.getElementById(mem[id]).disabled)return document.getElementById(mem[id]);
 if(id==='title')return hasSave?$('b-cont'):scrEl('title').querySelector('[data-go=game]');var c=scrEl(id).querySelectorAll('button:not([disabled])');
 if(id==='inv')return $('it0');if(id==='settings')return scrEl('settings').querySelector('[data-slider]');return c[0];}
function showTop(restore){['title','settings','game','pause','inv','save'].forEach(function(id){scrEl(id).hidden=id!==top();});
 $('stack').textContent=stack.map(function(id){return scrEl(id).getAttribute('data-title');}).join(' › ');var f=defFocus(top());if(f&&restore!=='init')f.focus();prompts();}
function go(id){if(saving){toast('正在存档，请稍候');log('拦截：存档写入中不能打开 '+id);return;}var cur=top();if(document.activeElement&&scr.contains(document.activeElement))mem[cur]=document.activeElement.id||'';
 stack.push(id);log('打开 '+scrEl(id).getAttribute('data-title'));showTop();}
function back(){if(modalOpen){closeModal('返回：只关闭弹窗');return;}if(saving){toast('正在存档，请勿返回');log('拦截：写入中按返回无效');return;}
 var cur=top();if(cur==='title'){confirmQuit();return;}if(cur==='game'){go('pause');return;}
 if(document.activeElement&&scr.contains(document.activeElement))mem[cur]=document.activeElement.id||'';
 stack.pop();log('返回到 '+scrEl(top()).getAttribute('data-title'));showTop(true);}
function ensureIds(){scr.querySelectorAll('button').forEach(function(b,i){if(!b.id)b.id='gb'+i;});}
ensureIds();
function modal(title,p,btns,defIdx){modalReturn=document.activeElement;modalOpen=true;$('dmT').textContent=title;$('dmP').textContent=p;var B=$('dmB');B.innerHTML='';
 btns.forEach(function(x,i){var b=document.createElement('button');b.className='gbtn';b.id='dmb'+i;b.textContent=x[0];b.setAttribute('data-l',x[0]);b.onclick=function(){x[1]();};B.appendChild(b);});
 $('dm').hidden=false;scr.querySelectorAll('.scr').forEach(function(s){s.setAttribute('inert','');});(B.children[defIdx||0]).focus();prompts();applyText();}
function closeModal(msg){modalOpen=false;$('dm').hidden=true;scr.querySelectorAll('.scr').forEach(function(s){s.removeAttribute('inert');});if(msg)log(msg);if(modalReturn&&document.body.contains(modalReturn)&&!modalReturn.closest('[hidden]'))modalReturn.focus();else{var f=defFocus(top());if(f)f.focus();}prompts();}
function confirmQuit(){modal('退出游戏？','未保存的设置会丢失。',[['取消',function(){closeModal('取消退出');}],['退出',function(){closeModal('（演示）已退出');}]],0);}
$('b-quit').onclick=confirmQuit;
$('b-cont').onclick=function(){stack=['title','game'];log('继续游戏');showTop();};
$('b-resume').onclick=function(){back();};
$('b-totitle').onclick=function(){modal('返回主菜单？',hasSave?'上次存档：刚刚。之后的进度会丢失。':'还没有存档，返回后本局进度会丢失。',[['取消',function(){closeModal('取消返回主菜单');}],['返回主菜单',function(){closeModal();stack=['title'];mem={};log('清空返回栈，回到主菜单');showTop();}]],0);};
scr.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.getAttribute('data-go'));};});
scr.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){setTab(+b.getAttribute('data-tab'));};});
function setTab(n){tab=(n+3)%3;scr.querySelectorAll('[data-tab]').forEach(function(b){b.setAttribute('aria-selected',String(+b.getAttribute('data-tab')===tab));});log('设置标签：'+['画面','音频','辅助功能'][tab]);}
$('b-reset').onclick=function(){modal('恢复默认设置？','当前分类的设置会恢复为默认值。',[['取消',function(){closeModal('取消恢复默认');}],['恢复默认',function(){vals={vol:70,sub:50};sliders();closeModal('已恢复默认');}]],0);};
function sliders(){scr.querySelectorAll('[data-slider]').forEach(function(b){var k=b.getAttribute('data-slider');b.setAttribute('data-v',vals[k]);b.textContent=label(b)+' '+vals[k];b.setAttribute('role','slider');b.setAttribute('aria-label',label(b));b.setAttribute('aria-valuemin','0');b.setAttribute('aria-valuemax','100');b.setAttribute('aria-valuenow',vals[k]);});}
grid.querySelectorAll('button').forEach(function(b){b.onclick=function(){toast('使用 '+b.textContent);log('使用 '+b.textContent);};});
scr.querySelectorAll('[data-slot]').forEach(function(b){b.onclick=function(){doSave(b);};});
function doSave(b){if(saving)return;saving=true;log('开始写入 '+b.getAttribute('data-l'));toast('正在存档，请勿关闭…',1200);b.setAttribute('aria-busy','true');
 setTimeout(function(){saving=false;b.removeAttribute('aria-busy');if($('failSave').checked){log('存档失败：存储空间不足（模拟），原存档保留');modal('存档失败','存储空间不足（模拟）。原来的存档没有被覆盖。',[['重试',function(){closeModal('重试存档');doSave(b);}],['取消',function(){closeModal('放弃这次存档');}]],0);}
 else{hasSave=true;$('b-cont').disabled=false;mem.title='b-cont';log('存档成功');toast('存档成功');}},1200);}
// 空间导航
function move(dir){var c=cands(),a=document.activeElement;if(!scr.contains(a)||c.indexOf(a)<0){var f=modalOpen?c[0]:defFocus(top());if(f)f.focus();return;}
 if(a.hasAttribute('data-slider')&&(dir==='left'||dir==='right')){var k=a.getAttribute('data-slider');vals[k]=Math.max(0,Math.min(100,vals[k]+(dir==='right'?10:-10)));sliders();log(label(a)+' → '+vals[k]);return;}
 var r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,best=null,bd=1e9;
 c.forEach(function(b){if(b===a)return;var q=b.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2,dx=x-cx,dy=y-cy,ok=false,main=0,cross=0;
  if(dir==='right'){ok=q.left>=r.right-2;main=dx;cross=dy;}else if(dir==='left'){ok=q.right<=r.left+2;main=-dx;cross=dy;}else if(dir==='down'){ok=q.top>=r.bottom-2;main=dy;cross=dx;}else{ok=q.bottom<=r.top+2;main=-dy;cross=dx;}
  if(!ok)return;var d=main+Math.abs(cross)*2;if(d<bd){bd=d;best=b;}});
 if(!best){log('边界：'+dir+' 方向没有可移动的项，焦点停住');return;}
 var g=best.getAttribute('data-g');if(g&&g!==a.getAttribute('data-g')&&mem['g:'+g]){var m=document.getElementById(mem['g:'+g]);if(m&&c.indexOf(m)>=0)best=m;}
 if(a.getAttribute('data-g'))mem['g:'+a.getAttribute('data-g')]=a.id;best.focus();}
function label(b){return document.body.classList.contains('pseudo')?pseudo(b.getAttribute('data-l')):b.getAttribute('data-l');}
// 输入
function setDev(d,src){if(dev===d)return;dev=d;document.querySelectorAll('input[name=dev]').forEach(function(x){x.checked=x.value===d;});log('输入设备：'+{kbm:'键鼠',xbox:'手柄（Xbox 布局）',nin:'手柄（任天堂布局）'}[d]+(src?'（'+src+'）':''));prompts();}
document.querySelectorAll('input[name=dev]').forEach(function(x){x.onchange=function(){setDev(x.value,'手动选择');padLayout=x.value==='nin'?'nin':'xbox';};});
var padLayout='xbox';
function prompts(){var p=$('prompts');var t={kbm:'Enter 确认 · Esc 返回',xbox:'Ⓐ 确认 · Ⓑ 返回',nin:'Ⓐ 确认（右）· Ⓑ 返回（下）'}[dev];if(top()==='settings'&&!modalOpen)t=(dev==='kbm'?'Q/E 切页 · ':'LB/RB 切页 · ')+t;p.textContent=t;}
scr.addEventListener('keydown',function(e){var k=e.key,map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
 if(map[k]){e.preventDefault();setDev('kbm');move(map[k]);}
 else if(k==='Escape'||k==='Backspace'){e.preventDefault();setDev('kbm');back();}
 else if((k==='p'||k==='P')&&top()==='game'&&!modalOpen){setDev('kbm');go('pause');}
 else if((k==='q'||k==='e'||k==='Q'||k==='E')&&top()==='settings'&&!modalOpen){setDev('kbm');setTab(tab+(k.toLowerCase()==='e'?1:-1));}
 else if(k==='Enter'||k===' '){setDev('kbm');}});
// 手柄：标准映射 0 下 1 右 9 Start 12–15 方向；任天堂布局确认 = 1，返回 = 0
var prev=[],rep={},raf=null;
function poll(){var gps=navigator.getGamepads?navigator.getGamepads():[],gp=null;for(var i=0;i<gps.length;i++)if(gps[i]){gp=gps[i];break;}
 if(gp){var now=performance.now(),btn=function(i){return gp.buttons[i]&&gp.buttons[i].pressed;};
  var dirs={up:btn(12)||gp.axes[1]<-0.5,down:btn(13)||gp.axes[1]>0.5,left:btn(14)||gp.axes[0]<-0.5,right:btn(15)||gp.axes[0]>0.5};
  Object.keys(dirs).forEach(function(d){if(dirs[d]){if(!rep[d]){rep[d]=now+300;padAct();move(d);}else if(now>rep[d]){rep[d]=now+120;move(d);}}else rep[d]=0;});
  var ok=padLayout==='nin'?1:0,bk=padLayout==='nin'?0:1;
  if(btn(ok)&&!prev[ok]){padAct();var a=document.activeElement;if(scr.contains(a))a.click();else{var f=defFocus(top());if(f)f.focus();}}
  if(btn(bk)&&!prev[bk]){padAct();back();}
  if(btn(9)&&!prev[9]){padAct();if(top()==='game'&&!modalOpen)go('pause');else if(top()==='pause'&&!modalOpen)back();}
  if(btn(4)&&!prev[4]&&top()==='settings'){padAct();setTab(tab-1);}if(btn(5)&&!prev[5]&&top()==='settings'){padAct();setTab(tab+1);}
  prev=gp.buttons.map(function(b){return b.pressed;});}
 raf=requestAnimationFrame(poll);}
function padAct(){setDev(padLayout==='nin'?'nin':'xbox','手柄输入');if(!scr.contains(document.activeElement)){var f=modalOpen?cands()[0]:defFocus(top());if(f)f.focus();}}
window.addEventListener('gamepadconnected',function(e){log('手柄已连接：'+e.gamepad.id.slice(0,40));if(!raf)poll();});
window.addEventListener('gamepaddisconnected',function(){log('手柄断开');if(top()==='game')go('pause');toast('手柄已断开，请重新连接');});
if(navigator.getGamepads&&[].slice.call(navigator.getGamepads()).some(Boolean))poll();
// 伪本地化与溢出
var AC={a:'ȧ',b:'ƀ',c:'ƈ',d:'ḓ',e:'ḗ',f:'ƒ',g:'ɠ',h:'ħ',i:'ī',k:'ķ',l:'ŀ',m:'ḿ',n:'ƞ',o:'ǿ',p:'ƥ',r:'ř',s:'ş',t:'ŧ',u:'ŭ',w:'ẇ',y:'ẏ',z:'ẑ'};
var EN={'继续游戏':'Continue','新游戏':'New Game','设置':'Settings','退出到桌面':'Quit to Desktop','画面':'Graphics','音频':'Audio','辅助功能':'Accessibility','主音量':'Master Volume','字幕背景不透明度':'Subtitle Background Opacity','恢复默认':'Restore Defaults','打开背包':'Open Inventory','继续':'Resume','存档':'Save Game','背包':'Inventory','返回主菜单':'Return to Main Menu','全部':'All','武器':'Weapons','消耗品':'Consumables','存档 1 · 灯塔':'Slot 1 · Lighthouse','存档 2 · 码头':'Slot 2 · Harbour','空存档位':'Empty Slot','取消':'Cancel','退出':'Quit','重试':'Retry'};
function pseudo(s){var en=EN[s]||(s.indexOf('格')===0?'Slot '+s.slice(1):s);return '['+en.replace(/[aeiou]/g,function(v){return (AC[v]||v)+(AC[v]||v);}).replace(/[a-z]/g,function(c){return AC[c]||c;})+']';}
function applyText(){var ps=$('pseudo').checked,two=$('ovf').value==='two';document.body.classList.toggle('pseudo',ps);
 scr.querySelectorAll('.gbtn').forEach(function(b){var l=b.getAttribute('data-l');if(!l)return;var t=ps?pseudo(l):l;if(b.hasAttribute('data-slider'))t+=' '+vals[b.getAttribute('data-slider')];b.textContent=t;b.title=t;b.classList.toggle('wrap2',two);b.classList.remove('fit');if(two&&b.offsetParent!==null&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1))b.classList.add('fit');});
 var n=0,tot=0;scr.querySelectorAll('.gbtn').forEach(function(b){if(b.offsetParent===null)return;tot++;if(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)n++;});
 $('ovfCount').textContent='当前画面 '+tot+' 个按钮，被截断 '+n+' 个（'+(two?'允许两行，仍放不下缩到 12px':'省略号')+'；悬停 / 焦点时 title 显示全文）';}
$('pseudo').onchange=function(){applyText();log($('pseudo').checked?'切到伪本地化文本':'切回中文');};$('ovf').onchange=function(){applyText();log('溢出处理：'+($('ovf').value==='two'?'允许两行':'省略号'));};
var _show=showTop;showTop=function(r){_show(r);applyText();};
sliders();showTop('init');
window.DEMO14={stack:function(){return stack.slice();},saving:function(){return saving;},modal:function(){return modalOpen;},dev:function(){return dev;}};
})();