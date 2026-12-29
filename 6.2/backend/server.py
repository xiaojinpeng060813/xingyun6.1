"""Nebula Studio 6.2. Loopback-only local demo, Python 3.10+."""
import sqlite3, json, time, secrets, hashlib, hmac, os, re, sys, shutil, threading, math, mimetypes, traceback
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from collections import Counter
from datetime import datetime
BASE=Path(__file__).resolve().parent
ROOT=BASE.parent
STATE=Path(os.environ.get('NEBULA_HOME',BASE/'state')).resolve()
PORT=int(os.environ.get('NEBULA_PORT',8768))
DAY=86400000
def read(name):return json.loads((BASE/name).read_text(encoding='utf8'))
def now():return int(time.time()*1000)
def new():return secrets.token_hex(12)
def dump(o):return json.dumps(o,ensure_ascii=False,separators=(',',':'))
def check(ok,why='Invalid input',code=400):
 if not ok:raise Problem(code,why)
class Problem(Exception):pass
RULES=dict(prices=[12,59,99],gifts=[50,59,79],cycles=[6,1,1],stages=[10,25,50,80],
 decayDays=7,maxLoss=5,expiredBond=20,expiredMood=30,expiredFood=40,feedXP=12,patXP=4,playXP=8,taskXP=5,
 version='6.2',notice='',repeat=True)
CATS=['crystal','task','book','calm','tarot','sky','emblem','pet']
ART=read('art.json')
def connect():
 db=sqlite3.connect(STATE/'nebula.db',timeout=12);db.row_factory=sqlite3.Row
 return db
def rows(db,q,*p):return [dict(r) for r in db.execute(q,p)]
def one(db,q,*p):return next(iter(rows(db,q,*p)),{})
def enc(secret,salt):return hashlib.pbkdf2_hmac('sha256',secret.encode(),salt.encode(),320000).hex()
def digest(t):return hashlib.sha256(t.encode()).hexdigest()
def setpw(db,name,pw,role):
 salt=new();db.execute('INSERT OR REPLACE INTO staff VALUES(?,?,?,?)',(name,salt,enc(pw,salt),role))
 db.execute('DELETE FROM sessions WHERE who=? and role!="user"',(name,))
def schema62(db):
  # One-time migration. Old orders, accounts, edited content and expiry stay intact.
  if db.execute('PRAGMA user_version').fetchone()[0]<62:
   if not one(db,"select id from content where kind='crystal'"):
    c=config(db)
    for key in ['prices','gifts','cycles']:c[key][1]=RULES[key][1]
    c.update(version='6.2',repeat=True)
    db.execute('UPDATE config SET data=?,rev=rev+1',(dump(c),))
    db.executemany('INSERT OR IGNORE INTO content VALUES(?,?,?,NULL,?)',[(o['id'],o['kind'],dump(o),now()) for o in read('content.json') if o['kind'] in ('task','crystal')])
   db.execute('PRAGMA user_version=62')
  db.executescript("""
   CREATE TABLE IF NOT EXISTS revisions62(id integer primary key,n integer);
   INSERT OR IGNORE INTO revisions62 VALUES(1,1);
   CREATE TRIGGER IF NOT EXISTS catalog62a AFTER INSERT ON content BEGIN UPDATE revisions62 SET n=n+1; END;
   CREATE TRIGGER IF NOT EXISTS catalog62b AFTER UPDATE ON content BEGIN UPDATE revisions62 SET n=n+1; END;
   CREATE TRIGGER IF NOT EXISTS catalog62c AFTER DELETE ON content BEGIN UPDATE revisions62 SET n=n+1; END;
  """)
