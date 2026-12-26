# A fake Claude API that asks for a fixed list of commands, and prints what each command gives. It uses no tokens.
import http.server, json, os, sys
COMMANDS = json.loads(os.environ['COMMANDS'])
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self): self.send_response(404); self.end_headers()
    def do_POST(self):
        body=self.rfile.read(int(self.headers.get('content-length',0)))
        try: req=json.loads(body)
        except Exception: req={}
        if 'messages' not in self.path or 'count_tokens' in self.path:
            self.send_response(200); self.send_header('content-type','application/json'); self.end_headers(); self.wfile.write(b'{"input_tokens":1}'); return
        results=[b for m in req.get('messages',[]) if isinstance(m.get('content'),list) for b in m['content'] if b.get('type')=='tool_result']
        hastools=any(t.get('name')=='Bash' for t in req.get('tools',[]))
        n=len(results)
        if results and hastools:
            c=results[-1]['content']; c=c if isinstance(c,str) else ' '.join(x.get('text','') for x in c)
            print(f"### {COMMANDS[n-1]}\n    error={results[-1].get('is_error')}  {c[:350]!r}",flush=True)
        if hastools and n<len(COMMANDS):
            block={'type':'tool_use','id':f'toolu_{n}','name':'Bash','input':{}}; delta={'type':'input_json_delta','partial_json':json.dumps({'command':COMMANDS[n],'description':'x'})}; stop='tool_use'
        else:
            block={'type':'text','text':''}; delta={'type':'text_delta','text':'done'}; stop='end_turn'
        ev=[('message_start',{'message':{'id':f'msg_{n}','type':'message','role':'assistant','model':req.get('model'),'content':[],'stop_reason':None,'stop_sequence':None,'usage':{'input_tokens':1,'output_tokens':1}}}),
            ('content_block_start',{'index':0,'content_block':block}),('content_block_delta',{'index':0,'delta':delta}),('content_block_stop',{'index':0}),
            ('message_delta',{'delta':{'stop_reason':stop,'stop_sequence':None},'usage':{'output_tokens':1}}),('message_stop',{})]
        self.send_response(200); self.send_header('content-type','text/event-stream'); self.end_headers()
        for t,d in ev: self.wfile.write(f"event: {t}\ndata: {json.dumps(dict(type=t,**d))}\n\n".encode())
http.server.ThreadingHTTPServer(('127.0.0.1',8199),H).serve_forever()
