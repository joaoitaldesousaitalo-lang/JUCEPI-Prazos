'use strict';
// Prazos independentes da base de cálculos. A situação é sempre derivada.
const taskKey='jucepi.prazos.v1';
const taskCategories=['Processo administrativo','Relatório','Ofício','Solicitação','Reunião','Documento','Outros'];
const priorities=['Baixa','Média','Alta','Urgente'];
const states=['Vencido','Vence hoje','Vence amanhã','Em atenção','No prazo','Concluído'];
const privacy='Disponível somente neste navegador. Evite informações sigilosas e dados pessoais desnecessários.';
let tasks=[],taskReadError=false;
const remaining=t=>dia(t.end)-dia(today());
function statusIndex(t){
 const n=remaining(t);
 return t.done?5:n<0?0:n===0?1:n===1?2:n<=5?3:4;
}
function badge(t){
 const i=statusIndex(t);
 return '<span class="badge s'+i+'">'+icon([4,12,12,12,11,11][i])+states[i]+'</span>';
}
const sortedTasks=()=>tasks.slice().sort((a,b)=>a.end.localeCompare(b.end));
const taskButton=(t,action,label)=>button('task'+action+':'+t.id,label);
const taskLink=t=>taskButton(t,'View',esc(t.title));
const taskHeaders=['Título','Categoria','Data inicial','Vencimento','Dias restantes','Prioridade','Situação'];
const taskCells=t=>[t.title,t.category,br(t.start),br(t.end),t.done?'—':remaining(t),t.priority,states[statusIndex(t)]];
function taskPage(){
 return '<section><div class="bar">'+button('taskAdd','Adicionar prazo','primary')+button('taskCsv','Exportar CSV')+'</div><p>'+privacy+'</p><form id="taskFilters" class="bar">'+
 field('query','Pesquisar','','search')+select('category','Categoria',['Todas',...taskCategories])+select('priority','Prioridade',['Todas',...priorities])+select('state','Situação',['Todas',...states])+select('order','Vencimento',['Mais próximo','Mais distante'])+'</form><div id="taskRows"></div></section>';
}
function filteredTasks(){
 const v=Object.fromEntries(new FormData($('#taskFilters')));
 const list=sortedTasks().filter(t=>
 [t.title,t.description,t.notes].join(' ').toLowerCase().includes(v.query.toLowerCase())&&
 (v.state==='Todas'||states[statusIndex(t)]===v.state)&&
 ['category','priority'].every(k=>v[k]==='Todas'||v[k]===t[k]));
 return v.order==='Mais próximo'?list:list.reverse();
}
function taskTable(list,compact=false){
 if(!list.length)return '<div class="empty">'+icon(11)+'<p>'+(tasks.length?'Nenhum prazo para exibir nesta seleção.':'Nenhum prazo cadastrado. Salve um cálculo ou registre seu primeiro prazo.')+'</p>'+button('taskAdd','Adicionar prazo')+'</div>';
 const cols=compact?[0,3,5]:[0,1,2,3,4,5];
 return '<div class="scroll" tabindex="0" role="region" aria-label="Tabela de prazos"><table><thead><tr>'+cols.map(i=>'<th>'+taskHeaders[i]+'</th>').join('')+'<th>Situação</th>'+(compact?'':'<th>Ações</th>')+'</tr></thead><tbody>'+list.map(t=>{
 const data=taskCells(t);
 const actions=taskButton(t,'Edit','Editar')+taskButton(t,'Done',t.done?'Reabrir':'Concluir')+taskButton(t,'Duplicate','Duplicar')+taskButton(t,'Delete','Excluir');
 return '<tr>'+cols.map(i=>'<td>'+(i?esc(data[i]):taskLink(t))+'</td>').join('')+'<td>'+badge(t)+'</td>'+(compact?'':'<td>'+actions+'</td>')+'</tr>';
 }).join('')+'</tbody></table></div>';
}
function refreshTasks(){
 const active=sortedTasks().filter(t=>!t.done),alerts=active.filter(t=>remaining(t)<=5);
 const unread=alerts.filter(t=>t.read!==today()).length;
 $('#bell').innerHTML=icon(14)+'<sup>'+alerts.length+'</sup>';
 $('#bell').ariaLabel='Central de alertas, '+alerts.length+' ativos, '+unread+' não lidos';
 $('#bell').classList.toggle('unread',!!unread);
 if($('#taskRows'))$('#taskRows').innerHTML=taskTable(filteredTasks());
 if($('#tracking')){
 const counters=[['Prazos ativos',active.length],['Vencem hoje',active.filter(t=>remaining(t)===0).length],['Próximos 5 dias',alerts.filter(t=>remaining(t)>0).length],['Atrasados',active.filter(t=>remaining(t)<0).length]];
 $('#tracking').innerHTML='<div class="bar">'+heading(11,'Acompanhamento de Prazos')+button('go8','Ver todos os prazos')+'</div><div class="counters">'+counters.map(([l,n])=>'<div>'+l+'<b>'+n+'</b></div>').join('')+'</div>'+taskTable(active.filter(t=>remaining(t)>=0).slice(0,5),true);
 }
 if(modal.open&&$('#alerts'))$('#alerts').innerHTML=alertRows(alerts);
 if(modal.open&&$('#taskDetail')){
 const t=tasks.find(x=>x.id===$('#taskDetail').dataset.id);
 if(t)$('#taskDetail').innerHTML=badge(t);
 }
}
function dayTasks(s){
 const list=tasks.filter(t=>t.end===s);
 return '<div class="dayTasks">'+list.map(t=>'<div>'+taskLink(t)+badge(t)+'</div>').join('')+button('taskDay','Adicionar prazo em '+br(s))+'</div>';
}
function alertRows(list){
 return ['Vencidos','Vencem hoje','Vencem amanhã','Próximos 5 dias (2 a 5)'].map((l,i)=>{
 const group=list.filter(t=>statusIndex(t)===i);
 return '<h3>'+l+' ('+group.length+')</h3>'+group.map(t=>'<div class="alertRow">'+taskLink(t)+br(t.end)+(t.read===today()?'Lido':taskButton(t,'Read','Marcar como lido'))+'</div>').join('');
 }).join('');
}
function showPanel(html){
 document.body.append($('#toast'));
 modal.innerHTML=html+'<div class="actions">'+button('cancel','Fechar')+'</div>';
 modal.setAttribute('aria-label',modal.querySelector('h2')?.textContent||'Detalhes');
 modal.showModal();
}
function storeTasks(next){
 if(taskReadError)throw Error('Base de prazos indisponível. Restaure um backup válido.');
 localStorage.setItem(taskKey,JSON.stringify(next));
 tasks=next;refreshTasks();calendar();
}
function taskEditor(source={},duplicate=false){
 const editing=source.id&&!duplicate;
 const area=(k,label)=>'<label class="wide">'+label+'<textarea name="'+k+'" rows="2">'+esc(source[k])+'</textarea></label>';
 popup('<h2>'+(editing?'Editar':duplicate?'Duplicar':'Salvar')+' prazo</h2><p>'+privacy+'</p><div class="grid">'+
 field('title','Título do prazo',source.title,'text','required maxlength="180"')+select('category','Categoria',taskCategories,source.category)+
 field('start','Data inicial',source.start||today(),'date','required')+field('end','Vencimento',source.end||today(),'date','required')+
 select('priority','Prioridade',priorities,source.priority||'Média')+area('description','Descrição opcional')+area('notes','Observação opcional')+'</div>',f=>{
 const v=Object.fromEntries(new FormData(f));
 v.title=v.title.trim();
 if(!v.title)throw Error('Informe o título.');
 dia(v.start);dia(v.end);
 const t={...v,id:editing?source.id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),done:!!(editing&&source.done),read:editing&&v.end===source.end?source.read:''};
 storeTasks(editing?tasks.map(x=>x.id===t.id?t:x):[...tasks,t]);toast('Prazo salvo');
 });
}
function taskAction(a){
 const [action,id]=a.split(':'),t=tasks.find(x=>x.id===id);
 switch(action){
 case 'taskAdd':return taskEditor();
 case 'taskDay':return taskEditor({end:selected,start:selected});
 case 'taskSave':return taskEditor({start:current.r.start,end:current.out.end});
 case 'taskAlerts':showPanel('<h2>Central de alertas</h2><div id="alerts"></div>');return refreshTasks();
 case 'taskRead':return storeTasks(tasks.map(x=>x===t?{...x,read:today()}:x));
 case 'taskView':
 return showPanel('<h2>'+esc(t.title)+'</h2><div id="taskDetail" data-id="'+t.id+'">'+badge(t)+'</div><p>'+br(t.start)+' → '+br(t.end)+' · '+t.category+' · '+t.priority+'</p><h3>Descrição</h3><p>'+esc(t.description||'—')+'</p><h3>Observação</h3><p>'+esc(t.notes||'—')+'</p>'+taskButton(t,'Edit','Editar')+taskButton(t,'Done',t.done?'Reabrir':'Concluir'));
 case 'taskEdit':return taskEditor(t);
 case 'taskDuplicate':return taskEditor(t,true);
 case 'taskDone':storeTasks(tasks.map(x=>x===t?{...x,done:!x.done,read:''}:x));modal.close();return;
 case 'taskDelete':return popup('<h2>Excluir o prazo “'+esc(t.title)+'”?</h2>',()=>storeTasks(tasks.filter(x=>x!==t)));
 case 'taskCsv':{
 const rows=[[...taskHeaders,'Descrição','Observação'],...filteredTasks().map(x=>[...taskCells(x),x.description,x.notes])];
 return download('prazos.csv',csvText(rows));
 }
 case 'taskBackup':if(taskReadError||storageBlocked)throw Error('Leitura incompleta. Backup bloqueado para evitar perda de dados.');return download('jucepi-'+today()+'.json',JSON.stringify({version:1,db,tasks},null,2));
 case 'taskImport':return $('#backupFile').click();
 }
}

