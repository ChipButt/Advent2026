'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');

const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function chunk(type,data){
 const t=Buffer.from(type),b=Buffer.alloc(data.length+12);b.writeUInt32BE(data.length);t.copy(b,4);data.copy(b,8);
 let crc=0xffffffff;for(let i=4;i<b.length-4;i++)crc=crcTable[(crc^b[i])&255]^(crc>>>8);b.writeUInt32BE((crc^0xffffffff)>>>0,b.length-4);return b;
}
function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
function rgba(png){
 if(png[24]!==8||png[25]!==6||png[28]!==0)throw Error('Unsupported award PNG format');
 const w=png.readUInt32BE(16),h=png.readUInt32BE(20),pieces=[];let p=8;
 while(p+12<=png.length){const n=png.readUInt32BE(p),t=png.toString('ascii',p+4,p+8);if(p+n+12>png.length)throw Error('Invalid PNG chunk');if(t==='IDAT')pieces.push(png.subarray(p+8,p+8+n));p+=n+12;if(t==='IEND')break;}
 const row=w*4,raw=zlib.inflateSync(Buffer.concat(pieces),{maxOutputLength:(row+1)*h}),out=Buffer.alloc(row*h);
 if(raw.length!==(row+1)*h)throw Error('Invalid PNG scanlines');
 for(let y=0;y<h;y++){const off=y*(row+1),f=raw[off];if(f>4)throw Error('Invalid PNG filter');
  for(let x=0;x<row;x++){const k=y*row+x,a=x>=4?out[k-4]:0,b=y?out[k-row]:0,c=y&&x>=4?out[k-row-4]:0;
   out[k]=(raw[off+1+x]+(f===1?a:f===2?b:f===3?Math.floor((a+b)/2):f===4?paeth(a,b,c):0))&255;
  }
 }
 return {w,h,out};
}
function createAtlas(dest,expected){
 const cell=192,cols=8,rows=Math.ceil(expected.length/cols),w=cols*cell,h=rows*cell,pixels=Buffer.alloc(w*h*4);
 expected.forEach((name,i)=>{
  const {w:sw,h:sh,out}=rgba(fs.readFileSync(path.join(dest,name)));
  if(!out.some((v,k)=>k%4===3&&v===0)||!out.some((v,k)=>k%4===3&&v>0))throw Error('Badge alpha invalid: '+name);
  const ox=(i%cols)*cell,oy=Math.floor(i/cols)*cell;
  for(let y=0;y<cell;y++)for(let x=0;x<cell;x++){
   const x0=Math.floor(x*sw/cell),x1=Math.floor((x+1)*sw/cell),y0=Math.floor(y*sh/cell),y1=Math.floor((y+1)*sh/cell);
   let r=0,g=0,b=0,a=0,n=0;
   for(let sy=y0;sy<y1;sy++)for(let sx=x0;sx<x1;sx++){const j=(sy*sw+sx)*4,alpha=out[j+3];r+=out[j]*alpha;g+=out[j+1]*alpha;b+=out[j+2]*alpha;a+=alpha;n++;}
   const j=((oy+y)*w+ox+x)*4;
   if(a){pixels[j]=Math.round(r/a);pixels[j+1]=Math.round(g/a);pixels[j+2]=Math.round(b/a);}
   pixels[j+3]=Math.round(a/n);
  }
 });
 const stride=w*4,raw=Buffer.alloc((stride+1)*h);
 for(let y=0;y<h;y++){const k=y*(stride+1);raw[k]=1;for(let x=0;x<stride;x++)raw[k+1+x]=(pixels[y*stride+x]-(x>=4?pixels[y*stride+x-4]:0))&255;}
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(w,0);ihdr.writeUInt32BE(h,4);ihdr[8]=8;ihdr[9]=6;
 const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
 const file=path.join(dest,'collection-atlas-v1.png');fs.writeFileSync(file,png);console.log('Award collection atlas: '+png.length+' bytes, true RGBA');return file;
}

module.exports=function installAwards(){
 const dir='assets/elf-awards-source',dest='assets/elf-awards';
 if(!fs.existsSync(dir))return [];
 const expected=JSON.parse(fs.readFileSync(dest+'/catalogue.json','utf8')).flatMap(c=>c.awards.map(a=>a.file));
 const set=new Set(expected);
 const parts=fs.readdirSync(dir).filter(n=>/^part-\d{2}\.bin$/.test(n)).sort();
 if(parts.length!==18||set.size!==53)throw Error('Incomplete award archive');
 const zip=Buffer.concat(parts.map(n=>fs.readFileSync(path.join(dir,n))));
 if(zip.length!==26880007||crypto.createHash('sha256').update(zip).digest('hex')!=='a6a3fbe5eddb2a8666e5aee2bb58a5dff32c1afbba1ea35898ae8f32f44a6cca')throw Error('Award archive checksum mismatch');
 let offset=0;const written=[];
 while(offset+30<=zip.length&&zip.readUInt32LE(offset)===0x04034b50){
  const flags=zip.readUInt16LE(offset+6),method=zip.readUInt16LE(offset+8),compressed=zip.readUInt32LE(offset+18),size=zip.readUInt32LE(offset+22),n=zip.readUInt16LE(offset+26),extra=zip.readUInt16LE(offset+28),name=zip.subarray(offset+30,offset+30+n).toString('utf8'),start=offset+30+n+extra;
  // The checksummed original archive includes five superseded fashion medals.
  if(name.startsWith('02-fashion-icon/')){offset=start+compressed;continue;}
  if(flags!==0||method!==8||!set.delete(name)||size>2000000||start+compressed>zip.length)throw Error('Unexpected award ZIP entry: '+name);
  const image=zlib.inflateRawSync(zip.subarray(start,start+compressed),{maxOutputLength:2000000});
  if(image.length!==size||image.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||image.readUInt32BE(16)!==512||image.readUInt32BE(20)!==512||image[25]!==6)throw Error('Invalid RGBA badge: '+name);
  const target=path.join(dest,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,image);written.push(target);offset=start+compressed;
 }
 for(const name of expected.filter(name=>name.startsWith('02-fashion-icon/'))){
  const target=path.join(dest,name),image=fs.readFileSync(target);
  if(image.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||image.readUInt32BE(16)!==512||image.readUInt32BE(20)!==512||image[25]!==6)throw Error('Invalid fashion badge: '+name);
  set.delete(name);written.push(target);
 }
 if(set.size||written.length!==53)throw Error('Missing awards: '+[...set].join(', '));
 // Only remove transfer chunks in the deployment checkout; local builds keep the source.
 if(process.env.CF_PAGES==='1')fs.rmSync(dir,{recursive:true,force:true});
 console.log('Validated and extracted all 53 transparent badges');
 written.push(createAtlas(dest,expected));
 return written;
};
