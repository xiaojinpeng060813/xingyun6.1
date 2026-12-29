"""LAN API with per-install TLS, single-use pairing and authenticated change notifications."""
import base64, hashlib, hmac, ipaddress, json, os, re, secrets, socket, ssl, threading, time
import datetime as dt
from pathlib import Path
import qrcode
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
import server as s

LAN=8767
control=secrets.token_urlsafe(32)
cv=threading.Condition()
epoch=secrets.token_hex(8)
seq=0
online={}
ticket={}
private=[ipaddress.ip_network(p) for p in ('10.0.0.0/8','172.16.0.0/12','192.168.0.0/16')]
def allowed(ip):
 return any(ipaddress.ip_address(ip) in block for block in private)
def addresses():
 ips=[]
 try:
  with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as sock:
   sock.connect(('192.0.2.1',9))
   ips.append(sock.getsockname()[0])
 except OSError:pass
 try:ips+=socket.gethostbyname_ex(socket.gethostname())[2]
 except OSError:pass
 return list(dict.fromkeys(i for i in ips if allowed(i)))
def tls():
 global fingerprint
 pem=s.STATE/'studio.pem'
 if not pem.exists():
  key=ec.generate_private_key(ec.SECP256R1())
  name=x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME,'Nebula Studio LAN')])
  t=dt.datetime.now(dt.timezone.utc)
  c=(x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
     .serial_number(x509.random_serial_number()).not_valid_before(t-dt.timedelta(days=1))
     .not_valid_after(t+dt.timedelta(days=1825)).add_extension(x509.SubjectAlternativeName([x509.DNSName('nebula.local')]),False)
     .sign(key,hashes.SHA256()))
  tmp=pem.with_suffix('.tmp')
  tmp.write_bytes(c.public_bytes(serialization.Encoding.PEM)+key.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption()))
  tmp.replace(pem)
 fingerprint=x509.load_pem_x509_certificate(pem.read_bytes()).fingerprint(hashes.SHA256()).hex()
 ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);ctx.minimum_version=ssl.TLSVersion.TLSv1_2
 ctx.load_cert_chain(pem)
 return ctx
def announce():
 global seq
 with cv:
  seq+=1;cv.notify_all()
def stamp():return epoch+'-'+str(seq)
def wait_change(since):
 with cv:
  if since==stamp():cv.wait_for(lambda:stamp()!=since,14)
  return dict(cursor=stamp())
def init():
 with s.connect() as db:
  db.executescript('''
   CREATE TABLE IF NOT EXISTS paired(device TEXT PRIMARY KEY,secret,seen);
   CREATE TABLE IF NOT EXISTS rituals(who,day,slots,PRIMARY KEY(who,day));
  ''')
  db.execute("delete from content where id='sky-3'")
  c=s.config(db)
  if c['version']=='6.0':
   c['version']='6.1';db.execute('update config set data=?,rev=rev+1',(s.dump(c),))
def auth(db,tok):
 sess=s.one(db,'select * from sessions where id=? and expires>?',s.digest(tok),s.now())
 s.check(sess,'Sign in',401);return sess
def pairing(ip):
 ips=addresses()
 s.check(ips,'Connect to a private Wi-Fi network / 请连接家庭或办公室 Wi-Fi')
 if ip not in ips:ip=ips[0]
 code='%08d'%secrets.randbelow(100000000)
 ticket.clear();ticket.update(code=code,expiry=time.monotonic()+180,attempts=0)
 q=qrcode.QRCode(border=4,error_correction=qrcode.constants.ERROR_CORRECT_M)
 q.add_data('NB61|'+ip+'|'+fingerprint+'|'+code);q.make(fit=True)
 return dict(ip=ip,ips=ips,pin=fingerprint[:16],code=code,matrix=[''.join('1' if b else '0' for b in row) for row in q.get_matrix()])
def link(db,p):
 d=s.validid(p.get('device',''))
 s.check(ticket and ticket['expiry']>time.monotonic() and ticket['attempts']<6,'Pairing expired',410)
 ticket['attempts']+=1
 s.check(hmac.compare_digest(str(p.get('code','')).encode(),ticket['code'].encode()),'Wrong pairing code',400)
 ticket.clear()
 key=secrets.token_urlsafe(32)
 s.rpc(db,{'op':'activate','device':d},'')
 db.execute('insert or replace into paired values(?,?,?)',(d,s.digest(key),s.now()))
 return {'key':key,'pin':fingerprint}
