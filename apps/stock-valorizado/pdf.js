(function(root){
'use strict';
const fmt=n=>new Intl.NumberFormat('es-AR',{maximumFractionDigits:2}).format(n);
const money=n=>'$ '+new Intl.NumberFormat('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
function total(rows){return rows.reduce((a,r)=>({cantidad:a.cantidad+r.cantidad,cr:a.cr+r.cr,cb:a.cb+r.cb}),{cantidad:0,cr:0,cb:0})}
function create({rows,local,date,jsPDF,logo}) {
 if(!rows.length)throw Error('No hay datos para exportar.');
 if(!logo)throw Error('No se pudo cargar el logo de RÍO.');
 const doc=new jsPDF({unit:'mm',format:'a4'}),width=210, margin=16, bottom=280;let y=0,page=0;
 const title='Reporte de stock valorizado';
 function header(){page++;doc.setFillColor(255,95,92);doc.rect(0,0,width,3,'F');doc.addImage(logo,'PNG',margin,5,21,14,undefined,'FAST');doc.setFont('helvetica','bold');doc.setTextColor(36,38,57);doc.setFontSize(16);doc.text(title,margin,25);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(100,103,120);doc.text((local||'Todos los locales')+'  |  Costo real y costo base',margin,32);doc.text('Fecha del reporte: '+(date||'Fecha no disponible'),margin,38);doc.setDrawColor(225,226,235);doc.line(margin,42,width-margin,42);y=49}
 function footer(){doc.setDrawColor(225,226,235);doc.line(margin,286,width-margin,286);doc.setFontSize(8);doc.setTextColor(120,123,139);doc.setFont('helvetica','normal');doc.text('RÍO Tools · Stock valorizado',margin,291);doc.text('Página '+page,width-margin,291,{align:'right'})}
 function next(){footer();doc.addPage();header()}
 function ensure(h){if(y+h>bottom)next()}
 function section(text){ensure(22);doc.setFillColor(241,241,249);doc.roundedRect(margin,y,width-2*margin,10,2,2,'F');doc.setTextColor(45,46,64);doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text(text,margin+4,y+6.5);y+=15}
 function headings(label){ensure(15);doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.setTextColor(105,107,124);doc.text(label,margin+2,y);doc.text('PRENDAS',90,y,{align:'right'});doc.text('COSTO REAL · CR',141,y,{align:'right'});doc.text('COSTO BASE · CB',width-margin-2,y,{align:'right'});y+=3;doc.setDrawColor(220,221,232);doc.line(margin,y,width-margin,y);y+=5}
 function row(label,t,bold){ensure(9);doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(9);doc.setTextColor(45,46,64);let lines=doc.splitTextToSize(String(label),53);let h=Math.max(8,lines.length*4.2+3);ensure(h);doc.text(lines,margin+2,y);doc.text(fmt(t.cantidad),90,y,{align:'right'});doc.text(money(t.cr),141,y,{align:'right'});doc.text(money(t.cb),width-margin-2,y,{align:'right'});y+=h;doc.setDrawColor(238,238,243);doc.line(margin,y-3,width-margin,y-3)}
 header();let all=total(rows);doc.setFillColor(249,247,252);doc.roundedRect(margin,y,width-2*margin,24,3,3,'F');doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(105,107,124);doc.text('TOTAL DE PRENDAS',margin+5,y+7);doc.text('COSTO REAL · CR',78,y+7);doc.text('COSTO BASE · CB',138,y+7);doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(37,38,55);doc.text(fmt(all.cantidad),margin+5,y+17);doc.text(money(all.cr),78,y+17);doc.text(money(all.cb),138,y+17);y+=31;
 const names=[...new Set(rows.map(r=>r.local))].sort((a,b)=>a.localeCompare(b,'es'));if(!local){section('Resumen por local');headings('LOCAL');for(let n of names){let t=total(rows.filter(r=>r.local===n));if(t.cantidad!==0)row(n,t);}row('TOTAL GENERAL',all,true);y+=8}
 for(let n of names){const group=rows.filter(r=>r.local===n).sort((a,b)=>a.proveedor.localeCompare(b.proveedor,'es'));if(!group.some(r=>r.cantidad!==0))continue;section(n+' · proveedores');headings('PROVEEDOR');for(let r of group)if(r.cantidad!==0)row(r.proveedor,r);row('TOTAL '+n.toUpperCase(),total(group),true);y+=8}
 ensure(15);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(110,110,125);doc.text('No se muestran filas con cantidad cero. Los totales incluyen todos los registros.',margin,y+4);footer();return doc;
}
function download(options){let doc=create(options),slug=options.local?options.local.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase():'completo';doc.save('stock-valorizado-'+slug+'-cr-cb-'+String(options.date||'sin-fecha').replace(/[^0-9a-z]+/gi,'-')+'.pdf')}
const api={create,download};if(typeof module!=='undefined')module.exports=api;else root.StockValorizadoPDF=api;
})(typeof window==='undefined'?globalThis:window);
