'use strict';
// Datas civis representadas por números inteiros de dias, sem conversão de fuso.
const categorias=['Nacional','Estadual do Piauí','Municipal','Ponto facultativo','Recesso institucional','Suspensão de expediente'];
const base=[2026,2027].flatMap(y=>Object.entries({
 '01-01':'Confraternização Universal','04-21':'Tiradentes','05-01':'Dia do Trabalho',
 '09-07':'Independência do Brasil','10-12':'Nossa Senhora Aparecida','11-02':'Finados',
 '11-15':'Proclamação da República','11-20':'Dia Nacional de Zumbi e da Consciência Negra','12-25':'Natal'
}).map(([md,name])=>({name,start:y+'-'+md,end:'',cat:0,city:'',annual:false,active:true,valid:false,notes:'',source:'Base demonstrativa'})));
const iso=n=>new Date(n*86400000).toISOString().slice(0,10);
function dia(s){
 if(!/^\d{4}-\d\d-\d\d$/.test(s)||s<'1000-01-01'||s>'9999-12-31') throw Error('Informe uma data entre os anos 1000 e 9999.');
 const [y,m,d]=s.split('-').map(Number), n=Date.UTC(y,m-1,d)/86400000;
 if(iso(n)!==s) throw Error('Data inválida.');
 return n;
}
const primeiroDia=dia('1000-01-01'),ultimoDia=dia('9999-12-31');
const semana=n=>((n+4)%7+7)%7;
const br=s=>s.split('-').reverse().join('/');
const grupo=h=>h.cat<3?'hol':h.cat===3?'opt':'sus';
function ocorre(h,s){
 if(s<h.start)return false;
 if(!h.annual)return s<=(h.end||h.start);
 const atual=s.slice(5),a=h.start.slice(5),b=(h.end||h.start).slice(5);
 return a<=b?atual>=a&&atual<=b:atual>=a||atual<=b;
}
function classificar(s,r,lista,n=dia(s)){
 const w=semana(n), weekend=w===0||w===6;
 const events=lista.filter(h=>h.active&&(!h.city||h.city===r.city)&&ocorre(h,s));
 const used=events.filter(h=>r[grupo(h)]);
 return {s,w,weekend,events,used,work:!weekend&&!used.length};
}
function calcular(r,lista){
 const a=dia(r.start), range=!!r.range, b=range?dia(r.end):0;
 if(range&&(b<a||b-a>36600))throw Error('Use um intervalo em ordem crescente de até 36.600 dias.');
 if(!range&&(!/^\d+$/.test(String(r.qty))||+r.qty<1||+r.qty>3650))throw Error('Informe um número inteiro de 1 a 3650.');
 const step=!range&&r.back?-1:1;
 let count=0,rows=[],sat=0,sun=0,work=0,hol=0,opt=0,sus=0;
 const years=new Set();
 for(let n=a;;n+=step){
   if(n<primeiroDia||n>ultimoDia||rows.length>36600)throw Error('Prazo fora do limite de datas ou suspensão muito longa.');
   const c=classificar(iso(n),r,lista,n);
   years.add(c.s.slice(0,4));
   const skip=n===a&&!r.inc?'Início excluído':range&&n===b&&!r.last?'Fim excluído':'';
   if(!skip){
     if(c.w===6)sat++;
     if(!c.w)sun++;
     if(c.work)work++;
     for(const g of new Set(c.used.map(grupo))){
       if(g==='hol')hol++;
       if(g==='opt')opt++;
       if(g==='sus')sus++;
     }
   }
   const ok=!skip&&(c.work||(!range&&r.all));
   rows.push({...c,num:ok?++count:0,skip});
   if(range?n===b:count===+r.qty)break;
 }
 const missing=[...years].filter(y=>!lista.some(h=>h.active&&h.valid&&h.cat<3&&(!h.city||h.city===r.city)&&h.start<=y+'-12-31'&&(h.annual||(h.end||h.start)>=y+'-01-01')));
 const total=range?rows.filter(c=>!c.skip).length:rows.length-1;
 return {rows,end:rows.at(-1).s,total,sat,sun,work,hol,opt,sus,missing};
}