def handle(db,p,tok,lan,headers):
 op=p['op'];now=s.now();d=p.get('device','')
 if lan:
  if op=='pair':return link(db,p)
  s.validid(d)
  row=s.one(db,'select * from paired where device=?',d)
  s.check(row and hmac.compare_digest(row['secret'],s.digest(headers.get('X-Nebula',''))),'Pair again',409)
  s.check(op in ('activate','login','register','sync','pet','feedback','claim','detach','draw','order','logout','watch','ritual'),'Mobile operation only',403)
  if op not in ('activate','login','register'):
   session=auth(db,tok)
   s.check(session['device']==d and session['role']=='user','Device mismatch',403)
  if op in ('activate','login','register','sync','watch'):online[d]=time.monotonic()
 else:
  if op=='setup':
   s.check(hmac.compare_digest(str(p.get('launch','')).encode(),control.encode()),'Reopen launcher / 请重新双击启动器',403)
   pw=p.get('password','')
   s.check(isinstance(pw,str) and 10<=len(pw.strip())<=120,'10–120 characters / 请输入 10 至 120 个字符')
   s.setpw(db,'admin',pw.strip(),'owner')
   db.execute("delete from sessions where role!='user' and who='admin'")
   db.execute("insert into audit values(?,?,?,?)",(now,'admin','changePassword','Studio'))
   (s.STATE/'configured').touch()
   return {}
  if op=='status':return dict(setup=not (s.STATE/'configured').exists(),ips=addresses(),build='6.1')
  if op in ('pairCode','stop','unpair','cancelPair'):
   s.check(auth(db,tok)['role']=='owner','Owner only',403)
   if op=='pairCode':return pairing(p.get('ip'))
   if op=='cancelPair':ticket.clear();return {}
   if op=='stop':threading.Timer(.35,local.shutdown).start();return {}
   dev=s.validid(p['id'])
   db.execute('delete from paired where device=?',(dev,));online.pop(dev,None)
   return s.rpc(db,{'op':'device','action':'detach','id':dev},tok)
 if op=='watch':
  auth(db,tok);return None
 if op=='ritual':
  a=auth(db,tok);slots=p.get('slots',[]);day=p.get('day','')
  s.check(a['role']=='user' and len(slots)<=6 and all(type(i)==int and 0<=i<6 for i in slots) and re.fullmatch(r'\d{4}-\d\d-\d\d',day))
  dt.date.fromisoformat(day)
  prior=s.one(db,'select slots from rituals where who=? and day=?',a['who'],day)
  merged=sorted(set(slots+json.loads(prior.get('slots','[]'))))
  if merged!=json.loads(prior.get('slots','[]')):
   db.execute('insert or replace into rituals values(?,?,?)',(a['who'],day,s.dump(merged)))
  return dict(slots=merged,changed=len(merged)>len(json.loads(prior.get('slots','[]'))))
 if op=='art':
  s.check(auth(db,tok)['role']!='user','Staff only',403)
  return {k:s.ART[k] for k in p['ids'][:30] if k in s.ART}
 out=s.rpc(db,p,tok)
 if op=='dashboard':
  linked={r['device'] for r in s.rows(db,'select device from paired')}
  for v in out['devices']:
   v['paired']=v['id'] in linked
   v['online']=v['paired'] and time.monotonic()-online.get(v['id'],-100)<35
  records={r['who']:r for r in s.rows(db,'select who,max(day) day,slots from rituals group by who')}
  pets={r['id']:json.loads(r['pet']) for r in s.rows(db,'select id,pet from accounts')}
  for u in out['accounts']:
   u['ritual']=records.get(u['id']);u['pet']=pets[u['id']]
 if op=='sync':
  out['rituals']={r['day']:json.loads(r['slots']) for r in s.rows(db,'select day,slots from rituals where who=? order by day desc limit 7',out['id'])}
 return out

class Local(s.Handler):
 lan=False
 def do_POST(self):
  if self.path!='/api' or self.headers.get_content_type()!='application/json':return self.js({},403)
  if not self.lan:
   if not self.host_ok() or self.headers.get('Origin','http://'+self.headers['Host'])!='http://'+self.headers['Host']:return self.js({},403)
  elif self.headers.get('Origin'):return self.js({},403)
  try:
   n=int(self.headers.get('Content-Length','0'));s.check(0<n<=65536)
   p=json.loads(self.rfile.read(n));tok=self.headers.get('Authorization','').removeprefix('Bearer ')
   with s.LOCK,s.connect() as db:
    result=handle(db,p,tok,self.lan,self.headers)
   op=p['op']
   if op=='watch':result=wait_change(p.get('cursor'))
   elif op not in ('dashboard','sync','art','status','history','pairCode','cancelPair','draw','admin','stop') and (op!='ritual' or result['changed']):announce()
   self.js(result)
  except s.Problem as e:self.js({'error':e.args[1]},e.args[0])
  except (ValueError,KeyError,TypeError,AttributeError):self.js({'error':'Invalid request'},400)
  except (OSError,ssl.SSLError):pass
  except Exception:s.traceback.print_exc();self.js({'error':'Server error'},500)

class Mobile(Local):
 lan=True
 def do_GET(self):self.js({},404)
class PrivateServer(s.ThreadingHTTPServer):
 request_queue_size=40
 slots=threading.BoundedSemaphore(64)
 def verify_request(self,request,addr):return allowed(addr[0]) or addr[0]=='127.0.0.1'
 def process_request(self,request,addr):
  if not self.slots.acquire(False):return self.shutdown_request(request)
  super().process_request(request,addr)
 def process_request_thread(self,request,addr):
  try:
   request.settimeout(22)
   with self.ctx.wrap_socket(request,server_side=True) as conn:
    self.finish_request(conn,addr)
  except OSError:pass
  finally:self.slots.release()
def start():
 global local
 local=s.ThreadingHTTPServer(('127.0.0.1',s.PORT),Local)
 s.init();init()
 mobile=PrivateServer(('0.0.0.0',LAN),Mobile);mobile.ctx=tls()
 threading.Thread(target=mobile.serve_forever,daemon=True).start()
 return local,mobile
