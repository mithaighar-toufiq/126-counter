var KEY='tousi126counters';
var state;
try{state=JSON.parse(localStorage.getItem(KEY))}catch(e){state=null}
if(!state||!state.counters||!state.counters.length){
 state={counters:[{id:1,name:'Push-ups',count:0,step:1,target:50},{id:2,name:'Glasses of water',count:0,step:1,target:8}],log:[],active:1,nextId:3};
}
function $(id){return document.getElementById(id)}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function addLog(msg){
 var time=new Date().toLocaleTimeString();
 state.log.unshift(time+' — '+msg);state.log=state.log.slice(0,100);save();renderLog();
}
function renderLog(){$('log').innerHTML=state.log.length?state.log.map(function(l){return '<li>'+esc(l)+'</li>'}).join(''):'<li>No activity yet.</li>'}
function find(id){return state.counters.filter(function(c){return c.id===id})[0]}
function change(id,dir){
 var c=find(id);if(!c)return;
 var before=c.count;c.count+=dir*c.step;
 addLog(c.name+': '+before+' -> '+c.count+(c.target&&c.count>=c.target&&before<c.target?' (target reached)':''));
 render();
}
function render(){
 $('grid').innerHTML=state.counters.map(function(c){
  var pct=c.target>0?Math.min(100,Math.max(0,c.count/c.target*100)):0;
  var goal=c.target>0?('<div class="bar"><i style="width:'+pct+'%"></i></div><div class="goal '+(c.count>=c.target?'done':'')+'">'+
    (c.count>=c.target?'Target reached: ':'Target: ')+c.count+' / '+c.target+' ('+Math.round(pct)+'%)</div>'):'<div class="goal">No target set</div>';
  return '<article class="counter'+(state.active===c.id?' active':'')+'" data-card="'+c.id+'"><h3>'+esc(c.name)+'</h3>'+
  '<div class="count">'+c.count+'</div>'+goal+
  '<div class="row"><button class="big" data-dec="'+c.id+'" aria-label="Decrease">−</button>'+
  '<button class="big" data-inc="'+c.id+'" aria-label="Increase">+</button></div>'+
  '<div class="row"><label>Step <input type="number" min="1" max="1000" value="'+c.step+'" data-step="'+c.id+'"></label>'+
  '<label>Target <input type="number" min="0" max="100000" value="'+c.target+'" data-target="'+c.id+'"></label></div>'+
  '<div class="row"><button class="ghost" data-reset="'+c.id+'">Reset</button>'+
  '<button class="danger" data-del="'+c.id+'">Delete</button></div></article>';
 }).join('')||'<p>No counters. Add one above.</p>';
 document.querySelectorAll('[data-card]').forEach(function(el){el.addEventListener('click',function(){state.active=+el.dataset.card;save();render()})});
 document.querySelectorAll('[data-inc]').forEach(function(b){b.onclick=function(e){e.stopPropagation();state.active=+b.dataset.inc;change(+b.dataset.inc,1)}});
 document.querySelectorAll('[data-dec]').forEach(function(b){b.onclick=function(e){e.stopPropagation();state.active=+b.dataset.dec;change(+b.dataset.dec,-1)}});
 document.querySelectorAll('[data-step]').forEach(function(inp){inp.onchange=function(){
  var v=parseInt(inp.value,10),c=find(+inp.dataset.step);
  if(isNaN(v)||v<1||v>1000){$('err').textContent='Step must be 1–1000.';render();return}
  $('err').textContent='';c.step=v;save();addLog(c.name+' step set to '+v);render();
 }});
 document.querySelectorAll('[data-target]').forEach(function(inp){inp.onchange=function(){
  var v=parseInt(inp.value,10),c=find(+inp.dataset.target);
  if(isNaN(v)||v<0){$('err').textContent='Target must be 0 or more (0 = no target).';render();return}
  $('err').textContent='';c.target=v;save();render();
 }});
 document.querySelectorAll('[data-reset]').forEach(function(b){b.onclick=function(e){e.stopPropagation();
  var c=find(+b.dataset.reset);if(confirm('Reset "'+c.name+'" from '+c.count+' to 0?')){c.count=0;addLog(c.name+' reset to 0');render()}
 }});
 document.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(e){e.stopPropagation();
  var c=find(+b.dataset.del);
  if(confirm('Delete counter "'+c.name+'"?')){state.counters=state.counters.filter(function(x){return x.id!==c.id});
   if(state.active===c.id)state.active=state.counters.length?state.counters[0].id:null;
   addLog('Deleted counter '+c.name);render()}
 }});
 renderLog();
}
$('addBtn').onclick=function(){
 var name=$('newName').value.trim();
 if(!name){$('err').textContent='Give the counter a name first.';return}
 if(state.counters.some(function(c){return c.name.toLowerCase()===name.toLowerCase()})){$('err').textContent='A counter with that name already exists.';return}
 $('err').textContent='';
 var c={id:state.nextId++,name:name,count:0,step:1,target:0};
 state.counters.push(c);state.active=c.id;$('newName').value='';
 addLog('Added counter '+name);render();
};
$('newName').addEventListener('keydown',function(e){if(e.key==='Enter')$('addBtn').click()});
$('resetAll').onclick=function(){
 if(confirm('Reset ALL counters to 0?')){state.counters.forEach(function(c){c.count=0});addLog('All counters reset');render()}
};
$('clearLog').onclick=function(){state.log=[];save();renderLog()};
document.addEventListener('keydown',function(e){
 if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
 var c=find(state.active);if(!c)return;
 if(e.key==='+'||e.key==='=')change(c.id,1);
 else if(e.key==='-'||e.key==='_')change(c.id,-1);
 else if(e.key==='0'){if(confirm('Reset "'+c.name+'" to 0?')){c.count=0;addLog(c.name+' reset to 0 (keyboard)');render()}}
});
render();
