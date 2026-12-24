// The upload box a chat app shows under an upload_receipts or upload_images call (MCP Apps,
// io.modelcontextprotocol/ui). The host loads this document from
// resources/read into a sandboxed frame and hands it the tool result over
// postMessage. The user picks or drops each file there and it is PUT straight
// to its uploadUrl (uploads.ts), so nobody leaves the chat for the upload
// page. The frame may only connect to the MCP origin (its CSP below). A host
// without MCP Apps ignores all this and the assistant passes on the link.
import type { Env } from '../env';
import { DARK, FONT_SANS, LIGHT } from '../brand';
import { vars } from '../pages';

export const UPLOAD_BOX_URI = 'ui://money2time/receipt-upload.html';
const MIME = 'text/html;profile=mcp-app';

const meta = (env: Env) => ({
  ui: { csp: { connectDomains: [env.MCP_ORIGIN] }, prefersBorder: true },
});

/** What resources/list shows. */
export const uploadBoxListing = (env: Env) => ({
  uri: UPLOAD_BOX_URI,
  name: 'receipt-upload',
  title: 'File upload',
  description: 'Where the user picks the files upload_receipts or upload_images asked for.',
  mimeType: MIME,
  _meta: meta(env),
});

/** What resources/read returns for the box. */
export const uploadBoxContents = (env: Env) => ({
  uri: UPLOAD_BOX_URI,
  mimeType: MIME,
  text: HTML,
  _meta: meta(env),
});

const STYLE = `
:root{color-scheme:light;${vars(LIGHT)}}
:root[data-theme=dark]{color-scheme:dark;${vars(DARK)}}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){color-scheme:dark;${vars(DARK)}}}
*{box-sizing:border-box}
html,body{margin:0;background:transparent}
body{color:var(--foreground);font:15px/1.5 var(--font-sans,${FONT_SANS});-webkit-font-smoothing:antialiased}
#app{padding:16px}
.box{border:2px dashed transparent;border-radius:18px;padding:4px;transition:border-color .15s,background-color .15s}
.box.over{border-color:var(--primary);background:var(--primary-soft)}
h1{margin:0;font-size:16px;font-weight:700;letter-spacing:-.01em}
.sub{margin:2px 0 10px;color:var(--foreground-soft);font-size:13px}
ul{list-style:none;margin:0;padding:0}
li{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--border)}
li:first-child{border-top:0}
.name{flex:1;min-width:0;overflow-wrap:anywhere;font-weight:600}
.state{font-size:13px;color:var(--foreground-muted);text-align:right}
.ok .state{color:var(--primary);font-weight:700}
.bad .state{color:var(--primary-dark)}
.pick{position:relative;overflow:hidden;flex:none;padding:7px 14px;border-radius:12px;background:var(--primary-soft);color:var(--primary);font-size:14px;font-weight:700;white-space:nowrap;cursor:pointer}
.pick:focus-within{outline:2px solid var(--primary);outline-offset:2px}
.pick input{position:absolute;inset:0;opacity:0;cursor:pointer;font-size:0}
.actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin-top:12px}
button{font:inherit;cursor:pointer}
.done{padding:10px 18px;border:0;border-radius:14px;background:var(--primary);color:var(--on-primary);font-weight:700}
.done:hover{background:var(--primary-dark)}
.done:disabled{opacity:.6;cursor:default}
.link{padding:0;border:0;background:none;color:var(--foreground-soft);font-size:13px;font-weight:600;text-decoration:underline}
.note{margin:10px 0 0;color:var(--foreground-muted);font-size:12px}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){.box{transition:none}}
`;