function backupPanel(){
 return '<section><h2>Backup e Restauração</h2><p>Inclui feriados, municípios, preferências, histórico e prazos. Guarde o arquivo em local seguro.</p>'+button('taskBackup','Exportar backup JSON','primary')+button('taskImport','Importar backup')+'<input hidden type="file" id="backupFile" accept=".json"></section>';
}
function ensure(ok){if(!ok)throw Error('Estrutura ou dados inválidos no backup.')}
function uniqueItems(arr,identify){
 ensure(Array.isArray(arr));
 const map=new Map();
 for(const item of arr){
 const id=identify(item);
 if(map.has(id))ensure(JSON.stringify(map.get(id))===JSON.stringify(item));
 map.set(id,item);
 }
 return [...map.values()];
}
function checkTasks(arr){
 return uniqueItems(arr,t=>{
 ensure(t&&['id','title','description','notes','start','end','read'].every(k=>typeof t[k]==='string')&&/^[a-z0-9-]+$/.test(t.id)&&t.title.trim()&&taskCategories.includes(t.category)&&priorities.includes(t.priority)&&typeof t.done==='boolean');
 dia(t.start);dia(t.end);if(t.read)dia(t.read);
 return t.id;
 });
}
function checkBackup(data){
 ensure(data?.version===1&&data.db?.cfg);
 const d=data.db;
 ensure(d.cfg.compact===undefined||typeof d.cfg.compact==='boolean');
 d.cities=uniqueItems(d.cities,c=>{ensure(typeof c==='string'&&c.trim());return c});
 ensure(d.cities.includes(d.cfg.city)&&Object.keys(defaults).every(k=>typeof d.cfg[k]===typeof defaults[k]));
 const events=list=>uniqueItems(list,h=>{
 validate(h);ensure(!h.city||d.cities.includes(h.city));return identity(h);
 });
 d.list=events(d.list);
 ensure(Array.isArray(d.history)&&d.history.length<=100);
 d.history=uniqueItems(d.history,h=>{
 const r=h.r;
 ensure(typeof h.time==='string'&&d.cities.includes(r.city)&&['range','inc','hol','opt','sus','all','back',...(r.range?['last']:[])].every(k=>typeof r[k]==='boolean'));
 ensure(r.range||typeof r.qty==='string'||typeof r.qty==='number');
 h.list=events(h.list);
 ensure(calcular(r,h.list).end===h.end);
 return JSON.stringify(h);
 });
 return {db:d,tasks:checkTasks(data.tasks)};
}
// Cada setItem é atômico. Gravar primeiro a chave que menos aumenta o uso.
function restoreBackup(data,storage=localStorage){
 const writes=[[key,data.db],[taskKey,data.tasks]].map(([k,v])=>({k,value:JSON.stringify(v),old:storage.getItem(k)}));
 const [first,second]=writes.sort((a,b)=>(a.value.length-(a.old?.length||0))-(b.value.length-(b.old?.length||0)));
 storage.setItem(first.k,first.value);
 try{storage.setItem(second.k,second.value)}
 catch(err){
 if(first.old===null)storage.removeItem(first.k);else storage.setItem(first.k,first.old);
 throw err;
 }
 storageBlocked=false;db=data.db;tasks=data.tasks;taskReadError=false;current=null;render(6);toast('Backup restaurado');
}
async function previewBackup(file){
 try{
 const data=checkBackup(JSON.parse(await file.text())),d=data.db;
 popup('<h2>Restaurar backup?</h2><p>'+d.list.length+' eventos · '+d.history.length+' cálculos · '+data.tasks.length+' prazos · '+d.cities.length+' municípios</p><p>Município padrão: '+esc(d.cfg.city)+' · Tema '+(d.cfg.dark?'escuro':'claro')+'</p><p class="warn">Confirmar substituirá todos os dados e preferências deste navegador. Exporte uma cópia antes de continuar.</p>',()=>restoreBackup(data));
 }catch(err){toast('Backup recusado. '+err.message,true)}
}
function readTasks(){
 try{tasks=checkTasks(JSON.parse(localStorage.getItem(taskKey)??'[]'));taskReadError=false}
 catch{taskReadError=true;toast('Não foi possível ler os prazos locais.',true)}
}
function presentation(on){
 document.body.classList.toggle('present',on);
 $('#screen').setAttribute('aria-pressed',String(on));
 $('#screen').title=on?'Sair da apresentação':'Modo apresentação';
 $('#screen').ariaLabel=$('#screen').title;
}
function initTasks(){
 readTasks();
 paths.push('M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3z M10 21h4','M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6');
 $('#screen').innerHTML=icon(15);
 $('#screen').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(document.body.classList.contains('present'))return presentation(false);
 if(document.fullscreenEnabled){
 try{await document.documentElement.requestFullscreen();return}catch{}
 }
 presentation(true);
 };
 document.addEventListener('fullscreenchange',()=>presentation(!!document.fullscreenElement));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&!document.fullscreenElement&&document.body.classList.contains('present'))presentation(false)});
 document.addEventListener('input',e=>{if(e.target.closest('#taskFilters'))refreshTasks()});
 document.addEventListener('submit',e=>{if(e.target.id==='taskFilters')e.preventDefault()});
 document.addEventListener('change',e=>{
 if(e.target.id==='backupFile'&&e.target.files.length){previewBackup(e.target.files[0]);e.target.value=''}
 });
 const sync=()=>{
 const focused=document.activeElement?.dataset?.date;
 readTasks();clock();refreshTasks();calendar();
 if(focused)$('[data-date="'+focused+'"]')?.focus({preventScroll:true});
 };
 window.addEventListener('storage',e=>{if(e.key===taskKey)sync()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
}
