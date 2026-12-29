"""Double-click Nebula Studio.exe on Windows or run python start.py."""
from pathlib import Path
import sys,os,threading,webbrowser,traceback,urllib.request,json,contextlib
home=Path(__file__).resolve().parent
os.chdir(home)
sys.path[:0]=[str(home/'backend'),str(home/'runtime'/'packages')]
def main():
 import server,wire
 url=f'http://127.0.0.1:{server.PORT}/'
 server.STATE.mkdir(parents=True,exist_ok=True)
 token=server.STATE/'launch.key'
 try:
  service,lan=wire.start()
 except OSError:
  if not token.exists():raise
  r=urllib.request.Request(url+'api',data=b'{"op":"status"}',headers={'Content-Type':'application/json'})
  with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r,timeout=3) as f:
   if json.load(f).get('build')!='6.2':raise RuntimeError('Port busy')
  webbrowser.open(url+'#launch='+token.read_text());return
 token.write_text(wire.control);token.chmod(0o600)
 if '--no-browser' not in sys.argv:threading.Timer(.2,lambda:webbrowser.open(url+'#launch='+wire.control)).start()
 if sys.stdout:print(url,flush=True)
 try:service.serve_forever()
 except KeyboardInterrupt:pass
 finally:
  token.unlink(missing_ok=True)
  lan.shutdown();lan.server_close();service.server_close()
if __name__=='__main__':
 try:main()
 except Exception as ex:
  if os.name=='nt':
   import ctypes
   ctypes.windll.user32.MessageBoxW(None,'请确认已完整解压，端口 8767、8768 可用，目录可写。\nCheck extracted files, ports and folder permissions.\n'+str(ex),'Nebula Studio 6.2',16)
  else:raise
