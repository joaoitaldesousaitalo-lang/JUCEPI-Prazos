'use strict';
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog');
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const paths=[
'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'M5 2h14v20H5z M8 6h8 M9 11h.1 M15 11h.1 M9 15h.1 M15 15h.1 M9 18h.1 M15 18h.1',
'M3 7h18l-4-4 M21 17H3l4 4',
'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M8 15h3',
'M5 22V3l7 2 8-2v12l-8 2-7-2',
'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2',
'M10 2h4l1 3 3-1 3 4-2 3v2l2 3-3 4-3-1-1 3h-4l-1-3-3 1-3-4 2-3v-2L3 8l3-4 3 1z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 0-1 2 M12 17h.1',
'M3 6h18 M3 12h18 M3 18h18',
'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11z',
'M2 9l10-6 10 6z M5 12v6 M10 12v6 M14 12v6 M19 12v6 M2 21h20',
'M8 12l3 3 6-7 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
'M12 7v5l4 2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1 1 M18 18l1 1 M5 19l1-1 M18 6l1-1'];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>';
const pages=['Visão Geral','Calculadora de Prazos','Intervalo entre Datas','Calendário','Gerenciar Feriados','Histórico','Configurações','Ajuda','Meus Prazos'];
const days=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const months='Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ');
const pad=n=>String(n).padStart(2,'0');
function today(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
let timer;
function toast(msg,error=false){
 const el=$('#toast');el.setAttribute('role',error?'alert':'status');(modal.open?modal:document.body).append(el);el.textContent=msg;el.className=error?'error':'ok';
 clearTimeout(timer);timer=setTimeout(()=>el.className='',4500);
}
const defaults={city:'Teresina',hol:true,opt:false,inc:false,sus:true,save:true,dark:false};
const key='jucepi.v1';
let storageBlocked=false;
let db={cfg:{...defaults},cities:['Teresina'],list:base,history:[]};
try{
 const d=JSON.parse(localStorage.getItem(key));
 if(d){
 if(!d.cfg||![d.cities,d.list,d.history].every(Array.isArray)||!d.cities.includes(d.cfg.city))throw Error();
 if(!d.cities.every(c=>typeof c==='string')||!Object.keys(defaults).every(k=>typeof d.cfg[k]===typeof defaults[k]))throw Error();
 d.list.forEach(validate);
 for(const h of d.history){
   if(!h?.r||!Array.isArray(h.list))throw Error();
   dia(h.r.start);dia(h.end);h.list.forEach(validate);
 }
 db=d;
 }
}catch{storageBlocked=true;toast('Falha na leitura local. Gravação bloqueada para preservar os dados.',true)}
function save(msg){
 try{if(storageBlocked)throw Error();localStorage.setItem(key,JSON.stringify(db));if(msg)toast(msg)}
 catch{toast('Não foi possível salvar. Alterações disponíveis apenas nesta sessão.',true)}
}
let page=0, current=null, cursor=today().slice(0,7), selected='', histPage=0;
const button=(a,t,cls='')=>'<button type="button" class="'+cls+'" data-act="'+a+'">'+t+'</button>';
const field=(k,l,v='',type='text',attrs='')=>'<label>'+l+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+attrs+'></label>';
const check=(k,l,v)=>'<label class="check"><input type="checkbox" name="'+k+'" '+(v?'checked':'')+'>'+l+'</label>';
const select=(k,l,arr,v)=>'<label>'+l+'<select name="'+k+'">'+arr.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>';
const cityField=v=>select('city','Município',db.cities,v);
const heading=(i,t)=>'<h2>'+icon(i)+t+'</h2>';
const warning='Esta ferramenta possui caráter auxiliar. Para utilização em processos oficiais, consulte as normas aplicáveis e o calendário institucional vigente.';
const demo='Base inicial demonstrativa de 2026 e 2027, pendente de validação institucional.';
const notice='O resultado depende das regras e dos feriados cadastrados.';
const type=r=>r.range?'Intervalo':r.all?'Dias corridos':'Dias úteis';
function options(r,range=false){
 return '<div class="checks">'+check('hol','Considerar feriados',r.hol)+check('opt','Considerar pontos facultativos',r.opt)+check('inc','Incluir data inicial',r.inc)+check('sus','Considerar suspensões de expediente',r.sus)+(range?check('last','Incluir data final',r.last):'')+'</div>';
}
function stats(){
 const s=today(),m=s.slice(0,7), r=db.cfg;
 let n=dia(m+'-01'),total=0,left=0,next='';
 while(iso(n).startsWith(m)){
 const c=classificar(iso(n++),r,db.list);
 if(c.work){total++;if(c.s>s)left++}
 }
 for(const h of db.list){
 if(!h.active||!r.hol||h.cat>2||h.city&&h.city!==r.city)continue;
 let d=h.start;
 if(ocorre(h,iso(dia(s)+1)))d=iso(dia(s)+1);
 else if(h.annual&&d<=s){
 for(let y=+s.slice(0,4);y<+s.slice(0,4)+9;y++){
 d=y+h.start.slice(4);try{dia(d);if(d>s)break}catch{}
 }
 }
 if(d>s&&(!next||d<next.d))next={d,name:h.name};
 }
 return '<div class="stats">'+[
 [3,'Data de hoje',br(s),days[semana(dia(s))]],
 [11,'Dias úteis no mês',total,months[+s.slice(5,7)-1]+' de '+s.slice(0,4)],
 [4,'Próximo feriado',next?br(next.d):'—',next?next.name+' · Em '+(dia(next.d)-dia(s))+' dia(s)':r.hol?'Sem previsão':'Filtro desativado'],
 [12,'Dias úteis restantes',left,'Após hoje, neste mês']
 ].map(([i,l,v,t])=>'<article><span>'+icon(i)+'</span><div>'+l+'<strong>'+v+'</strong><small>'+esc(t)+'</small>'+(i===11?'<progress aria-label="Dias úteis transcorridos" max="'+(total||1)+'" value="'+(total-left)+'"></progress>':'')+'</div></article>').join('')+'</div>';
}
function calculator(range,r={...db.cfg,start:today(),last:true}){
 return '<div class="pair"><section>'+heading(range?2:1,pages[range?2:1])+'<form id="calc" class="grid">'+
 field('start','Data inicial',r.start,'date','required')+(range?field('end','Data final',r.end,'date','required'):
 field('qty','Quantidade de dias',r.qty,'text','required inputmode="numeric" pattern="[0-9]+" placeholder="1 a 3650"')+
 '<div class="quick">'+[5,10,15,20,30,45,60,90].map(n=>button('q'+n,n+' dias')).join('')+'</div>'+
 select('mode','Tipo de contagem',['Dias úteis','Dias corridos'],type(r))+select('dir','Direção da contagem',['Calcular para frente','Calcular para trás'],r.back?'Calcular para trás':''))+
 '<div class="wide">'+cityField(r.city)+'</div>'+options(r,range)+
 '<div class="actions"><button class="primary">'+icon(1)+(range?'Calcular intervalo':'Calcular prazo')+'</button>'+button('clear','Limpar campos')+button('now','Utilizar data de hoje','link')+'</div></form></section><section id="calendar"></section></div><p class="note">'+notice+' '+demo+'</p><div id="output"></div>';
}
const colors={start:'Início',work:'Dia útil contado',hol:'Feriado',weekend:'Fim de semana',end:'Vencimento / fim',opt:'Ponto facultativo',sus:'Suspensão / recesso'};
function description(c){
 return [c.weekend?'Fim de semana':c.work?'Dia útil':'',...c.events.map(h=>categorias[h.cat]+' · '+h.name+(c.used.includes(h)?'':' (ignorado)'))].filter(Boolean).join(' • ');
}
function calendar(){
 const box=$('#calendar');if(!box)return;
 const f=$('#calc'),r=current?.r|| (f?rules(f):db.cfg),list=current?.list||db.list;
 const previous=box.dataset.month;
 box.dataset.month=cursor;
 const counts=new Map();
 for(const t of tasks)counts.set(t.end,(counts.get(t.end)||0)+1);
 const first=dia(cursor+'-01'), map=new Map(current?.out.rows.map(c=>[c.s,c]));
 let html=heading(3,'Calendário')+'<div class="month">'+[['prevY','«','Ano anterior'],['prev','‹','Mês anterior'],['label',months[+cursor.slice(5)-1]+' '+cursor.slice(0,4),''],['next','›','Próximo mês'],['nextY','»','Próximo ano']].map(([a,t,l])=>l?'<button data-act="'+a+'" aria-label="'+l+'">'+t+'</button>':'<b>'+t+'</b>').join('')+button('today','Hoje')+'</div><div class="dates">'+
 'Dom Seg Ter Qua Qui Sex Sáb'.split(' ').map(d=>'<b>'+d+'</b>').join('')+'<i></i>'.repeat(semana(first));
 for(let n=first;n<=ultimoDia&&iso(n).startsWith(cursor);n++){
 const s=iso(n),row=map.get(s),c=row||classificar(s,r,list,n),g=c.events.map(grupo);
 const cls=s===current?.out.end?'end':s===r.start?'start':g.includes('hol')?'hol':g[0]||(c.weekend?'weekend':row?.num?'work':'');
 const numTasks=counts.get(s)||0;
 const info=br(s)+sInfo(s,r)+' · '+days[c.w]+' · '+description(c)+(row?.num?' · Dia '+row.num:'')+(numTasks?' · Prazos: '+numTasks:'');
 html+='<button aria-pressed="'+(selected===s)+'" '+(s===today()?'aria-current="date"':'')+' data-date="'+s+'" aria-label="'+esc(info)+'" title="'+esc(info)+'" class="'+(numTasks?'marked ':'')+cls+(s===today()?' today':'')+(selected===s?' selected':'')+'">'+nDay(s)+(cls&&cls!=='weekend'?'<small aria-hidden="true">'+daySymbols[cls]+'</small>':'')+'</button>';
 }
 box.innerHTML=html+'</div><div class="legend">'+Object.entries(colors).map(([k,v])=>'<span><i class="'+k+'">'+daySymbols[k]+'</i>'+v+'</span>').join('')+'</div><p id="info" aria-live="polite"></p>';
 if(previous&&previous!==cursor)box.querySelector('.dates').classList.add('changing');
 $('#info').textContent=$('[data-date="'+selected+'"]')?.title||'Selecione uma data ou use as setas. O ponto azul indica prazos.';
 if(selected.startsWith(cursor)&&selected){
 const c=classificar(selected,r,list);
 $('#info').textContent=days[c.w]+', '+nDay(selected)+' de '+months[+selected.slice(5,7)-1].toLowerCase()+' de '+selected.slice(0,4)+' · '+description(c)+(sInfo(selected,r));
 box.insertAdjacentHTML('beforeend',dayTasks(selected));
 }
}
const daySymbols={start:'I',end:'V',hol:'F',work:'✓',opt:'P',sus:'S',weekend:'–'};
function sInfo(s,r){
 return (s===today()?' · Hoje':'')+(s===r.start?' · Data inicial':'')+(s===current?.out.end?(r.range?' · Final do intervalo':' · Vencimento'):'');
}
const nDay=s=>+s.slice(-2);
function rules(f){
 const r=Object.fromEntries(new FormData(f));
 for(const el of f.querySelectorAll('[type=checkbox]'))r[el.name]=el.checked;
 return {...r,range:page===2,back:r.dir==='Calcular para trás',all:r.mode==='Dias corridos'};
}

function result(){
 const {r,out:o}=current;
 const items={'Data inicial':br(r.start),[r.range?'Data final':'Data de vencimento']:br(o.end),'Tipo':type(r),'Município':r.city,
 ...(r.range?{}:{'Prazo solicitado':r.qty+' dias','Direção':r.back?'Para trás':'Para frente'}),
 [r.range?'Dias corridos':'Dias corridos transcorridos']:o.total,'Dias úteis':o.work,'Sábados':o.sat,'Domingos':o.sun,'Dias de fim de semana':o.sat+o.sun,'Feriados':o.hol,'Pontos facultativos':o.opt,'Suspensões e recessos':o.sus,...(r.range?{'Dias não úteis':o.total-o.work}:{})};
 const labels={inc:'Incluir início',hol:'Feriados',opt:'Pontos facultativos',sus:'Suspensões e recessos',...(r.range?{last:'Incluir fim'}:{})};
  const events=o.rows.filter(c=>!c.skip&&c.used.length).map(c=>br(c.s)+' — '+c.used.map(h=>categorias[h.cat]+' · '+h.name).join(', '));
 return '<section id="report" tabindex="-1" aria-label="Resultado do cálculo"><div class="print documentHead"><span data-logo="jucepi"></span><div>Junta Comercial do Estado do Piauí · JUCEPI Prazos<h2>Memória de Cálculo de Prazo</h2><div id="issued"></div></div></div><div id="summary"><b>'+(r.range?'Fim do intervalo':'Vencimento')+'</b><h1>'+br(o.end)+' · '+days[semana(dia(o.end))]+'</h1><dl>'+
 Object.entries(items).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><h3>Regras utilizadas</h3>'+
 Object.entries(labels).map(([k,v])=>v+': '+(r[k]?'sim':'não')).join(' · ')+
 (r.all?'<p>Todos os dias são contados. Os filtros afetam apenas os indicadores de dias úteis.</p>':'')+
 '<p>Desconsiderados na contagem: '+(r.all?'nenhum dia':o.hol+' dia(s) de feriado e '+(o.sun+o.sat)+' dia(s) de fim de semana. Coincidências contam apenas uma vez.')+'</p><h3>Eventos considerados</h3>'+esc(events.join(' • ')||'Nenhum')+
 (o.missing.length?'<p class="warn">Sem feriados validados para '+o.missing.join(', ')+'.</p>':'')+'<p>'+notice+'</p></div>'+
 '<details><summary>Memória de cálculo</summary><div class="scroll" tabindex="0" role="region" aria-label="Tabela da memória de cálculo"><table><thead><tr><th>Data</th><th>Dia</th><th>Classificação</th><th>Nº</th><th>Exclusão</th></tr></thead><tbody>'+
 o.rows.map(c=>'<tr><td>'+br(c.s)+'</td><td>'+days[c.w]+'</td><td>'+esc(description(c))+'</td><td>'+(c.num||'—')+'</td><td>'+esc(c.skip||(c.num?'—':description(c)))+'</td></tr>').join('')+'</tbody></table></div></details><div class="actions">'+button('taskSave','Salvar prazo','primary')+button('copy','Copiar resultado')+button('print','Imprimir resultado')+button('pdf','Salvar em PDF')+button('new','Novo cálculo')+'</div><div class="print documentFoot"><span data-logo="piaui"></span><div><b>Junta Comercial do Estado do Piauí · JUCEPI Prazos 1.1</b><br>Protótipo em avaliação. '+warning+'</div></div></section>';
}
function run(r,record=null){
 const list=record?.list||db.list,out=calcular(r,list);
 current={r,list,out};cursor=out.end.slice(0,7);
 if(!record&&db.cfg.save){
 const lo=[r.start,out.end].sort(), years=lo.map(s=>s.slice(0,4));
 const snapshot=list.filter(h=>h.active&&(!h.city||h.city===r.city)&&h.start.slice(0,4)<=years[1]&&(h.annual||(h.end||h.start).slice(0,4)>=years[0]));
 db.history.unshift({r,list:snapshot,end:out.end,time:new Date().toLocaleString('pt-BR')});
 db.history.length=Math.min(100,db.history.length);save();
 }
 $('#output').innerHTML=result();applyLogos();calendar();tables();
 $('#report').focus({preventScroll:true});$('#report').scrollIntoView({block:'start'});
}
function tablePage(manage){
 return '<section><div class="bar">'+heading(manage?4:5,manage?'Datas cadastradas':page?'Cálculos salvos':'Últimos cálculos')+
 (manage?button('add','Adicionar feriado','primary')+button('export','Exportar JSON')+button('import','Importar JSON')+'<input hidden id="file" type="file" accept=".json">':page?button('csv','Exportar CSV')+button('wipe','Limpar histórico'):button('go5','Ver histórico','link'))+'</div>'+
 (page?'<p>'+(manage?demo:'Dados armazenados localmente neste navegador. Máximo de 100 cálculos.')+'</p><form id="filters" class="bar">'+field('search','Pesquisar','','search')+
 (manage?field('year','Ano','','number','min="1000" max="9999"')+select('category','Categoria',['Todas',...categorias]):select('category','Tipo',['Todos','Dias úteis','Dias corridos','Intervalo']))+
 select('town','Município',['Todos',...db.cities])+'</form>':'')+'<div id="table"></div></section>';
}
const headers=['Data e hora','Início','Prazo','Tipo','Município','Resultado'];
const cells=h=>[h.time,br(h.r.start),h.r.qty||'—',type(h.r),h.r.city,br(h.end)];
function tables(){
 if(!$('#table'))return;
 const manage=page===4, f=$('#filters'),values=f?Object.fromEntries(new FormData(f)):{},y=values.year;
 let rows=[];
 (manage?db.list:db.history).forEach((h,i)=>{
 const data=manage?[h.name,br(h.start)+(h.end?' até '+br(h.end):'')+(h.annual?' · Anual':''),categorias[h.cat],h.city||'Todos',h.valid?'Validado':'Pendente']:cells(h);
 if(f){
 if(!(manage?h.name:data.join(' ')).toLowerCase().includes(values.search.toLowerCase()))return;
 if(f.elements.category.selectedIndex&&values.category!==(manage?categorias[h.cat]:type(h.r)))return;
 if(values.town!=='Todos'&&values.town!==(manage?h.city:h.r.city))return;
 if(y&&(h.start>y+'-12-31'||!h.annual&&(h.end||h.start)<y+'-01-01'))return;
 }
 rows.push('<tr>'+data.map(v=>'<td>'+esc(v)+'</td>').join('')+'<td>'+(manage?button('toggle'+i,h.active?'Ativo':'Inativo')+button('edit'+i,'Editar'):button('view'+i,'Detalhes')+button('repeat'+i,'Repetir')+button('clip'+i,'Copiar'))+button('del'+i,'Excluir','danger')+'</td></tr>');
 });
 const max=Math.ceil(rows.length/10);
 histPage=Math.max(0,Math.min(max-1,histPage));
 $('#table').innerHTML=rows.length?'<div class="scroll" tabindex="0" role="region" aria-label="Registros cadastrados"><table><thead><tr>'+[...(manage?['Nome','Período','Categoria','Município','Validação']:headers),'Ações'].map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(histPage*10,histPage*10+(page?10:5)).join('')+'</tbody></table></div>'+(page&&max>1?'<div class="bar">'+button('before','Anterior')+(histPage+1)+' / '+max+button('after','Próxima')+'</div>':''):'<p class="empty">'+(rows.length===0&&!manage&&!db.history.length?'Seu histórico aparecerá aqui após o primeiro cálculo.':'Nenhum registro encontrado.')+'</p>';
}
function popup(body,callback){
 document.body.append($('#toast'));
 modal.innerHTML='<form id="popup">'+body+'<div class="actions"><button class="primary">Confirmar</button>'+button('cancel','Cancelar')+'</div></form>';
 modal.setAttribute('aria-label',modal.querySelector('h2')?.textContent||'Confirmar');
 $('#popup').onsubmit=e=>{e.preventDefault();try{callback(e.target);modal.close()}catch(err){toast(err.message,true)}};
 modal.showModal();
}
modal.onclose=()=>document.body.append($('#toast'));
function editor(i){
 const h=db.list[i]||{active:true,cat:0};
 popup('<h2>'+(h.start?'Editar':'Adicionar')+' feriado ou evento</h2><div class="grid">'+
 field('name','Nome',h.name,'text','required maxlength="150"')+select('category','Categoria',categorias,categorias[h.cat])+
 field('start','Data',h.start,'date','required')+field('end','Data final opcional',h.end,'date')+
 select('city','Município',['Todos',...db.cities],h.city)+field('source','Fonte da informação',h.source)+
 field('notes','Observações',h.notes)+check('annual','Repetição anual',h.annual)+check('active','Ativo',h.active)+check('valid','Validado pela instituição',h.valid)+'</div>',f=>{
 const v=rules(f);
 const item=validate({name:v.name,start:v.start,end:v.end,city:v.city==='Todos'?'':v.city,cat:f.elements.category.selectedIndex,source:v.source,notes:v.notes,annual:v.annual,active:v.active,valid:v.valid});
 if(db.list.some((x,j)=>j!==i&&identity(x)===identity(item)))throw Error('Evento já cadastrado.');
 if(i<0)db.list.push(item);else db.list[i]=item;
 save('Cadastro salvo');tables();
 });
}
const identity=h=>JSON.stringify([h.name.toLowerCase(),h.start,h.end,h.cat,h.city]);
function validate(h){
 if(h&&typeof h.city==='string')h.city=h.city.trim();
 if(!h||!['name','city','notes','source','start','end'].every(k=>typeof h[k]==='string')||!h.name.trim()||!['active','annual','valid'].every(k=>typeof h[k]==='boolean')||!Number.isInteger(h.cat)||!categorias[h.cat]||h.cat===2&&!h.city.trim()||h.cat<2&&h.city||h.city==='Todos')throw Error('Cadastro inválido. Confira categoria e município.');
 dia(h.start);
 if(h.end&&(dia(h.end)<dia(h.start)||h.annual&&h.end>=String(+h.start.slice(0,4)+1)+h.start.slice(4)))throw Error('Confira a data final. A repetição deve durar menos de um ano.');
 return {...h,name:h.name.trim(),city:h.city.trim()};
}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:name.endsWith('json')?'application/json':'text/csv;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);toast('Resultado copiado')}
 catch{popup('<h2>Selecione e copie o resultado</h2><textarea readonly>'+esc(text)+'</textarea>',()=>{});$('textarea').select()}
}

