"""Local QA-only HTTP file server, append native browser event beacons without attaching browser automation."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import json,sys,time,threading
out=sys.argv[1]; lock=threading.Lock()
class Handler(SimpleHTTPRequestHandler):
 def do_POST(self):
  if self.path!='/rig182-trace': self.send_error(404);return
  n=int(self.headers.get('Content-Length','0'))
  if not 0<n<300000: self.send_error(413);return
  try: row=json.loads(self.rfile.read(n));row['server_ns']=time.time_ns()
  except Exception: self.send_error(400);return
  with lock:
   with open(out,'a') as f: f.write(json.dumps(row)+'\n')
  self.send_response(204);self.end_headers()
ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
