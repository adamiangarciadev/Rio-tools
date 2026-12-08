const {test}=require('node:test'),assert=require('node:assert/strict'),core=require('../apps/consulta-stock/core.js');
const record=(size,branches,extra={})=>({code:'05-5617',supplier:'05 SIGRY',article:'Corpiño',unit:'UNI Unidad',classification:'DISC Discontinuo',color:'Rojo',size,branches,...extra});
test('una fila por artículo; suma variantes, locales y negativos sin duplicar total',()=>{
 const rows=core.build({reportDate:'2026-12-08',records:[record('90',{Local:[10],Web:[-2],Stock:[8]}),record('95',{Local:[4],Web:[3],Stock:[7]}),record('90',{Local:[20]},{code:'05-5618'})]});
 assert.equal(rows.length,2);assert.equal(rows[0].article,'05-5618');assert.equal(rows[1].stock,15);assert.deepEqual(rows[1].branches,{Local:14,'Avellaneda 3249 + Web':1});assert.equal(rows[1].variants,2);
});
test('cruza por artículo y proveedor; conserva precios por talle y no divide por cero',()=>{
 const prices=[{articulo:'05-5617',proveedor:'SIGRY',talle:'90',lista1:100,lista3:150},{articulo:'05-5617',proveedor:'SIGRY',talle:'95',lista1:0,lista3:200},{articulo:'05-5617',proveedor:'OTRO',lista1:1,lista3:2}];
 const [row]=core.build({reportDate:'2026-12-08',records:[record('90',{Local:[10]})]},prices);assert.equal(row.prices.length,2);assert.equal(row.prices[0].difference,.5);assert.equal(row.prices[1].difference,null);
 assert.equal(core.filter([row],{article:'5617',unit:'UNI Unidad',classification:'DISC Discontinuo',supplier:'05 SIGRY'}).length,1);assert.equal(core.filter([row],{query:'inexistente'}).length,0);
});
test('rechaza stock vacío o inválido',()=>{for(const value of ['',null,'mal'])assert.throws(()=>core.build({reportDate:'2026-12-08',records:[record('90',{Local:[value]})]}),/inválido/)});

test('categorías reales, faltantes y mixtas filtran artículos completos',()=>{
 const rows=core.build({reportDate:'2026-12-08',records:[record('90',{Local:[10]},{group:'CORSETERIA CORSETERIA'}),record('95',{Local:[5]},{group:'BOXER BOXER'}),record('90',{Local:[3]},{code:'002',group:''}),record('90',{Local:[2]},{code:'003',group:'T. DE BAÑO TRAJES DE BAÑO'})]});
 assert.deepEqual(rows[0].categories,['Corsetería','Bóxer']);
 const filtered=core.filter(rows,{category:'Bóxer'});assert.equal(filtered.length,1);assert.equal(filtered[0].stock,15);assert.equal(filtered[0].variants,2);
 assert.equal(core.filter(rows,{query:'corseteria'}).length,1);
 assert.equal(core.filter(rows,{category:'Sin categoría'})[0].article,'002');
 assert.equal(core.filter(rows,{category:'Trajes de baño'})[0].article,'003');
 assert.equal(core.filter(rows,{category:'Medias'}).length,0);
});


test('Avellaneda 3249 y Web son un solo local, sumando negativos y todas las variantes',()=>{
 const [row]=core.build({reportDate:'2026-12-08',records:[record('90',{'Avellaneda 3249':[-11],Web:[404],'Avellaneda 2900':[83],Stock:[476]}),record('95',{'Avellaneda 3249':[3],Web:[-2],Stock:[1]})]});
 assert.deepEqual(row.branches,{'Avellaneda 3249 + Web':394,'Avellaneda 2900':83});
 assert.equal(row.stock,477);
 assert.equal(Object.values(row.branches).reduce((a,b)=>a+b,0),row.stock);
});
test('mantiene el local compartido aunque solo llegue una de las dos fuentes',()=>{
 for(const [branch,value] of [['Web',-5],['Avellaneda 3249',8]]){
  const [row]=core.build({reportDate:'2026-12-08',records:[record('90',{[branch]:[value]})]});
  assert.deepEqual(row.branches,{'Avellaneda 3249 + Web':value});assert.equal(row.stock,value);
 }
});
