'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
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
 return written;
};
