// CPU-bounded verifier for exact native Cookie Co. recipe and brush geometry.
import {shapes,colors,createOrderStream,newCookie,brush,place,evaluate,roundPoints} from './arcade-cookie-engine-v1.mjs';
export const VERSION='cookie-co-replay-v1',DURATION=180000,MAX_ORDERS=45,MAX_MARKS=10000;
const frosts=['red','green','blue','white'],sweets=['chocolate','gummy','stars'];
const integer=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
function point(p,n,type){
 if(!Array.isArray(p)||p.length!==n||!integer(p[n-2],0,100000)||!integer(p[n-1],0,100000))throw Error('Invalid '+type+' coordinate');
 return [p[n-2]/100000,p[n-1]/100000];
}
export function verifyCookieReplay(seed,trace,elapsed){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='orders,ticks'||trace.ticks!==DURATION||!Array.isArray(trace.orders)||trace.orders.length>MAX_ORDERS)throw Error('Invalid cookie replay');
 if(!Number.isFinite(elapsed)||elapsed+250<DURATION)throw Error('Replay runs ahead of server time');
 const orders=createOrderStream(seed,{balanced:true});
 let last=0,points=0,perfect=0,marks=0;const scored=[];
 for(const item of trace.orders){
  if(!item||typeof item!=='object'||Array.isArray(item)||Object.keys(item).sort().join(',')!=='bake,oven,serve,shape,sprinkles,sweets,frost'.split(',').sort().join(','))throw Error('Invalid order trace');
  const {shape,oven,bake,serve,frost,sprinkles,sweets:toppings}=item;
  if(!Object.hasOwn(shapes,shape)||!integer(oven,last,DURATION)||!integer(bake,0,DURATION)||!integer(serve,oven,DURATION)||oven-last<100||serve-oven-bake<100)throw Error('Invalid baking sequence');
  if(!Array.isArray(frost)||frost.length>4000||!Array.isArray(sprinkles)||sprinkles.length>700||!Array.isArray(toppings)||toppings.length>32)throw Error('Order exceeds brush limits');
  marks+=frost.length+sprinkles.length+toppings.length;if(marks>MAX_MARKS)throw Error('Replay exceeds brush limits');
  // A real stroke may contribute interpolated points; do not mistake those for separate human taps.
  // Require enough documented preparation time to place actual sweet pieces and finish each stage.
  if(serve-oven-bake<100+toppings.length*25)throw Error('Order actions exceed elapsed time');
  const order=orders(),cookie=newCookie();cookie.shape=shape;cookie.bake=bake/1000;
  for(const p of frost){const [x,y]=point(p,3,'frosting');if(!integer(p[0],0,3)||!brush(cookie,frosts[p[0]],x,y))throw Error('Invalid frosting mark');}
  for(const p of sprinkles){const [x,y]=point(p,2,'sprinkle');if(!brush(cookie,'sprinkles',x,y))throw Error('Invalid sprinkle mark');}
  for(const p of toppings){const [x,y]=point(p,3,'sweet');if(!integer(p[0],0,2)||!place(cookie,sweets[p[0]],x,y))throw Error('Invalid sweet placement');}
  const result=evaluate(order,cookie);points=roundPoints(points+result.points);if(result.quality===100)perfect++;scored.push(result.points);last=serve;
 }
 if(!Number.isFinite(points)||points<0||points>MAX_ORDERS*100)throw Error('Invalid verified score');
 return {version:VERSION,ticks:DURATION,score:Math.round(points),points,perfect,served:scored.length,eligible:scored.length>=2&&points>=140,scored};
}
