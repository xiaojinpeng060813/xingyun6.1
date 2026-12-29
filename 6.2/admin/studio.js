'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=$('#root'),sheet=$('#sheet'),msg=$('#msg')
const offline61=!!window.demo61
let en=localStorage.studioLang==='en',light=localStorage.studioTheme==='light',token=sessionStorage.studioToken||'',db,page='home',category='pet',query='',filter='',index=0,job=0
const T=(a,b)=>en?b:a,E=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k])),fmt=n=>n?new Date(n).toLocaleString(en?'en-GB':'zh-CN',{month:'2-digit',day:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'—'
const paths={home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',users:'M3 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 4 0 7M19 14q3 1 3 6',devices:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 18h4',plans:'M2 6l5 5 5-8 5 8 5-5-3 12H5zM7 21h10',gifts:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C0 9 7-4 12 9 17-4 24 9 12 9',catalog:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',growth:'M2 20h20M4 15l5-6 4 4 7-10M14 3h6v6',inbox:'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',settings:'M3 6h5m4 0h9M3 17h10m4 0h4M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',log:'M3 10a9 9 0 1 1 1 7M3 4v6h6M12 7v6l4 2',logout:'M10 3H4v18h6M9 12h13m-5-5 5 5-5 5',orders:'M5 3h14v19l-4-3-3 3-3-3-4 3zM9 8h6m-6 5h4',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',moon:'M20 16A9 9 0 0 1 8 3a9 9 0 1 0 12 13',open:'M13 3h8v8M21 3 10 14M9 5H4v15h15v-5',next:'M9 5l7 7-7 7',menu:'M3 5h18M3 12h18M3 19h18',close:'M6 6l12 12M18 6 6 18',star:'M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z',plus:'M4 12h16M12 4v16',refresh:'M20 9A8.5 8.5 0 1 0 20 16M20 3v6h-6'}
const icon=(k,n=18)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+(paths[k]||paths.star)+'"/></svg>'
const brand='<div class="brand"><svg viewBox="0 0 48 48" width="39" height="39" fill="none" stroke="currentColor"><circle cx="24" cy="24" r="16"/><ellipse cx="24" cy="24" rx="23" ry="7" transform="rotate(-36 24 24)"/><path fill="currentColor" d="M24 1Q26 22 39 24 26 25 24 47 22 26 9 24 22 22 24 1"/></svg><div>NEBULA<small>STUDIO · 6.2</small></div></div>'
const sections={home:['数据总览','Overview'],users:['用户管理','Users'],devices:['设备管理','Devices'],plans:['会员方案','Membership'],orders:['模拟订单','Demo orders'],gifts:['礼品管理','Gifts'],catalog:['内容管理','Library'],growth:['守护成长','Progression'],inbox:['用户反馈','Feedback'],settings:['系统与版本','System'],log:['操作日志','Audit log']}
const kinds={pet:['守护兽','Guardians'],tarot:['塔罗牌','Tarot'],task:['每日任务','Daily rituals'],book:['答案之书','Answers'],calm:['静心鼓励语','Reflections'],emblem:['勋章纹样','Emblems'],crystal:['能量水晶','Energy crystals'],sky:['音乐背景','Music skies']}
const tones=['#859afb','#b995f9','#47c6ad','#db9856','#ef809c','#69b3ef','#8296cb','#58cedc']
const keys=Object.keys(kinds),edit=()=>db.role!=='reader',owner=()=>db.role==='owner',btn=(a,x,c='soft',title='')=>'<button type="button" data-act="'+E(a)+'" class="'+c+'" '+(title?'title="'+E(title)+'" aria-label="'+E(title)+'"':'')+'>'+x+'</button>',tag=(x,c='mint')=>'<span class="tag '+c+'">'+E(x)+'</span>',label=k=>T(...(sections[k]||kinds[k]||[k,k])),me=id=>db.accounts.find(a=>a.id===id)?.name||'—'
function notify(x){(sheet.open?sheet:document.body).appendChild(msg);msg.textContent=x;clearTimeout(notify.t);notify.t=setTimeout(()=>msg.textContent='',3300)}
let parentDetail=''
function close(){parentDetail='';document.body.appendChild(msg);sheet.close()}
function previous(){if(parentDetail){let id=parentDetail;parentDetail='';return item(id)}close()}
function dialog(title,body){close();sheet.innerHTML='<div class="between"><h2>'+title+'</h2>'+btn('close',icon('close'),'icon',T('关闭','Close'))+'</div><div class="stack">'+body+'</div>';sheet.showModal();sheet.scrollTop=0}
sheet.oncancel=e=>{e.preventDefault();previous()}
sheet.onclick=e=>{if(e.target===sheet)previous()}
async function api(op,fields={}){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({op,...fields})}),x=await r.json()
 if(r.status===401){token='';sessionStorage.removeItem('studioToken');close();auth()}
 if(!r.ok)throw Error(x.error||r.status)
 return x
}
function theme(){if(typeof searchCache62!=='undefined'&&db?.content)for(const x of db.content)searchCache62.delete(x);document.documentElement.dataset.theme=light?'light':'dark';document.documentElement.lang=en?'en':'zh-CN';localStorage.studioTheme=light?'light':'dark';localStorage.studioLang=en?'en':'zh'}
const tools=()=>btn('theme',icon(light?'moon':'sun'),'icon',T('切换配色','Change theme'))+btn('lang',en?'中文':'EN','text')
function sky(){
 let stars='',rays=''
 for(let i=0;i<220;i++)stars+='<circle cx="'+(i*431.43%1000)+'" cy="'+(i*i*13.456%180)+'" r="'+(.38+i%6*.15)+'" opacity="'+(.14+i%7*.113)+'"/>'
 for(let i=0;i<96;i++)rays+='<path transform="rotate('+i*3.75+')" d="M0 -104v'+(i%8?4:13)+'"/>'
 return '<svg class="cosmos" viewBox="0 0 1000 180" preserveAspectRatio="xMaxYMid slice"><defs><radialGradient id="orb" cx="26%" cy="10%" r="83%"><stop stop-color="#fff4c8"/><stop offset=".14" stop-color="#dcb297"/><stop offset=".44" stop-color="#745879"/><stop offset=".85" stop-color="#2d365c"/><stop offset="1" stop-color="#101935"/></radialGradient></defs><g fill="white">'+stars+'</g><g transform="translate(820 108) rotate(-22)" fill="none" stroke-width=".85" stroke="#fcd99f"><g opacity=".54"><circle r="86"/><circle r="114"/><circle r="149"/>'+rays+'<ellipse rx="224" ry="46"/><ellipse rx="67" ry="146" transform="rotate(49)"/></g><circle r="62" fill="url(#orb)"/><path d="M-165 -18a166 39 0 1 0 330 0" stroke-width="2"/><path d="M-186 -18a187 43 0 1 0 372 0"/><circle cx="105" cy="18" r="6" fill="url(#orb)"/><circle cx="-133" cy="-17" r="11" fill="url(#orb)"/><path d="M-95 -98q0 15 14 16-14 1-14 18-1-17-15-18 14 0 15-16" fill="white"/></g></svg>'
}
const field=(name,txt,v='',type='text',ext='')=>'<label>'+txt+'<input name="'+name+'" type="'+type+'" value="'+E(v)+'" '+ext+'></label>',area=(name,txt,v='',max=360)=>'<label>'+txt+'<textarea name="'+name+'" maxlength="'+max+'">'+E(v)+'</textarea></label>'
const form=(cmd,body,text=T('保存','Save'))=>'<form class="stack" data-form="'+cmd+'">'+body+'<button class="primary">'+text+'</button></form>'
function auth(){db=null;theme();root.innerHTML='<div class="auth">'+sky()+'<div class="tools">'+tools()+'</div><div class="card stack">'+brand+'<h1>'+T('登录管理端','Studio sign in')+'</h1>'+form('auth',field('name',T('管理员','Administrator'),'admin','text','required autocomplete="username"')+field('password',T('密码','Password'),'','password','required autocomplete="current-password"'),T('进入工作台','Open workspace'))+'<p>'+T('首次设置或重置密码，请从本机启动器打开。','Open the launcher to set or reset your password.')+'</p>'+(sessionStorage.launch61&&!offline61?btn('reset61',T('重置管理员密码','Reset admin password'),'ring'):'')+'<a href="/app" target="_blank" rel="noopener">'+icon('devices')+T('打开用户端','Launch device')+'</a></div></div>'}
async function dashboard62(){
 const prev=db,fresh=await api('dashboard',{catalogRev:prev?.catalogRev})
 if(fresh.content==null&&prev)fresh.content=prev.content
 return fresh
}
async function load(reset=false){db=await dashboard62();draw(reset);if(!offline61)watch61()}
function draw(reset=false){
 if(!token)return auth()
 if(reset){index=0;query=filter='';scrollTo(0,0)}
 theme();document.body.classList.remove('open')
 const n=db.messages.filter(m=>m.status!=='closed').length
 root.innerHTML='<aside>'+brand+'<nav>'+Object.keys(sections).map(k=>({home:[T('工作台','Workspace')],plans:[T('订阅运营','Commerce')],catalog:[T('产品内容','Experience')],settings:[T('系统','System')]}[k]?.map(x=>'<div class="caption">'+x+'</div>').join('')||'')+btn('go:'+k,icon(k)+label(k)+(k==='inbox'&&n?tag(n):''),page===k?'selected':'')).join('')+'</nav><footer class="row"><div class="avatar">'+E(db.actor[0].toUpperCase())+'</div><div class="grow">'+E(db.actor)+'<small class="block">'+E(db.role)+'</small></div>'+btn('logout',icon('logout'),'icon',T('退出','Sign out'))+'</footer></aside><div class="veil" data-act="menu"></div><main><header class="between"><div class="row"><button id="menu" data-act="menu">'+icon('menu')+'</button><span class="caption"><i class="dot"></i>'+(offline61?T('离线演示 · 模拟数据','Offline demo · Sample data'):'<span id="signal61">'+T('本机服务','Local Studio')+'</span>')+'</span><span class="wide muted">　/　 '+label(page)+'</span></div><div class="row">'+btn('reload',icon('refresh'),'icon',T('同步数据','Refresh'))+tools()+'<a href="/app" target="_blank" rel="noopener" class="ring">'+icon('open',16)+T('用户端','App')+'</a></div></header><section class="stack" id="main"></section></main>'
 $('#main').innerHTML=page==='home'?dashboard():'<div class="between"><h1>'+label(page)+'</h1><small>V'+E(db.rules.version)+' · '+T('发布','Revision')+' '+db.rev+'</small></div>'+({catalog,plans,growth,settings}[page]||list)()
 if(!owner())for(let f of all('form[data-form=plans],form[data-form=growth],form[data-form=version]')){
   for(let i of f.querySelectorAll('input,textarea,button,select'))i.disabled=true
   f.lastElementChild.textContent=T('仅所有者可更改','Owner only')
  }
 if($('#results'))show()
}
function chart(){
 const dates=Array.from({length:14},(_,i)=>{let d=new Date();d.setDate(d.getDate()-13+i);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')})
 const pts=dates.map(d=>db.visits.find(v=>v.day===d)?.total||0),m=Math.ceil(Math.max(4,...pts)/4),xy=i=>[30+i*33,159-pts[i]*35/m],line='M'+pts.map((_,i)=>xy(i).join(' ')).join('L')
 return '<svg class="chart" viewBox="0 0 476 194"><defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#7795ff" stop-opacity=".34"/><stop offset="1" stop-color="#7795ff" stop-opacity=".02"/></linearGradient></defs><g fill="var(--mut)" font-size="11">'+[0,1,2,3,4].map(i=>'<path d="M30 '+(159-i*35)+'h430" stroke="var(--line)" stroke-dasharray="4 4"/><text x="2" y="'+(163-i*35)+'">'+i*m+'</text>').join('')+dates.map((d,i)=>i%2===0||i===13?'<text x="'+(15+i*33)+'" y="183">'+d.slice(5).replace('-','/')+'</text>':'').join('')+'</g><path d="'+line+'V159H30Z" fill="url(#fill)"/><path d="'+line+'" fill="none" stroke="var(--link)" stroke-width="2.7"/>'+pts.map((n,i)=>'<circle cx="'+xy(i)[0]+'" cy="'+xy(i)[1]+'" r="3" fill="var(--link)"><title>'+dates[i]+' · '+n+'</title></circle>').join('')+'</svg>'
}
const lists62=new WeakMap(),compare62=new Intl.Collator("en",{numeric:true})
function library(k){
 let groups=lists62.get(db.content)
 if(!groups){groups={};for(const r of db.content)(groups[r.kind]??=[]).push(r)
 for(const items of Object.values(groups))items.sort((a,b)=>compare62.compare(a.id,b.id))
 lists62.set(db.content,groups)}
 return groups[k]||[]
}
const active=k=>library(k).filter(c=>c.data?.enabled).length
function donut(){
 let offset=0,total=keys.reduce((acc,k)=>acc+active(k),0)
 return '<div class="split"><svg viewBox="0 0 128 128">'+keys.map((k,i)=>{const len=100*active(k)/total;let c='<circle cx="64" cy="64" r="53" pathLength="100" stroke="'+tones[i]+'" fill="none" stroke-width="11" stroke-dasharray="'+Math.max(.1,len-.6)+' 100" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 64 64)"/>';offset+=len;return c}).join('')+'<text x="64" y="65" font-size="23" fill="var(--ink)" text-anchor="middle">'+total+'</text><text x="64" y="83" font-size="10" fill="var(--mut)" text-anchor="middle">'+T('已启用','Active')+'</text></svg><div class="stack grow legend small">'+keys.map((k,i)=>'<div class="between"><small><i style="background:'+tones[i]+'"></i>'+label(k)+'</small><small>'+active(k)+'</small></div>').join('')+'</div></div>'
}
const empty=t=>'<div class="empty">'+icon('star',24)+t+'</div>'
function dashboard(){
 const d=db.devices,a=db.accounts,j=db.messages.filter(x=>x.status!=='closed')
 const metrics=[['users',a.length,T('近 7 天活跃 ','Active · 7d  ')+a.filter(v=>db.now-v.last<7*86400000).length],['devices',d.length,T('已绑定 ','Linked  ')+d.filter(v=>v.owner).length],['plans',a.filter(v=>v.vip>db.now).length,T('模拟订单 ','Test orders  ')+db.orders.length],['inbox',j.length,T('已处理 ','Resolved  ')+(db.messages.length-j.length)]]
 const title=(k,x)=>'<div class="between"><h2>'+x+'</h2>'+btn('go:'+k,T('查看','View')+icon('next',14),'text')+'</div>'
 return '<div class="hero card">'+sky()+'<div class="caption">NEBULA　/　MISSION CONTROL</div><h1>'+T('欢迎回来，','Welcome back, ')+E(db.actor)+'</h1><p>'+new Date().toLocaleDateString(en?'en-US':'zh-CN',{dateStyle:'full'})+'　·　'+T('内容版本 ','Content revision ')+db.rev+'</p></div><div class="metrics">'+metrics.map(([k,n,sub],i)=>'<button class="card metric" data-act="go:'+k+'" style="--tone:'+tones[i]+'"><div class="between"><span>'+[T('注册用户','Accounts'),T('激活设备','Devices'),T('有效会员','Active VIP'),T('待办反馈','Pending')][i]+'</span><span class="tile">'+icon(k)+'</span></div><strong>'+n+'</strong><small>'+sub+'</small></button>').join('')+'</div>'+
 '<div class="grid analysis"><div class="card"><div class="between"><h2>'+T('每日活跃用户','Daily active users')+'</h2><small>'+T('近 14 天','Last 14 days')+'</small></div>'+chart()+'</div><div class="card stack">'+title('catalog',T('内容分布','Library inventory'))+donut()+'</div></div>'+
 '<div class="grid"><div class="card">'+title('log',T('近期操作','Latest activity'))+db.audit.slice(0,5).map(r=>'<div class="between logline"><span>'+E(r.actor.slice(0,13))+' · '+E(action(r.action))+'</span><time>'+fmt(r.at)+'</time></div>').join('')+'</div><div class="card">'+title('inbox',T('待办反馈','Open feedback'))+(j.length?j.slice(0,4).map(m=>'<div class="between logline"><p>'+E(m.text.slice(0,36))+'</p>'+btn('reply:'+m.id,icon('next'),'text')+'</div>').join(''):empty(T('暂时没有需要处理的反馈','Your inbox is clear')) )+'</div></div>'
}
function choose(n,opts,val,attr=''){return '<select name="'+n+'" '+attr+'>'+Object.entries(opts).map(([k,v])=>'<option value="'+E(k)+'" '+(String(val)===k?'selected':'')+'>'+E(v)+'</option>').join('')+'</select>'}
const plansMap=()=>({m:T('月度','Monthly'),h:T('半年度','6 months'),y:T('年度','Annual'),end:T('结束','End')})
function action(k){return en?k:({admin:'后台登录',login:'用户登录',register:'注册',grant:'调整会员',order:'模拟下单',settings:'调整规则',backup:'备份',user:'账号状态',draft:'保存草稿',publish:'发布',rollback:'回退',discard:'放弃修改',gift:'更新礼品',device:'设备管理',activate:'激活',staff:'管理员变更',reply:'处理反馈',claim:'申请礼品',changePassword:'修改密码',detach:'解绑'}[k]||k)}
const states=()=>({eligible:T('已达标','Eligible'),applied:T('已申请','Applied'),approved:T('已通过','Approved'),sent:T('已发货（模拟）','Sent (demo)'),rejected:T('已拒绝','Rejected'),open:T('待处理','New'),working:T('处理中','In progress'),closed:T('已解决','Resolved')})
const stateopts=k=>Object.fromEntries(Object.entries(states()).slice(...(k==='inbox'?[5]:[0,5])))
const stateTag=v=>tag(states()[v],['closed','sent','approved'].includes(v)?'mint':'gold')
function list(){
 let options=page==='catalog'?{draft:T('草稿','Draft'),on:T('已启用','Live'),off:T('停用','Off')}:page==='inbox'||page==='gifts'?stateopts(page):page==='orders'?plansMap():page==='users'?{vip:'VIP',free:T('免费','Free'),blocked:T('禁用','Blocked')}:page==='devices'?{bound:T('已绑定','Linked'),free:T('未绑定','Unlinked'),blocked:T('停用','Blocked')}:{}
 return (!offline61&&page==='devices'?connectBar():'')+'<div class="tools"><input id="q" class="grow" placeholder="'+T('搜索名称、编号或内容…','Search name, ID, content…')+'" value="'+E(query)+'">'+(Object.keys(options).length?choose('filter',{'':T('全部状态','All states'),...options},filter):'')+(page==='catalog'&&['book','task','calm'].includes(category)&&edit()?btn('new',icon('plus')+T('新增','New'),'primary'):'')+'</div><div id="results" class="stack"></div>'
}
const bands62=()=>en?['All ages','Under 13','13–17','18–59','60+']:['不限年龄','13 岁以下','13–17 岁','18–59 岁','60 岁以上']
const elements62=()=>en?['Wood','Fire','Earth','Metal','Water','Shared','Daily']:['木','火','土','金','水','结伴','日常']
const details62=x=>[elements62()[+x.tag[0]],bands62()[x.extra?.[3]||0],x.extra?.[4]].filter(Boolean).join(' · ')
const searchCache62=new WeakMap()
function haystack62(x){
 if(!searchCache62.has(x)){
 const z=x.draft||x.data
 searchCache62.set(x,(JSON.stringify(x)+(x.kind==='task'?details62(z):'')).toLowerCase())
 }
 return searchCache62.get(x)
}
function catalog(){return '<div class="tools">'+keys.map(k=>btn('kind:'+k,label(k)+' · '+library(k).length,category===k?'primary':'ring')).join('')+'</div>'+({crystal:'<p>'+T('首次从匹配的三款中选择。请至少保留三款可用水晶。','Each profile receives three choices. Keep at least three active.')+'</p>',task:'<p>'+T('按内容、五行、年龄或编号搜索。每人每天 6 项，已完成项目不被替换。','Search by text, element, age or ID. Completed tasks stay in place.')+'</p>',emblem:'<p>'+T('16 组 MBTI 纹样 × 12 星座 × 20 组主辅五行 × 2 种线条，可预览 7,680 组基础参数。','Preview 7,680 combinations across type, sign, paired elements and line style.')+'</p>',pet:'<p>'+T('按编号、星座或名称查询，点击卡片查看形态和动作。','Open a card for its appearance and moves.')+'</p>'}[category]||'')+list()}
const tables=()=>({
 users:[db.accounts,T('用户,状态,会员,到期,最近活跃,操作','User,Status,VIP,Expires,Last seen,Actions'),r=>[E(r.name),r.disabled?tag(T('停用','Blocked'),'bad'):tag(T('正常','Active')),r.vip>db.now?tag((plansMap()[r.plan]||T('原季度','Legacy quarter')),'gold'):'—',fmt(r.vip),fmt(r.last),btn('account:'+r.id,T('管理','Details'))],r=>r.disabled?'blocked':r.vip>db.now?'vip':'free'],
 devices:[db.devices,T('设备编号,用户,版本,激活时间,最近使用,状态,售后','Serial,Account,Version,Activated,Last seen,Status,Support'),r=>[E(r.id)+(r.paired?'<br>'+tag(r.online?T('在线','Online'):T('离线','Offline'),r.online?'mint':'gold'):''),E(me(r.owner)),E(r.version),fmt(r.activated),fmt(r.last),r.blocked?tag(T('停用','Blocked'),'bad'):tag(r.owner?T('已绑定','Linked'):T('已激活','Active')),btn('device:'+r.id,T('详情','Details'))],r=>r.blocked?'blocked':r.owner?'bound':'free'],
 orders:[db.orders,T('订单号,用户,方案,模拟金额,来源,操作时间,生效至','Order,User,Plan,Demo USD,Source,Created,Valid until'),r=>[E(r.id),E(me(r.who)),(plansMap()[r.plan]||T('原季度','Legacy quarter')),'$'+r.price,E(r.source),fmt(r.created),fmt(r.until)],r=>r.plan],
 gifts:[db.gifts,T('用户,方案,礼品价值,获得时间,状态,操作','User,Plan,Value,Created,Status,Actions'),r=>[E(me(r.who)),(plansMap()[r.plan]||T('原季度','Legacy quarter')),'$'+r.value,fmt(r.created),stateTag(r.status),owner()?btn('gift:'+r.id,T('处理','Update')):'—']],
 inbox:[db.messages,T('用户,类型,反馈,收到时间,状态,操作','User,Category,Message,Received,Status,Actions'),r=>[E(me(r.who)),E(r.kind),E(r.text.slice(0,96)),fmt(r.created),stateTag(r.status),btn('reply:'+r.id,T('查看','View'))]],
 log:[db.audit,T('时间,操作人,操作,关联编号','Time,Actor,Action,Reference'),r=>[fmt(r.at),E(me(r.actor)==='—'?r.actor:me(r.actor)),E(action(r.action)),E(r.detail)]]
})
const art=k=>['pet','tarot'].includes(k)
const previewTitle=x=>en?x.en:x.zh
function show(){
 const cat=page==='catalog', [items,titles,columns,key]=cat?[library(category),'',null,x=>x.draft?'draft':x.data?.enabled?'on':'off']:tables()[page]
 const rows=items.filter(x=>(!filter||filter===(key?key(x):x.status))&&(!query||(cat?haystack62(x):(JSON.stringify(x)+me(x.who||x.owner)).toLowerCase()).includes(query.toLowerCase())))
 const limit=cat?12:15;index=Math.max(0,Math.min(index,Math.ceil(rows.length/limit)-1));const subset=rows.slice(index*limit,(index+1)*limit),J=++job
 $('#results').innerHTML=(!rows.length?empty(T('还没有符合条件的记录','No matching records')):cat?
 '<div class="assets">'+subset.map(o=>{
  let x=o.draft||o.data
  return btn('item:'+x.id,(art(category)?'<img data-img="'+E(x.id)+'" alt="">':'')+'<div class="between"><small>'+E(x.id.slice(0,21))+'</small>'+(o.draft?tag(T('草稿','Draft'),'gold'):x.enabled?tag(T('启用','Live')):tag(T('停用','Off'),'bad'))+'</div><strong>'+E(previewTitle(x))+'</strong><p>'+E(en?x.zh:x.en)+'</p>'+(category==='task'?'<small>'+E(details62(x))+'</small>':''),'card asset')
 }).join('')+'</div>':
 '<div class="card table"><table><thead><tr>'+titles.split(',').map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+subset.map(r=>'<tr>'+columns(r).map((s,i)=>'<td '+(page==='inbox'&&i===2?'class="wrap"':'')+'>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>')+
 '<div class="between"><small>'+rows.length+T(' 条记录',' records')+'</small><div class="row">'+(index?btn('prev','←','ring'):'')+'<small>'+(index+1)+' / '+Math.max(1,Math.ceil(rows.length/limit))+'</small>'+(rows.length>(index+1)*limit?btn('next','→','ring'):'')+'</div></div>'
 if(cat&&art(category)&&subset.length)api('art',{ids:subset.map(x=>x.id)}).then(imgs=>{if(J===job)all('[data-img]').forEach(i=>i.src=imgs[i.dataset.img])}).catch(e=>notify(e.message))
}
function settings(){return '<div class="grid"><div class="stack"><div class="card stack"><h2>'+T('版本与公告','Version & notice')+'</h2>'+form('version',field('version',T('最新版本','Latest build'),db.rules.version)+area('notice',T('设备端公告','Device notice'),db.rules.notice,200),T('发布','Publish'))+'</div><div class="card stack"><h2>'+T('更改密码','Change password')+'</h2>'+form('pw',field('old',T('当前密码','Current password'),'','password')+field('password',T('新密码 · 至少 10 位','New password · 10+ characters'),'','password','required minlength="10"'))+'</div></div><div class="stack"><div class="card stack"><h2>'+T('管理权限','Staff roles')+'</h2>'+db.staff.map(r=>'<div class="between">'+E(r.name)+' '+tag(r.role)+(owner()&&r.role!=='owner'?btn('remove:'+r.name,T('移除','Remove'),'bad'):'')+'</div>').join('')+(owner()?btn('staff',T('添加管理员','Add staff')):'')+'</div><div class="card stack"><h2>'+T('数据库备份','Local backup')+'</h2><p>'+T('备份到本机服务数据目录。包含私人数据，请勿公开分享。','Saved to local server storage. Contains private data. Never share publicly.')+'</p>'+(owner()?btn('backup',T('创建备份','Create snapshot'))+(!offline61?btn('stop61',T('停止本机服务','Stop Studio'),'bad'):''):'')+'</div></div></div>'}
const num=(name,txt,v,lo=0,hi=100)=>field(name,txt,v,'number','required min="'+lo+'" max="'+hi+'"')
function plans(){let c=db.rules
 return form('plans','<div class="grid">'+Object.values(plansMap()).slice(0,3).map((plan,i)=>'<div class="card stack"><h2>'+plan+'</h2>'+num('prices'+i,T('价格 USD','Price USD'),c.prices[i],1,999)+'<div class="grid">'+num('gifts'+i,T('礼品 USD','Gift USD'),c.gifts[i],1,999)+num('cycles'+i,T('连续购买次数','Consecutive purchases'),c.cycles[i],1,999)+'</div></div>').join('')+'<div class="card stack"><h2>'+T('资格计算','Eligibility')+'</h2><label class="check"><input type="checkbox" name="repeat" '+(c.repeat?'checked':'')+'>'+T('每达到一次条件可重复获得','Allow each qualifying streak')+'</label><p>'+T('演示规则。换档或中断重算。调整不改写已有订单，不产生真实扣款或发货。','Demo only. A lapse or plan change resets progress. Existing orders stay intact. No charges or fulfillment.')+'</p></div></div>',T('发布方案','Publish plans'))}
const bRules={decayDays:['掉级周期（天）','Days per lost level'],maxLoss:['单次最多掉级','Max level loss'],expiredBond:['过期亲密度最大降幅','Expired · bond cap'],expiredMood:['过期心情最大降幅','Expired · mood cap'],expiredFood:['过期饱腹度最大降幅','Expired · fullness cap'],feedXP:['投喂经验','Feed XP'],patXP:['摸头经验','Pat XP'],playXP:['互动经验','Play XP'],taskXP:['任务经验','Task XP']}
function growth(){let c=db.rules
 return form('growth','<div class="card stack"><h2>'+T('进化等级 · 满级 100','Evolution · Max level 100')+'</h2><div class="grid">'+c.stages.map((v,i)=>num('stage'+i,T(['星芒','双翼','星环','极光'][i],['Spark','Wings','Orbit','Aurora'][i]),v,2)).join('')+'</div></div><div class="card grid">'+Object.entries(bRules).map(([k,l])=>num(k,T(...l),c[k],k==='decayDays'?1:0)).join('')+'</div>',T('发布成长规则','Publish progression'))}
function launch(k,id){return '<a class="soft" href="/app?studio='+k+'&id='+encodeURIComponent(id)+'&lang='+(en?'en':'zh')+'" target="_blank" rel="opener">'+icon('open')+T('在新窗口预览','Open visual preview')+'</a>'}
function item(id){
 let o=db.content.find(x=>x.id===id),x=o?.draft||o?.data||{zh:'',en:'',tag:'6/0',enabled:true},k=category
 let f=art(k)?'<img class="art" alt="" src="'+E(document.querySelector('[data-img="'+id+'"]')?.src||'')+'">':''
 if(['pet','sky','emblem','crystal'].includes(k))f+=launch(k,x.tag)
 if(k==='pet')f+='<p>'+E(x.extra[1])+'<br>'+E(x.extra[2])+'</p><div class="tools">'+x.extra[3].map(m=>tag(E(m[en?0:1]))).join('')+'</div>'
 f+=area('zh',T('中文','Chinese'),x.zh)+area('en',T('英文','English'),x.en)
 if(k==='task')f+='<label>'+T('任务分类','Task group')+choose('tag',Object.fromEntries([...new Set(library('task').map(r=>(r.data||r.draft).tag))].sort().map(v=>[v,T(['木','火','土','金','水','结伴','日常'][v[0]],['Wood','Fire','Earth','Metal','Water','Shared','Daily'][v[0]])+' · '+v])),x.tag)+'</label>'
 if(k==='task')f+='<div class="grid"><label>'+T('年龄段','Age range')+choose('age62',Object.fromEntries(bands62().map((name,i)=>[i,name])),String(x.extra?.[3]||0))+'</label><label>'+T('性格偏好','Preference')+choose('pref62',Object.fromEntries([...('EISNTFJP')].map(k=>[k,k])),x.extra?.[4]||'I')+'</label></div>'
 if(k==='tarot')f+=x.extra.map((v,i)=>(i%6===0?'<h3>'+T(i?'逆位':'正位',i?'Reversed':'Upright')+'</h3>':'')+area('w'+i,T(['关键词','解读','建议'][i%3],['Keyword','Reading','Advice'][i%3])+' · '+(i%6<3?'ZH':'EN'),v,320)).join('')
 f+='<label class="check"><input type="checkbox" name="enabled" '+(x.enabled?'checked':'')+'>'+T('启用','Active')+'</label>'
 if(edit())f=form('draft:'+id,f,T('保存草稿','Save draft'))
 if(o)f+='<div class="tools actions">'+(o.draft&&edit()?btn('publish:'+id,T('发布已保存草稿','Publish saved draft'),'primary')+btn('discard:'+id,T('放弃草稿','Discard')):'')+btn('history:'+id,T('版本历史','History'),'ring')+'</div>'
 dialog(label(k)+' · '+E(id||T('新增','New')),f)
 if(!edit())sheet.querySelectorAll('input,textarea,select').forEach(i=>i.disabled=true)
 if(art(k)&&id)api('art',{ids:[id]}).then(a=>{if(sheet.querySelector('.art')&&sheet.textContent.includes(id))sheet.querySelector('.art').src=a[id]})
}
function details(a,id){
 if(a==='account'){
  const u=db.accounts.find(x=>x.id===id)
  dialog(E(u.name),'<small>'+E(id)+'</small>'+(u.ritual?'<p>'+E(u.ritual.day)+' · '+T('能量任务','Tasks')+' '+JSON.parse(u.ritual.slots).length+'/6</p>':'')+(u.pet?.xp60!=null?'<p>'+T('守护经验','Guardian XP')+' · '+E(u.pet.xp60)+'</p>':'')+'<p>'+T('注册日期 ','Registered ')+fmt(u.created)+'</p><p>'+db.devices.filter(x=>x.owner===id).map(d=>E(d.id)).join('<br>')+'</p><p>VIP · '+fmt(u.vip)+'</p>'+(owner()?form('grant:'+id,choose('plan',plansMap(),'m'),T('确认开通、续期或终止','Apply access change'))+btn('user:'+id,u.disabled?T('重新启用','Enable'):T('停用账号','Disable'),'bad'):''))
 }
 if(a==='device'){
  let d=db.devices.find(x=>x.id===id)
  dialog(E(id),(owner()&&d.paired?btn('forget61',T('解除无线配对','Forget pairing'),'bad'):'')+'<p>'+E(me(d.owner))+'</p>'+(owner()?form('device:'+id,area('note',T('售后备注','Support notes'),d.note,300))+'<div class="tools">'+btn('detach:'+id,T('解除绑定','Unlink'))+btn((d.blocked?'enable:':'block:')+id,d.blocked?T('启用','Enable'):T('停用','Block'),'bad')+'</div>':E(d.note)))
 }
 if(a==='reply'||a==='gift'){
  const k=a==='reply'?'messages':'gifts',r=db[k].find(r=>r.id===id)
  dialog(E(me(r.who)),(k==='messages'?'<p>'+E(r.text)+'</p>':tag('$'+r.value))+(edit()?form(a+':'+id,choose('status',stateopts(page),r.status)+(k==='messages'?area('reply',T('回复','Reply'),r.reply,1200):'')):E(r.reply)))
 }
}
async function apply(op,p={},after){
 const res=await api(op,p);close();await load()
 if(after)after(res)
 notify(op==='backup'?res.id:T('已保存','Saved'))
}
document.addEventListener('click',async e=>{
 let el=e.target.closest('[data-act]');if(!el||el.disabled)return
 let [a,id,n]=el.dataset.act.split(':')
 try{
 if(!offline61&&await wireAction(a,id))return
 if(a==='close')return previous()
 if(a==='menu')return document.body.classList.toggle('open')
 if(a==='theme'||a==='lang'){
  if(a==='lang')en=!en;else light=!light
  return token?draw():(!offline61&&station.setup&&sessionStorage.launch61?configure():auth())
 }
 if(a==='go'){page=id;draw(true);return}
 if(a==='kind'){category=id;draw(true);return}
 if(a==='next'||a==='prev'){index+=a==='next'?1:-1;show();scrollTo(0,0);return}
 if(a==='new'||a==='item')return item(id||'')
 if(['reply','account','gift','device'].includes(a))return details(a,id)
 el.disabled=true
 if(a==='logout'){await api('logout');sessionStorage.removeItem('studioToken');token='';auth()}
 if(a==='reload')await load()
 if(a==='staff')dialog(T('添加管理员','Staff access'),form('staff',field('name',T('用户名','Name'))+field('password',T('初始密码 · 至少10位','Initial password · 10+'),'','password')+choose('role',{reader:T('只读','Reader'),editor:T('内容编辑与反馈','Editor & support')},'reader')))
 if(a==='history'){
  let h=(await api('history',{id})).items
  dialog(T('发布历史','Published history'),(h.map(r=>'<div class="stack group"><small>'+fmt(r.at)+' · '+E(r.actor)+'</small><p>'+E(previewTitle(r.data))+'</p>'+(edit()?btn('rollback:'+id+':'+r.rowid,T('回退至此版本','Restore revision')):'')+'</div>').join('')||empty(T('暂无历史版本','No previous version')))+btn('item:'+id,T('返回','Back')));parentDetail=id
 }
 if(a==='backup')await apply(a)
 if(['user','block','enable','detach','discard','publish','rollback','remove'].includes(a)&&confirm(T('确认执行此次操作？','Confirm this action?'))){
  if(a==='user')await apply(a,{id,disabled:!db.accounts.find(r=>r.id===id).disabled})
  else if(a==='remove')await apply('staff',{id,role:'delete'})
  else if(['block','enable','detach'].includes(a))await apply('device',{id,action:a})
  else await apply(a,{id,revision:+n})
 }
 }catch(ex){notify(ex.message)}finally{el.disabled=false}
})
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;index=0;show()}})
document.addEventListener('change',e=>{if(e.target.name==='filter'){filter=e.target.value;index=0;show()}})
document.addEventListener('submit',async e=>{
 e.preventDefault();let f=e.target,u=f.querySelector('button:not([type])');if(u.disabled)return;u.disabled=true
 let [a,id]=f.dataset.form.split(':'),p=Object.fromEntries(new FormData(f))
 try{
 if(!offline61&&a==='initialize')return await setup61(p)
 if(a==='auth'){let res=await api('admin',p);sessionStorage.studioToken=token=res.token;page='home';return await load(true)}
 if(a==='pw'){await api('changePassword',p);token='';sessionStorage.removeItem('studioToken');return auth()}
 if(a==='staff')return await apply('staff',{...p,id:p.name})
 if(a==='draft')return await apply(a,{id,kind:category,item:{...p,enabled:!!p.enabled,extra:Array.from({length:12},(_,i)=>p['w'+i])}},r=>item(r.id))
 if(['growth','plans','version'].includes(a)){
  let c=structuredClone(db.rules)
  if(a==='plans'){for(let k of ['prices','gifts','cycles'])c[k]=c[k].map((_,i)=>+p[k+i]);c.repeat=!!p.repeat}
  if(a==='growth'){c.stages=c.stages.map((_,i)=>+p['stage'+i]);for(let k in bRules)c[k]=+p[k]}
  if(a==='version')Object.assign(c,p)
  await apply('settings',{rules:c})
 }else await apply(a,{id,...p,action:'note'})
 }catch(ex){notify(ex.message)}finally{u.disabled=false}
})
if(offline61)load().catch(e=>notify(e.message))