def init():
 os.umask(0o077);STATE.mkdir(parents=True,exist_ok=True)
 with connect() as db:
  db.executescript('''
  PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS staff(name TEXT PRIMARY KEY,salt,hash,role);
  CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,who,role,device,expires);
  CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,name TEXT UNIQUE,salt,hash,created,last,disabled,vip,plan,streak,pet,rev);
  CREATE TABLE IF NOT EXISTS devices(id TEXT PRIMARY KEY,owner,activated,last,version,blocked,note);
  CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,who,plan,price,created,until,source);
  CREATE TABLE IF NOT EXISTS gifts(id TEXT PRIMARY KEY,who,plan,value,created,status);
  CREATE TABLE IF NOT EXISTS messages(id TEXT PRIMARY KEY,who,kind,text,created,status,reply);
  CREATE TABLE IF NOT EXISTS content(id TEXT PRIMARY KEY,kind,data,draft,updated);
  CREATE TABLE IF NOT EXISTS history(id TEXT,at,actor,data);
  CREATE TABLE IF NOT EXISTS config(id INTEGER PRIMARY KEY,data,rev);
  CREATE TABLE IF NOT EXISTS audit(at,actor,action,detail);
  CREATE TABLE IF NOT EXISTS visits(day,who,PRIMARY KEY(day,who));
  ''')
  if not one(db,'SELECT id FROM config'):
   db.execute('INSERT INTO config VALUES(1,?,1)',(dump(RULES),))
   db.executemany('INSERT INTO content VALUES(?,?,?,NULL,?)',[(o['id'],o['kind'],dump(o),now()) for o in read('content.json')])
  schema62(db)
  if not one(db,'SELECT role FROM staff WHERE name="admin"') or '--reset-admin' in sys.argv:
   pw=secrets.token_urlsafe(12)
   setpw(db,'admin',pw,'owner');print('Temporary Password:',pw,flush=True) if '--cli' in sys.argv else None
LIMIT={}
def safe(o,n=160):
 check(isinstance(o,str) and len(o)<=n and '\0' not in o);return o.strip()
def config(db):return json.loads(one(db,'select data from config')['data'])
def validate(item,previous):
 k=previous['kind'];c=previous.copy()
 for f in ['zh','en']:
  val=safe(item.get(f,''),360 if k!='book' else 105)
  check(val and not re.search(r'[<>=|]',val),'Check text / 请检查文字')
  c[f]=val
 c['enabled']=bool(item.get('enabled',True))
 if k=='task':
  if 'age62' in item:
   age=int(item['age62']);aff=item['pref62']
   check(0<=age<=4 and aff in list('EISNTFJP'))
   c['extra']=(c['extra'] or [c['id'],0,0])[:3]+[age,aff]
  tag=item.get('tag','');check(re.fullmatch('[0-6]/[0-6]',tag) and (not tag.startswith('5') or int(tag[-1])<5) and (not tag.startswith('6') or int(tag[-1])<4));c['tag']=tag
 if k=='tarot':
  words=item['extra'];check(len(words)==12 and all(safe(x,320) and '<' not in x and '>' not in x for x in words));c['extra']=words
 return c
def live(db,k):
 return [o for r in db.execute('SELECT data FROM content WHERE kind=? AND data IS NOT NULL',(k,)) if (o:=json.loads(r[0]))['enabled']]
SEED62={o['id']:dump(o) for o in read('content.json') if o['kind']=='task'}
def changes62(db):
 for key,data in db.execute("select id,data from content where kind='task' and data is not null"):
  if SEED62.get(key)==data:continue
  x=json.loads(data)
  if not x['enabled']:
   if key in SEED62:yield [key,None]
  else:yield [key,[x['zh'],x['en'],x['tag'],x['extra']]]
def bundle(db):
 out=dict(rules=config(db),rev=one(db,'select rev from config')['rev'])
 for k in CATS:
  if k in ('tarot','book'):continue
  if k=='task':out['delta62']=list(changes62(db));continue
  a=live(db,k)
  if k=='pet':out[k]={x['tag']:x['en'].split(' · ')[0] for x in a}
  elif k in ('emblem','crystal'):out[k]={x['tag']:[x['zh'],x['en']] for x in a}
  else:out[k]=[[x['zh'],x['en'],x['tag']] for x in a]
 return out
