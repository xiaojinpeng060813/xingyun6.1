'use strict'
const launchKey=new URLSearchParams(location.hash.slice(1)).get('launch')
if(launchKey){sessionStorage.launch61=launchKey;history.replaceState(null,'',location.pathname)}
let station={},watching=false,qrTimer=0,waitReload=false
function configure(reset=false){
 theme()
 root.innerHTML='<div class="auth">'+sky()+'<div class="tools">'+tools()+'</div><div class="card stack">'+brand+'<h1>'+T(reset?'重置管理员密码':'设置管理员密码',reset?'Reset admin password':'Set admin password')+'</h1><p>'+T('本机管理员','Local owner')+' · admin</p>'+
 form('initialize',field('password',T('密码 · 至少 10 位','Password · 10+ characters'),'','password','minlength="10" required autocomplete="new-password"')+field('again',T('再次输入','Confirm password'),'','password','required autocomplete="new-password"'),T('确认并进入','Confirm and open'))+(reset?btn('returnLogin',T('返回登录','Sign in'),'text'):'')+'</div></div>'
}
async function setup61(p){
 if(p.password!==p.again)throw Error(T('两次密码不一致','Passwords do not match'))
 await api('setup',{password:p.password,launch:sessionStorage.launch61})
 station.setup=false
 let r=await api('admin',{name:'admin',password:p.password.trim()})
 sessionStorage.studioToken=token=r.token;page='home';await load(true)
}
async function pairing61(ip){
 let o=await api('pairCode',{ip})
 clearInterval(qrTimer)
 dialog(T('连接设备','Connect a device'),'<p>'+T('手机和电脑连接同一个 Wi-Fi。在手机的「设备与绑定」中扫码，或手动输入下方信息。','Use the same Wi-Fi. Scan in Devices or enter the details below.')+'</p><div class="pairBox"><div><canvas id="pair61"></canvas></div><div class="stack"><label>'+T('电脑地址','Computer IP')+choose('ip61',Object.fromEntries(o.ips.map(i=>[i,i])),o.ip)+'</label><div><small>'+T('证书校验码','Certificate ID')+'</small><b>'+E(o.pin.toUpperCase().match(/.{4}/g).join(' '))+'</b></div><div><small>'+T('一次性配对码','One-time code')+'</small><strong>'+o.code.slice(0,4)+' '+o.code.slice(4)+'</strong></div></div></div><div class="between"><small id="life61"></small>'+btn('pair61',T('换一个码','New code'))+'</div>')
 const c=$('#pair61'),g=c.getContext('2d'),n=o.matrix.length;c.width=c.height=n*7;g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='#081426'
 o.matrix.forEach((r,y)=>[...r].forEach((v,x)=>{if(v==='1')g.fillRect(x*7,y*7,7,7)}))
 const expire=Date.now()+180000
 function countdown(){
  if(!$('#life61')||!sheet.open){clearInterval(qrTimer);return}
  let n=Math.max(0,Math.ceil((expire-Date.now())/1000))
  $('#life61').textContent=n?T('有效期 ','Expires in ')+n+' s':T('已过期，请换码','Expired · refresh')
  if(!n)c.style.opacity='.09'
 }
 countdown();qrTimer=setInterval(countdown,1000)
 $('[name=ip61]').onchange=e=>pairing61(e.target.value).catch(ex=>notify(ex.message))
}
function connectBar(){
 return '<div class="between card"><div><h2>'+T('无线联动','Wireless link')+'</h2><small id="count61">'+count61()+'</small></div>'+(owner()?btn('pair61',icon('plus')+T('连接设备','Connect device'),'primary'):'')+'</div>'
}
function count61(){return db.devices.filter(v=>v.online).length+T(' 台在线 · ',' online · ')+db.devices.filter(v=>v.paired).length+T(' 台已配对',' paired')}
async function wireAction(a,id){
 if(a==='pair61'){await pairing61($('[name=ip61]')?.value);return true}
 if(a==='reset61'){configure(true);return true}
 if(a==='returnLogin'){auth();return true}
 if(a==='forget61'){
  if(confirm(T('解除无线配对并退出此设备？','Revoke pairing and sign out this device?')))await apply('unpair',{id})
  return true
 }
 if(a==='stop61'){
  if(confirm(T('停止本机服务？重新双击启动器即可恢复。','Stop Studio? Reopen the launcher to start again.'))){
   await api('stop');sessionStorage.removeItem('studioToken');token=''
   root.innerHTML='<div class="auth"><div class="card stack">'+brand+'<h2>'+T('服务已停止','Studio stopped')+'</h2></div></div>'
  }return true
 }
 return false
}
function renderFresh(){
 if(!waitReload||!db||sheet.open||document.activeElement.matches('input,textarea,select')||document.body.classList.contains('open'))return
 if(['settings','plans','growth'].includes(page))return
 waitReload=false
 if(page==='home')draw()
 else{
  if($('#results'))show()
  if($('#count61'))$('#count61').textContent=count61()
  const el=$('nav [data-act="go:inbox"]'),n=db.messages.filter(m=>m.status!=='closed').length
  if(el)el.innerHTML=icon('inbox')+label('inbox')+(n?tag(n):'')
 }
}
async function watch61(){
 if(watching)return
 watching=true
 let cursor=''
 while(token){
  try{
   const session=token
   const tick=await api('watch',{cursor})
   if(!token||session!==token||!db)continue
   if(tick.cursor!==cursor||page==='devices'||sheet.open&&$('#pair61')){
    const fresh=await api('dashboard')
    if(session!==token||!db)continue
    const incoming=fresh.messages.some(x=>!db.messages.some(m=>x.id===m.id))
    if(sheet.open&&$('#pair61')&&fresh.devices.some(v=>v.paired&&!db.devices.some(d=>d.id===v.id&&d.paired))){
     close();notify(T('设备已连接，请在手机上注册或登录','Device paired. Sign in on your phone.'))
    }
    db=fresh;waitReload=true;renderFresh()
    if(incoming)notify(T('收到新的用户反馈','New feedback received'))
   }
   cursor=tick.cursor
   if($('#signal61'))$('#signal61').textContent=T('已连接','Connected')
  }catch{
   if($('#signal61'))$('#signal61').textContent=T('正在重连','Reconnecting')
   await new Promise(r=>setTimeout(r,2000))
  }
 }
 watching=false
}
setInterval(renderFresh,600)
async function open61(){
 station=await api('status')
 if(station.setup&&sessionStorage.launch61)return configure()
 if(token&&!station.setup)return load()
 auth()
}
open61().catch(e=>{auth();notify(e.message)})