// Plain ES2017, no build step. Every host message arrives through
// window.parent (a web host's sandbox proxy, or the host itself).
const SCRIPT = String.raw`(function(){
var host=window.parent,nextId=1,waiting={},slots=[],link='',expired=false,sent=false,timer,polls=0,first=true;
var MAX=15*1024*1024;
var $=function(id){return document.getElementById(id)};
var box=$('box'),list=$('list'),sub=$('sub'),done=$('done'),open=$('open'),note=$('note');
function post(m){m.jsonrpc='2.0';host.postMessage(m,'*')}
function request(method,params){var id=nextId++;post({id:id,method:method,params:params});return new Promise(function(ok,fail){waiting[id]=[ok,fail]})}
function notify(method,params){post({method:method,params:params})}
window.addEventListener('message',function(e){
  var m=e.data;if(e.source!==host||!m||m.jsonrpc!=='2.0')return;
  if(m.method===undefined){var w=waiting[m.id];if(w){delete waiting[m.id];m.error?w[1](m.error):w[0](m.result)}return}
  var p=m.params||{};
  if(m.method==='ui/notifications/tool-input')onInput(p.arguments);
  else if(m.method==='ui/notifications/tool-result')onResult(p);
  else if(m.method==='ui/notifications/tool-cancelled')say('The request was cancelled.');
  else if(m.method==='ui/notifications/host-context-changed')applyContext(p);
  if(m.id!==undefined){
    if(m.method==='ping'||m.method==='ui/resource-teardown')post({id:m.id,result:{}});
    else post({id:m.id,error:{code:-32601,message:'Method not found'}});
  }
});
function applyContext(c){
  if(!c)return;
  if(c.theme==='light'||c.theme==='dark')document.documentElement.setAttribute('data-theme',c.theme);
  var v=c.styles&&c.styles.variables;
  if(v&&typeof v['--font-sans']==='string')document.documentElement.style.setProperty('--font-sans',v['--font-sans']);
}
function say(text){sub.textContent=text;resize()}
function ext(name){var m=/\.([a-z0-9]+)$/i.exec(name||'');return m?m[1].toLowerCase():''}
function same(a,b){return a===b||(a==='jpg'&&b==='jpeg')||(a==='jpeg'&&b==='jpg')||(a==='heic'&&b==='heif')}
function accept(path){var e=ext(path);return e==='jpg'?'.jpg,.jpeg':e==='heic'?'.heic,.heif':'.'+e}
function onInput(args){
  if(slots.length||!args||!Array.isArray(args.files))return;
  slots=args.files.filter(function(n){return typeof n==='string'}).map(function(n){return{name:n.trim(),state:'preparing'}});
  render();
}
function onResult(r){
  var v=r&&r.structuredContent;
  if(!v&&r&&r.content&&r.content[0]&&r.content[0].type==='text'){try{v=JSON.parse(r.content[0].text)}catch(_){}}
  if(r&&r.isError||!v||!Array.isArray(v.files)){
    slots=[];render();say(r&&r.isError&&r.content&&r.content[0]&&r.content[0].text||'Nothing to upload.');return;
  }
  link=v.link;
  slots=v.files.map(function(f){return{name:f.name,path:f.path,url:f.uploadUrl,state:'waiting'}});
  expired=!!v.expiresAt&&Date.parse(v.expiresAt)<=Date.now();
  render();
  if(expired)return expire();
  polls=0;first=true;check();
}
// The assistant may send the files itself, and a chat reopened later shows the
// box again: ask the link what arrived, every 3 seconds for the first two
// minutes and every 15 after that, until every file is in or the link closes.
function check(){
  clearTimeout(timer);
  // The first one also out of sight: it tells the files that were in already
  // from the ones the assistant sends while the user is elsewhere.
  if(document.hidden&&!first)return again();
  fetch(link+'/files').then(function(res){
    if(res.status===404)return expire();
    if(!res.ok)return;
    return res.json().then(function(b){
      var changed=false;
      (b.files||[]).forEach(function(f){slots.forEach(function(s){
        // Only ever forward: this answer can be older than an upload made here.
        if(s.path!==f.path||s.state===f.state||f.state==='waiting'||s.state==='uploading'||s.state==='attached')return;
        // The link still holds the file a failed replacement was for.
        if(s.state==='error'&&s.held&&f.state==='uploaded')return;
        s.state=f.state;changed=true;
        // In already when the box opened: a reopened chat, where the user may not have pressed Done.
        if(first)s.here=true;
      })});
      first=false;
      if(changed)render();
    });
  }).catch(function(){}).then(again);
}
function again(){
  if(expired||slots.every(function(s){return s.state==='uploaded'||s.state==='attached'}))return;
  timer=setTimeout(check,polls++<40?3000:15000);
}
function expire(){expired=true;render()}
function message(status,slot){
  return status===415?'Not a '+ext(slot.path).toUpperCase()+' file'
    :status===413?'Too large (15 MB max)'
    :status===409?'Already attached'
    :status===404?'Link expired'
    :status===507?'Cloud storage is full'
    :status===403?'Cloud Sync with Pro is off'
    :status===429?'Too many tries, wait a minute'
    :status===undefined?'Could not reach Money2Time'
    :'Upload failed, try again';
}
function upload(slot,file){
  if(file.size>MAX){slot.state='error';slot.error='Too large (15 MB max)';return render()}
  slot.held=slot.held||slot.state==='uploaded';slot.state='uploading';slot.file=file.name;render();
  fetch(slot.url,{method:'PUT',body:file}).then(function(res){
    if(!res.ok)throw res.status;
    // Attached at once when the assistant named the transaction and may save.
    return res.json().catch(function(){return{}}).then(function(b){
      slot.here=true;slot.state=b.attached?'attached':'uploaded';render();tellModel();
    });
  }).catch(function(status){
    if(status===404)return expire();
    slot.state=status===409?'attached':'error';slot.error=message(typeof status==='number'?status:undefined,slot);render();
  });
}
function replaceable(s){return s.state==='waiting'||s.state==='error'||s.state==='uploaded'}
// A dropped file goes to the slot with its name, else the first open one of its type.
function place(files){
  var misses=[];
  Array.prototype.forEach.call(files,function(file){
    var n=file.name.toLowerCase(),e=ext(file.name);
    var slot=slots.filter(function(s){return replaceable(s)&&s.name.toLowerCase()===n})[0]
      ||slots.filter(function(s){return(s.state==='waiting'||s.state==='error')&&same(ext(s.path),e)})[0];
    slot?upload(slot,file):misses.push(file.name);
  });
  note.textContent=misses.length?'No open slot fits '+misses.join(', ')+'.':'';
  note.hidden=!misses.length;resize();
}
function tellModel(){
  var up=slots.filter(function(s){return s.state==='uploaded'}),on=slots.filter(function(s){return s.state==='attached'});
  var rest=slots.filter(function(s){return s.state!=='uploaded'&&s.state!=='attached'});
  var names=function(list){return list.map(function(s){return s.name+' ('+s.path+')'}).join(', ')},path=function(s){return s.path};
  // Attached files need no write: one naming them could drop a receipt that was there before.
  var said=[];
  if(up.length)said.push('uploaded '+names(up));
  if(on.length)said.push('already attached '+names(on)+', do not write '+(on.length>1?'them':'it')+' again');
  if(!said.length)said.push('nothing uploaded yet');
  said.push(rest.length?'still waiting for '+rest.map(function(s){return s.name}).join(', '):'all files are in');
  request('ui/update-model-context',{content:[{type:'text',text:'Upload box: '+said.join('; ')+'.'}],structuredContent:{uploaded:up.map(path),attached:on.map(path)}}).catch(function(){});
}
function render(){
  list.textContent='';
  slots.forEach(function(s){
    var li=document.createElement('li'),name=document.createElement('span'),state=document.createElement('span');
    name.className='name';name.textContent=s.name;state.className='state';
    var label={preparing:'Getting ready…',waiting:'',uploading:'Uploading…',uploaded:'Uploaded',attached:'Attached',error:s.error}[s.state];
    // An expired link forgets its files, so a reopened chat cannot say whether they were attached.
    if(expired&&s.state!=='attached'&&s.state!=='uploaded')label='';
    state.textContent=label||'';
    if(s.state==='uploaded'||s.state==='attached')li.className='ok';
    if(s.state==='error')li.className='bad';
    li.appendChild(name);li.appendChild(state);
    if(!expired&&!sent&&s.url&&replaceable(s)){
      var pick=document.createElement('label'),input=document.createElement('input');
      pick.className='pick';pick.appendChild(document.createTextNode(s.state==='uploaded'?'Replace':'Choose file'));
      input.type='file';input.accept=accept(s.path);input.setAttribute('aria-label','Choose '+s.name);
      input.addEventListener('change',function(){if(input.files&&input.files[0])upload(s,input.files[0])});
      pick.appendChild(input);li.appendChild(pick);
    }
    list.appendChild(li);
  });
  var ready=slots.length&&slots.every(function(s){return s.state==='uploaded'||s.state==='attached'});
  var fixed=slots.length&&slots.every(function(s){return s.state==='attached'});
  // Files the assistant sent need no word from the user: it knows.
  done.hidden=!(ready&&mine().length)||expired;
  open.hidden=!link||expired||sent||fixed;
  done.disabled=sent;done.textContent=sent?'Sent to your assistant':'Done, attach them';
  if(expired)say('This upload link has closed. If a file is still missing, ask your assistant for a new link.');
  else if(fixed)say(slots.length>1?'All attached.':'Attached.');
  else if(ready)say(sent?'Your assistant will attach them now.':mine().length?'All in. Tell your assistant to attach them.':'All in. There is nothing for you to upload.');
  else say(slots.length>1?'Choose each file, or drop them all here.':'Choose the file, or drop it here.');
}
function mine(){return slots.filter(function(s){return s.here&&s.state==='uploaded'})}
done.addEventListener('click',function(){
  var up=mine(),names=up.map(function(s){return s.name}).join(', ');
  done.disabled=true;
  request('ui/message',{role:'user',content:[{type:'text',text:'I uploaded '+names+' in the upload box. Please attach '+(up.length>1?'them':'it')+'.'}]})
    .then(function(){sent=true;render()})
    .catch(function(){done.disabled=false;say('Tell your assistant the files are uploaded.')});
});
open.addEventListener('click',function(){
  request('ui/open-link',{url:link}).catch(function(){note.textContent=link;note.hidden=false;resize()});
});
function closed(){return expired||sent||!slots.some(replaceable)||!slots.some(function(s){return s.url})}
['dragenter','dragover'].forEach(function(t){box.addEventListener(t,function(e){if(closed())return;e.preventDefault();box.classList.add('over')})});
['dragleave','drop'].forEach(function(t){box.addEventListener(t,function(){box.classList.remove('over')})});
box.addEventListener('drop',function(e){if(closed())return;e.preventDefault();if(e.dataTransfer&&e.dataTransfer.files.length)place(e.dataTransfer.files)});
var last=0;
function resize(){var h=Math.ceil($('app').getBoundingClientRect().height);if(h!==last){last=h;notify('ui/notifications/size-changed',{height:h})}}
if(window.ResizeObserver)new ResizeObserver(resize).observe($('app'));
request('ui/initialize',{appInfo:{name:'Money2Time file upload',version:'1.0.0'},appCapabilities:{},protocolVersion:'2026-01-26'})
  .then(function(r){applyContext(r&&r.hostContext)},function(){})
  .then(function(){notify('ui/notifications/initialized',{});resize()});
})();`;

const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>File upload · Money2Time</title>
<style>${STYLE}</style>
</head>
<body>
<div id="app"><div class="box" id="box">
<h1>Add your files</h1>
<p class="sub" id="sub" aria-live="polite">Getting the upload ready…</p>
<ul id="list"></ul>
<div class="actions"><button class="done" id="done" type="button" hidden></button><button class="link" id="open" type="button" hidden>Open in a browser instead</button></div>
<p class="note" id="note" aria-live="polite" hidden></p>
</div></div>
<script>${SCRIPT}</script>
</body>
</html>`;
