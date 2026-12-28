const fs=require('fs');const tj=require(process.argv[2]+'/tj/package/dist/topojson-client.js');
const w=JSON.parse(fs.readFileSync(process.argv[2]+'/package/countries-50m.json'));
const fc=tj.feature(w,w.objects.countries);const out=[];
// lon 18..68, lat 8..46
for(const f of fc.features){const ps=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;const rings=[];
 for(const p of ps){const r=p[0];const xs=r.map(a=>a[0]),ys=r.map(a=>a[1]);if(Math.max(...xs)<14||Math.min(...xs)>74||Math.max(...ys)<4||Math.min(...ys)>50)continue;
  if((Math.max(...xs)-Math.min(...xs))<0.25)continue;rings.push(r.map(a=>[+a[0].toFixed(2),+a[1].toFixed(2)]).filter((a,i,b)=>!i||a[0]!==b[i-1][0]||a[1]!==b[i-1][1]));}
 if(rings.length)out.push({n:f.properties.name,r:rings});}
fs.writeFileSync(process.argv[3],JSON.stringify(out));console.log(out.map(o=>o.n).join(', '),fs.statSync(process.argv[3]).size);
