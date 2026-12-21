const enc=new TextEncoder();
const crc=b=>{let c=~0;for(const x of b){c^=x;for(let i=0;i<8;i++)c=c>>>1^(0xEDB88320&-(c&1))}return~c>>>0};
const le=(...f)=>f.flatMap(([v,n])=>Array.from({length:n},(_,i)=>v>>>i*8&255));
function zip(files){const out=[],dir=[];let at=0;
 for(const [name,text] of files){const n=enc.encode(name),d=enc.encode(text),meta=[[20,2],[0,2],[0,2],[0,2],[33,2],[crc(d),4],[d.length,4],[d.length,4],[n.length,2],[0,2]];
  const h=new Uint8Array(le([0x04034b50,4],...meta));out.push(h,n,d);
  dir.push(new Uint8Array(le([0x02014b50,4],[20,2],...meta,[0,2],[0,2],[0,2],[0,4],[at,4])),n);at+=h.length+n.length+d.length}
 const size=dir.reduce((a,b)=>a+b.length,0);return[...out,...dir,new Uint8Array(le([0x06054b50,4],[0,4],[files.length,2],[files.length,2],[size,4],[at,4],[0,2]))]}
const x=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
export function xlsx(rows){const main='http://schemas.openxmlformats.org/',rel=main+'officeDocument/2006/relationships',type='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const sheet=rows.map(r=>'<row>'+r.map(v=>typeof v==='number'?`<c><v>${v}</v></c>`:`<c t="inlineStr"><is><t>${x(v)}</t></is></c>`).join('')+'</row>').join('');
 return new Blob(zip([['[Content_Types].xml',`<Types xmlns="${main}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}sheet.main+xml"/><Override PartName="/xl/worksheets/s.xml" ContentType="${type}worksheet+xml"/></Types>`],
  ['_rels/.rels',`<Relationships xmlns="${main}package/2006/relationships"><Relationship Id="r1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`<workbook xmlns="${main}spreadsheetml/2006/main" xmlns:r="${rel}"><sheets><sheet name="Register" sheetId="1" r:id="r1"/></sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels',`<Relationships xmlns="${main}package/2006/relationships"><Relationship Id="r1" Type="${rel}/worksheet" Target="worksheets/s.xml"/></Relationships>`],
  ['xl/worksheets/s.xml',`<worksheet xmlns="${main}spreadsheetml/2006/main"><cols><col min="1" max="2" width="14" customWidth="1"/><col min="3" max="3" width="50" customWidth="1"/></cols><sheetData>${sheet}</sheetData></worksheet>`]]),{type:type+'sheet'})}