function settings(){
 return '<section><form id="prefs">'+select('theme','Tema',['Claro','Escuro'],db.cfg.dark?'Escuro':'Claro')+cityField(db.cfg.city)+options(db.cfg)+check('save','Salvar histórico automaticamente',db.cfg.save)+'<div class="actions"><button class="primary">Salvar configurações</button>'+button('restore','Restaurar configurações originais')+'</div></form></section><section><form id="town" class="bar">'+field('name','Novo município do Piauí','','text','required maxlength="80"')+'<button>Cadastrar município</button></form></section>';
}
function help(){
 return '<section><div class="institution"><span data-logo="jucepi"></span><div><b>Junta Comercial do Estado do Piauí</b><small>JUCEPI Prazos · Versão 1.1 · Protótipo em avaliação</small></div></div><h2>Como utilizar o JUCEPI Prazos</h2><h3>Calcular um prazo</h3><p>Escolha o início, informe de 1 a 3650 dias, confira direção, município e filtros e pressione Calcular prazo. No calendário, selecione uma data para consultar seus eventos.</p><h3>Contagem</h3><p>Dias úteis excluem fins de semana e eventos habilitados. A opção de suspensões inclui recessos. Dias corridos incluem todas as datas, sem ajuste do vencimento. Incluir o início conta essa data como dia 1 se elegível. No intervalo, as duas extremidades são configuráveis.</p><h3>Feriados</h3><p>Cadastre municípios em Configurações. Em Gerenciar Feriados, informe data, categoria e fonte. Use validação somente após conferência institucional. '+demo+'</p><h3>Exportação e recuperação</h3><p>Copie o resultado ou use Imprimir e escolha Salvar como PDF. Exporte o histórico em CSV para consulta. Para recuperar eventos, importe o JSON exportado em Gerenciar Feriados. Registros iguais são ignorados.</p><h3>Armazenamento local</h3><p>Os dados ficam no navegador e endereço atuais. Limpar os dados do site pode apagá-los. Mantenha cópias externas.</p><p class="warn">'+warning+'</p></section>';
}
function theme(){
 document.body.classList.toggle('dark',db.cfg.dark);
 $('#theme').innerHTML=icon(db.cfg.dark?13:9);
 $('#theme').ariaLabel=db.cfg.dark?'Ativar tema claro':'Ativar tema escuro';
}
function render(p=page,r){
 page=p;histPage=0;selected='';
 if(p!==3){current=null;cursor=(r?.start||today()).slice(0,7)}
 document.body.classList.remove('open');
 drawNav();
 const hour=new Date().getHours();
 main.innerHTML=(p?'':'<div class="greeting">'+(hour<6||hour>=18?'Boa noite':hour<12?'Bom dia':'Boa tarde')+'!</div>')+'<h1>'+(pages[p]&&p?pages[p]:'Gestão de Prazos')+'</h1>'+
 [()=>stats()+calculator(false,r)+'<section id="tracking"></section>'+tablePage(false),()=>calculator(false,r),()=>calculator(true,r),()=>'<section id="calendar"></section>',()=>tablePage(true),()=>tablePage(false),()=>settings()+backupPanel(),help,taskPage][p]();
 theme();applyLogos();syncMenu();calendar();tables();refreshTasks();main.focus({preventScroll:true});window.scrollTo(0,0);
}
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 try{
 if(f.id==='calc')run(rules(f));
 if(f.id==='prefs'){
 
 const v=rules(f);
 for(const k of Object.keys(defaults))db.cfg[k]=k==='dark'?v.theme==='Escuro':v[k];
 save('Preferências salvas');theme();
 }
 if(f.id==='town'){
 const name=f.elements.namedItem('name').value.trim();
 if(!name||['Todos',...db.cities].some(x=>x.toLowerCase()===name.toLowerCase()))throw Error('Informe um novo município.');
 db.cities.push(name);save('Município cadastrado');render();
 }
 }catch(err){toast(err.message,true)}
});
document.addEventListener('input',e=>{
 if(e.target.closest('#filters')){histPage=0;tables()}
 if(e.target.closest('#calc')){
 current=null;$('#output').innerHTML='';
 const s=$('#calc').elements.start.value; 
 if(s&&s.length===10&&s>='1000')cursor=s.slice(0,7);
 calendar();
 }
});
document.addEventListener('change',async e=>{
 if(e.target.id!=='file')return;
 try{
 const data=JSON.parse(await e.target.files[0].text());
 if(!Array.isArray(data))throw Error('Formato inválido');
 const ids=new Set(db.list.map(identity)),added=[];
 for(const h of data.map(validate)){
 const id=identity(h);if(ids.has(id))continue;
 ids.add(id);added.push(h);
 }
 db.list=db.list.concat(added);db.cities=[...new Set([...db.cities,...added.map(h=>h.city).filter(Boolean)])];
 save(added.length+' evento(s) importado(s)');if(page===4)render();
 }catch(err){toast('Importação recusada. '+err.message,true)}
 e.target.value='';
});
function confirmChange(msg,fn){
 popup('<h2>'+msg+'</h2>',()=>{fn();save('Alteração salva');render()});
}
let wasOpen;
function preparePrint(){
 if(!$('#report details'))return;
 if(wasOpen===undefined)wasOpen=$('details').open;
 $('details').open=true;
 $('#issued').textContent='Emissão: '+new Date().toLocaleString('pt-BR');
}
window.onbeforeprint=preparePrint;
window.onafterprint=()=>{if($('#report details'))$('#report details').open=!!wasOpen;wasOpen=undefined};
function act(a){
 if(a.startsWith('task'))return taskAction(a);
 const f=$('#calc'),i=Number(a.match(/\d+$/)?.[0]??-1),h=db.history[i];
 if(a.startsWith('go'))return render(i);
 if(/^q\d/.test(a)){f.elements.qty.value=i;f.elements.qty.dispatchEvent(new Event('input',{bubbles:true}));return}
 if(a==='cancel')modal.close();
 if(a==='clear'||a==='new')render(page,{...db.cfg,start:a==='clear'?'':today(),last:true});
 if(a==='now'){f.elements.start.value=today();f.elements.start.dispatchEvent(new Event('input',{bubbles:true}))}
 if(['prev','next','prevY','nextY','today'].includes(a)){
 const [y,m]=cursor.split('-').map(Number),n=y*12+m-1+({prev:-1,next:1,prevY:-12,nextY:12,today:0}[a]);
 if(a==='today'){cursor=today().slice(0,7);selected=today()}
 else if(n>=12000&&n<120000)cursor=Math.floor(n/12)+'-'+pad(n%12+1);
 calendar();$('[data-act="'+a+'"]').focus({preventScroll:true});
 }
 if(a==='copy')copy($('#summary').innerText);
 if(a==='print'||a==='pdf'){
 preparePrint();window.print();
 }
 if(a==='restore')confirmChange('Restaurar preferências originais?',()=>db.cfg={...defaults});
 if(a==='wipe')confirmChange('Excluir todo o histórico?',()=>db.history=[]);
 if(a.startsWith('del'))confirmChange('Excluir este registro?',()=> (page===4?db.list:db.history).splice(i,1));
 if(a==='before'||a==='after'){histPage+=a==='before'?-1:1;tables()}
 if(a.startsWith('view')||a.startsWith('repeat')){
 render(h.r.range?2:1,h.r);run(h.r,a.startsWith('view')?h:null);
 }
 if(a.startsWith('clip'))copy(headers.map((k,j)=>k+': '+cells(h)[j]).join('\n'));
 if(a==='add'||a.startsWith('edit'))editor(i);
 if(a.startsWith('toggle')){db.list[i].active=!db.list[i].active;save('Situação atualizada');tables()}
 if(a==='import')$('#file').click();
 if(a==='export')download('feriados.json',JSON.stringify(db.list,null,2));
 if(a==='csv')download('historico.csv',csvText([headers,...db.history.map(cells)]));
}
function selectDate(s){
 selected=s;
 cursor=s.slice(0,7);
 calendar();
 $('[data-date="'+s+'"]')?.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
 const s=e.target.dataset?.date;
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
 if(!s||!step||e.altKey||e.ctrlKey||e.metaKey)return;
 e.preventDefault();
 const n=dia(s)+step;
 if(n>=primeiroDia&&n<=ultimoDia)selectDate(iso(n));
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 try{
 if(b.dataset.date)selectDate(b.dataset.date);
 if(b.dataset.act)act(b.dataset.act);
 }catch(err){toast(err.message,true)}
});
$('#menu').innerHTML=icon(8);$('#settings').innerHTML=icon(6);
$('#settings').onclick=()=>render(6);
$('#theme').onclick=()=>{db.cfg.dark=!db.cfg.dark;theme();save();if($('#prefs'))$('#prefs').elements.theme.selectedIndex=+db.cfg.dark};
let lastDay=today();
function clock(){
 const d=new Date();
 $('time').textContent=d.toLocaleDateString('pt-BR',{dateStyle:'long'})+'  ·  '+d.toLocaleTimeString('pt-BR');
 if(lastDay!==today()){lastDay=today();if($('.stats'))$('.stats').outerHTML=stats();refreshTasks();calendar()}
}
// Identidade institucional: só exibe imagens carregadas integralmente.
const logos=new Map();
function applyLogos(){
 for(const slot of document.querySelectorAll('[data-logo]')){
 const img=logos.get(slot.dataset.logo);
 if(img&&!slot.firstChild)slot.append(img.cloneNode());
 }
}
function initIdentity(){
 const files={
  branca:['logo-jucepi-branca.png','JUCEPI'],
  emblema:['emblema-jucepi.png','JUCEPI'],
  jucepi:['logo-jucepi.jpg','Junta Comercial do Piauí e Governo do Piauí'],
  piaui:['logo-piaui.png','Governo do Piauí']
 };
 for(const [name,[file,alt]] of Object.entries(files)){
  const img=new Image();
  img.alt=alt;
  img.onload=()=>{
   logos.set(name,img);
   if(name==='emblema'){
    const link=document.createElement('link');
    link.rel='icon';
    link.type='image/png';
    link.href='imagens/'+file;
    document.head.append(link);
    $('.brand').classList.add('has-crest');
   }
   if(name==='branca')$('.brand strong').hidden=true;
   applyLogos();
  };
  img.src='imagens/'+file;
 }
}
const mobileMenu=matchMedia('(max-width: 900px)');
function drawNav(){
 const groups=[['Principal',[0,1,2,3]],['Gerenciamento',[8,4,5]],['Sistema',[6,7]]];
 $('nav').innerHTML=groups.map(([label,ids])=>'<div role="group" aria-label="'+label+'"><div class="navLabel" aria-hidden="true">'+label+'</div>'+
 ids.map(i=>'<button data-act="go'+i+'" aria-label="'+pages[i]+'" '+(page===i?'aria-current="page"':'')+'>'+icon(i===8?11:i)+'<span>'+pages[i]+'</span></button>').join('')+'</div>').join('');
}
function syncMenu(){
 const mobile=mobileMenu.matches,open=mobile&&document.body.classList.contains('open');
 document.body.classList.toggle('compact',!mobile&&db.cfg.compact===true);
 $('#menu').setAttribute('aria-expanded',String(mobile?open:!db.cfg.compact));
 $('#navTip').hidden=true;
 for(const el of document.querySelectorAll('header,main,footer,.skip'))el.inert=open;
}
function initMenu(){
 const close=()=>{document.body.classList.remove('open');syncMenu();$('#menu').focus()};
 $('#closeMenu').onclick=$('#shade').onclick=close;
 $('#menu').onclick=()=>{
 if(mobileMenu.matches)document.body.classList.add('open');
 else{db.cfg.compact=!db.cfg.compact;save()}
 syncMenu();
 if(mobileMenu.matches)$('#closeMenu').focus();
 };
 mobileMenu.addEventListener('change',()=>{document.body.classList.remove('open');syncMenu()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open'))close()});
 const tip=$('#navTip');
 function show(e){
 const btn=e.target.closest('button');
 if(!btn||!document.body.classList.contains('compact'))return;
 const rect=btn.getBoundingClientRect();
 tip.textContent=btn.ariaLabel;tip.hidden=false;
 tip.style.top=rect.top+'px';
 }
 for(const event of ['mouseover','focusin'])$('nav').addEventListener(event,show);
 for(const event of ['mouseout','focusout','scroll'])$('#rail').addEventListener(event,()=>tip.hidden=true);
}
function csvText(rows){
 const cell=v=>'"'+String(v).replace(/^(?=\s*[=+@-]|[\t\r\n])/,"'").replaceAll('"','""')+'"';
 return '\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n');
}

initIdentity();initMenu();initTasks();clock();setInterval(clock,1000);render();
