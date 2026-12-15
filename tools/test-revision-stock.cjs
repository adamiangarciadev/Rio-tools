const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('apps/revision-stock/app.js','utf8');
function engine(priority=true){
 const ctx=vm.createContext({window:{},Intl,document:{getElementById:()=>({checked:priority})}});
 vm.runInContext(source.slice(source.indexOf('const DATA_URL'),source.indexOf('let searchTimer')),ctx);
 return ctx;
}
test('stock totals are conserved, transfers never exceed available units',()=>{
 for(const priority of [false,true])for(const total of [0,3,4,5,8,30,101]){
  const c=engine(priority);
  const variant=c.normalize({records:[{code:'TEST',article:'Artículo de prueba',classification:'LINEA',branches:{'Avellaneda 2900':[total,2]}}]})[0];
  const item=c.compute(variant),next=c.projected(item);
  assert.equal(Object.values(next).reduce((a,b)=>a+b,0),total);
  assert.ok(Object.values(next).every(n=>n>=0));
  if(priority&&total>=5)assert.ok(next['Avellaneda 3249 + Web']>=5);
 }
});
test('Avellaneda and Web aggregate; excluded transfers do not alter projected stock',()=>{
 const c=engine(false);const v=c.normalize({records:[{code:'TEST',article:'Prueba',branches:{'Avellaneda 3249':[10,2],Web:[20,3]}}]})[0];
 assert.equal(v.stock['Avellaneda 3249 + Web'],30);assert.equal(v.totalSales,5);
 const item=c.compute(v);c.item=item;
 vm.runInContext('item.moves.forEach(m=>state.excluded.add(key(item,m)))',c);
 assert.equal(JSON.stringify(c.projected(item)),JSON.stringify(item.current));
});
test('Excel groups included transfers by origin and sorts destination and supplier',()=>{
 const c=engine();const xlsx=require('../assets/vendor/xlsx.full.min.js');let output;
 c.XLSX={...xlsx,writeFile:(book,name)=>{output={book,name}}};c.window.XLSX=c.XLSX;
 c.setTimeout=()=>{}; c.document.getElementById=()=>({classList:{add(){},remove(){}}});
 vm.runInContext(`state.data={reportDate:'2026-12-08'};
 state.results=[{variant:{code:'001',name:'Articulo',supplier:'Marca B',color:'Azul',size:'02'},current:{Corrientes:5,Lamarca:0,Quilmes:0},moves:[{from:'Corrientes',to:'Quilmes',qty:1},{from:'Corrientes',to:'Lamarca',qty:2}]},{variant:{code:'002',name:'Otro',supplier:'Marca A'},current:{Corrientes:3,Lamarca:0},moves:[{from:'Corrientes',to:'Lamarca',qty:1}]}];
 state.excluded.add(key(state.results[0],state.results[0].moves[0]));`,c);
 c.exportMoves();assert.equal(output.name,'equiparacion-stock-2026-12-08.xlsx');
 assert.deepEqual(output.book.SheetNames,['Corrientes']);
 const rows=xlsx.utils.sheet_to_json(output.book.Sheets.Corrientes,{header:1});
 assert.equal(rows.length,3);assert.equal(rows[1][0],'Lamarca');assert.equal(rows[1][1],'Marca A');assert.equal(rows[2][2],'001');assert.equal(rows[2][8],2);
 const reread=xlsx.read(xlsx.write(output.book,{type:'buffer',bookType:'xlsx'}),{type:'buffer'});
 assert.equal(reread.Sheets.Corrientes.C3.v,'001');
});


test('RIO BEAUTY filters exact codes and exports selected transfers and remaining shortages',()=>{
 const c=engine(),xlsx=require('../assets/vendor/xlsx.full.min.js');
 const fields={beautyCodes:{value:'001, 001;\nb2 X'},sortSelect:{value:'code'}};
 c.document.getElementById=id=>fields[id]??={classList:{add(){}}};
 c.setTimeout=()=>{};
 let book;
 c.window.XLSX=c.XLSX={...xlsx,writeFile:b=>{book=xlsx.read(xlsx.write(b,{type:'buffer'}))}};
 c.records=[
  {code:'001',color:'Azul',size:'S',branches:{'Río Beauty':[1],Quilmes:[2],Corrientes:[1]}},
  {code:'001',color:'Azul',size:'M',branches:{Castelli:[1]}},
  {code:'001',color:'Rojo',size:'S',branches:{'RIO BEAUTY':[4],Quilmes:[10]}},
  {code:'0012',branches:{Castelli:[9]}},
  {code:'B2',branches:{Lamarca:[10]}}
 ];
 vm.runInContext("state.beauty=true;state.data={reportDate:'2026-12-15'};state.rows=normalize({records});render()",c);
 assert.equal(fields.variantsKpi.textContent,'4');
 assert.equal(fields.unitsKpi.textContent,'8');
 assert.match(fields.beautyStatus.textContent,/X/);
 vm.runInContext('state.excluded.add(key(state.results[0],state.results[0].moves[1]));render();exportMoves()',c);
 assert.deepEqual(book.SheetNames,['Quilmes','Castelli','Lamarca','Faltantes']);
 const rows=s=>xlsx.utils.sheet_to_json(book.Sheets[s],{header:1});
 assert.equal(rows('Quilmes')[1][2],'001');
 assert.deepEqual(rows('Quilmes')[1].slice(8),[2,2,0,1,3]);
 assert.deepEqual(rows('Faltantes').slice(1).map(r=>r[6]),[1,3]);
});
