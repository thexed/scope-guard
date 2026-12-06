
'use strict';
const el=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const show=html=>{el('result').innerHTML=html;};
const fail=error=>show('<p role="alert" class="error">'+esc(error.message)+'</p>');
function cards(items) {
  return '<div class="cards">'+items.map(([k,v])=>'<div><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
}
function table(headers,rows,empty) {
  if(!rows.length) return '<p>'+esc(empty)+'</p>';
  return '<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function csv(input,headers) {
  const list=[]; let row=[], value='', state='start';
  const text=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(state==='quoted'){
      if(ch==='"'&&text[i+1]==='"'){value+='"';i++;}
      else if(ch==='"') state='closed';
      else value+=ch;
      continue;
    }
    if(ch===','||ch==='\n'){
      row.push(value.trim());value='';state='start';
      if(ch==='\n'){if(row.some(Boolean)||row.length>1)list.push(row);row=[];}
    } else if(ch==='"'&&state==='start'){state='quoted';}
    else if(state==='closed'||ch==='"'){throw Error('Invalid CSV quoting.');}
    else {value+=ch;state='plain';}
  }
  if(state==='quoted') throw Error('Unclosed CSV field.');
  const header=list.shift();
  if(!header || JSON.stringify(header)!==JSON.stringify(headers))throw Error('Expected CSV columns: '+headers.join(', '));
  if(list.some(row=>row.length!==headers.length))throw Error('A CSV row has the wrong number of fields.');
  return list;
}
function loadText(file,input,run) {
  el(file).onchange=async()=>{
    const item=el(file).files[0];if(!item)return;
    try {el(input).value=await item.text();run();}
    catch(error){fail(error);}
  };
}
function utc(value) {
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value))return NaN;
  const time=Date.parse(value);
  return Number.isFinite(time)&&new Date(time).toISOString().replace('.000Z','Z')===value?time:NaN;
}

const sample = 'asset,timestamp\nportal.example.test,2025-06-12T10:00:00Z\nadmin.example.test,2025-06-12T11:00:00Z\napi.example.test,2025-06-12T17:00:00Z\nunknown.example.test,2025-06-12T13:30:00Z\nportal.example.test,unconfirmed';
const allowed = new Set(['portal.example.test','api.example.test','admin.example.test']);
const excluded = new Set(['admin.example.test']);
const start = utc('2025-06-12T09:00:00Z'), end = utc('2025-06-12T17:00:00Z');
function classify(asset,timestamp) {
  const normalized = asset.toLowerCase().replace(/\.$/,'');
  if (excluded.has(normalized)) return ['Out of scope','Explicit exception'];
  if (!allowed.has(normalized)) return ['Review required','Asset absent from the authorization record'];
  const time = utc(timestamp);
  if (!Number.isFinite(time)) return ['Review required','A valid UTC timestamp is required'];
  if (time < start || time >= end) return ['Out of scope','Outside approved window'];
  return ['In scope','Listed asset within approved hours'];
}
function run() {
  try {
    const records = csv(el('input').value,['asset','timestamp']);
    const decisions = records.map(([asset,time])=>[asset,time,...classify(asset,time)]);
    show(cards(['In scope','Out of scope','Review required'].map(s=>[s,decisions.filter(r=>r[2]===s).length]))+
      table(['Asset','Proposed time','Decision','Reason'],decisions,'Add a row to check scope.'));
  } catch (error) { fail(error); }
}
el('input').value = sample;
loadText('file','input',run);
el('run').onclick = run; run();
