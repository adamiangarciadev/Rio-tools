(function(root){
const text=v=>String(v??'').trim(),norm=v=>text(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(),supplier=v=>norm(v).replace(/^\d+\s+/,'');
function category(value){
 const raw=text(value),key=norm(raw);
 const labels={'PACKB PACK BOMBACHAS':'Pack bombachas','BOMBACHAS BOMBACHAS':'Bombachas','CORSETERIA CORSETERIA':'Corsetería','ACCESORIOS ACCESORIOS':'Accesorios','ROPA ROPA':'Ropa','PIJAMAS PIJAMAS':'Pijamas','BOXER BOXER':'Bóxer','T. DE BAÑO TRAJES DE BAÑO':'Trajes de baño','MEDIAS MEDIAS':'Medias','SLIP SLIP':'Slip','MALLA BOMB MALLA BOMBACHA':'Malla bombacha'};
 return Object.entries(labels).find(([name])=>norm(name)===key)?.[1]||raw||'Sin categoría';
}
function build(report,prices=[]){
 if(!Array.isArray(report.records)||!/^\d{4}-\d{2}-\d{2}$/.test(report.reportDate||''))throw Error('Formato de stock inválido.');
 const groups=new Map(),index=new Map();
 for(const p of prices){const k=norm(p.articulo);if(!index.has(k))index.set(k,[]);index.get(k).push(p)}
 for(const r of report.records){
  if(!text(r.code)||!r.branches||typeof r.branches!=='object'||Array.isArray(r.branches))throw Error('Artículo o locales inválidos.');
  const k=norm(r.code);if(!groups.has(k))groups.set(k,{article:text(r.code),names:new Set(),suppliers:new Set(),units:new Set(),classifications:new Set(),categories:new Set(),branches:{},stock:0,variants:new Set()});
  const g=groups.get(k);g.names.add(text(r.article));g.categories.add(category(r.group));g.suppliers.add(text(r.supplier)||'Sin proveedor');g.units.add(text(r.unit)||'Sin dato');g.classifications.add(text(r.classification)||'Sin dato');g.variants.add(JSON.stringify([r.color,r.size]));
  for(const [branch,values] of Object.entries(r.branches)){
   if(norm(branch)==='STOCK')continue;
   const v=values?.[0];if(!Array.isArray(values)||v==null||text(v)===''||!Number.isFinite(Number(v)))throw Error('Stock inválido.');
   const site=['AVELLANEDA 3249','WEB'].includes(norm(branch))?'Avellaneda 3249 + Web':text(branch);
   g.branches[site]=(g.branches[site]||0)+Number(v);g.stock+=Number(v);
  }
 }
 return [...groups.values()].map(g=>({...g,names:[...g.names],suppliers:[...g.suppliers],units:[...g.units],classifications:[...g.classifications],categories:[...g.categories],variants:g.variants.size,prices:(index.get(norm(g.article))||[]).filter(p=>[...g.suppliers].some(s=>supplier(s)===supplier(p.proveedor))).map(p=>({...p,difference:Number.isFinite(p.lista1)&&p.lista1>0&&Number.isFinite(p.lista3)?(p.lista3-p.lista1)/p.lista1:null}))})).sort((a,b)=>b.stock-a.stock||a.article.localeCompare(b.article,'es',{numeric:true}));
}
function filter(rows,f={}){return rows.filter(r=>(!f.query||norm([r.article,...r.names,...r.suppliers,...r.categories].join(' ')).includes(norm(f.query)))&&(!f.article||norm(r.article).includes(norm(f.article)))&&['supplier','unit','classification','category'].every((key,i)=>!f[key]||r[['suppliers','units','classifications','categories'][i]].includes(f[key])))}
const api={build,filter,norm};if(typeof module!=='undefined')module.exports=api;else root.StockQuery=api;
})(typeof window!=='undefined'?window:globalThis);