def validid(d):
 check(re.fullmatch(r'NB-[0-9A-F]{16}',d),'Invalid device');return d
def info(db,u):
 r=one(db,'SELECT id,name,vip,plan,streak,rev,pet FROM accounts WHERE id=?',u)
 r['pet']=json.loads(r['pet']);r['gifts']=rows(db,'SELECT * FROM gifts WHERE who=? ORDER BY created DESC',u)
 r['feedback']=rows(db,'SELECT * FROM messages WHERE who=? ORDER BY created DESC LIMIT 40',u)
 r['devices']=rows(db,'SELECT id,last,version FROM devices WHERE owner=?',u)
 return r
def grant(db,u,plan,source,oid):
 check(plan in ['m','h','y','end']);account=one(db,'select * from accounts where id=?',u);check(account)
 if one(db,'select id from orders where id=?',oid):return
 rules=config(db);t=now()
 if plan=='end':exp=t;price=streak=0
 else:
  i='mhy'.index(plan);exp=max(t,account['vip'])+[30,180,365][i]*DAY;price=rules['prices'][i]
  streak=1+(account['streak'] if account['plan']==plan and account['vip']>t else 0)
  if streak>=rules['cycles'][i]:
   streak=0
   if rules['repeat'] or not one(db,'select id from gifts where who=?',u):
    db.execute('INSERT INTO gifts VALUES(?,?,?,?,?,?)',(new(),u,plan,rules['gifts'][i],t,'eligible'))
 db.execute('INSERT INTO orders VALUES(?,?,?,?,?,?,?)',(oid,u,plan,price,t,exp,source))
 db.execute('UPDATE accounts SET vip=?,plan=?,streak=? WHERE id=?',(exp,plan,streak,u))
