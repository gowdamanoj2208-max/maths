export function saveCsv(filename:string,rows:(string|number)[][]){
 const content=rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);
}
