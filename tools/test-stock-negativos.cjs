const {test}=require('node:test');
const assert=require('node:assert/strict');
const {normalize}=require('../apps/stock-negativos/core.js');
test('consolida por sucursal antes de filtrar y excluye el total',()=>{
 const record=(branches)=>({supplier:'04 SIGRY',code:'001',color:'BLA BLANCO',size:'100 100',branches});
 const data=normalize({reportDate:'2026-11-30',records:[record({Web:[-3,0],Local:[-1,0],Stock:[-4,0]}),record({Web:[1,0],Local:[2,0],Stock:[3,0]})]});
 assert.deepEqual(data.rows,[{branch:'Web',supplier:'SIGRY',article:'001',color:'BLANCO',size:'100',stock:-2}]);
});
test('rechaza valores inválidos',()=>assert.throws(()=>normalize({reportDate:'2026-11-30',records:[{branches:{Web:['error']}}]}),/inválido/));