def rpc(db,p,token):
 x=db.execute;op=safe(p['op'],40);t=now();id=safe(p.get('id',''),90);d=safe(p.get('device',''),24)
 actor='local'
 def log(v=id):x('insert into audit values(?,?,?,?)',(now(),actor,op,v))
 if op=='activate':
  validid(d);r=one(db,'select * from devices where id=?',d)
  check(not r.get('blocked'),'Device blocked',403)
  if not r:x('insert into devices values(?,?,?,?,?,?,?)',(d,'',t,t,'6.2',0,''));log(d)
  else:x("update devices set last=?,version='6.2' where id=?",(t,d))
  return dict(device=d,activated=r.get('activated',t))
 if op in ('login','register','admin'):
  name=safe(p['name'],30).lower();pw=p['password'];check(name and not re.search('[<>]',name) and isinstance(pw,str) and len(pw)<=120)
  k=(op,name);LIMIT[k]=[z for z in LIMIT.get(k,[]) if z>t-60000]
  check(len(LIMIT[k])<8,'Too many attempts. Wait one minute.',429);LIMIT[k].append(t)
  admin=op=='admin';table='staff' if admin else 'accounts'
  acc=one(db,'SELECT * from '+table+' WHERE name=?',name)
  if not admin:
   dv=one(db,'SELECT * FROM devices WHERE id=?',validid(d))
   check(dv and not dv['blocked'],'Device inactive',403)
   check(re.fullmatch('[0-9]{4,8}',pw) and len(name)<=18 and name!='mimo')
  if op=='register':
   check(not acc,'Username in use',409);salt=new();u=new()
   x('insert into accounts values(?,?,?,?,?,?,0,0,"",0,"{}",0)',(u,name,salt,enc(pw,salt),t,t))
   acc={'id':u}
  else:
   val=enc(pw,acc.get('salt','-'))
   check(acc and hmac.compare_digest(val,acc['hash']),'Incorrect credentials',401)
   check(not acc.get('disabled'),'Account disabled',403)
  LIMIT.pop(k,None)
  if admin:actor=name;role=acc['role'];d=''
  else:
   role='user';actor=acc['id']
   check(one(db,'select count(*) n from devices where owner=? and id<>?',actor,d)['n']<2,'Device limit: 2',409)
   x('delete from sessions where device=?',(d,))
   x('update devices set owner=?,last=? where id=?',(actor,t,d))
  sid=secrets.token_urlsafe(32)
  x('delete from sessions where expires<?',(t,))
  x('insert into sessions values(?,?,?,?,?)',(digest(sid),actor,role,d,t+DAY*(1 if admin else 30)));log(d)
  return dict(token=sid,role=role,account=None if admin else info(db,actor))
 session=one(db,'select * from sessions where id=? and expires>?',digest(token),t);check(session,'Sign in again',401)
 actor=session['who'];role=session['role']
 if op=='logout':
  x('delete from sessions where id=?',(session['id'],));return {}
 if role=='user':
  d=session['device']
  check(one(db,'select id from devices where id=? and owner=? and blocked=0',d,actor) and one(db,'select id from accounts where id=? and disabled=0',actor),'Access revoked',403)
  x('update accounts set last=? where id=?',(t,actor));x('update devices set last=? where id=?',(t,d))
  x('insert or ignore into visits values(?,?)',(datetime.now().date().isoformat(),actor))
  if op=='sync':
   res=info(db,actor)
   if p.get('rev')!=one(db,'select rev from config')['rev']:res['bundle']=bundle(db)
   return res
  if op=='pet':
   z=p['data'];check(isinstance(z,dict) and len(dump(z))<5000)
   allowed={'xp60','bond','joy','full','last60','updated','lost60','fed','played','food','name','petId','expired60','grant60','earned60','xday60','xgain60'}
   check(all(k in allowed and (isinstance(a,(int,float)) and math.isfinite(a) and 0<=a<=1e14 or k=='food' and isinstance(a,list) and len(a)==3 and all(type(i)==int and 0<=i<1e6 for i in a) or k in ('name','petId','xday60') and len(safe(a,32))<=32 and '<' not in a and '>' not in a) for k,a in z.items()))
   cur=x('update accounts set pet=?,rev=rev+1 where id=? and rev=?',(dump(z),actor,p['rev']))
   return dict(saved=bool(cur.rowcount),rev=one(db,'select rev from accounts where id=?',actor)['rev'])
  if op=='feedback':
   check(id and safe(p['text'],1200));kind=safe(p['kind'],30)
   x('insert or ignore into messages values(?,?,?,?,?,?,?)',(id,actor,kind,p['text'],t,'open',''));return {'id':id}
  if op=='order':
   check(id);grant(db,actor,p['plan'],'demo',id);log(p['plan']);return info(db,actor)
  if op=='claim':
   x("update gifts set status='applied' where who=? and id=? and status='eligible'",(actor,id));log();return info(db,actor)
  if op=='detach':
   check(id!=d);x('update devices set owner="" where id=? and owner=?',(id,actor))
   x('delete from sessions where who=? and device=?',(actor,id));log();return info(db,actor)
  if op=='draw':
   k=p['kind'];check(k in ('book','tarot'));cnt=min(5,max(1,int(p.get('count',1))))
   bank=live(db,k);avoid=p.get('avoid',[])[:16];pool=[a for a in bank if a['id'] not in avoid] or bank
   draw=secrets.SystemRandom().sample(pool,min(cnt,len(pool)))
   for a in draw:
    if k=='tarot':a['img']=ART[a['id']]
   return dict(draw=draw)
  raise Problem(403,'User scope only')
 if op=='dashboard':
  revision=one(db,'select n from revisions62')['n']
  def get(table):return rows(db,'SELECT * from '+table+' ORDER BY created DESC')
  return dict(actor=actor,role=role,now=t,accounts=rows(db,'select id,name,created,last,disabled,vip,plan,streak from accounts order by last desc'),devices=rows(db,'select * from devices order by last desc'),orders=get('orders'),gifts=get('gifts'),messages=get('messages'),rules=config(db),rev=one(db,'select rev from config')['rev'],audit=rows(db,'select * from audit order by at desc limit 180'),staff=rows(db,'select name,role from staff'),visits=rows(db,'select day,count(*) total from visits group by day order by day desc limit 60'),catalogRev=revision,content=None if p.get('catalogRev')==revision else [{**dict(r), 'data':json.loads(r['data'] or 'null'),'draft':json.loads(r['draft'] or 'null')} for r in db.execute('select * from content order by updated desc,rowid asc')])
 if op=='changePassword':
  a=one(db,'select * from staff where name=?',actor)
  check(hmac.compare_digest(a['hash'],enc(safe(p['old'],120),a['salt'])) and len(safe(p['password'],120))>=10,'Check password (10+ characters)')
  setpw(db,actor,p['password'].strip(),role);log();return {}
 if op=='history':return {'items':[dict(r, data=json.loads(r['data'])) for r in db.execute('select rowid,* from history where id=? order by rowid desc limit 30',(id,))]}
 check(role=='owner' or role=='editor' and op in ('draft','publish','rollback','discard','reply'),'Read only',403)
 if op=='reply':
  check(p['status'] in ['open','working','closed']);x('update messages set status=?,reply=? where id=?',(p['status'],safe(p['reply'],1200),id))
 elif op in ('draft','publish','rollback','discard'):
  r=one(db,'select * from content where id=?',id)
  if not r:
   k=p['kind'];check(op=='draft' and k in ['book','calm','task']);id=k+'-'+new()
   x('insert into content values(?,?,NULL,NULL,?)',(id,k,t));r={'draft':None,'data':None,'kind':k}
  if op=='draft':
   base=json.loads(r['draft'] or r['data'] or '{}') or dict(id=id,kind=r['kind'],tag=id,extra=[])
   c=validate(p['item'],base);x('update content set draft=?,updated=? where id=?',(dump(c),t,id))
  elif op=='discard':
   if not r['data']:x('delete from content where id=?',(id,))
   else:x('update content set draft=NULL where id=?',(id,))
  else:
   val=r['draft'] if op=='publish' else one(db,'select data from history where id=? and rowid=?',id,p['revision']).get('data')
   check(val,'Save draft first')
   if r['data']:x('insert into history values(?,?,?,?)',(id,t,actor,r['data']))
   x('update content set data=?,draft=NULL,updated=? where id=?',(val,t,id))
   active=live(db,r['kind'])
   check(len(active)>=dict(book=2,tarot=7,calm=3,crystal=3,task=50).get(r['kind'],1),'Keep enough active items')
   if r['kind']=='task':check(len(dump(list(changes62(db))).encode())<550000,'Release a new content pack first / 请先生成完整内容更新包')
   x('update config set rev=rev+1')
  log(id);return {'id':id}
 elif op=='settings':
  c=p['rules'];check(set(c)==set(RULES))
  for k,v in RULES.items():
   a=c[k]
   if type(v)==int:check(type(a)==int and 0<=a<=100 and (k!='decayDays' or a>0),k)
   elif isinstance(v,list):check(isinstance(a,list) and len(a)==len(v) and all(type(i)==int and 1<=i<=999 for i in a),k)
   elif isinstance(v,str):check(len(safe(a,200))<=200 and '<' not in a and '>' not in a)
   else:check(type(a)==bool)
  check(sorted(set(c['stages']))==c['stages'] and c['stages'][0]>1 and c['stages'][-1]<=100,'Levels must increase')
  x('update config set data=?, rev=rev+1',(dump(c),))
 elif op=='grant':grant(db,id,p['plan'],actor,new());id+=' '+p['plan']
 elif op=='gift':
  check(p['status'] in ['eligible','applied','approved','sent','rejected']);x('update gifts set status=? where id=?',(p['status'],id))
 elif op=='user':
  x('update accounts set disabled=? where id=?',(int(p['disabled']==True),id));x('delete from sessions where who=? and role="user"',(id,))
 elif op=='device':
  check(id);a=p['action']
  if a=='note':x('update devices set note=? where id=?',(safe(p['note'],300),id))
  else:
   check(a in ['block','enable','detach'])
   if a=='detach':x('update devices set owner="" where id=?',(id,))
   else:x('update devices set blocked=? where id=?',(int(a=='block'),id))
   x('delete from sessions where device=?',(id,))
  id+=' '+a
 elif op=='staff':
  id=id.lower();check(re.fullmatch('[a-z0-9_.-]{3,30}',id) and id!='admin')
  if p['role']=='delete':
   x('delete from staff where name=?',(id,));x('delete from sessions where who=? and role!="user"',(id,))
  else:
   check(p['role'] in ['editor','reader'] and len(safe(p['password'],120))>=10)
   setpw(db,id,p['password'].strip(),p['role'])
 elif op=='backup':
  id='local-'+str(t)+'.sqlite'
  with sqlite3.connect(STATE/id) as dest,connect() as src:src.backup(dest)
 else:raise Problem(400,'Unknown request')
 log(id);return dict(id=id)
