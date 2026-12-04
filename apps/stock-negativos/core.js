(function(root){
'use strict';
const text=v=>String(v??'').trim();
const description=v=>{const s=text(v),m=s.match(/^\S+\s+(.+)$/);return m?m[1].trim():s};
const compare=(a,b)=>text(a).localeCompare(text(b),'es',{numeric:true,sensitivity:'base'});
function normalize(data){
 if(!Array.isArray(data.records)||!/^\d{4}-\d{2}-\d{2}$/.test(data.reportDate||''))throw Error('El reporte no tiene el formato esperado.');
 const rows=new Map();
 for(const r of data.records){
  if(!r.branches||typeof r.branches!=='object'||Array.isArray(r.branches))throw Error('Faltan los stocks por sucursal.');
  for(const [branch,values] of Object.entries(r.branches)){
   if(text(branch).toLocaleLowerCase('es')==='stock')continue;
   const value=values?.[0];
   if(!Array.isArray(values)||value==null||text(value)===''||!Number.isFinite(Number(value)))throw Error('Hay un stock inválido en el reporte.');
   const branchName=text(branch);
   const sharedBranch=['avellaneda 3249','web'].includes(branchName.toLocaleLowerCase('es'))?'Avellaneda 3249 + Web':branchName;
   const row={branch:sharedBranch,supplier:description(r.supplier)||'Sin proveedor',article:text(r.code),color:description(r.color),size:description(r.size),stock:Number(value)};
   const key=JSON.stringify([row.branch,row.supplier,row.article,row.color,row.size]);
   if(rows.has(key))rows.get(key).stock+=row.stock;else rows.set(key,row);
  }
 }
 return {reportDate:data.reportDate,rows:[...rows.values()].filter(r=>r.stock<0).sort((a,b)=>compare(a.branch,b.branch)||compare(a.supplier,b.supplier)||compare(a.article,b.article)||compare(a.color,b.color)||compare(a.size,b.size))};
}
const api={normalize};if(typeof module!=='undefined')module.exports=api;else root.NegativeStock=api;
})(typeof window!=='undefined'?window:globalThis);
