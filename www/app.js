const L={name:'Player',flag:'Flag',pos:'Position',shirt:'Shirt',role:'Role',nick:'Nickname',season:'Season',sign:'Sign value €M',value:'Contract value €M',from:'From club',cfrom:'Contract from',ctill:'Contract till',debut:'Debut year',debutAge:'Debut age',nat:'Nationality',club:'Club',yearly:'Yearly wage €M',wyears:'Wage years',mvalue:'Market value €M',bonus:'Bonus €M',status:'Status (Active/Sold/Retired)',sold:'Sold at €M',to:'Sold to',soldSeason:'Season sold',
md:'Matchday',merch:'Merchandise',spon:'Sponsorships',tv:'Broadcasting',prize:'Prize money',sales:'Player sales',orev:'Other revenue',sal:'Salaries',oexp:'Other expenses',buy:'Players bought',ex:'Extra expense'};
const T={Home:0,Profiles:'name pos debutAge debut nat club status','Core XI':'name shirt pos role nick',Contracts:'name flag pos season sign value from',Wages:'name yearly wyears mvalue bonus',Finance:'season md merch spon tv prize sales orev sal oexp buy'};
for(const k in T)if(T[k])T[k]=T[k].split(' ');
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),num=v=>parseFloat(String(v??'').replace(/[€M,\s]/g,''))||0,money=v=>(v<0?'-':'')+'€'+Math.abs(Math.round(v*10)/10)+'M';
let db;try{db=JSON.parse(localStorage.hq2)}catch(e){}
db=db||{year:2027,p:[],f:[]};
let tab='Home',q='',past=false;
const save=()=>{try{localStorage.hq2=JSON.stringify(db)}catch(e){alert('Could not save')}},list=()=>tab=='Finance'?db.f:db.p,key=()=>T[tab][0];
const ALL='name flag pos season sign value from cfrom ctill status sold to soldSeason'.split(' ');
let view='Active';
function setView(v){view=v;T.Contracts=(v=='Sold'?'name sold to soldSeason':'name flag pos season sign value from').split(' ');draw()}
const total=(k,by,season)=>db.p.filter(p=>season&&p[by]==season).reduce((a,p)=>a+num(p[k]),0);
function auto(r){return{...r,sales:r.sales||total('sold','soldSeason',r.season),buy:r.buy||total('sign','season',r.season)}}
function fin(r){r=auto(r);const rev=['md','merch','spon','tv','prize','sales','orev'].reduce((a,k)=>a+num(r[k]),0),exp=['sal','oexp','buy'].reduce((a,k)=>a+num(r[k]),0),tax=Math.round(Math.max(0,rev-exp)*.2);return{rev,exp,tax,profit:rev-exp-tax}}
function extra(r){const o=[];if(tab=='Finance'){const f=fin(r);o.push(['Revenue',money(f.rev)],['Expenses',money(f.exp)],['Tax 20%',money(f.tax)],['Profit',money(f.profit)])}
if(tab=='Profiles'&&r.debut)o.push(['Age in '+db.year,db.year-num(r.debut)+num(r.debutAge)]);
if(tab=='Wages')o.push(['Total',money(num(r.yearly)*num(r.wyears)+num(r.bonus))]);
return o}
const isPast=r=>/sold|retired/i.test(r.status||'');
function draw(){$('#h').textContent=tab=='Home'?'Club HQ':tab;$('#n').innerHTML=Object.keys(T).map(t=>`<button class="${t==tab?'on':''}" onclick="go('${t}')">${t}</button>`).join('');
if(tab=='Home')return home();
const seg=tab=='Contracts'?`<div class="bar seg">${[['Active','Active squad'],['Bought','Players bought'],['Sold','Players sold']].map(([v,n])=>`<button class="${v==view?'on':''}" onclick="setView('${v}')">${n}</button>`).join('')}</div>`:'';
$('#m').innerHTML=seg+`<div class="bar"><input placeholder="Search" value="${esc(q)}" oninput="q=this.value;rows()"><button onclick="edit(-1)">Add</button><button onclick="bulk()">Bulk import</button><button onclick="copy()">Copy to Sheets</button>${/Profiles/.test(tab)?`<button class="${past?'on':''}" onclick="past=!past;draw()">Past players</button>`:''}</div><div id="r"></div>`;rows()}
function shown(){let a=list().filter(r=>String(r[key()]).toLowerCase().includes(q.toLowerCase()));if(tab=='Contracts')return a.filter(r=>view=='Active'?!isPast(r):view=='Sold'?/sold/i.test(r.status):r.from&&!/academy/i.test(r.from));
if(tab!='Finance')a=a.filter(r=>isPast(r)==(past&&/Profiles/.test(tab)));
if(tab=='Core XI'){const o=r=>['Starter','1st Choice Sub','Substitute','Reserves'].indexOf(r.role)+1||9;a.sort((x,y)=>o(x)-o(y))}return a}
function squad(){const a=shown(),sv=view=='Sold',sum=a.reduce((t,r)=>t+num(sv?r.sold:r.sign),0);
return `<div class="banner">${view=='Active'?'Active squad':'Players '+view.toLowerCase()}<small>${a.length} players, ${money(sum)} ${sv?'received':'spent'}</small></div><div class="two">${a.map(r=>`<div class="pc" onclick="edit(${db.p.indexOf(r)})">${[[esc(r.name)+' '+esc(r.flag),esc(sv?r.soldSeason:r.season)],[esc(r.pos),money(num(sv?r.sold:r.sign))],[money(num(sv?r.sign:r.value)),esc(sv?(r.to?'To '+r.to:''):(r.from?'From '+r.from:''))]].map(([x,y])=>`<p><span>${x}</span><span>${y}</span></p>`).join('')}</div>`).join('')}</div>`+(a.length?'':'<div class="card">No players here yet. Tap Add or Bulk import.</div>')}
function rows(){if(tab=='Contracts'){$('#r').innerHTML=squad();return}$('#r').innerHTML=shown().map(r=>`<div class="card" onclick="edit(${list().indexOf(r)})"><div class="top"><span>${esc(r[key()])} ${esc(r.flag)}</span><b>${esc(tab=='Core XI'?'#'+(r.shirt||'-'):r.pos||'')}</b></div><div class="grid">${T[tab].slice(1).filter(k=>k!='flag').map(k=>[L[k],r[k]]).concat(extra(r)).map(([a,b])=>`<div><small>${a}</small>${esc(b||b===0?b:'-')}</div>`).join('')}</div></div>`).join('')||'<div class="card">Nothing here yet. Tap Add or Bulk import.</div>'}
function home(){const a=db.p.filter(r=>!isPast(r)),s=k=>a.reduce((t,r)=>t+num(r[k]),0),f=db.f.map(fin),max=Math.max(1,...f.map(x=>Math.abs(x.profit)));
$('#m').innerHTML=`<div class="stats">${[['Active players',a.length],['Contract value',money(s('value'))],['Yearly wages',money(s('yearly'))],['Total profit',money(f.reduce((t,x)=>t+x.profit,0))]].map(([k,v])=>`<div class="card"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div><div class="card"><small>Profit by season</small><div class="chart">${f.map((x,i)=>`<i class="${x.profit<0?'neg':''}" style="height:${Math.abs(x.profit)/max*100}%" title="${esc(db.f[i].season)}"></i>`).join('')}</div></div><div class="card"><small>Current year (sets player ages)</small><input type="number" value="${db.year}" onchange="db.year=+this.value;save()"></div>`}
function go(t){tab=t;q='';past=false;draw();scrollTo(0,0)}
function modal(h){$('#d').innerHTML=h+'<div class="bar" style="margin:14px 0 0"><button onclick="$(\'#d\').close()">Close</button></div>';$('#d').showModal()}
function edit(i){const r=list()[i]||{};const F=tab=='Contracts'?ALL:T[tab];modal(F.map(k=>`<label>${L[k]}</label><input id="f_${k}" value="${esc(r[k])}">`).join('')+`<div class="bar" style="margin-top:14px"><button onclick="put(${i})">Save</button>${i<0?'':`<button onclick="del(${i})">Delete everywhere</button>`}</div>`)}
function put(i){const o={};(tab=='Contracts'?ALL:T[tab]).forEach(k=>o[k]=$('#f_'+k).value.trim());if(!o[key()])return alert(L[key()]+' is required');if(i<0){if(tab=='Contracts'){for(const k in o)if(!o[k])delete o[k]}merge([o])}else Object.assign(list()[i],o);done()}
function del(i){if(confirm('Delete this record from every tab?')){list().splice(i,1);done()}}
function done(){save();$('#d').close();draw()}
function merge(a){const k=key(),l=list();a.forEach(o=>{const sv=tab=='Contracts'&&view=='Sold';if(sv)o.status='Sold';
const m=l.filter(r=>String(r[k]).toLowerCase()==o[k].toLowerCase());
const x=m.find(r=>sv?o.soldSeason&&r.soldSeason==o.soldSeason:o.season&&r.season==o.season)||m.find(r=>!isPast(r))||(tab=='Contracts'?null:m[0]);
x?Object.assign(x,o):l.push(Object.assign(tab=='Finance'?{}:{status:'Active'},o))})}
function bulk(){modal(`<b>Paste rows from your sheet</b><small>Column order: ${T[tab].map(k=>L[k]).join(', ')}. One record per line. Matching names are updated; empty cells are left as they were.</small><textarea id="t"></textarea><div class="bar" style="margin-top:12px"><button onclick="imp()">Import rows</button></div>`)}
function imp(){const a=[];$('#t').value.split('\n').forEach(line=>{if(!line.trim())return;const c=line.split(line.includes('\t')?'\t':','),o={};T[tab].forEach((k,i)=>{const v=(c[i]||'').trim();if(v)o[k]=v});if(o[key()]&&!/^(player|name|season)$/i.test(o[key()]))a.push(o)});merge(a);done();alert(a.length+' rows imported')}
function out(text){modal(`<textarea id="t" readonly>${esc(text)}</textarea>`);$('#t').select();document.execCommand('copy')}
function copy(){out([T[tab].map(k=>L[k]).join('\t'),...shown().map(r=>T[tab].map(k=>r[k]??'').join('\t'))].join('\n'))}
function tools(){modal(`<b>Backup and restore</b><div class="bar" style="margin-top:12px"><button onclick="out(JSON.stringify(db))">Copy backup</button></div><textarea id="b" placeholder="Paste a backup here"></textarea><div class="bar" style="margin-top:12px"><button onclick="restore()">Restore backup</button></div>`)}
function restore(){try{const x=JSON.parse($('#b').value);if(!Array.isArray(x.p)||!Array.isArray(x.f))throw 0;if(confirm('Replace all data with this backup?')){db=x;done()}}catch(e){alert('That is not a Club HQ backup')}}
draw();