LOCK=threading.Lock()
class Handler(BaseHTTPRequestHandler):
 def host_ok(self):
  return self.headers.get('Host') in ('localhost:'+str(PORT),'127.0.0.1:'+str(PORT))
 def send_bytes(self,data,kind,code=200):
  self.send_response(code);self.send_header('Content-Type',kind)
  self.send_header('X-Content-Type-Options','nosniff');self.send_header('Cache-Control','no-store')
  self.send_header('X-Frame-Options','SAMEORIGIN');self.send_header('Referrer-Policy','no-referrer')
  self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
 def js(self,o,c=200):self.send_bytes(dump(o).encode(),'application/json; charset=utf-8',c)
 def do_GET(self):
  if not self.host_ok():return self.js({},403)
  path=self.path.split('?')[0]
  dirs={'/wireless.js':'admin/wireless.js','/':'admin/index.html','/admin':'admin/index.html','/studio.css':'admin/studio.css','/studio.js':'admin/studio.js','/app':'Nebula-V6.2.html','/preview':'admin/preview.html'}
  if path in dirs and (ROOT/dirs[path]).is_file():
   f=ROOT/dirs[path];self.send_bytes(f.read_bytes(),{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[f.suffix]+'; charset=utf-8')
  elif path=='/favicon.ico':self.send_bytes(b'','image/x-icon',204)
  else:self.js({},404)
 def do_POST(self):
  if not self.host_ok() or self.path!='/api' or self.headers.get_content_type()!='application/json' or self.headers.get('Origin','http://'+self.headers['Host'])!='http://'+self.headers['Host']:return self.js({},403)
  try:
   n=int(self.headers['Content-Length']);check(0<n<=65536)
   p=json.loads(self.rfile.read(n));token=self.headers.get('Authorization','').removeprefix('Bearer ')
   with LOCK,connect() as db:
    if p.get('op')=='art':
     check(one(db,'select role from sessions where id=? and expires>? and role!="user"',digest(token),now()),'Sign in',401)
     result={k:ART[k] for k in p['ids'][:30] if k in ART}
    else:result=rpc(db,p,token)
   self.js(result)
  except Problem as e:self.js({'error':e.args[1]},e.args[0])
  except (KeyError,ValueError,TypeError,AttributeError):self.js({'error':'Invalid input'},400)
  except (ConnectionAbortedError,ConnectionResetError,BrokenPipeError):pass
  except Exception:traceback.print_exc();self.js({'error':'Server error'},500)
 def log_message(self,*args):pass
if __name__=='__main__':
 init()
 print('NEBULA 6.2 • Local only\nStudio    http://127.0.0.1:%s/\nDevice    http://127.0.0.1:%s/app'%(PORT,PORT),flush=True)
 ThreadingHTTPServer(('127.0.0.1',PORT),Handler).serve_forever()
