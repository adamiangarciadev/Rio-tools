const {test}=require('node:test'),assert=require('node:assert/strict'),core=require('../apps/consulta-stock/core.js');
const record=(size,branches,extra={})=>({code:'05-5617',supplier:'05 SIGRY',article:'Corpiño',unit:'UNI Unidad',classification:'DISC Discontinuo',color:'Rojo',size,branches,...extra});
test('una fila por artículo; suma variantes, locales y negativos sin duplicar total',()=>{
 const rows=core.build({reportDate:'2026-12-08',records:[record('90',{Local:[10],Web:[-2],Stock:[8]}),record('95',{Local:[4],Web:[3],Stock:[7]}),record('90',{Local:[20]},{code:'05-5618'})]});
 assert.equal(rows.length,2);assert.equal(rows[0].article,'05-5618');assert.equal(rows[1].stock,15);assert.deepEqual(rows[1].branches,{Local:14,Web:1});assert.equal(rows[1].variants,2);
});
test('cruza por artículo y proveedor; conserva precios por talle y no divide por cero',()=>{
 const prices=[{articulo:'05-5617',proveedor:'SIGRY',talle:'90',lista1:100,lista3:150},{articulo:'05-5617',proveedor:'SIGRY',talle:'95',lista1:0,lista3:200},{articulo:'05-5617',proveedor:'OTRO',lista1:1,lista3:2}];
 const [row]=core.build({reportDate:'2026-12-08',records:[record('90',{Local:[10]})]},prices);assert.equal(row.prices.length,2);assert.equal(row.prices[0].difference,.5);assert.equal(row.prices[1].difference,null);
 assert.equal(core.filter([row],{article:'5617',unit:'UNI Unidad',classification:'DISC Discontinuo',supplier:'05 SIGRY'}).length,1);assert.equal(core.filter([row],{query:'inexistente'}).length,0);
});
test('rechaza stock vacío o inválido',()=>{for(const value of ['',null,'mal'])assert.throws(()=>core.build({reportDate:'2026-12-08',records:[record('90',{Local:[value]})]}),/inválido/)});
