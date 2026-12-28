const tf=require('@tensorflow/tfjs');const w=require('@tensorflow/tfjs-backend-wasm');const fs=require('fs'),path=require('path');
class MB extends tf.layers.Layer{constructor(){super({});this.beta=0.2;}call(i){return tf.mul(i[0]||i,0.2);}static get className(){return 'MultiplyBeta';}}
const PS=s=>class extends tf.layers.Layer{constructor(){super({});}computeOutputShape(a){return[a[0],a[1]&&a[1]*s,a[2]&&a[2]*s,3];}call(i){return tf.depthToSpace(i[0]||i,s,'NHWC');}static get className(){return `PixelShuffle${s}x`;}};
(async()=>{const [,,inn,out,W,H,s]=process.argv;const sc=+s;
w.setWasmPaths(path.join(__dirname,'node_modules/@tensorflow/tfjs-backend-wasm/dist/'));await tf.setBackend('wasm');await tf.ready();
tf.serialization.registerClass(MB);tf.serialization.registerClass(PS(sc));
const d=path.join(__dirname,`node_modules/@upscalerjs/esrgan-thick/models/x${s}`);const j=JSON.parse(fs.readFileSync(d+'/model.json'));
const ws=j.weightsManifest.flatMap(m=>m.weights),b=Buffer.concat(j.weightsManifest.flatMap(m=>m.paths.map(p=>fs.readFileSync(d+'/'+p))));
const m=await tf.loadLayersModel(tf.io.fromMemory({modelTopology:j.modelTopology,weightSpecs:ws,weightData:b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}));
const im=fs.readFileSync(inn);const w0=+W,h0=+H,T=96,P=8;const o=Buffer.alloc(w0*sc*h0*sc*3);const t0=Date.now();
for(let y=0;y<h0;y+=T)for(let x=0;x<w0;x+=T){const x0=Math.max(0,x-P),y0=Math.max(0,y-P),x1=Math.min(w0,x+T+P),y1=Math.min(h0,y+T+P);const a=new Float32Array((x1-x0)*(y1-y0)*3);let k=0;
 for(let v=y0;v<y1;v++)for(let u=x0;u<x1;u++)for(let c=0;c<3;c++)a[k++]=im[(v*w0+u)*3+c]/(process.env.N?255:1);
 const r=tf.tidy(()=>m.predict(tf.tensor4d(a,[1,y1-y0,x1-x0,3])));const q=await r.data();const rw=(x1-x0)*sc;r.dispose();
 for(let v=y*sc;v<Math.min(h0,y+T)*sc;v++)for(let u=x*sc;u<Math.min(w0,x+T)*sc;u++)for(let c=0;c<3;c++)o[(v*w0*sc+u)*3+c]=Math.max(0,Math.min(255,q[((v-y0*sc)*rw+(u-x0*sc))*3+c]*(process.env.N?255:1)));}
fs.writeFileSync(out,o);console.log('ok',Date.now()-t0);})();
