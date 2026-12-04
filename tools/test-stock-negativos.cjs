const {test}=require('node:test');
const assert=require('node:assert/strict');
const {normalize}=require('../apps/stock-negativos/core.js');
test('consolida por sucursal antes de filtrar y excluye el total',()=>{
 const record=(branches)=>({supplier:'04 SIGRY',code:'001',color:'BLA BLANCO',size:'100 100',branches});
 const data=normalize({reportDate:'2026-11-30',records:[record({Web:[-3,0],Local:[-1,0],Stock:[-4,0]}),record({Web:[1,0],Local:[2,0],Stock:[3,0]})]});
 assert.deepEqual(data.rows,[{branch:'Avellaneda 3249 + Web',supplier:'SIGRY',article:'001',color:'BLANCO',size:'100',stock:-2}]);
});
test('combina Avellaneda 3249 y Web antes de filtrar negativos, sin afectar Avellaneda 2900',()=>{
 const record=(code,branches)=>({supplier:'04 SIGRY',code,color:'BLA BLANCO',size:'100 100',branches});
 const data=normalize({reportDate:'2026-11-30',records:[record('001',{'Avellaneda 3249':[-5,0],Web:[3,0],'Avellaneda 2900':[-1,0]}),record('002',{'Avellaneda 3249':[-2,0],Web:[2,0]}),record('003',{'Avellaneda 3249':[4,0],Web:[-3,0]})]});
 assert.deepEqual(data.rows.map(({branch,article,stock})=>({branch,article,stock})),[{branch:'Avellaneda 2900',article:'001',stock:-1},{branch:'Avellaneda 3249 + Web',article:'001',stock:-2}]);
});
test('rechaza valores inválidos',()=>assert.throws(()=>normalize({reportDate:'2026-11-30',records:[{branches:{Web:['error']}}]}),/inválido/));
