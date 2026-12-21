'use strict';
{
/* ================= utilidades ================= */
const KEY='envioshop-v3';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=36e5,D=864e5,MIN=6e4;
const money=n=>(n<0?'-':'')+'$'+Math.abs(Math.round(n||0)).toLocaleString('es-MX');
const now=()=>Date.now();
const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const TODAY=()=>sod(now());
const fdt=t=>new Date(t).toLocaleString('es-MX',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const fd=t=>new Date(t).toLocaleDateString('es-MX',{weekday:'short',day:'numeric',month:'short'});
const fhr=t=>new Date(t).toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'});
const cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
function relDay(t){const d=Math.round((sod(t)-TODAY())/D);if(d===0)return'hoy';if(d===1)return'mañana';if(d===-1)return'ayer';return new Date(t).toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'short'})}
function dur(ms){const d=Math.floor(ms/D),h=Math.floor(ms%D/H),m=Math.floor(ms%H/MIN);return d?`${d} día${d>1?'s':''}${h?` ${h} h`:''}`:h?`${h} h`:`${Math.max(1,m)} min`}
let rs=20261221;const R=()=>{rs|=0;rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(a,r=R)=>a[Math.floor(r()*a.length)];
const rint=n=>Math.floor(Math.random()*n);
const digits=(n,r=Math.random)=>Array.from({length:n},()=>Math.floor(r()*10)).join('');
const sum=(a,f)=>a.reduce((x,y)=>x+(f(y)||0),0);
const uid=p=>p+Date.now().toString(36).slice(-5)+rint(99);

/* ================= catálogos ================= */
const CARR={
  DHL:{c:'#d40511',intl:1,sv:[['Express',1,185,44],['Económico',3,118,25]],pick:'12:30',url:'https://www.dhl.com/mx-es/home/rastreo.html?tracking-id='},
  FedEx:{c:'#4d148c',intl:1,sv:[['Priority',1,192,42],['Express Saver',2,142,31]],pick:'13:00',url:'https://www.fedex.com/fedextrack/?trknbr='},
  UPS:{c:'#6b4423',intl:1,sv:[['Saver',1,188,43],['Standard',3,126,27]],pick:'14:00',url:'https://www.ups.com/track?tracknum='},
  Estafeta:{c:'#c8102e',sv:[['Día siguiente',1,138,30],['Terrestre',4,86,17]],pick:'15:30',url:'https://www.estafeta.com/'},
  Redpack:{c:'#f0641e',sv:[['Express',2,112,24],['Ecoexpress',4,79,16]],pick:'16:00',url:'https://www.redpack.com.mx/'},
  Paquetexpress:{c:'#00539b',sv:[['Domicilio',3,96,19],['Ocurre',3,84,17]],pick:'17:00',url:'https://www.paquetexpress.com.mx/'},
  Otra:{c:'#6b7680',sv:[['Estándar',3,100,20]],pick:'—',url:''}
};
const CN=Object.keys(CARR).filter(c=>c!=='Otra');
const LOGO={DHL:{d:'M4.22 10.303l-.767 1.043h4.18c.21 0 .208.078.105.218-.105.142-.28.39-.386.534-.054.073-.154.207.171.207h1.71l.505-.69c.314-.426.028-1.312-1.095-1.312H4.22zm7.204 0l-1.475 2.002h5.39l1.473-2.002H14.61l-.843 1.146h-.985l.846-1.146h-2.203zm6.105 0l-1.474 2.002h2.334l1.472-2.002H17.53zm-12.845 1.3l-1.54 2.094h3.754c1.24 0 1.932-.844 2.145-1.136h-2.56c-.326 0-.226-.133-.172-.207.107-.143.283-.388.388-.53.104-.14.107-.22-.105-.22h-1.91zM0 12.562v.242h3.398l.176-.242H0zm9.762 0l-.836 1.136h2.203l.836-1.136H9.762zm3.185 0l-.836 1.136h2.203l.836-1.136h-2.203zm2.918 0s-.159.22-.238.326c-.276.374-.033.81.87.81h3.538l.834-1.136h-5.004zm5.408 0l-.177.242H24v-.242h-2.727zM0 13.01v.24h3.068l.178-.24H0zm20.943 0l-.175.24H24v-.24h-3.057zM0 13.457v.24h2.74l.176-.24H0zm20.615 0l-.177.24H24v-.24h-3.385z',vb:'0 10.303 24 3.395',fg:'#D40511',bg:'#FFCC00'},FedEx:{d:'M22.498 14.298c-.016-.414.345-.751.75-.755a.745.745 0 0 1 .752.755.755.755 0 0 1-.751.745c-.395.002-.759-.346-.751-.745zm.759-.083c.067-.02.164-.042.162-.13.007-.09-.086-.133-.162-.134h-.163v.263c0 .001.165-.002.163.001zm-.163.107v.418h-.14v-.91h.327c.156-.021.294.092.286.253a.218.218 0 0 1-.156.19c.162.083.108.322.173.467h-.156a2.355 2.355 0 0 1-.04-.205c-.018-.093-.047-.229-.17-.213h-.124zm.76-.024a.603.603 0 0 0-.605-.632c-.338-.012-.62.302-.605.632a.619.619 0 0 0 .605.622.61.61 0 0 0 .605-.622zm-5.052-.579l-.878 1.008h-1.306l1.559-1.745-1.56-1.75h1.355l.902.997.878-.998h1.306l-1.543 1.743 1.559 1.753h-1.371l-.901-1.008zm-4.703-.352v-.827h1.904v-1.506l1.724 1.948-1.724 1.941v-1.556h-1.904zm1.56 1.36h-3.2V9.044h3.224v1.024H13.77v1.163h1.888v.958h-1.904v1.522h1.904v1.016zm-5.705-.655c-.54.017-.878-.552-.877-1.04-.01-.507.307-1.123.878-1.105.579-.025.871.6.845 1.103.023.501-.29 1.062-.846 1.042zM4.743 12.41c.076-.358.403-.67.78-.663a.788.788 0 0 1 .803.663H4.743zm15.182.564l1.815-2.047h-2.125l-.74.844-.763-.844h-4.037v-.548h1.912V8.741H10.84v2.58c-.362-.448-.981-.559-1.526-.492-.782.123-1.427.762-1.634 1.514-.254-.958-1.179-1.588-2.157-1.554-.781.009-1.6.365-1.987 1.071v-.818h-1.87v-.9h2.043v-1.4H0v6.287h1.666v-2.644h1.666a7.59 7.59 0 0 0-.082.622c-.013 1.232 1.042 2.27 2.274 2.236a2.204 2.204 0 0 0 2.157-1.432H6.254c-.14.268-.441.38-.73.36-.457.009-.83-.417-.829-.86h2.914c.083 1.027.988 1.966 2.043 1.947a1.53 1.53 0 0 0 1.19-.639v.41h7.215l.754-.86.754.86h2.192l-1.832-2.055z',vb:'0 8.741 24 6.517',fg:'#4D148C',bg:'#FFFFFF'},UPS:{d:'M11.668 14.544l-.028-5.226c.138-.055.387-.111.608-.111.995 0 1.41.774 1.41 2.682 0 1.853-.47 2.765-1.438 2.765-.22 0-.441-.055-.552-.11zM3.124 7.438c4.203-3.843 9.29-4.866 14.018-4.866 1.3 0 2.544.083 3.76.194h-.028v11.253c0 2.184-.774 3.926-2.295 5.171-1.355 1.134-5.447 2.959-6.581 3.456-1.161-.525-5.253-2.378-6.581-3.456-1.493-1.244-2.295-3.014-2.295-5.171V7.438zm12.664 2.599c.028.912.276 1.576 1.687 2.406.747.442 1.051.747 1.051 1.272 0 .581-.387.94-1.023.94-.553 0-1.189-.304-1.631-.691v1.576c.553.304 1.217.525 1.88.525 1.687 0 2.433-1.189 2.461-2.267.028-.995-.249-1.742-1.659-2.571-.608-.387-1.134-.636-1.106-1.244 0-.581.525-.802.995-.802.581 0 1.161.332 1.521.691V8.378c-.304-.221-.94-.581-1.88-.553-1.135.028-2.296.829-2.296 2.212zm-5.834 9.484h1.714l-.028-3.594c.166.028.415.083.774.083 1.908 0 2.986-1.687 2.986-4.175 0-2.461-1.106-4.009-3.152-4.009-.94 0-1.687.221-2.295.608v11.087zm-5.945-6.166c0 1.797.829 2.71 2.516 2.71 1.051 0 1.908-.249 2.571-.691V7.991H7.41v6.387c-.194.138-.47.221-.802.221-.774 0-.885-.719-.885-1.189V7.991H4.009v5.364zM22.12 2.295v11.723c0 2.516-.94 4.645-2.765 6.111-1.549 1.3-6.332 3.429-7.355 3.871-1.023-.442-5.806-2.571-7.355-3.843-1.797-1.465-2.765-3.594-2.765-6.111V2.295C4.756.747 8.074 0 12 0s7.244.747 10.12 2.295zm-.304.221c-2.71-1.465-6-2.184-9.788-2.184s-7.079.746-9.788 2.184v11.502c0 2.433.912 4.452 2.627 5.862 1.576 1.3 6.581 3.484 7.161 3.76.581-.249 5.585-2.433 7.161-3.733 1.714-1.41 2.627-3.429 2.627-5.862V2.516zm-2.433 20.295c0 .47-.387.829-.829.829a.831.831 0 0 1-.829-.829c0-.47.387-.829.829-.829.441 0 .801.359.829.829zm-.166 0a.679.679 0 0 0-.664-.691c-.359 0-.664.332-.664.691 0 .359.304.664.664.664a.673.673 0 0 0 .664-.664zm-.553.055c.028.055.304.442.304.442h-.221s-.276-.387-.276-.415h-.028v.415h-.194v-.995l.304-.028c.249 0 .332.166.332.304s-.083.25-.221.277zm.027-.276c0-.055 0-.138-.166-.138h-.083v.304h.028c.194 0 .221-.083.221-.166z',vb:'1.88 0 20.24 24',fg:'#351C15',bg:'#FFB500'}};
function logoSvg(c,h,maxW){const L=LOGO[c],[,,w,hh]=L.vb.split(' ').map(Number);let H=h,W=h*w/hh;if(maxW&&W>maxW){W=maxW;H=W*hh/w}return`<svg class="lgo" viewBox="${L.vb}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" role="img" aria-label="${c}"><path d="${L.d}" fill="${L.fg}"/></svg>`}
function wordmark(c,size){return`<span class="wm" style="color:${(CARR[c]||CARR.Otra).c};font-size:${size}px">${esc(c)}</span>`}
function clogo(c){const L=LOGO[c];return L?`<span class="clogo lg" style="background:${L.bg}">${logoSvg(c,30,34)}</span>`:`<span class="clogo" style="background:${(CARR[c]||CARR.Otra).c}">${esc(c.slice(0,3).toUpperCase())}</span>`}
function ltile(c){return`<span class="ltile"${LOGO[c]?` style="background:${LOGO[c].bg}"`:''}>${LOGO[c]?logoSvg(c,c==='UPS'?34:22,96):wordmark(c,c.length>10?15:18)}</span>`}
const EXPRESS=['Express','Priority','Saver','Día siguiente'];
const CITIES=[['Guadalajara','JAL',2],['Monterrey','NL',2],['Querétaro','QRO',1],['Puebla','PUE',1],['León','GTO',1],['Mérida','YUC',3],['Cancún','QR',3],['Tijuana','BC',4],['Chihuahua','CHIH',3],['Oaxaca','OAX',2],['Veracruz','VER',2],['Hermosillo','SON',4],['Morelia','MICH',1],['Houston','TX, EUA',5,1],['Los Ángeles','CA, EUA',5,1],['Chicago','IL, EUA',5,1],['Madrid','España',6,1],['Bogotá','Colombia',6,1]].map(([n,s,z,i])=>({n,s,z,i:!!i,label:n+', '+s}));
const city=l=>CITIES.find(c=>c.label===l)||{n:String(l||'').split(',')[0],s:String(l||'').split(',').slice(1).join(',').trim(),z:2,i:false,label:l};
const ST=['Recibido en tienda','Recolectado','En tránsito','En reparto','Entregado'];
const STS=['En tienda','Recolectado','En tránsito','En reparto','Entregado'];
const EXC={demora:'Demora en ruta',ausente:'Intento de entrega sin éxito',direccion:'Dirección incompleta',aduana:'Retenido en aduana'};
const EXCNEXT={demora:'La paquetería lo entrega en la nueva fecha. No tienes que hacer nada.',ausente:'Se intentará otra vez el siguiente día hábil. Puedes elegir otro día aquí abajo.',direccion:'Completa la dirección aquí abajo y lo liberamos hoy mismo.',aduana:'Aduana está revisando el contenido. Te avisamos si piden algún documento.'};
const SIZES=[['sobre','Sobre',0.5,[32,24,2],'Documentos'],['chica','Caja chica',2,[25,20,15],'Hasta 2 kg'],['mediana','Caja mediana',5,[40,30,25],'Hasta 5 kg'],['grande','Caja grande',12,[60,45,40],'Hasta 12 kg']];
const CONTENTS=['Documentos','Refacciones','Ropa','Muestras','Electrónico','Cosméticos','Libros','Artesanías','Herramienta','Accesorios'];
const NAMES=['Ana Torres','Carlos Méndez','Lucía Pérez','Roberto Silva','Paola Gómez','Héctor Díaz','Fernanda León','Miguel Ángel Ruiz','Andrea Castillo','Jorge Vega'];
const PAYM=[['efectivo','Efectivo'],['tarjeta','Tarjeta'],['transferencia','Transferencia'],['credito','Crédito']];
const PROHIB=['batería','bateria','litio','perfume','líquido','liquido','alcohol','arma','dinero','efectivo','medicamento','aerosol','inflamable','joya'];
const HOLI=['1-1','5-1','9-16','12-25'];
const REGIMEN=['601 General de Ley PM','612 Personas Físicas con Actividad Empresarial','626 Régimen Simplificado de Confianza','616 Sin obligaciones fiscales'];
const FAQ=[['¿Cuál es el horario de la tienda?','HOURS'],['¿Cómo empaco mi paquete?','Usa caja firme, rellena los huecos y cierra con cinta en forma de H. Si no tienes caja, te vendemos una en tienda.'],['¿Qué no se puede enviar?','Dinero, armas, líquidos inflamables, perfumes, baterías de litio sueltas y medicamentos controlados. Pregúntanos si tienes duda.'],['¿Puedo asegurar mi envío?','Sí. El seguro cuesta 2% del valor declarado (mínimo $50) y cubre pérdida o daño.'],['¿Me dan factura?','Sí. Pídela desde tu envío con tus datos fiscales y te la mandamos por correo y WhatsApp.'],['¿Recogen a domicilio?','Sí, al pre-registrar tu envío marca "Quiero que lo recojan" y te confirmamos la hora.']];

function guiaFor(c,r=Math.random){
  const L='0123456789ABCDEFGHJKLMNPRSTUVWXY';
  if(c==='DHL')return digits(10,r);if(c==='FedEx')return digits(12,r);
  if(c==='UPS')return'1Z'+Array.from({length:16},()=>L[Math.floor(r()*32)]).join('');
  if(c==='Estafeta')return digits(22,r);if(c==='Redpack')return digits(9,r);
  if(c==='Paquetexpress')return'MEX'+digits(10,r);return'LX'+digits(9,r)+'MX';
}
function detect(g){
  g=String(g||'').replace(/\s/g,'').toUpperCase();
  if(/^1Z[0-9A-Z]{16}$/.test(g))return'UPS';if(/^MEX\d{8,12}$/.test(g))return'Paquetexpress';
  if(/^\d{22}$/.test(g))return'Estafeta';if(/^\d{12}$|^\d{15}$/.test(g))return'FedEx';
  if(/^\d{10}$/.test(g))return'DHL';if(/^\d{9}$/.test(g))return'Redpack';return'';
}
const billable=(w,l,a,h)=>Math.max(1,Math.ceil(Math.max(+w||0,(+l||0)*(+a||0)*(+h||0)/5000)));
function isHol(t){const d=new Date(t);return d.getDay()===0||HOLI.includes((d.getMonth()+1)+'-'+d.getDate())}
function addBiz(t,days){let x=t,n=days;while(n>0){x+=D;if(!isHol(x))n--}const d=new Date(x);d.setHours(19,0,0,0);return d.getTime()}
function svcRow(rt,c,sv){const k=c+'|'+sv;if(rt&&rt[k])return rt[k];const s=CARR[c].sv.find(x=>x[0]===sv)||CARR[c].sv[0];return[s[1],s[2],s[3]]}
function rates(destLabel,kg,ctx){
  const ct=city(destLabel),out=[],pcs=Math.max(1,+ctx.pieces||1);
  for(const c of CN){const k=CARR[c];if(ct.i&&!k.intl)continue;if(ctx.on&&ctx.on[c]&&!ctx.on[c].on)continue;
    const mg=ctx.cm&&ctx.cm[c]!=null&&ctx.cm[c]!==''?+ctx.cm[c]:ctx.margin;
    for(const [sv] of k.sv){const[d,base,per]=svcRow(ctx.rt,c,sv);
      const cost=Math.round((base+per*Math.max(0,kg-1))*(1+0.16*(ct.z-1))*(ct.i?2.4:1)*pcs);
      const days=d+(ct.z>=3&&!ct.i?1:0)+(ct.i?2:0);
      const list=Math.ceil(cost*(1+mg/100)/5)*5,price=Math.max(cost,Math.ceil(list*(1-(+ctx.disc||0)/100)/5)*5);
      out.push({c,sv,days,cost,list,price,gain:price-cost,exp:EXPRESS.includes(sv)});
    }}
  out.sort((a,b)=>a.price-b.price);
  if(out.length){out[0].cheap=1;const f=Math.min(...out.map(x=>x.days));out.filter(x=>x.days===f).sort((a,b)=>a.price-b.price)[0].fast=1;
    out.slice().sort((a,b)=>a.price*(1+0.09*a.days)-b.price*(1+0.09*b.days))[0].rec=1;}
  return out;
}
function ctxFor(clientId,extra){const c=clientId&&cl(clientId);return Object.assign({margin:S.biz.margin,cm:Object.fromEntries(CN.map(k=>[k,S.carriers[k].margin])),rt:S.rt,on:S.carriers,disc:c?.disc||0},extra||{})}

/* ================= plantillas ================= */
const TPL0={
  0:'Hola {nombre}, recibimos tu paquete para {destino}. Va por {paqueteria}, guía {guia}. Síguelo aquí: {link}',
  1:'{nombre}, {paqueteria} ya recolectó tu paquete. Llega aprox. {fecha}.',
  2:'Tu paquete {guia} va en camino a {destino}.',
  3:'¡Hoy llega! Tu paquete {guia} salió a reparto en {ciudad}.',
  4:'{nombre}, tu paquete ya se entregó en {ciudad}. Recibió: {recibio}. ¿Cómo te atendimos? Califícanos en {link}',
  x:'{nombre}, tu envío {guia} tiene una incidencia: {motivo}. Nueva fecha estimada: {fecha}. Cualquier duda, respóndenos aquí.',
  pago:'{nombre}, tienes un saldo pendiente de {monto} por tu envío {guia}. Puedes pagar en tienda o por transferencia. ¡Gracias!',
  fact:'{nombre}, tu factura del envío {guia} ya está lista. Te la mandamos a tu correo registrado.',
  promo:'¡Hola {nombre}! Te extrañamos en {tienda}. Esta semana tu próximo envío nacional tiene 10% de descuento. Te esperamos.'
};
const EVN=[['0','Guía dada de alta','Cuando registras el paquete en tienda'],['1','Recolectado','La paquetería se lo llevó'],['2','En tránsito','Cada vez que avanza entre centros'],['3','En reparto','El día que llega'],['4','Entregado','Con nombre de quien recibió'],['x','Incidencia','Demoras, aduana, dirección, intento fallido'],['pago','Recordatorio de pago','Saldos pendientes o crédito'],['fact','Factura lista','Cuando marcas una factura como emitida'],['promo','Reactivar cliente','Clientes que no han enviado en 30 días']];
function fill(t,s,c,biz){
  const B=biz||S.biz;s=s||{};
  return String(t).replace(/\{(\w+)\}/g,(m,k)=>({nombre:(c?.name||'').split(' ')[0],guia:s.guia||'',paqueteria:s.carrier||'',destino:s.dest||'',ciudad:city(s.dest).n,fecha:s.eta?relDay(s.eta):'',link:`${B.domain}/r/${s.guia||''}`,recibio:s.pod?.by||'',motivo:s.exc?EXC[s.exc].toLowerCase():'',tienda:B.name,monto:money(s.price||0)}[k]??m));
}

/* ================= datos de ejemplo ================= */
function evTxt(s,sh){const ct=city(sh.dest);
  return[`Recibido en tienda`,`Recolectado por ${sh.carrier}`,ct.i?`En tránsito internacional`:`En tránsito: centro de distribución ${['Querétaro','Guadalajara','Monterrey','Puebla'][ct.z%4]}`,`Salió a reparto en ${ct.n}`,`Entregado. Recibió: ${sh.pod?.by||'destinatario'}`][s]}
function seed(){
  rs=20261221;
  const biz={name:'Envío Shop',city:'Ciudad de México',wa:'52 55 5500 1200',margin:35,domain:'tudominio.mx',hours:'Lunes a viernes 9:00 a 19:00 · Sábado 10:00 a 14:00',addr:'Av. Ejemplo 123, Col. Centro, CDMX',quiet:{on:1,from:21,to:8},auto:0,email:'hola@tudominio.mx'};
  const carriers=Object.fromEntries(CN.map(c=>[c,{on:1,pick:CARR[c].pick,margin:''}]));
  const ctx={margin:biz.margin,cm:{},rt:{},on:carriers,disc:0};
  const clients=[
    ['P001','Luis Enrique Medina','52 55 5501 2233',['Frecuente']],['P002','Mariana Ortiz','52 55 5502 7781',[]],
    ['P003','Ferretería El Clavo','52 55 5503 4410',['Empresa']],['P004','Jorge Ramírez','52 55 5504 9012',[]],
    ['P005','Boutique Alma','52 55 5505 3321',['Empresa','Frecuente']],['P006','Sofía Herrera','52 55 5506 1180',[]],
    ['P007','Taller Mecánico Ruiz','52 55 5507 6655',['Empresa']],['P008','Daniela Cruz','52 55 5508 4402',[]],
    ['P009','Óptica Visión Clara','52 55 5509 2290',['Empresa']]
  ].map(([id,name,phone,tags],i)=>({id,name,phone,tags,pin:String(4821+i*1137).slice(-4),wa:i!==2,notes:'',created:TODAY()-(160-i*12)*D,email:'',
    rfc:'',razon:'',cpf:'',regimen:'',disc:0,credit:{on:0,limit:0},book:[],active:true}));
  Object.assign(clients[0],{email:'luis@ejemplo.com',book:[{name:'Patricia Medina',phone:'52 33 5512 0001',dest:'Guadalajara, JAL',addr:'Av. Vallarta 1500, Col. Americana',cp:'44160'},{name:'Carlos Méndez',phone:'52 99 5512 0002',dest:'Mérida, YUC',addr:'Calle 60 #455, Centro',cp:'97000'}]});
  Object.assign(clients[2],{rfc:'FEC180512AB1',razon:'Ferretería El Clavo SA de CV',cpf:'06600',regimen:REGIMEN[0],disc:8,credit:{on:1,limit:8000}});
  Object.assign(clients[4],{rfc:'BAL190301QX2',razon:'Boutique Alma SA de CV',cpf:'03100',regimen:REGIMEN[0],disc:10,email:'compras@ejemplo.com'});
  Object.assign(clients[6],{rfc:'RUGM800101H10',razon:'Mario Ruiz Gómez',cpf:'07300',regimen:REGIMEN[1],credit:{on:1,limit:5000}});
  const ships=[];let seq=1001;
  function mk(o){
    const c=o.carrier,svc=(CARR[c].sv.find(s=>s[0]===o.svc)||CARR[c].sv[0])[0],kg=o.kg||1+Math.floor(R()*6);
    const cli=clients.find(x=>x.id===o.client);
    const r=rates(o.dest,kg,{...ctx,disc:cli.disc}).find(x=>x.c===c&&x.sv===svc)||{cost:150,price:205,days:3};
    const created=Math.min(now()-H,TODAY()-o.ago*D+(9.5+R()*7)*H);
    const to=o.to||pick(NAMES);
    const sh={id:'E'+(seq++),guia:guiaFor(c,R),carrier:c,svc,client:o.client,dest:o.dest,to,phone:'52 55 55'+digits(2,R)+' '+digits(4,R),addr:'Calle '+(10+Math.floor(R()*90))+' #'+(100+Math.floor(R()*900)),cp:String(10000+Math.floor(R()*89999)),
      content:o.content||pick(CONTENTS),kg,pieces:1,value:0,ins:0,disc:0,cost:r.cost,price:r.price,days:r.days,st:0,exc:null,created,eta:addBiz(created,r.days),ev:[],rating:o.rating||0,comment:'',pod:null,notes:[],cancel:false,inv:null,
      pay:{st:'pagado',m:pick(['efectivo','efectivo','tarjeta','tarjeta','transferencia']),t:created}};
    if(cli.credit.on){sh.pay={st:R()<.6?'credito':'pagado',m:'credito',t:created}}
    let st=o.st;
    if(st==null){const el=(now()-created)/D,f=el/Math.max(1,r.days);st=f<.15?0:f<.45?1:f<.8?2:f<1.05?3:4;if(o.ago===0)st=0;}
    if(st===4)sh.pod={by:to.split(' ')[0]+(R()<.5?' (destinatario)':' (familiar)'),t:0};
    const span=Math.max(H,Math.min(now()-created,r.days*D))/4;
    for(let k=0;k<=st;k++){const t=Math.min(now()-10*MIN,created+k*span);sh.ev.unshift({t,s:k,txt:evTxt(k,sh)})}
    if(sh.pod)sh.pod.t=sh.ev[0].t;
    sh.st=st;
    if(o.exc){sh.exc=o.exc;sh.eta+=D;sh.ev.unshift({t:Math.min(now()-5*MIN,sh.ev[0].t+3*H),s:st,txt:EXC[o.exc]+(o.exc==='demora'?': no alcanzó la ruta de hoy':''),bad:1})}
    if(st===4&&o.rating==null&&R()<.5)sh.rating=R()<.15?3:4+Math.round(R());
    if(o.pay)sh.pay=o.pay;
    ships.push(sh);return sh;
  }
  mk({client:'P001',carrier:'DHL',svc:'Express',dest:'Guadalajara, JAL',ago:1,st:3,content:'Documentos',to:'Patricia Medina',kg:1});
  mk({client:'P001',carrier:'Estafeta',svc:'Terrestre',dest:'Mérida, YUC',ago:3,st:2,exc:'demora',content:'Ropa',kg:4,to:'Carlos Méndez'});
  mk({client:'P001',carrier:'FedEx',svc:'Express Saver',dest:'Monterrey, NL',ago:0,st:0,content:'Refacciones',kg:3,pay:{st:'pendiente',m:'',t:0}});
  mk({client:'P001',carrier:'UPS',svc:'Saver',dest:'Houston, TX, EUA',ago:2,st:2,content:'Muestras',kg:2});
  mk({client:'P001',carrier:'Redpack',svc:'Express',dest:'Querétaro, QRO',ago:6,st:4,content:'Libros',rating:5});
  mk({client:'P001',carrier:'DHL',svc:'Económico',dest:'Puebla, PUE',ago:9,st:4,content:'Accesorios',rating:0});
  const W=['P001','P002','P003','P003','P004','P005','P005','P005','P006','P007','P007','P008','P009'];
  const CW=['DHL','DHL','DHL','FedEx','FedEx','FedEx','UPS','UPS','Estafeta','Estafeta','Estafeta','Redpack','Paquetexpress','Paquetexpress'];
  for(let i=0;i<90;i++){
    const ago=Math.floor(R()*R()*55);let c=pick(CW);let d=pick(CITIES);
    if(d.i&&!CARR[c].intl)d=CITIES[Math.floor(R()*13)];
    const cl0=pick(W);if(cl0==='P008'&&ago<35)continue;
    mk({client:cl0,carrier:c,svc:pick(CARR[c].sv)[0],dest:d.label,ago});
  }
  const act=ships.filter(s=>s.st>0&&s.st<4&&!s.exc&&s.client!=='P001');
  ['ausente','direccion','aduana'].forEach(e=>{const s=act.find(x=>!x.exc&&(e!=='aduana'||city(x.dest).i)&&(e!=='ausente'||x.st===3))||act.find(x=>!x.exc);if(s){s.exc=e;s.eta+=D;s.ev.unshift({t:Math.min(now()-15*MIN,s.ev[0].t+2*H),s:s.st,txt:EXC[e],bad:1})}});
  ships.filter(s=>s.created>=TODAY()&&s.client!=='P001'&&s.pay.m!=='credito').slice(0,2).forEach(s=>s.pay={st:'pendiente',m:'',t:0});
  ships.sort((a,b)=>b.created-a.created);
  const msgs=[];
  ships.forEach(s=>s.ev.forEach(e=>{if(e.t>now()-3*D){const c=clients.find(x=>x.id===s.client);msgs.push({t:e.t,to:s.client,ship:s.id,k:e.bad?'x':String(e.s),txt:fill(e.bad?TPL0.x:TPL0[e.s],s,c,biz),sent:c.wa})}}));
  msgs.sort((a,b)=>b.t-a.t);
  const reqs=[{id:'R501',client:'P005',dest:'Cancún, QR',size:'mediana',kg:4,pickup:true,t:now()-2*H,note:'Son 2 cajas de ropa',st:'pendiente'},{id:'R502',client:'P002',dest:'León, GTO',size:'sobre',kg:0.5,pickup:false,t:now()-40*MIN,note:'',st:'pendiente'}];
  const delivered=ships.filter(s=>s.st===4&&s.client==='P005');
  const invs=delivered.slice(0,2).map((s,i)=>({id:'F'+(301+i),ship:s.id,client:'P005',t:now()-(i+1)*5*H,st:i?'emitida':'solicitada'}));
  invs.forEach(f=>{const s=ships.find(x=>x.id===f.ship);s.inv=f.st});
  const inbox=[{id:'N1',t:now()-2*H,type:'prereg',txt:'Boutique Alma pre-registró un envío a Cancún (pide recolección)',ref:'R501',read:0},{id:'N2',t:now()-40*MIN,type:'prereg',txt:'Mariana Ortiz pre-registró un sobre a León',ref:'R502',read:0}];
  if(invs[0])inbox.push({id:'N3',t:now()-5*H,type:'factura',txt:'Boutique Alma pidió factura de un envío',ref:invs[0].id,read:0});
  const lowr=ships.find(s=>s.rating&&s.rating<=3);if(lowr)inbox.push({id:'N4',t:lowr.pod.t+3*H,type:'rating',txt:`${clients.find(c=>c.id===lowr.client).name} calificó con ${lowr.rating}★ su envío a ${city(lowr.dest).n}`,ref:lowr.id,read:0});
  inbox.sort((a,b)=>b.t-a.t);
  return{v:3,biz,clients,ships,msgs,reqs,invs,inbox,tpl:{...TPL0},auto:{0:1,1:1,2:0,3:1,4:1,x:1,pago:1,fact:1,promo:1},carriers,rt:{},handoffs:[],cuts:[],
    users:[{id:'U1',name:'Rafael',role:'dueño',pin:'1234'},{id:'U2',name:'Mostrador',role:'mostrador',pin:'2580'}],log:[{t:now()-3*H,u:'Rafael',txt:'Abrió la tienda'}],lastSync:now()-12*MIN,recent:[]};
}

/* ================= estado ================= */
const NF0={client:'',size:'chica',kg:2,l:25,a:20,h:15,content:'',value:'',ins:false,dest:'Guadalajara, JAL',to:'',phone:'',addr:'',cp:'',rate:null,req:null,pieces:1,disc:'',pm:'efectivo',paid:true};
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||S.v!==3)S=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let ui={view:'cliente',me:null,c:'home',cship:null,cflt:'activos',cq:'',tab:'inicio',filt:'activos',car:'',q:'',range:'todo',sort:'fecha',dir:-1,sel:[],kq:'',seg:'todos',ksort:'total',nmode:'cotizar',rep:'mes',msgClient:'',ev:'0',user:null,pin:'',scan:[],rsort:'rec',rexp:false,multi:null,imp:null,preg:''};
try{ui.user=sessionStorage.getItem('paq-user')||null}catch(e){}
let nf={...NF0};
let cf={size:'chica',dest:'Monterrey, NL',kg:'',pickup:false,rate:null,note:'',value:'',ins:false,book:''};
let qf={size:'chica',dest:'Guadalajara, JAL'};
const cl=id=>S.clients.find(c=>c.id===id);
const shp=id=>S.ships.find(s=>s.id===id);
const me=()=>S.users.find(u=>u.id===ui.user);
const owner=()=>me()?.role==='dueño';
const live=s=>!s.cancel;
const active=s=>s.st<4&&!s.cancel;
const late=s=>active(s)&&s.eta<now();
function log(txt){S.log.unshift({t:now(),u:me()?.name||'Cliente',txt});S.log.length=Math.min(S.log.length,400)}
function inbox(type,txt,ref){S.inbox.unshift({id:uid('N'),t:now(),type,txt,ref,read:0})}
function quiet(){const q=S.biz.quiet;if(!q?.on)return false;const h=new Date().getHours();return q.from>q.to?(h>=q.from||h<q.to):(h>=q.from&&h<q.to)}
function notify(s,key,force){const c=cl(s.client);if(!c||(!S.auto[key]&&!force))return;const q=quiet()&&!force;S.msgs.unshift({t:now(),to:c.id,ship:s.id,k:key,txt:fill(S.tpl[key],s,c),sent:c.wa&&!q,queued:c.wa&&q})}
function flushQueue(){if(quiet())return 0;let n=0;S.msgs.forEach(m=>{if(m.queued){m.queued=false;m.sent=true;m.t=now();n++}});return n}
function advance(s){if(s.st>=4||s.cancel)return;s.st++;s.exc=null;if(s.st===4)s.pod={by:s.to.split(' ')[0]+' (destinatario)',t:now()};s.ev.unshift({t:now(),s:s.st,txt:evTxt(s.st,s)});notify(s,String(s.st))}
function setExc(s,e){if(s.st>=4)return;s.exc=e;s.eta=addBiz(Math.max(s.eta,now()),1);s.ev.unshift({t:now(),s:s.st,txt:EXC[e],bad:1});notify(s,'x')}
function resolve(s){if(!s.exc)return;s.ev.unshift({t:now(),s:s.st,txt:'Incidencia resuelta: '+EXC[s.exc]});s.exc=null}
let undoSnap=null;
function snap(){undoSnap=JSON.stringify(S)}
function toast(t,undo){const e=$('toast');e.innerHTML=`<span>${esc(t)}</span>`+(undo&&undoSnap?'<button id="undo">Deshacer</button>':'');e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>{e.classList.remove('on');undoSnap=null},undo?6000:2800);
  const u=$('undo');if(u)u.onclick=()=>{S=JSON.parse(undoSnap);undoSnap=null;save();e.classList.remove('on');render();refreshDrawer();toast('Cambio deshecho')}}
const wa=(phone,txt)=>`https://wa.me/${String(phone).replace(/\D/g,'')}?text=${encodeURIComponent(txt)}`;
const cb=c=>LOGO[c]?`<span class="cb lg" style="background:${LOGO[c].bg};border-color:${LOGO[c].bg==='#FFFFFF'?'#d8dde2':LOGO[c].bg}" title="${esc(c)}">${logoSvg(c,c==='UPS'?17:c==='DHL'?10:13)}</span>`:`<span class="cb"><i style="background:${(CARR[c]||CARR.Otra).c}"></i>${esc(c)}</span>`;
const pill=s=>s.cancel?`<span class="pill">Cancelado</span>`:s.exc?`<span class="pill bad">${esc(EXC[s.exc])}</span>`:s.st===4?`<span class="pill ok">Entregado</span>`:late(s)?`<span class="pill hl">Atrasado</span>`:`<span class="pill">${ST[s.st]}</span>`;
const payPill=s=>s.pay?.st==='pagado'?`<span class="pill">Pagado · ${esc(PAYM.find(p=>p[0]===s.pay.m)?.[1]||'')}</span>`:s.pay?.st==='credito'?`<span class="pill hl">A crédito</span>`:`<span class="pill bad">Por cobrar</span>`;
const prog=s=>`<div class="prog${s.exc?' bad':''}" role="img" aria-label="Paso ${s.st+1} de 5: ${ST[s.st]}">${ST.map((_,i)=>`<i class="${i<=s.st?'on':''}${i===s.st?' cur':''}"></i>`).join('')}</div>`;
const steps=s=>`<div class="steps">${STS.map((t,i)=>`<span class="${i===s.st?'on':''}">${t}</span>`).join('')}</div>`;
const opts=(arr,sel)=>arr.map(a=>{const[v,l]=Array.isArray(a)?a:[a,a];return`<option value="${esc(v)}"${String(v)===String(sel)?' selected':''}>${esc(l)}</option>`}).join('');
function heroTitle(s){const ct=city(s.dest);if(s.cancel)return'Envío cancelado';if(s.exc)return EXC[s.exc];return[`Lo tenemos en tienda`,`Ya va con ${s.carrier}`,`En camino a ${ct.n}`,`Llega hoy`,`Entregado`][s.st]}
function etaLine(s){if(s.cancel)return'Cancelado';return s.st===4?`Entregado ${relDay(s.pod?.t||s.ev[0].t)} a las ${fhr(s.pod?.t||s.ev[0].t)}`:`Llega ${relDay(s.eta)}${s.st===3?' entre 9 am y 7 pm':''}`}
const points=c=>Math.floor(sum(S.ships.filter(s=>s.client===c.id&&live(s)&&s.pay?.st==='pagado'),s=>s.price)/10);
const balance=c=>sum(S.ships.filter(s=>s.client===c.id&&live(s)&&s.pay?.st!=='pagado'),s=>s.price);
const lastShip=c=>S.ships.filter(s=>s.client===c.id).reduce((a,s)=>Math.max(a,s.created),0);
const inactive=c=>{const l=lastShip(c);return!!l&&now()-l>30*D};
function sigSvg(seedStr){let h=7;for(const ch of seedStr)h=(h*31+ch.charCodeAt(0))>>>0;const r=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296;let d=`M10 ${40+r()*15}`;for(let x=10;x<280;x+=18)d+=` Q${(x+9).toFixed(0)} ${(10+r()*50).toFixed(1)} ${x+18} ${(25+r()*30).toFixed(1)}`;return`<svg viewBox="0 0 300 70" role="img" aria-label="Firma de quien recibió"><path d="${d}" stroke="var(--ink)" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`}

/* ================= CLIENTE ================= */
const ICO={box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>',send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>',user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-12 7l-6 2 2-5a8 8 0 1 1 16-4z"/></svg>'};
const ART=`<svg viewBox="0 0 460 300" aria-hidden="true"><defs><linearGradient id="gk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c99a63"/><stop offset="1" stop-color="#a87a45"/></linearGradient></defs>
<path d="M30 230 C130 150 190 270 290 170 S420 90 440 60" stroke="#3a4046" stroke-width="5" fill="none" stroke-dasharray="2 12" stroke-linecap="round"/>
<circle cx="30" cy="230" r="10" fill="#fff"/><circle cx="440" cy="60" r="14" fill="#e8251a"/><circle cx="440" cy="60" r="5" fill="#fff"/>
<ellipse cx="200" cy="268" rx="120" ry="14" fill="#000" opacity=".35"/>
<path d="M200 70 300 115v110l-100 45-100-45V115z" fill="url(#gk)"/><path d="M200 160 300 115v110l-100 45z" fill="#8f6436"/><path d="M100 115l100-45 100 45-100 45z" fill="#ddb582"/>
<path d="M150 92l100 45v40l-22 10v-40L128 102z" fill="#e8d3b5"/><rect x="214" y="200" width="60" height="34" rx="4" transform="skewY(-24)" fill="#fff" opacity=".92"/>
<g transform="translate(222 268) skewY(-24)"><rect x="0" y="-60" width="4" height="22" fill="#0b0c0d"/><rect x="7" y="-60" width="2" height="22" fill="#0b0c0d"/><rect x="12" y="-60" width="5" height="22" fill="#0b0c0d"/><rect x="20" y="-60" width="2" height="22" fill="#0b0c0d"/><rect x="25" y="-60" width="3" height="22" fill="#0b0c0d"/><rect x="31" y="-60" width="6" height="22" fill="#0b0c0d"/><rect x="40" y="-60" width="2" height="22" fill="#0b0c0d"/></g>
<g transform="translate(336 196)"><rect x="0" y="0" width="74" height="40" rx="6" fill="#fff"/><path d="M74 12h22l14 14v14H74z" fill="#d5dbe0"/><path d="M80 16h14l9 10H80z" fill="#0b0c0d"/><circle cx="20" cy="44" r="9" fill="#0b0c0d"/><circle cx="20" cy="44" r="3.5" fill="#d5dbe0"/><circle cx="92" cy="44" r="9" fill="#0b0c0d"/><circle cx="92" cy="44" r="3.5" fill="#d5dbe0"/><rect x="8" y="12" width="40" height="5" rx="2.5" fill="#e8251a"/></g></svg>`;
const sec=(inner,pad='20px')=>`<section class="cw" style="padding:${pad} max(16px,4vw) 32px;display:grid;gap:14px">${inner}</section>`;
const chero=(h,p)=>`<section class="chero" style="padding-bottom:28px"><div class="cw"><h1>${h}</h1>${p?`<p class="mut" style="margin-top:8px;font-size:17px">${p}</p>`:''}</div></section>`;
const carrierUrl=(c,g)=>CARR[c]?.url?CARR[c].url+(CARR[c].url.includes('=')?encodeURIComponent(g):''):'';

function viewCliente(){
  const c=cl(ui.me);
  if(ui.c==='track'&&ui.cship){const s=shp(ui.cship);if(s)return trackPage(s,!!c&&c.id===s.client);}
  if(ui.c==='multi'&&ui.multi)return multiPage();
  if(!c)return landing();
  const unread=S.msgs.filter(m=>m.to===c.id&&m.sent&&m.t>(c.seen||0)).length;
  const body=ui.c==='send'?cSend(c):ui.c==='account'?cAccount(c):ui.c==='avisos'?cAvisos(c):cHome(c);
  return body+`<nav class="cnav" aria-label="Menú cliente">${[['home','Mis envíos','box'],['send','Enviar','send'],['avisos','Avisos','chat'],['account','Mi cuenta','user']].map(([k,l,i])=>`<button data-act="cgo" data-k="${k}"${ui.c===k?' aria-current="page"':''}>${ICO[i]}${l}${k==='avisos'&&unread&&ui.c!=='avisos'?`<span class="count">${unread}</span>`:''}</button>`).join('')}</nav>`;
}
function landing(){
  const z=SIZES.find(x=>x[0]===qf.size),qr=rates(qf.dest,billable(z[2],...z[3]),ctxFor(null)),qe=qr.filter(x=>x.exp);
  const ex=S.ships.find(s=>s.client==='P001'&&s.st===3)||S.ships[0];
  return`<section class="chero"><div class="cw cgrid"><div>
   <h1>¿Dónde está mi paquete?</h1><p class="mut" style="margin-top:12px;font-size:17px;max-width:52ch">Escribe tu número de guía. Rastreamos DHL, FedEx, UPS, Estafeta, Redpack, Paquetexpress y envíos internacionales en un solo lugar. Puedes pegar varias guías a la vez.</p>
   <form class="trackbox" id="ftrack"><input id="tg" aria-label="Número de guía" placeholder="Número de guía" autocomplete="off"><button>Rastrear</button></form>
   <div class="detect" id="tdet">Prueba con la guía de ejemplo: <button type="button" class="link" style="color:#fff" data-act="tryguia">${esc(ex.guia)}</button></div>
   ${S.recent.length?`<div class="row" style="margin-top:6px"><span class="small mut">Recientes:</span>${S.recent.slice(0,4).map(g=>`<button class="ghost sm" style="color:#fff;border-color:#3a4046" data-act="trackg" data-g="${esc(g)}">${esc(g.length>14?g.slice(0,6)+'…'+g.slice(-4):g)}</button>`).join('')}</div>`:''}
  </div><div class="art">${ART}</div></div></section>
  ${sec(`<div class="card"><p class="small mut" style="margin-bottom:10px">Trabajamos con</p><div class="carrow">${CN.map(ltile).join('')}<span class="ltile"><span class="wm" style="color:var(--mut);font-size:15px">+ Internacionales</span></span></div></div>
  <div class="g2">
   <form class="card grid" id="flogin"><div><h2>Entra a tu cuenta</h2><p class="mut small" style="margin-top:6px">Con el código y PIN que te mandamos por WhatsApp ves todos tus envíos juntos.</p></div>
    <div class="fg"><label>Código de cliente<input id="lc" autocomplete="username" placeholder="P001" value="P001"></label><label>PIN<input id="lp" type="password" inputmode="numeric" autocomplete="current-password" placeholder="4 dígitos"></label></div>
    <button class="wide">Entrar</button><p class="note">Demo: código P001, PIN ${esc(cl('P001').pin)}. ¿Olvidaste tu PIN? Escríbenos al ${esc(S.biz.wa)}.</p></form>
   <div class="card grid"><h2>Cotiza sin cuenta</h2><div class="sizes">${SIZES.map(([k,l])=>`<button type="button" class="size" data-act="qsize" data-k="${k}" aria-pressed="${qf.size===k}">${boxIco(k)}${l}</button>`).join('')}</div>
    <label>¿A dónde?<select id="qdest">${opts(CITIES.map(x=>x.label),qf.dest)}</select></label>
    ${qr.length?`<div class="row sp"><span>Desde <b style="font:800 28px 'Inter Tight'">${money(qr[0].price)}</b></span><span class="small mut">${qe.length?`Express desde ${money(Math.min(...qe.map(x=>x.price)))} · `:''}${qr.length} opciones</span></div>`:''}
    <p class="note">Precio estimado con IVA. Lo confirmamos al pesar en tienda.</p></div></div>
  <div class="g2"><div class="card grid"><h2>Visítanos</h2><div class="kv"><div><span>Horario</span><b>${esc(S.biz.hours)}</b></div><div><span>Dirección</span><b>${esc(S.biz.addr)}</b></div><div><span>WhatsApp</span><b>${esc(S.biz.wa)}</b></div><div><span>Correo</span><b>${esc(S.biz.email)}</b></div></div>
    <a href="${esc(wa(S.biz.wa,'Hola, quiero enviar un paquete'))}" target="_blank" rel="noopener"><button class="wide" tabindex="-1">Escríbenos por WhatsApp</button></a></div>
   <div class="card faq"><h2 style="margin-bottom:6px">Preguntas frecuentes</h2>${FAQ.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a==='HOURS'?S.biz.hours+'. '+S.biz.addr:a)}</p></details>`).join('')}</div></div>
  <div class="card grid"><h3>Tenlo a la mano en tu celular</h3><p class="small mut">En iPhone: toca Compartir y luego "Agregar a pantalla de inicio". En Android: menú ⋮ y "Instalar app". Queda como una app, sin descargar nada.</p></div>`,'28px')}`;
}
function multiPage(){
  const rows=ui.multi.map(g=>({g,s:S.ships.find(x=>x.guia===g)}));
  return chero(`Rastreo de ${rows.length} guías`,`${rows.filter(r=>r.s).length} encontradas`)+sec(`<button class="ghost sm" style="justify-self:start" data-act="cback">← Volver</button>${rows.map(({g,s})=>s?shipCard(s):`<div class="card"><div class="row sp"><span class="mono">${esc(g)}</span><span class="pill">No encontrada${detect(g)?' · parece '+esc(detect(g)):''}</span></div>${detect(g)&&carrierUrl(detect(g),g)?`<p class="small" style="margin-top:8px"><a href="${esc(carrierUrl(detect(g),g))}" target="_blank" rel="noopener">Buscar en la página de ${esc(detect(g))}</a></p>`:''}</div>`).join('')}`);
}
function shipCard(s){
  return`<button class="card ship${s.exc?' bad':''}" data-act="ctrack" data-id="${s.id}">
   <div class="row sp"><div class="row">${cb(s.carrier)}${pill(s)}</div><span class="xs mut mono">${esc(s.guia)}</span></div>
   <div><div class="eta">${esc(cap(etaLine(s)))}</div><div class="mut">A ${esc(s.dest)} · ${esc(s.to)}</div></div>
   ${prog(s)}
   <div class="small">${esc(s.ev[0].txt)} <span class="mut">· ${fdt(s.ev[0].t)}</span></div></button>`;
}
function cHome(c){
  const q=ui.cq.toLowerCase(),mine=S.ships.filter(s=>s.client===c.id&&live(s));
  const act=mine.filter(active).sort((a,b)=>!!b.exc-!!a.exc||b.st-a.st),done=mine.filter(s=>s.st===4).sort((a,b)=>b.created-a.created);
  const hoy=act.filter(s=>s.st===3),bad=act.filter(s=>s.exc).length,pts=points(c);
  const show=(ui.cflt==='entregados'?done:ui.cflt==='todos'?[...act,...done]:act).filter(s=>!q||[s.guia,s.dest,s.to,s.carrier,s.content].join(' ').toLowerCase().includes(q));
  const pend=S.reqs.filter(r=>r.client===c.id&&r.st==='pendiente'),bal=balance(c);
  return`<section class="chero" style="padding-bottom:28px"><div class="cw"><div class="row sp"><span class="mut small">${esc(c.id)} · ${esc(c.name)}</span><button class="ghost sm" style="color:#fff;border-color:#3a4046" data-act="logout">Salir</button></div>
   <h1 style="margin-top:10px">Hola, ${esc(c.name.split(' ')[0])}</h1>
   <p class="mut" style="margin-top:8px;font-size:17px">${act.length} envío${act.length===1?'':'s'} en camino${hoy.length?` · ${hoy.length} llega hoy`:''}${bad?` · ${bad} con incidencia`:''}</p>
   ${c.wa?'':`<div class="row" style="margin-top:14px"><button class="red" data-act="cwa">Activar avisos por WhatsApp</button></div>`}</div></section>
  ${sec(`${hoy.length?`<div class="banner"><span><b>¡Hoy llega!</b> ${hoy.map(s=>esc(city(s.dest).n)).join(', ')} · entre 9 am y 7 pm</span><button class="sm" data-act="ctrack" data-id="${hoy[0].id}">Ver</button></div>`:''}
   ${bal&&!c.credit.on?`<div class="alert">Tienes un saldo pendiente de <b>${money(bal)}</b>. Puedes pagarlo en tienda o por transferencia.</div>`:''}
   ${pend.length?`<div class="card"><h3>Pre-registros</h3>${pend.map(r=>`<div class="li"><span class="dot"></span><div><b>Folio ${esc(r.id)}</b> · ${esc(SIZES.find(x=>x[0]===r.size)?.[1])} a ${esc(r.dest)}<div class="small mut">${r.pickup?'Recolección a domicilio, te confirmamos hora':'Llévalo a la tienda y di tu folio'}</div></div><span class="pill hl">Pendiente</span></div>`).join('')}</div>`:''}
   <div class="row sp"><div class="chips" role="group" aria-label="Filtro">${[['activos','En camino',act.length],['entregados','Entregados',done.length],['todos','Todos',act.length+done.length]].map(([k,l,n])=>`<button data-act="cflt" data-k="${k}" aria-pressed="${ui.cflt===k}">${l} <span class="n">${n}</span></button>`).join('')}</div>
    <input id="cq" type="search" placeholder="Buscar guía o destino" aria-label="Buscar en mis envíos" value="${esc(ui.cq)}" style="width:auto;flex:1 1 200px;max-width:320px"></div>
   ${show.length?`<div class="g2">${show.map(shipCard).join('')}</div>`:'<div class="card empty">Nada por aquí. ¿Mandamos algo? <button class="link" data-act="cgo" data-k="send">Cotiza tu envío</button></div>'}
   <div class="g2"><div class="loyal"><div class="row sp"><b style="font:800 22px 'Inter Tight'">${pts} puntos</b><span class="small mut">1 punto por cada $10</span></div><div class="tr"><div style="width:${pts%500/5}%"></div></div><p class="small mut">${500-pts%500} puntos para tu próximo descuento de $50${Math.floor(pts/500)?` · tienes ${Math.floor(pts/500)} descuento${Math.floor(pts/500)>1?'s':''} disponible${Math.floor(pts/500)>1?'s':''}`:''}</p></div>
    <div class="card grid"><h3>Recomienda y gana</h3><p class="small mut">Tu amigo recibe 10% en su primer envío y tú 100 puntos.</p><div class="row"><span class="mono b" style="font-size:18px">REF-${esc(c.id)}</span><button class="ghost sm" data-act="copy" data-t="${esc(`Manda tus paquetes con ${S.biz.name} y usa mi código REF-${c.id} para 10% de descuento en tu primer envío. ${S.biz.domain}`)}">Copiar invitación</button></div></div></div>`)}`;
}
function routeSvg(s){
  const ct=city(s.dest),x=[40,300,560],px=40+Math.min(s.st,4)/4*520;
  const lab=[S.biz.city.split(',')[0],ct.i?'Aduana':'Centro de distribución',ct.n];
  return`<svg viewBox="0 0 600 110" role="img" aria-label="Ruta de ${esc(lab[0])} a ${esc(lab[2])}">
   <line x1="40" y1="44" x2="560" y2="44" stroke="var(--line)" stroke-width="6" stroke-linecap="round"/>
   <line x1="40" y1="44" x2="${px}" y2="44" stroke="${s.exc?'var(--red)':'var(--ink)'}" stroke-width="6" stroke-linecap="round"/>
   ${x.map((v,i)=>`<circle cx="${v}" cy="44" r="9" fill="${v<=px?(s.exc?'var(--red)':'var(--ink)'):'var(--card)'}" stroke="${v<=px?(s.exc?'var(--red)':'var(--ink)'):'var(--line)'}" stroke-width="3"/><text x="${v}" y="86" text-anchor="${i===0?'start':i===2?'end':'middle'}" font-size="17" fill="var(--mut)" font-family="Inter,sans-serif" ${i===0?'dx="-12"':i===2?'dx="12"':''}>${esc(lab[i])}</text>`).join('')}
   ${s.st<4?`<g transform="translate(${Math.min(Math.max(px-26,30),520)} 6)"><rect width="34" height="20" rx="3" fill="${s.exc?'var(--red)':'var(--ink)'}"/><path d="M34 6h9l7 7v7H34z" fill="${s.exc?'var(--red)':'var(--ink)'}"/><circle cx="9" cy="22" r="4.5" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><circle cx="41" cy="22" r="4.5" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/></g>`:`<g transform="translate(548 14)"><circle cx="12" cy="12" r="13" fill="var(--ink)"/><path d="M6 12l4 4 8-8" stroke="var(--card)" stroke-width="3" fill="none"/></g>`}
  </svg>`;
}
const carrierLink=s=>carrierUrl(s.carrier,s.guia)?`<a href="${esc(carrierUrl(s.carrier,s.guia))}" target="_blank" rel="noopener">Ver en la página de ${esc(s.carrier)}</a>`:'';
function trackPage(s,own){
  const c=cl(s.client),link=S.biz.domain+'/r/'+s.guia,dayOpts=[1,2,3].map(n=>addBiz(now(),n));
  const excBox=s.exc?`<div class="alert grid"><div><b>¿Qué sigue?</b><p style="margin-top:4px">${esc(EXCNEXT[s.exc])}</p></div>
    ${own&&s.exc==='direccion'?`<form id="faddr" class="grid" data-id="${s.id}"><label>Dirección completa<input id="fa1" value="${esc(s.addr)}"></label><div class="fg"><label>Código postal<input id="fa2" inputmode="numeric" value="${esc(s.cp)}"></label><label>Referencias<input id="fa3" placeholder="Portón negro, entre calles…"></label></div><button class="red">Enviar dirección corregida</button></form>`:''}
    ${own&&s.exc==='ausente'?`<div class="row"><span class="small">Reprogramar para:</span>${dayOpts.map(t=>`<button class="sm" data-act="resched" data-id="${s.id}" data-t="${t}">${esc(cap(relDay(t)))}</button>`).join('')}</div>`:''}
    <a href="${esc(wa(S.biz.wa,`Hola, mi envío ${s.guia} dice "${EXC[s.exc]}". ¿Me ayudan?`))}" target="_blank" rel="noopener">Resolver por WhatsApp</a></div>`:'';
  return`<section class="thero${s.exc?' bad':''}"><div class="cw">
   <button class="ghost sm" style="color:#fff;border-color:rgba(255,255,255,.3)" data-act="cback">← ${own?'Mis envíos':'Volver'}</button>
   <div class="row" style="margin-top:18px">${cb(s.carrier)}<span class="mono small" style="color:#cfd5da">${esc(s.guia)}</span><button class="ghost sm" style="color:#fff;border-color:rgba(255,255,255,.3)" data-act="copy" data-t="${esc(s.guia)}">Copiar guía</button></div>
   <h1 style="margin-top:12px">${esc(heroTitle(s))}</h1>
   <p style="font-size:19px;margin-top:8px;font-weight:600">${esc(cap(etaLine(s)))}</p>
   <p style="margin-top:4px;opacity:.8" class="small">${s.st<4?`${dur(now()-s.created)} en camino`:`Tardó ${dur((s.pod?.t||now())-s.created)}`}</p>
   <div style="margin-top:20px;max-width:760px">${prog(s)}${steps(s)}</div></div></section>
  ${sec(`<div class="g21"><div class="grid">${excBox}
    <div class="card route">${routeSvg(s)}</div>
    ${s.st===4?`<div class="card grid"><div class="row sp"><h3>Comprobante de entrega</h3><span class="pill ok">Entregado</span></div><div class="kv"><div><span>Recibió</span><b>${esc(s.pod?.by)}</b></div><div><span>Fecha y hora</span><b>${fdt(s.pod?.t||s.ev[0].t)}</b></div></div><div class="sig">${sigSvg(s.guia)}</div>
      ${own?`<hr class="hr" style="margin:4px 0"><div><b>¿Cómo te atendimos?</b><div class="stars" role="group" aria-label="Calificación" style="margin-top:6px">${[1,2,3,4,5].map(n=>`<button aria-label="${n} estrellas" class="${n<=s.rating?'on':''}" data-act="rate" data-id="${s.id}" data-n="${n}">★</button>`).join('')}</div>
      ${s.rating?`<form id="fcom" data-id="${s.id}" class="grid" style="margin-top:8px"><label>Cuéntanos más (opcional)<input id="ccom" value="${esc(s.comment)}" placeholder="¿Qué podemos mejorar?"></label><button class="ghost sm" style="justify-self:start">Enviar comentario</button></form>`:''}</div>
      <div class="row"><button class="red" data-act="repeat" data-id="${s.id}">Repetir este envío</button>${s.inv?`<span class="pill">Factura ${esc(s.inv)}</span>`:`<button class="ghost" data-act="askinv" data-id="${s.id}">Pedir factura</button>`}</div>`:''}</div>`:''}
    <div class="card"><h3 style="margin-bottom:16px">Historial</h3><ul class="tl">${s.ev.map(e=>`<li class="${e.bad?'bad':''}"><b>${esc(e.txt)}</b><div class="small mut">${fdt(e.t)}</div></li>`).join('')}</ul></div></div>
   <div class="grid">
    <div class="card grid"><h3>Detalles del envío</h3><div class="kv">
     <div><span>Paquetería</span><b>${esc(s.carrier)} ${esc(s.svc)}</b></div><div><span>Destino</span><b>${esc(s.dest)}</b></div>
     <div><span>Para</span><b>${esc(s.to)}</b></div><div><span>Contenido</span><b>${esc(s.content)} · ${esc(s.kg)} kg${s.pieces>1?` · ${s.pieces} bultos`:''}</b></div>
     <div><span>Enviado</span><b>${fd(s.created)}</b></div><div><span>Folio</span><b>${esc(s.id)}</b></div>
     ${s.ins?`<div><span>Seguro</span><b>Asegurado por ${money(s.value)}</b></div>`:''}</div>
     <p class="small">${carrierLink(s)}</p></div>
    <div class="card grid"><h3>Compartir</h3><button class="ghost" data-act="copy" data-t="${esc(link)}">Copiar link de rastreo</button>
     <a href="${esc(wa(s.phone||'',`Hola ${s.to.split(' ')[0]}, te mandé un paquete por ${s.carrier}. Llega ${relDay(s.eta)}. Síguelo aquí: ${link}`))}" target="_blank" rel="noopener"><button class="ghost wide" tabindex="-1">Avisar a ${esc(s.to.split(' ')[0])} por WhatsApp</button></a></div>
    ${own&&c?`<div class="card grid"><h3>Avisos por WhatsApp</h3><p class="small mut">${c.wa?`Te avisamos al ${esc(c.phone)} cada vez que cambie algo.`:'Actívalos y te avisamos cuando se recolecte, salga a reparto o se entregue.'}</p><button class="${c.wa?'ghost':'red'}" data-act="cwa">${c.wa?'Avisos activados ✓':'Activar avisos'}</button></div>`:''}
    <div class="card grid"><h3>¿Necesitas ayuda?</h3><p class="small mut">Escríbenos y te respondemos en minutos. ${esc(S.biz.wa)}</p><a href="${esc(wa(S.biz.wa,`Hola, tengo una duda sobre mi guía ${s.guia}`))}" target="_blank" rel="noopener"><button class="wide" tabindex="-1">Escribir por WhatsApp</button></a></div>
   </div></div>`)}`;
}
function cSend(c){
  const sz=SIZES.find(x=>x[0]===cf.size),kg=+cf.kg||sz[2],r=rates(cf.dest,billable(kg,...sz[3]),ctxFor(c.id));
  const best=[r.find(x=>x.rec),r.find(x=>x.cheap),r.find(x=>x.fast)].filter((x,i,a)=>x&&a.indexOf(x)===i);
  if(!cf.rate||!best.some(x=>x.c+'|'+x.sv===cf.rate))cf.rate=best[0]?best[0].c+'|'+best[0].sv:null;
  const ins=cf.ins?Math.max(50,Math.round((+cf.value||0)*0.02)):0,sel=best.find(x=>x.c+'|'+x.sv===cf.rate),tot=sel?sel.price+ins:0;
  const warn=PROHIB.find(w=>cf.note.toLowerCase().includes(w));
  return chero('Manda un paquete','Cotiza aquí, pre-regístralo y en tienda solo lo entregas. Sin filas.')+sec(`<form class="g21" id="fcsend"><div class="card grid">
   <h3>¿Qué tamaño tiene?</h3><div class="sizes">${SIZES.map(([k,l,,d,t])=>`<button type="button" class="size" data-act="csize" data-k="${k}" aria-pressed="${cf.size===k}">${boxIco(k)}${l}<span>${t}</span></button>`).join('')}</div>
   ${c.book.length?`<label>Enviar a un contacto guardado<select id="cbook">${opts([['','Elige…'],...c.book.map((b,i)=>[i,b.name+' · '+b.dest])],cf.book)}</select></label>`:''}
   <div class="fg"><label>¿A dónde va?<select id="cdest">${opts(CITIES.map(x=>x.label),cf.dest)}</select></label><label>Peso aproximado (kg)<input id="ckg" inputmode="decimal" placeholder="${sz[2]}" value="${esc(cf.kg)}"></label></div>
   <label>¿Qué contiene?<input id="cnote" placeholder="Ej. 2 cajas de ropa" value="${esc(cf.note)}"></label>
   ${warn?`<div class="warn">"${esc(warn)}" puede tener restricciones de envío. Pregúntanos antes de traerlo.</div>`:''}
   <div class="fg"><label>Valor de lo que envías ($)<input id="cval" inputmode="decimal" value="${esc(cf.value)}" placeholder="Opcional"></label><label class="chk" style="align-self:end"><input type="checkbox" id="cins"${cf.ins?' checked':''}>Asegurarlo (2%, mín. $50)</label></div>
   <label class="chk"><input type="checkbox" id="cpick"${cf.pickup?' checked':''}>Quiero que lo recojan en mi domicilio</label></div>
   <div class="card grid"><h3>Tus mejores opciones</h3>${c.disc?`<p class="small"><span class="pill hl">Tu descuento de cliente: ${c.disc}%</span></p>`:''}<div class="rates">${best.map(x=>`<label class="rate"><input type="radio" name="crate" value="${esc(x.c+'|'+x.sv)}"${cf.rate===x.c+'|'+x.sv?' checked':''}><span><b>${esc(x.c)} ${esc(x.sv)}</b><br><span class="small mut">Llega ${esc(relDay(addBiz(now(),x.days)))}</span><br>${x.rec?'<span class="pill hl">Recomendada</span> ':''}${x.cheap?'<span class="pill">Más barata</span> ':''}${x.fast?'<span class="pill">Más rápida</span>':''}</span><span class="pr">${x.price<x.list?`<s class="xs mut">${money(x.list)}</s>`:''}<b>${money(x.price)}</b></span></label>`).join('')}</div>
   ${sel?`<div class="kv" style="border-top:1px solid var(--line);padding-top:12px"><div><span>Subtotal</span><b>${money(tot/1.16)}</b></div><div><span>IVA 16%</span><b>${money(tot-tot/1.16)}</b></div>${ins?`<div><span>Seguro</span><b>${money(ins)}</b></div>`:''}<div><span>Total</span><b style="font-size:22px">${money(tot)}</b></div></div>`:''}
   <button class="red wide">Pre-registrar envío</button><p class="note">Precio estimado. Lo confirmamos al pesar el paquete en tienda.</p></div></form>`);
}
function boxIco(k){const s={sobre:'<rect x="6" y="12" width="32" height="22" rx="2" fill="var(--soft)" stroke="currentColor" stroke-width="2"/><path d="M6 14l16 11 16-11" stroke="currentColor" stroke-width="2" fill="none"/>',chica:'<path d="M22 14l10 5v12l-10 5-10-5V19z" fill="var(--soft)" stroke="currentColor" stroke-width="2"/>',mediana:'<path d="M22 9l14 7v15l-14 7-14-7V16z" fill="var(--soft)" stroke="currentColor" stroke-width="2"/>',grande:'<path d="M22 4l19 9v20l-19 9-19-9V13z" fill="var(--soft)" stroke="currentColor" stroke-width="2"/>'}[k];return`<svg viewBox="0 0 44 44" aria-hidden="true">${s}</svg>`}
function cAvisos(c){
  const L=S.msgs.filter(m=>m.to===c.id&&(m.sent||m.queued));
  return chero('Mis avisos',c.wa?`Llegan a tu WhatsApp ${esc(c.phone)}`:'Tienes los avisos apagados')+sec(`<div class="card"><div class="chat" style="max-height:none">${L.map(m=>`<div class="bub" style="justify-self:start;border-radius:12px 12px 12px 2px">${esc(m.txt)}<div class="tm">${fdt(m.t)}${m.queued?' · en cola':''}</div>${m.ship?`<button class="link xs" data-act="ctrack" data-id="${esc(m.ship)}">Ver envío</button>`:''}</div>`).join('')||'<p class="empty">Aún no tienes avisos.</p>'}</div></div>`);
}
function cAccount(c){
  const mine=S.ships.filter(s=>s.client===c.id),dests=[...new Set(mine.map(s=>s.dest))];
  return chero('Mi cuenta',`${esc(c.id)} · cliente desde ${new Date(c.created).toLocaleDateString('es-MX',{month:'long',year:'numeric'})}`)+sec(`<div class="g2">
   <form class="card grid" id="facc"><h3>Datos</h3><label>Nombre<input id="acn" value="${esc(c.name)}"></label><label>WhatsApp<input id="acp" inputmode="tel" value="${esc(c.phone)}"></label><label>Correo<input id="acm" type="email" value="${esc(c.email)}"></label>
    <label class="chk"><input type="checkbox" id="acwa"${c.wa?' checked':''}>Recibir avisos de mis envíos por WhatsApp</label><button>Guardar</button></form>
   <form class="card grid" id="ffis"><h3>Datos para factura</h3><div class="fg"><label>RFC<input id="frfc" value="${esc(c.rfc)}" maxlength="13" style="text-transform:uppercase"></label><label>C.P. fiscal<input id="fcp" inputmode="numeric" maxlength="5" value="${esc(c.cpf)}"></label></div>
    <label>Razón social<input id="frz" value="${esc(c.razon)}"></label><label>Régimen fiscal<select id="frg">${opts([['','Elige…'],...REGIMEN],c.regimen)}</select></label><button class="ghost">Guardar datos fiscales</button></form>
   <div class="card grid"><h3>Contactos guardados</h3>${c.book.map((b,i)=>`<div class="addr"><div><b>${esc(b.name)}</b><div class="small mut">${esc(b.dest)} · ${esc(b.addr)}</div></div><button class="ghost sm" data-act="bookdel" data-i="${i}" aria-label="Borrar ${esc(b.name)}">Borrar</button></div>`).join('')||'<p class="small mut">Aún no tienes contactos.</p>'}
    <form id="fbook" class="grid"><div class="fg"><label>Nombre<input id="bkn"></label><label>WhatsApp<input id="bkp" inputmode="tel"></label></div><div class="fg"><label>Ciudad<select id="bkd">${opts(CITIES.map(x=>x.label))}</select></label><label>C.P.<input id="bkc" inputmode="numeric" maxlength="5"></label></div><label>Dirección<input id="bka"></label><button class="ghost">Agregar contacto</button></form></div>
   <div class="card grid"><h3>Seguridad</h3><form id="fpin" class="grid"><div class="fg"><label>PIN actual<input id="pin0" type="password" inputmode="numeric" maxlength="4"></label><label>PIN nuevo<input id="pin1" type="password" inputmode="numeric" maxlength="4"></label></div><button class="ghost">Cambiar PIN</button></form>
    <h4 style="margin-top:6px">Destinos frecuentes</h4><div class="row">${dests.slice(0,8).map(d=>`<span class="tag">${esc(d)}</span>`).join('')}</div>
    <button class="ghost" data-act="logout">Cerrar sesión</button></div></div>`);
}

/* ================= PANEL ================= */
const NAV=[['inicio','Inicio'],['mostrador','Mostrador'],['envios','Envíos'],['nuevo','Nuevo envío'],['recolecciones','Recolecciones'],['clientes','Clientes'],['caja','Caja'],['facturas','Facturas'],['avisos','Avisos WhatsApp'],['reportes','Reportes',1],['tarifas','Tarifas',1],['ajustes','Configuración',1]];
function navCount(k){if(k==='inicio')return S.ships.filter(s=>s.exc&&active(s)).length;if(k==='nuevo')return S.reqs.filter(r=>r.st==='pendiente').length;if(k==='recolecciones')return S.ships.filter(s=>s.st===0&&live(s)).length;if(k==='caja')return S.ships.filter(s=>live(s)&&s.pay?.st==='pendiente').length;if(k==='facturas')return S.invs.filter(f=>f.st==='solicitada').length;return 0}
function lockScreen(){
  return`<div class="lock"><div class="card grid" style="text-align:center"><h2>Entra a tu panel</h2><p class="small mut">Escribe tu PIN de 4 dígitos</p>
   <div class="pindots" aria-label="${ui.pin.length} de 4 dígitos">${[0,1,2,3].map(i=>`<i class="${i<ui.pin.length?'on':''}"></i>`).join('')}</div>
   <div class="pinpad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-act="pin" data-k="${k}" aria-label="${k==='⌫'?'Borrar':k}">${k}</button>`).join('')}</div>
   <p class="note">Demo: Rafael (dueño) 1234 · Mostrador 2580. También puedes teclear el PIN.</p></div></div>`;
}
function viewPanel(){
  if(!me())return lockScreen();
  const V={inicio:pInicio,mostrador:pMostrador,envios:pEnvios,nuevo:pNuevo,recolecciones:pRecol,clientes:pClientes,caja:pCaja,facturas:pFacturas,avisos:pAvisos,reportes:pReportes,tarifas:pTarifas,ajustes:pAjustes};
  if(NAV.find(n=>n[0]===ui.tab)?.[2]&&!owner())ui.tab='inicio';
  return`<div class="shell"><nav class="side" aria-label="Menú del negocio">${NAV.filter(n=>!n[2]||owner()).map(([k,l])=>{const n=navCount(k);return`<button data-act="tab" data-k="${k}"${ui.tab===k?' aria-current="page"':''}>${l}${n?`<span class="count">${n}</span>`:''}</button>`}).join('')}
  <div class="sfoot"><b style="color:var(--ink)">${esc(me().name)}</b> · ${esc(me().role)}<br><button class="link" data-act="lock">Cerrar sesión</button><br><span>Atajos: <kbd>Ctrl K</kbd> <kbd>N</kbd> <kbd>?</kbd></span></div></nav>
  <div class="pmain">${(V[ui.tab]||pInicio)()}</div></div>${ui.tab!=='nuevo'?'<button class="red fab" data-act="tab" data-k="nuevo">+ Nuevo envío</button>':''}`;
}
function greet(){const h=new Date().getHours();return h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches'}
function nextPickup(){const n=new Date();let best=null;for(const c of CN){if(!S.carriers[c].on)continue;const[hh,mm]=String(S.carriers[c].pick).split(':').map(Number);if(isNaN(hh))continue;const t=new Date(n);t.setHours(hh,mm||0,0,0);const p=S.ships.filter(s=>s.st===0&&s.carrier===c&&live(s)).length;if(t>n&&p&&(!best||t<best.t))best={c,t:t.getTime(),p}}return best}
const delta=(a,b)=>b===a?'':`<span class="delta" style="color:${a>b?'inherit':'var(--red)'}">${a>b?'▲':'▼'} ${Math.abs(a-b)} vs ayer</span>`;
function pInicio(){
  const t0=TODAY(),L=S.ships.filter(live),act=L.filter(active),hoy=L.filter(s=>s.created>=t0),ayer=L.filter(s=>s.created>=t0-D&&s.created<t0-D+(now()-t0)),att=act.filter(s=>s.exc),lt=act.filter(late);
  const m0=new Date();m0.setDate(1);m0.setHours(0,0,0,0);const mes=L.filter(s=>s.created>=m0.getTime());
  const venta=sum(mes,s=>s.price),gan=sum(mes,s=>s.price-s.cost);
  const pend=L.filter(s=>s.st===0),np=nextPickup(),cob=L.filter(s=>s.pay?.st==='pendiente'),prq=S.reqs.filter(r=>r.st==='pendiente'),fs=S.invs.filter(f=>f.st==='solicitada');
  const days=[...Array(14)].map((_,i)=>t0-(13-i)*D);
  const byDay=days.map(d=>{const o={};L.filter(s=>s.created>=d&&s.created<d+D).forEach(s=>o[s.carrier]=(o[s.carrier]||0)+1);return o});
  const tot=o=>Object.values(o).reduce((a,b)=>a+b,0),mx=Math.max(4,...byDay.map(tot));
  const perf=CN.map(c=>{const all=L.filter(s=>s.carrier===c),bad=all.filter(s=>s.ev.some(e=>e.bad));return{c,n:all.length,ot:all.length?Math.round((1-bad.length/all.length)*100):0}}).filter(x=>x.n).sort((a,b)=>b.n-a.n);
  const pl=(n,a,b)=>n+' '+(n===1?a:b);
  const tasks=[[`Entregar ${pl(pend.length,'paquete','paquetes')} a las paqueterías`,'Paquetes entregados a las paqueterías',!pend.length,'tab','recolecciones'],[`Resolver ${pl(att.length,'incidencia','incidencias')}`,'Incidencias resueltas',!att.length,'flt','atencion'],[`Procesar ${pl(prq.length,'pre-registro','pre-registros')}`,'Pre-registros procesados',!prq.length,'tab','nuevo'],[`Cobrar ${pl(cob.length,'envío pendiente','envíos pendientes')}`,'Todo cobrado',!cob.length,'tab','caja'],[`Emitir ${pl(fs.length,'factura','facturas')}`,'Facturas al día',!fs.length,'tab','facturas'],['Hacer corte de caja','Corte de caja hecho',S.cuts.some(c=>c.t>=t0),'tab','caja']];
  return`<div class="phead"><div><h1>${greet()}, ${esc(me().name)}</h1><p>${cap(new Date().toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'}))} · rastreo actualizado hace ${dur(now()-S.lastSync)}${np?` · <b style="color:var(--ink)">${np.c} pasa a las ${fhr(np.t)}</b> por ${np.p} paq.`:''}</p></div>
   <div class="row"><button class="ghost" data-act="sync">Actualizar rastreo</button><button class="red" data-act="tab" data-k="nuevo">Nuevo envío</button></div></div>
  <div class="kpis">
   <button class="kpi" data-act="flt" data-f="hoy"><b>${hoy.length}</b><span class="small mut">Envíos de hoy${delta(hoy.length,ayer.length)}</span></button>
   <button class="kpi" data-act="flt" data-f="activos"><b>${act.length}</b><span class="small mut">En camino</span></button>
   <button class="kpi${att.length?' hot':''}" data-act="flt" data-f="atencion"><b>${att.length}</b><span class="small mut">Requieren atención</span></button>
   <button class="kpi" data-act="flt" data-f="atrasados"><b>${lt.length}</b><span class="small mut">Atrasados</span></button>
   ${owner()?`<button class="kpi" data-act="tab" data-k="reportes"><b>${money(venta)}</b><span class="small mut">Ventas del mes</span></button>
   <button class="kpi dark" data-act="tab" data-k="reportes"><b>${money(gan)}</b><span class="small mut">Ganancia del mes · ${venta?Math.round(gan/venta*100):0}%</span></button>`:`<button class="kpi" data-act="tab" data-k="caja"><b>${cob.length}</b><span class="small mut">Por cobrar</span></button>`}</div>
  <div class="g21"><div class="card"><div class="row sp"><h2>Requieren atención</h2><span class="mut small">${att.length} ${att.length===1?'incidencia':'incidencias'}</span></div>
    ${att.length?att.map(s=>`<div class="li"><span class="dot bad"></span><div><b>${esc(EXC[s.exc])}</b> · ${esc(cl(s.client)?.name)}<div class="small mut">${esc(s.carrier)} ${esc(s.guia)} → ${esc(s.dest)}</div></div><div class="row"><button class="ghost sm" data-act="ship" data-id="${s.id}">Ver</button><button class="sm" data-act="resolve" data-id="${s.id}">Resolver</button></div></div>`).join(''):'<p class="empty">Todo en orden. Ningún envío con problemas.</p>'}
    ${prq.length?`<h3 style="margin-top:18px">Pre-registros de clientes</h3>${prq.map(reqRow).join('')}`:''}</div>
   <div class="card"><h2>Pendientes de hoy</h2><div style="margin-top:8px">${tasks.map(([t,dn,d,act2,k])=>`<div class="task${d?' done':''}"><span class="ck">${d?'✓':''}</span><b>${esc(d?dn:t)}</b>${d?'':`<button class="ghost sm" data-act="${act2}" data-k="${k}" data-f="${act2==='flt'?k:''}">Ir</button>`}</div>`).join('')}</div></div></div>
  <div class="g21"><div class="card"><div class="row sp"><h2>Envíos por día</h2><span class="mut small">Últimos 14 días</span></div>
    <div class="cols">${byDay.map(o=>`<div class="col" style="height:${tot(o)/mx*100}%" title="${esc(Object.entries(o).map(([k,v])=>k+': '+v).join(', '))}">${CN.filter(c=>o[c]).map(c=>`<div style="background:${CARR[c].c};height:${o[c]/tot(o)*100}%"></div>`).join('')}</div>`).join('')}</div>
    <div class="colx">${days.map(d=>`<span>${new Date(d).getDate()}</span>`).join('')}</div>
    <div class="legend">${CN.map(c=>`<span><i style="background:${CARR[c].c}"></i>${c}</span>`).join('')}</div></div>
   <div class="card"><div class="row sp"><h2>Recolección de hoy</h2><button class="link" data-act="tab" data-k="recolecciones">Ver todo</button></div>
    ${CN.filter(c=>S.carriers[c].on).map(c=>{const n=pend.filter(s=>s.carrier===c).length;return`<div class="li"><span class="dot" style="background:${CARR[c].c}"></span><div><b>${c}</b><div class="small mut">Pasa aprox. ${esc(S.carriers[c].pick)}</div></div><b>${n?n+' paq.':'<span class="mut">—</span>'}</b></div>`}).join('')}
    <h3 style="margin-top:16px">Envíos sin incidencia</h3>${perf.map(p=>`<div class="hbar${p.ot<85?' top':''}"><b>${p.c}</b><div class="tr"><div style="width:${p.ot}%"></div></div><span class="small"><b>${p.ot}%</b></span></div>`).join('')}</div></div>`;
}
const reqRow=r=>`<div class="li"><span class="dot"></span><div><b>${esc(cl(r.client)?.name)}</b> · ${esc(SIZES.find(x=>x[0]===r.size)?.[1])} a ${esc(r.dest)}<div class="small mut">${r.pickup?'Pide recolección a domicilio · ':''}${esc(r.note)}${r.note?' · ':''}${fdt(r.t)}</div></div><div class="row"><button class="sm red" data-act="procreq" data-id="${r.id}">Procesar</button><button class="sm ghost" data-act="rejreq" data-id="${r.id}" aria-label="Descartar pre-registro">✕</button></div></div>`;
function pMostrador(){
  const last=ui.scan.map(shp).filter(Boolean);
  return`<div class="phead"><div><h1>Mostrador</h1><p>Escanea o escribe una guía o folio. Con lector de código de barras lee y busca solo.</p></div></div>
  <form class="card grid" id="fscan"><input id="scan" class="scan" placeholder="Escanea aquí…" autocomplete="off" aria-label="Guía o folio"><div class="row"><button class="red">Buscar</button><span class="small mut">Ejemplos: ${S.ships.filter(live).slice(0,2).map(s=>`<button type="button" class="link" data-act="scanex" data-g="${esc(s.guia)}">${esc(s.guia)}</button>`).join(' · ')}</span></div><div id="scanres"></div></form>
  ${last.length?`<div class="card"><h3>Escaneados en esta sesión</h3>${last.map(s=>`<div class="li"><span class="dot" style="background:${CARR[s.carrier].c}"></span><div><b class="mono">${esc(s.guia)}</b><div class="small mut">${esc(cl(s.client)?.name)} → ${esc(s.dest)}</div></div>${pill(s)}</div>`).join('')}</div>`:''}`;
}
function scanCard(s){return`<div class="card grid" style="border:2px solid var(--ink);margin-top:8px"><div class="row sp"><div class="row">${cb(s.carrier)}${pill(s)}${payPill(s)}</div><span class="mono">${esc(s.guia)}</span></div>
  <div><h2>${esc(cl(s.client)?.name)}</h2><p class="mut">${esc(s.content)} · ${esc(s.kg)} kg → ${esc(s.dest)} · ${money(s.price)}</p></div>
  <div class="row">${s.st===0&&live(s)?`<button class="red" data-act="adv1" data-id="${s.id}">Entregado a ${esc(s.carrier)}</button>`:''}${s.pay?.st==='pendiente'&&live(s)?`<button data-act="cobrar" data-id="${s.id}">Cobrar ${money(s.price)}</button>`:''}<button class="ghost" data-act="ship" data-id="${s.id}">Ver detalle</button><button class="ghost" data-act="receipt" data-id="${s.id}">Recibo</button></div></div>`}
function shipFilter(){
  const t0=TODAY(),q=ui.q.trim().toLowerCase(),from={hoy:t0,'7':t0-6*D,'30':t0-29*D,todo:0}[ui.range]||0;
  const F={todos:()=>1,hoy:s=>s.created>=t0,tienda:s=>s.st===0&&live(s),activos:active,reparto:s=>s.st===3&&!s.exc&&live(s),atencion:s=>s.exc&&active(s),atrasados:late,entregados:s=>s.st===4,cobrar:s=>live(s)&&s.pay?.st!=='pagado',cancelados:s=>s.cancel};
  return S.ships.filter(F[ui.filt]||F.todos).filter(s=>s.created>=from).filter(s=>!ui.car||s.carrier===ui.car).filter(s=>!q||[s.guia,s.carrier,s.dest,s.client,s.to,s.id,s.content,cl(s.client)?.name].join(' ').toLowerCase().includes(q));
}
function pEnvios(){
  const t0=TODAY(),SK={fecha:s=>s.created,cliente:s=>cl(s.client)?.name||'',destino:s=>s.dest,estatus:s=>s.exc?-1:s.st,llega:s=>s.eta,precio:s=>s.price,ganancia:s=>s.price-s.cost};
  const f=SK[ui.sort]||SK.fecha,list=shipFilter().sort((a,b)=>{const x=f(a),y=f(b);return(x>y?1:x<y?-1:0)*ui.dir});
  const chips=[['activos','En camino',S.ships.filter(active).length],['hoy','Hoy',S.ships.filter(s=>s.created>=t0).length],['tienda','En tienda',S.ships.filter(s=>s.st===0&&live(s)).length],['reparto','En reparto',S.ships.filter(s=>s.st===3&&!s.exc&&live(s)).length],['atencion','Atención',S.ships.filter(s=>s.exc&&active(s)).length],['atrasados','Atrasados',S.ships.filter(late).length],['cobrar','Por cobrar',S.ships.filter(s=>live(s)&&s.pay?.st!=='pagado').length],['entregados','Entregados',S.ships.filter(s=>s.st===4).length],['cancelados','Cancelados',S.ships.filter(s=>s.cancel).length],['todos','Todos',S.ships.length]];
  const lim=ui.lim||60,sel=ui.sel.filter(id=>list.some(s=>s.id===id));ui.sel=sel;
  const th=(k,l,cls='')=>`<th class="sort ${cls}" data-act="sort" data-k="${k}" tabindex="0" aria-sort="${ui.sort===k?(ui.dir>0?'ascending':'descending'):'none'}">${l}${ui.sort===k?(ui.dir>0?' ↑':' ↓'):''}</th>`;
  return`<div class="phead"><div><h1>Envíos</h1><p>Mostrando ${Math.min(lim,list.length)} de ${list.length} envíos. Toca un encabezado para ordenar.</p></div><div class="row"><button class="ghost" data-act="nmode" data-k="importar">Importar guías</button><button class="red" data-act="tab" data-k="nuevo">Nuevo envío</button></div></div>
  <div class="chips" role="group" aria-label="Filtrar por estatus">${chips.map(([k,l,n])=>`<button data-act="flt" data-f="${k}" aria-pressed="${ui.filt===k}">${l} <span class="n">${n}</span></button>`).join('')}</div>
  <div class="row"><input id="q" type="search" placeholder="Buscar guía, cliente, destino, contenido…" aria-label="Buscar envíos" value="${esc(ui.q)}" style="flex:1 1 260px;width:auto"><select id="fcar" aria-label="Paquetería" style="width:auto">${opts([['','Todas las paqueterías'],...CN.map(c=>[c,c])],ui.car)}</select><select id="frange" aria-label="Fecha" style="width:auto">${opts([['hoy','Hoy'],['7','7 días'],['30','30 días'],['todo','Todas las fechas']],ui.range)}</select></div>
  <div class="card flat"><div class="scroll"><table class="stack"><thead><tr><th class="chk-col"><input type="checkbox" aria-label="Seleccionar todos" data-act="selall"${sel.length&&sel.length>=Math.min(lim,list.length)?' checked':''}></th>${th('fecha','Guía')}${th('cliente','Cliente')}${th('destino','Destino')}${th('estatus','Estatus')}${th('llega','Llega')}${th('precio','Precio','num')}${owner()?th('ganancia','Ganancia','num'):''}</tr></thead><tbody>
  ${list.slice(0,lim).map(s=>`<tr class="click${s.cancel?' cancel':''}" data-act="ship" data-id="${s.id}" tabindex="0"><td><input type="checkbox" aria-label="Seleccionar ${esc(s.guia)}" data-act="selone" data-id="${s.id}"${sel.includes(s.id)?' checked':''}></td><td>${cb(s.carrier)}<div class="mono xs" style="margin-top:4px">${esc(s.guia)}</div><div class="xs mut">${fd(s.created)}</div></td><td><b>${esc(s.client)}</b> ${esc(cl(s.client)?.name)}</td><td>${esc(s.dest)}<div class="xs mut">${esc(s.to)}</div></td><td>${pill(s)}${s.pay?.st==='pendiente'&&live(s)?' <span class="pill bad">Por cobrar</span>':''}<div style="margin-top:6px;max-width:150px">${prog(s)}</div></td><td>${s.st===4?'<span class="mut">'+fd(s.pod?.t||s.ev[0].t)+'</span>':esc(cap(relDay(s.eta)))}</td><td class="num">${money(s.price)}</td>${owner()?`<td class="num">${money(s.price-s.cost)}</td>`:''}</tr>`).join('')||`<tr><td colspan="8" class="empty">No hay envíos con este filtro.</td></tr>`}
  </tbody></table></div>${list.length>lim?`<div style="padding:12px;text-align:center"><button class="ghost" data-act="more">Ver ${Math.min(60,list.length-lim)} más (${list.length-lim} restantes)</button></div>`:''}</div>
  ${sel.length?`<div class="bulk"><b>${sel.length} seleccionados</b><button data-act="bk" data-k="aviso">Reenviar aviso</button><button data-act="bk" data-k="entregar">Entregar a paquetería</button><button data-act="bk" data-k="pagado">Marcar pagados</button><button data-act="bk" data-k="csv">Copiar CSV</button><button data-act="bk" data-k="none">Quitar selección</button></div>`:''}`;
}
function shipDrawer(s){
  const c=cl(s.client),link=S.biz.domain+'/r/'+s.guia;
  return`<div class="row sp"><div class="row">${cb(s.carrier)}${pill(s)}${payPill(s)}</div><button class="x" data-act="close" aria-label="Cerrar">✕</button></div>
  <div><h2 class="mono" style="font-size:22px">${esc(s.guia)}</h2><p class="mut small">${esc(s.carrier)} ${esc(s.svc)} · Folio ${esc(s.id)} · ${fdt(s.created)}</p></div>
  <div class="card grid"><div class="row sp"><b style="font-size:18px">${esc(heroTitle(s))}</b><span class="small">${esc(cap(etaLine(s)))}</span></div>${prog(s)}${steps(s)}</div>
  <div class="card"><div class="kv"><div><span>Cliente</span><b><button class="link" data-act="client" data-id="${esc(s.client)}">${esc(s.client)} · ${esc(c?.name)}</button></b></div><div><span>Destinatario</span><b>${esc(s.to)}</b><span>${esc(s.phone)}</span></div>
   <div><span>Destino</span><b>${esc(s.dest)}</b><span>${esc(s.addr)}${s.cp?' · CP '+esc(s.cp):''}</span></div><div><span>Contenido</span><b>${esc(s.content)} · ${esc(s.kg)} kg${s.pieces>1?` · ${s.pieces} bultos`:''}</b></div>
   ${owner()?`<div><span>Tu costo</span><b>${money(s.cost)}</b></div>`:''}<div><span>Cobrado</span><b>${money(s.price)}${owner()?` <span class="small mut">(+${money(s.price-s.cost)})</span>`:''}</b></div>
   ${s.ins?`<div><span>Seguro</span><b>${money(s.value)} declarado</b></div>`:''}${s.inv?`<div><span>Factura</span><b>${esc(cap(s.inv))}</b></div>`:''}${s.rating?`<div><span>Calificación</span><b>${'★'.repeat(s.rating)}</b>${s.comment?`<span>"${esc(s.comment)}"</span>`:''}</div>`:''}</div>
   <p class="small" style="margin-top:10px">${carrierLink(s)} · <button class="link" data-act="copy" data-t="${esc(link)}">Copiar link de rastreo</button></p></div>
  <div class="card grid"><h3>Acciones</h3><div class="row">
   ${s.pay?.st==='pendiente'&&!s.cancel?`<button class="sm red" data-act="cobrar" data-id="${s.id}">Cobrar ${money(s.price)}</button>`:''}
   ${active(s)?`<button class="sm" data-act="adv" data-id="${s.id}">Simular siguiente paso</button>`:''}
   ${s.exc?`<button class="sm red" data-act="resolve" data-id="${s.id}">Resolver incidencia</button>`:active(s)?`<select id="excsel" aria-label="Registrar incidencia" style="width:auto;min-height:36px;font-size:14px">${opts([['','Registrar incidencia…'],...Object.entries(EXC)])}</select>`:''}
   <button class="ghost sm" data-act="receipt" data-id="${s.id}">Recibo y etiqueta</button><button class="ghost sm" data-act="edit" data-id="${s.id}">Editar</button><button class="ghost sm" data-act="dup" data-id="${s.id}">Duplicar</button>
   <button class="ghost sm" data-act="asclient" data-id="${s.id}">Ver como cliente</button>
   ${c?`<a href="${esc(wa(c.phone,fill(s.exc?S.tpl.x:S.tpl[Math.min(s.st,4)],s,c)))}" target="_blank" rel="noopener"><button class="ghost sm" tabindex="-1">Escribir al cliente</button></a>`:''}
   ${!s.cancel&&s.st<2?`<button class="ghost sm" data-act="cancel" data-id="${s.id}">Cancelar envío</button>`:''}</div>
   <p class="note">"Simular" imita lo que reporta la paquetería. En la versión real se actualiza solo.</p></div>
  <form class="card grid" id="fnote" data-id="${s.id}"><h3>Notas internas</h3>${s.notes.map(n=>`<div class="small"><b>${esc(n.u)}</b> · <span class="mut">${fdt(n.t)}</span><br>${esc(n.txt)}</div>`).join('')||'<p class="small mut">Solo las ve tu equipo.</p>'}<div class="row"><input id="ntxt" aria-label="Nueva nota" placeholder="Agregar nota…" style="flex:1;width:auto"><button class="sm">Agregar</button></div></form>
  <div class="card"><h3 style="margin-bottom:14px">Historial</h3><ul class="tl">${s.ev.map(e=>`<li class="${e.bad?'bad':''}"><b>${esc(e.txt)}</b><div class="small mut">${fdt(e.t)}</div></li>`).join('')}</ul></div>
  ${S.msgs.some(m=>m.ship===s.id)?`<div class="card"><h3 style="margin-bottom:10px">Avisos enviados</h3><div class="chat">${S.msgs.filter(m=>m.ship===s.id).map(bub).join('')}</div></div>`:''}`;
}
function editModal(s){return`<div class="row sp"><h2>Editar envío ${esc(s.id)}</h2><button class="x" data-act="close" aria-label="Cerrar">✕</button></div>
  <form id="fedit" class="grid" data-id="${s.id}"><div class="fg"><label>Destinatario<input id="ed1" value="${esc(s.to)}"></label><label>Teléfono<input id="ed2" value="${esc(s.phone)}"></label></div>
  <label>Dirección<input id="ed3" value="${esc(s.addr)}"></label><div class="fg"><label>C.P.<input id="ed4" value="${esc(s.cp)}" inputmode="numeric" maxlength="5"></label><label>Contenido<input id="ed5" value="${esc(s.content)}"></label></div>
  ${owner()?`<div class="fg"><label>Precio cobrado ($)<input id="ed6" inputmode="decimal" value="${esc(s.price)}"></label><label>Costo ($)<input id="ed7" inputmode="decimal" value="${esc(s.cost)}"></label></div>`:''}<button class="red">Guardar cambios</button></form>`}
const bub=m=>{const c=cl(m.to);return`<div class="bub${m.sent?'':' off'}"><div class="to">Para ${esc(m.to)} · ${esc(c?.name)}</div>${esc(m.txt)}<div class="tm">${fdt(m.t)} ${m.sent?'✓✓':m.queued?'· en cola (horario de silencio)':'· avisos apagados, no se envió'}</div></div>`};

function pNuevo(){
  const modes=[['cotizar','Cotizar y generar guía'],['registrar','Registrar guía existente'],['importar','Importar varias']];
  const prq=S.reqs.filter(r=>r.st==='pendiente');
  return`<div class="phead"><div><h1>Nuevo envío</h1><p>Compara todas tus paqueterías, cobra con tu margen y avisa al cliente en un solo paso.</p></div></div>
  ${prq.length&&ui.nmode==='cotizar'&&!nf.req?`<div class="card"><h3>Pre-registros pendientes</h3>${prq.map(reqRow).join('')}</div>`:''}
  <div class="seg" role="group" aria-label="Tipo de alta">${modes.map(([k,l])=>`<button data-act="nmode" data-k="${k}" aria-pressed="${ui.nmode===k}">${l}</button>`).join('')}</div>
  ${ui.nmode==='registrar'?nRegistrar():ui.nmode==='importar'?nImportar():nCotizar()}`;
}
function nCotizar(){
  const c=cl(nf.client),kg=billable(nf.kg,nf.l,nf.a,nf.h),vol=(+nf.l*+nf.a*+nf.h)/5000,ct=city(nf.dest);
  let r=rates(nf.dest,kg,ctxFor(nf.client,{pieces:nf.pieces}));
  if(ui.rexp)r=r.filter(x=>x.exp);
  if(ui.rsort==='tiempo')r.sort((a,b)=>a.days-b.days||a.price-b.price);else if(ui.rsort==='rec')r.sort((a,b)=>(b.rec||0)-(a.rec||0)||a.price-b.price);
  if(!nf.rate||!r.some(x=>x.c+'|'+x.sv===nf.rate)){const x=r.find(y=>y.rec)||r[0];nf.rate=x?x.c+'|'+x.sv:null}
  const ins=nf.ins?Math.max(50,Math.round((+nf.value||0)*0.02)):0,sel=r.find(x=>x.c+'|'+x.sv===nf.rate);
  const disc=Math.max(0,Math.min(50,+nf.disc||0)),price=sel?Math.max(sel.cost,Math.round(sel.price*(1-disc/100))):0,total=price+ins;
  const warn=PROHIB.find(w=>String(nf.content).toLowerCase().includes(w));
  const recent=c?[...new Set(S.ships.filter(s=>s.client===c.id).map(s=>s.dest))].slice(0,4):[];
  const errs=[];if(nf.cp&&!/^\d{5}$/.test(nf.cp))errs.push('El código postal debe tener 5 dígitos');if(nf.phone&&String(nf.phone).replace(/\D/g,'').length<10)errs.push('El teléfono debe tener 10 dígitos');if(ct.i&&!(+nf.value>0))errs.push('Envío internacional: captura el valor declarado para la factura comercial');
  const canCredit=!!c?.credit?.on,bal=c?balance(c):0;
  if(nf.pm==='credito'&&!canCredit)nf.pm='efectivo';
  return`<form id="fnew" class="g21" autocomplete="off"><div class="grid">
   <div class="card grid"><div class="row sp"><h3>1 · Cliente</h3><button type="button" class="link" data-act="newclient">+ Cliente nuevo</button></div>
    <select id="nc" aria-label="Cliente">${opts([['','Elige un cliente…'],...S.clients.filter(x=>x.active).map(x=>[x.id,x.id+' · '+x.name])],nf.client)}</select>
    ${c?`<div class="row small">${c.disc?`<span class="pill hl">Descuento de cliente ${c.disc}%</span>`:''}${canCredit?`<span class="pill">Crédito disponible: ${money(c.credit.limit-bal)}</span>`:''}${bal&&!canCredit?`<span class="pill bad">Debe ${money(bal)}</span>`:''}${c.notes?`<span class="mut">Nota: ${esc(c.notes)}</span>`:''}</div>`:''}
    ${nf.req?`<p class="small"><span class="pill hl">Pre-registro ${esc(nf.req)}</span></p>`:''}</div>
   <div class="card grid"><h3>2 · Paquete</h3><div class="sizes">${SIZES.map(([k,l,,d])=>`<button type="button" class="size" data-act="nsize" data-k="${k}" aria-pressed="${nf.size===k}">${boxIco(k)}${l}<span>${d.join('×')} cm</span></button>`).join('')}</div>
    <div class="fg"><label>Peso (kg)<input id="nkg" inputmode="decimal" value="${esc(nf.kg)}"></label><label>Largo<input id="nl" inputmode="decimal" value="${esc(nf.l)}"></label><label>Ancho<input id="na" inputmode="decimal" value="${esc(nf.a)}"></label><label>Alto<input id="nh" inputmode="decimal" value="${esc(nf.h)}"></label><label>Bultos<input id="npc" inputmode="numeric" value="${esc(nf.pieces)}"></label></div>
    <p class="small mut">Volumétrico ${vol.toFixed(1)} kg · se cobra <b style="color:var(--ink)">${kg} kg${nf.pieces>1?` × ${nf.pieces} bultos`:''}</b></p>
    <div class="fg"><label>Contenido<input id="nco" list="contents" value="${esc(nf.content)}" placeholder="Documentos, ropa…"></label><label>Valor declarado ($)<input id="nval" inputmode="decimal" value="${esc(nf.value)}" placeholder="${ct.i?'Obligatorio':'Opcional'}"></label></div><datalist id="contents">${CONTENTS.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    ${warn?`<div class="warn"><b>Revisa el contenido:</b> "${esc(warn)}" tiene restricciones con la mayoría de las paqueterías.</div>`:''}
    <label class="chk"><input type="checkbox" id="nins"${nf.ins?' checked':''}>Asegurar envío (2% del valor, mínimo $50)</label></div>
   <div class="card grid"><h3>3 · Destino</h3>
    ${c?.book?.length?`<label>Contacto guardado del cliente<select id="nbook">${opts([['','Elige…'],...c.book.map((b,i)=>[i,b.name+' · '+b.dest])])}</select></label>`:''}
    ${recent.length?`<div class="row"><span class="small mut">Destinos recientes:</span>${recent.map(d=>`<button type="button" class="ghost sm" data-act="ndest" data-d="${esc(d)}">${esc(city(d).n)}</button>`).join('')}</div>`:''}
    <div class="fg"><label>Ciudad<select id="nd">${opts(CITIES.map(x=>x.label),nf.dest)}</select></label><label>Código postal<input id="ncp" inputmode="numeric" maxlength="5" value="${esc(nf.cp)}"></label></div>
    <div class="fg"><label>Destinatario<input id="nto" value="${esc(nf.to)}" placeholder="Nombre de quien recibe"></label><label>Teléfono<input id="nph" inputmode="tel" value="${esc(nf.phone)}"></label></div>
    <label>Dirección<input id="nad" value="${esc(nf.addr)}" placeholder="Calle, número, colonia"></label>
    ${ct.i?'<div class="warn"><b>Internacional:</b> lleva factura comercial con descripción y valor. Algunos productos pagan impuestos en destino.</div>':''}
    ${errs.length?`<div class="alert small">${errs.map(esc).join('<br>')}</div>`:''}</div></div>
  <div class="card grid" style="position:sticky;top:76px"><div class="row sp"><h3>4 · Elige paquetería</h3><span class="small mut">${r.length} opciones</span></div>
   <div class="row"><select id="rsort" aria-label="Ordenar" style="width:auto;min-height:36px;font-size:14px">${opts([['rec','Recomendadas'],['precio','Más baratas'],['tiempo','Más rápidas']],ui.rsort)}</select><label class="chk" style="min-height:36px;font-size:14px"><input type="checkbox" id="rexp"${ui.rexp?' checked':''}>Solo express</label></div>
   <div class="rates" style="max-height:440px;overflow-y:auto">${r.map(x=>`<label class="rate"><input type="radio" name="nrate" value="${esc(x.c+'|'+x.sv)}"${nf.rate===x.c+'|'+x.sv?' checked':''}><span><span class="row" style="gap:6px">${cb(x.c)}<b>${esc(x.sv)}</b></span><span class="small mut">${x.days} día${x.days>1?'s':''} · llega ${esc(relDay(addBiz(now(),x.days)))}</span><br>${x.rec?'<span class="pill hl">Recomendada</span> ':''}${x.cheap?'<span class="pill">Más barata</span> ':''}${x.fast?'<span class="pill">Más rápida</span>':''}</span><span class="pr"><b>${money(x.price)}</b>${owner()?`<span class="xs mut">costo ${money(x.cost)}</span><span class="xs red-t b">+${money(x.gain)}</span>`:''}</span></label>`).join('')||'<p class="empty">Sin opciones con este filtro.</p>'}</div>
   <div class="fg"><label>Descuento extra (%)<input id="ndisc" inputmode="numeric" value="${esc(nf.disc)}" placeholder="0"></label><label>Forma de pago<select id="npm">${opts(PAYM.filter(p=>p[0]!=='credito'||canCredit),nf.pm)}</select></label></div>
   <label class="chk"><input type="checkbox" id="npaid"${nf.paid&&nf.pm!=='credito'?' checked':''}${nf.pm==='credito'?' disabled':''}>Ya pagó</label>
   ${sel?`<div class="kv" style="border-top:1px solid var(--line);padding-top:12px"><div><span>Envío</span><b>${money(price)}${disc?` <span class="xs mut">(-${disc}%)</span>`:''}</b></div><div><span>Seguro</span><b>${money(ins)}</b></div><div><span>Total al cliente</span><b style="font-size:22px">${money(total)}</b><span>IVA incluido ${money(total-total/1.16)}</span></div>${owner()?`<div><span>Tu ganancia</span><b style="font-size:22px" class="red-t">${money(price-sel.cost)}</b></div>`:''}</div>`:''}
   <button class="red wide"${errs.length?' disabled':''}>Generar guía y avisar al cliente</button><p class="note">Tarifas de ejemplo con tu margen. En la versión real salen en vivo de tus cuentas.</p></div></form>`;
}
function nRegistrar(){
  const dg=detect(ui.preg||'');
  return`<form id="freg" class="g21" autocomplete="off"><div class="card grid"><h3>Ya generaste la guía en la página de la paquetería</h3><p class="small mut">Pégala o escanéala con tu lector. Detectamos la paquetería sola.</p>
   <label>Número de guía<input id="rg" class="mono" placeholder="Ej. 1Z…, 10 dígitos DHL, 22 Estafeta" value="${esc(ui.preg||'')}"></label><div id="rdet" class="small" style="min-height:24px">${dg?'Detectada: '+cb(dg):''}</div>
   <div class="fg"><label>Paquetería<select id="rcar">${opts([...CN,'Otra'],dg||'DHL')}</select></label><label>Cliente<select id="rcl">${opts(S.clients.filter(x=>x.active).map(x=>[x.id,x.id+' · '+x.name]),nf.client)}</select></label></div>
   <div class="fg"><label>Destino<select id="rd">${opts(CITIES.map(x=>x.label),nf.dest)}</select></label><label>Destinatario<input id="rto" placeholder="Nombre"></label></div>
   <div class="fg">${owner()?'<label>Lo que te costó ($)<input id="rcost" inputmode="decimal" placeholder="0"></label>':''}<label>Lo que cobraste ($)<input id="rprice" inputmode="decimal" placeholder="0"></label><label>Forma de pago<select id="rpm">${opts([['','Por cobrar'],...PAYM.filter(p=>p[0]!=='credito')])}</select></label></div>
   <button class="red">Registrar y avisar al cliente</button></div>
   <div class="card grid"><h3>Formatos que reconoce</h3>${[['UPS','Empieza con 1Z, 18 caracteres'],['DHL','10 dígitos'],['FedEx','12 o 15 dígitos'],['Estafeta','22 dígitos'],['Redpack','9 dígitos'],['Paquetexpress','Empieza con MEX']].map(([c,t])=>`<div class="li" style="grid-template-columns:auto minmax(0,1fr)">${cb(c)}<span class="small">${t}</span></div>`).join('')}</div></form>`;
}
function nImportar(){
  if(ui.imp==null)ui.imp=S.clients.slice(0,3).map((c,i)=>`${guiaFor(['DHL','UPS','Estafeta'][i])}, ${c.id}, ${CITIES[i+3].label}`).join('\n');
  return`<div class="g21"><div class="card grid"><h3>Pega tus guías del día</h3><p class="small mut">Una por línea: <b>guía, código de cliente, destino</b>. Sirve copiar desde Excel o desde el reporte de cada paquetería.</p>
   <textarea id="imp" rows="8" class="mono" aria-label="Guías a importar" style="font-size:14px">${esc(ui.imp)}</textarea><div class="row"><button class="red" data-act="impgo">Importar y avisar</button></div></div>
   <div class="card" id="impres">${impPreview()}</div></div>`;
}
function parseImp(){
  const seen=new Set();
  return String(ui.imp||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const[g='',cid='',...d]=l.split(/[,\t;]/).map(x=>x.trim());const guia=g.replace(/\s/g,'').toUpperCase(),car=detect(guia),c=cl(cid.toUpperCase());const dup=S.ships.some(s=>s.guia===guia)||seen.has(guia);seen.add(guia);return{guia,car:car||'Otra',c,dest:d.join(', ')||'Por confirmar',ok:guia.length>=8&&!!c&&!dup,why:!c?'Cliente no existe':dup?'Repetida':guia.length<8?'Guía muy corta':''}});
}
function impPreview(){const rows=parseImp();if(!rows.length)return'<p class="empty">Pega guías a la izquierda.</p>';
  return`<h3>${rows.filter(r=>r.ok).length} de ${rows.length} listas</h3><div class="scroll" style="margin-top:10px"><table><thead><tr><th>Guía</th><th>Cliente</th><th></th></tr></thead><tbody>${rows.map(r=>`<tr><td>${cb(r.car)}<div class="mono xs">${esc(r.guia)}</div></td><td>${esc(r.c?.name||'—')}<div class="xs mut">${esc(r.dest)}</div></td><td>${r.ok?'<span class="pill ok">OK</span>':`<span class="pill bad">${esc(r.why)}</span>`}</td></tr>`).join('')}</tbody></table></div>`}

function pRecol(){
  const pend=S.ships.filter(s=>s.st===0&&live(s)),t0=TODAY();
  return`<div class="phead"><div><h1>Recolecciones</h1><p>Lo que cada paquetería se lleva hoy de tu tienda. Al entregar, el cliente recibe su aviso.</p></div><span class="pill">${pend.length} paquetes por entregar</span></div>
  <div class="g2">${CN.filter(c=>S.carriers[c].on).map(c=>{const p=pend.filter(s=>s.carrier===c),h=S.handoffs.filter(x=>x.c===c&&x.t>=t0);
   return`<div class="card grid"><div class="row sp"><div class="row">${clogo(c)}<div><h3>${c}</h3><span class="small mut">Pasa aprox. ${esc(S.carriers[c].pick)}</span></div></div><b style="font:800 30px 'Inter Tight'">${p.length}</b></div>
    ${p.length?`<div>${p.map(s=>`<div class="li" style="grid-template-columns:minmax(0,1fr) auto;padding:8px 0"><span class="small"><span class="mono">${esc(s.guia)}</span><br><span class="mut">${esc(cl(s.client)?.name)} → ${esc(city(s.dest).n)}</span></span><span class="xs mut">${esc(s.kg)} kg${s.pay?.st==='pendiente'?' · <b class="red-t">por cobrar</b>':''}</span></div>`).join('')}</div>
    <p class="small mut">Total ${sum(p,s=>s.kg)} kg · ${sum(p,s=>s.pieces||1)} bultos</p>
    <div class="row"><button class="red" data-act="handoff" data-c="${c}">Entregar ${p.length} a ${c}</button><button class="ghost" data-act="manifest" data-c="${c}">Manifiesto</button></div>`:''}
    ${h.length?`<p class="small">Entregado hoy: ${h.map(x=>fhr(x.t)+' ('+x.n+' paq., '+esc(x.u||'')+')').join(', ')} ✓</p>`:p.length?'':'<p class="small mut">Nada pendiente hoy.</p>'}</div>`}).join('')}</div>`;
}
function manifest(c){const p=S.ships.filter(s=>s.st===0&&s.carrier===c&&live(s));const t=`Manifiesto ${c} · ${S.biz.name} · ${new Date().toLocaleDateString('es-MX')}\n`+p.map((s,i)=>`${i+1}. ${s.guia} · ${s.svc} · ${s.kg} kg · ${s.dest}`).join('\n')+`\nTotal: ${p.length} paquetes, ${sum(p,s=>s.kg)} kg`;
  return`<div class="row sp"><h2>Manifiesto ${esc(c)}</h2><button class="x" data-act="close" aria-label="Cerrar">✕</button></div><div class="receipt"><pre style="margin:0;white-space:pre-wrap;font:14px/1.6 ui-monospace,Menlo,monospace">${esc(t)}</pre><p class="xs" style="color:#4f5862">Firma del chofer: ____________________</p></div><div class="row"><button class="red" data-act="copy" data-t="${esc(t)}">Copiar</button><button class="ghost" data-act="close">Cerrar</button></div>`}
const SEG={todos:()=>1,frecuentes:c=>c.tags.includes('Frecuente'),empresas:c=>c.tags.includes('Empresa'),inactivos:c=>inactive(c),sinavisos:c=>!c.wa,credito:c=>!!c.credit.on,deben:c=>balance(c)>0};
function pClientes(){
  const q=ui.kq.toLowerCase();
  const stat=c=>{const m=S.ships.filter(s=>s.client===c.id&&live(s));return{n:m.length,act:m.filter(active).length,tot:sum(m,s=>s.price),last:lastShip(c)}};
  const list=S.clients.filter(SEG[ui.seg]||SEG.todos).filter(c=>!q||[c.id,c.name,c.phone,c.rfc,...c.tags].join(' ').toLowerCase().includes(q)).map(c=>({c,...stat(c)}));
  list.sort((a,b)=>ui.ksort==='nombre'?a.c.name.localeCompare(b.c.name):ui.ksort==='ultimo'?b.last-a.last:b.tot-a.tot);
  return`<div class="phead"><div><h1>Clientes</h1><p>${S.clients.length} clientes · ${S.clients.filter(c=>c.wa).length} con avisos · ${S.clients.filter(inactive).length} sin enviar en 30 días</p></div><button class="red" data-act="newclient">Nuevo cliente</button></div>
  <div class="chips" role="group" aria-label="Segmento">${[['todos','Todos'],['frecuentes','Frecuentes'],['empresas','Empresas'],['credito','Con crédito'],['deben','Con saldo'],['inactivos','Inactivos'],['sinavisos','Sin avisos']].map(([k,l])=>`<button data-act="seg" data-k="${k}" aria-pressed="${ui.seg===k}">${l} <span class="n">${S.clients.filter(SEG[k]).length}</span></button>`).join('')}</div>
  <div class="row"><input id="kq" type="search" placeholder="Buscar por nombre, código, teléfono o RFC" aria-label="Buscar clientes" value="${esc(ui.kq)}" style="flex:1 1 260px;width:auto"><select id="ksort" aria-label="Ordenar" style="width:auto">${opts([['total','Más compras'],['ultimo','Envío más reciente'],['nombre','Nombre A-Z']],ui.ksort)}</select></div>
  ${ui.seg==='inactivos'&&list.length?`<div class="card row sp"><span>Mándales una promoción para que regresen.</span><button class="red" data-act="tab" data-k="avisos">Mensaje masivo</button></div>`:''}
  <div class="card flat"><div class="scroll"><table class="stack"><thead><tr><th>Cliente</th><th>WhatsApp</th><th>En camino</th><th class="num">Envíos</th><th class="num">Total</th><th>Último envío</th></tr></thead><tbody>
  ${list.map(({c,n,act,tot,last})=>`<tr class="click" data-act="client" data-id="${esc(c.id)}" tabindex="0"><td><b>${esc(c.id)}</b> ${esc(c.name)} ${c.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join(' ')}${c.active?'':' <span class="pill">Desactivado</span>'}</td><td>${esc(c.phone)} ${c.wa?'':'<span class="pill">sin avisos</span>'}</td><td>${act}</td><td class="num">${n}</td><td class="num">${money(tot)}</td><td>${last?fd(last):'—'}${inactive(c)?' <span class="pill hl">Inactivo</span>':''}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">Sin resultados.</td></tr>'}
  </tbody></table></div></div>`;
}
function accessMsg(c){return`Hola ${c.name.split(' ')[0]}, ya puedes seguir todos tus envíos en ${S.biz.domain}\nCódigo: ${c.id}\nPIN: ${c.pin}\nTe avisaremos por aquí cada vez que tu paquete avance. — ${S.biz.name}`}
function clientDrawer(c){
  const m=S.ships.filter(s=>s.client===c.id&&live(s)).sort((a,b)=>b.created-a.created),tot=sum(m,s=>s.price),gan=sum(m,s=>s.price-s.cost),bal=balance(c);
  const fav=Object.entries(m.reduce((o,s)=>(o[s.carrier]=(o[s.carrier]||0)+1,o),{})).sort((a,b)=>b[1]-a[1])[0];
  return`<div class="row sp"><span class="mut small">${esc(c.id)} · cliente desde ${new Date(c.created).toLocaleDateString('es-MX',{month:'short',year:'numeric'})}</span><button class="x" data-act="close" aria-label="Cerrar">✕</button></div>
  <div><h2>${esc(c.name)}</h2><div class="row" style="margin-top:8px">${c.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}${inactive(c)?'<span class="pill hl">Sin enviar en 30 días</span>':''}</div></div>
  <div class="kpis"><div class="kpi"><b>${m.length}</b><span class="small mut">Envíos</span></div><div class="kpi"><b>${money(tot)}</b><span class="small mut">Ha gastado</span></div>${owner()?`<div class="kpi dark"><b>${money(gan)}</b><span class="small mut">Te ha dejado</span></div>`:''}<div class="kpi${bal?' hot':''}"><b>${money(bal)}</b><span class="small mut">Saldo pendiente</span></div></div>
  ${bal?`<div class="row"><a href="${esc(wa(c.phone,fill(S.tpl.pago,{guia:m.find(s=>s.pay?.st!=='pagado')?.guia,price:bal},c)))}" target="_blank" rel="noopener"><button class="ghost sm" tabindex="-1">Recordar pago por WhatsApp</button></a><button class="sm" data-act="payall" data-id="${esc(c.id)}">Registrar pago de ${money(bal)}</button></div>`:''}
  ${inactive(c)?`<a href="${esc(wa(c.phone,fill(S.tpl.promo,{},c)))}" target="_blank" rel="noopener"><button class="red sm" tabindex="-1">Mandar promoción para reactivarlo</button></a>`:''}
  <form class="card grid" id="fcli" data-id="${esc(c.id)}"><div class="fg"><label>Nombre<input id="kn" value="${esc(c.name)}"></label><label>WhatsApp<input id="kp" value="${esc(c.phone)}"></label></div>
   <div class="kv"><div><span>Paquetería favorita</span><b>${esc(fav?.[0]||'—')}</b></div><div><span>Ticket promedio</span><b>${money(m.length?tot/m.length:0)}</b></div><div><span>PIN de acceso</span><b class="mono">${esc(c.pin)}</b></div><div><span>Puntos</span><b>${points(c)}</b></div></div>
   <label class="chk"><input type="checkbox" id="kwa"${c.wa?' checked':''}>Avisos automáticos por WhatsApp</label>
   <label>Etiquetas (separadas por coma)<input id="ktags" value="${esc(c.tags.join(', '))}"></label>
   ${owner()?`<div class="fg"><label>Descuento especial (%)<input id="kdisc" inputmode="numeric" value="${esc(c.disc)}"></label><label>Límite de crédito ($)<input id="klim" inputmode="numeric" value="${esc(c.credit.limit)}"></label></div><label class="chk"><input type="checkbox" id="kcred"${c.credit.on?' checked':''}>Puede enviar a crédito</label>`:''}
   <label>Notas internas<textarea id="knotes" placeholder="Ej. siempre manda los viernes, pide factura">${esc(c.notes)}</textarea></label>
   <div class="kv"><div><span>RFC</span><b>${esc(c.rfc||'—')}</b></div><div><span>Razón social</span><b>${esc(c.razon||'—')}</b></div></div>
   <div class="row"><button class="sm">Guardar</button><button type="button" class="sm red" data-act="newfor" data-id="${esc(c.id)}">Nuevo envío</button><button type="button" class="sm ghost" data-act="asclientc" data-id="${esc(c.id)}">Ver como cliente</button>${owner()?`<button type="button" class="sm ghost" data-act="deact" data-id="${esc(c.id)}">${c.active?'Desactivar':'Reactivar'}</button>`:''}</div></form>
  <div class="card grid"><h3>Mandar acceso</h3><div class="chat"><div class="bub">${esc(accessMsg(c))}</div></div>
   <div class="row"><a href="${esc(wa(c.phone,accessMsg(c)))}" target="_blank" rel="noopener"><button class="red sm" tabindex="-1">Abrir en WhatsApp</button></a><button class="ghost sm" data-act="copy" data-t="${esc(accessMsg(c))}">Copiar</button><button class="ghost sm" data-act="newpin" data-id="${esc(c.id)}">Nuevo PIN</button></div></div>
  <div class="card flat"><h3 style="padding:16px 16px 0">Envíos</h3>${m.map(s=>`<button class="li" style="width:100%;padding:12px 16px;background:transparent;color:var(--ink);text-align:left;font-weight:400;white-space:normal;border-radius:0;min-height:0" data-act="ship" data-id="${s.id}"><span class="dot${s.exc?' bad':''}" style="${s.exc?'':`background:${CARR[s.carrier].c}`}"></span><span><b>${esc(s.dest)}</b><br><span class="xs mut">${esc(s.carrier)} · ${fd(s.created)} · ${money(s.price)}</span></span>${pill(s)}</button>`).join('')||'<p class="empty">Sin envíos todavía.</p>'}</div>`;
}
const cashToday=()=>{const t0=TODAY(),L=S.ships.filter(s=>live(s)&&s.pay?.st==='pagado'&&s.pay.t>=t0);return{L,by:Object.fromEntries(PAYM.map(([k])=>[k,sum(L.filter(s=>s.pay.m===k),s=>s.price)]))}};
function pCaja(){
  const t0=TODAY(),{L,by}=cashToday();
  const pend=S.ships.filter(s=>live(s)&&s.pay?.st==='pendiente'),cred=S.clients.filter(c=>c.credit.on).map(c=>({c,b:balance(c)})).filter(x=>x.b);
  const cut=S.cuts.filter(c=>c.t>=t0);
  return`<div class="phead"><div><h1>Caja</h1><p>Cobros de hoy, pendientes y corte del día.</p></div></div>
  <div class="kpis"><div class="kpi dark"><b>${money(sum(L,s=>s.price))}</b><span class="small mut">Cobrado hoy · ${L.length} envíos</span></div>${PAYM.filter(p=>p[0]!=='credito').map(([k,l])=>`<div class="kpi"><b>${money(by[k])}</b><span class="small mut">${l}</span></div>`).join('')}<div class="kpi${pend.length?' hot':''}"><b>${money(sum(pend,s=>s.price))}</b><span class="small mut">Por cobrar · ${pend.length}</span></div></div>
  <div class="g21"><div class="card"><h2>Por cobrar</h2>${pend.map(s=>`<div class="li"><span class="dot bad"></span><div><b>${esc(cl(s.client)?.name)}</b> · ${money(s.price)}<div class="small mut">${esc(s.carrier)} ${esc(s.guia)} · ${fdt(s.created)}</div></div><div class="row"><select aria-label="Forma de pago" id="pm-${s.id}" style="width:auto;min-height:36px;font-size:14px">${opts(PAYM.filter(p=>p[0]!=='credito'))}</select><button class="sm red" data-act="cobrar2" data-id="${s.id}">Cobrar</button></div></div>`).join('')||'<p class="empty">Nada pendiente. ¡Todo cobrado!</p>'}
   ${cred.length?`<h3 style="margin-top:18px">Clientes con crédito</h3>${cred.map(({c,b})=>`<div class="li"><span class="dot"></span><div><b>${esc(c.name)}</b><div class="small mut">Usado ${money(b)} de ${money(c.credit.limit)}</div></div><button class="sm ghost" data-act="client" data-id="${esc(c.id)}">Ver</button></div>`).join('')}`:''}</div>
  <form class="card grid" id="fcut"><h2>Corte de caja</h2><div class="kv"><div><span>Efectivo esperado</span><b style="font-size:22px">${money(by.efectivo)}</b></div><div><span>Tarjeta + transferencia</span><b>${money(by.tarjeta+by.transferencia)}</b></div></div>
   <label>Efectivo contado ($)<input id="cutc" inputmode="decimal" placeholder="0"></label><div id="cutd" class="small"></div><button class="red">Hacer corte</button>
   ${cut.length?`<h4>Cortes de hoy</h4>${cut.map(x=>`<div class="small">${fhr(x.t)} · ${esc(x.u)} · esperado ${money(x.exp)} · contado ${money(x.cnt)} · <b class="${x.cnt-x.exp<0?'red-t':''}">${x.cnt-x.exp>=0?'+':''}${money(x.cnt-x.exp)}</b></div>`).join('')}`:''}</form></div>`;
}
function pFacturas(){
  return`<div class="phead"><div><h1>Facturas</h1><p>Solicitudes de tus clientes. En la versión real se timbran con tu proveedor de facturación.</p></div></div>
  <div class="card flat"><div class="scroll"><table class="stack"><thead><tr><th>Folio</th><th>Cliente</th><th>Envío</th><th class="num">Monto</th><th>Estatus</th><th></th></tr></thead><tbody>
  ${S.invs.map(f=>{const s=shp(f.ship),c=cl(f.client);return`<tr><td><b>${esc(f.id)}</b><div class="xs mut">${fdt(f.t)}</div></td><td>${esc(c?.name)}<div class="xs mut">${esc(c?.rfc||'Sin RFC')} · ${esc(c?.razon||'')}</div></td><td>${s?`<button class="link" data-act="ship" data-id="${s.id}">${esc(s.guia)}</button>`:''}</td><td class="num">${money(s?.price)}</td><td>${f.st==='emitida'?'<span class="pill ok">Emitida</span>':'<span class="pill hl">Solicitada</span>'}</td><td>${f.st==='solicitada'?`<button class="sm red" data-act="emit" data-id="${f.id}"${c?.rfc?'':' disabled title="El cliente no tiene RFC"'}>Marcar emitida</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="6" class="empty">Sin solicitudes de factura.</td></tr>'}
  </tbody></table></div></div>`;
}
function tplExample(k){return S.ships.find(s=>s.client==='P001'&&(k==='x'?s.exc:s.st>=(+k||0)))||S.ships[0]}
function pAvisos(){
  const k=ui.ev,ex=tplExample(k);
  const mc=ui.msgClient,lg=S.msgs.filter(m=>!mc||m.to===mc).slice(0,80),t0=TODAY(),q=S.biz.quiet;
  const byK=EVN.map(([kk,l])=>[l,S.msgs.filter(m=>m.k===kk&&m.t>=t0-6*D).length]).filter(x=>x[1]),mk=Math.max(1,...byK.map(x=>x[1]));
  return`<div class="phead"><div><h1>Avisos por WhatsApp</h1><p>${S.msgs.filter(m=>m.t>t0&&m.sent).length} enviados hoy · ${S.msgs.filter(m=>m.queued).length} en cola · ${S.clients.filter(c=>!c.wa).length} con avisos apagados</p></div></div>
  <div class="g21"><div class="grid"><div class="card flat">${EVN.map(([key,l,d])=>`<div class="li" style="padding:12px 16px;grid-template-columns:auto minmax(0,1fr) auto"><input type="checkbox" aria-label="Activar ${l}" data-act="autotog" data-k="${key}"${S.auto[key]?' checked':''}><button class="link" style="text-decoration:none;text-align:left;white-space:normal;display:block" data-act="evsel" data-k="${key}"><b>${l}</b><br><span class="small mut" style="font-weight:400">${d}</span></button><button class="sm ${ui.ev===key?'':'ghost'}" data-act="evsel" data-k="${key}">Editar</button></div>`).join('')}</div>
   <div class="card grid"><h3>Mensaje: ${esc(EVN.find(e=>e[0]===k)[1])}</h3><textarea id="tpl" rows="4" aria-label="Texto del mensaje">${esc(S.tpl[k])}</textarea>
    <div class="row">${['nombre','guia','paqueteria','destino','ciudad','fecha','link','recibio','motivo','tienda','monto'].map(v=>`<button class="ghost sm" data-act="ins" data-v="{${v}}">{${v}}</button>`).join('')}</div>
    <div class="row"><button class="sm" data-act="tplsave">Guardar</button><button class="ghost sm" data-act="tplreset">Restaurar original</button><a id="tpltest" href="${esc(wa(S.biz.wa,fill(S.tpl[k],ex,cl(ex.client))))}" target="_blank" rel="noopener"><button class="ghost sm" tabindex="-1">Probar en mi WhatsApp</button></a></div>
    <h4>Vista previa</h4><div class="chat"><div class="bub" id="tplprev">${esc(fill(S.tpl[k],ex,cl(ex.client)))}</div></div></div>
   <form class="card grid" id="fquiet"><h3>Horario de silencio</h3><p class="small mut">Los avisos que pasen de noche se guardan y salen en la mañana.</p><label class="chk"><input type="checkbox" id="qon"${q.on?' checked':''}>No mandar avisos de noche</label><div class="fg"><label>Desde (hora)<input id="qfrom" inputmode="numeric" value="${esc(q.from)}"></label><label>Hasta (hora)<input id="qto" inputmode="numeric" value="${esc(q.to)}"></label></div><button class="ghost sm" style="justify-self:start">Guardar horario</button></form>
   <form class="card grid" id="fbroad"><h3>Mensaje masivo</h3><p class="small mut">Para avisar cierres, promociones o cambios de horario.</p><label>¿A quién?<select id="bseg">${opts([['todos','Todos los clientes con avisos'],['inactivos','Inactivos (30 días)'],['empresas','Empresas'],['frecuentes','Frecuentes']])}</select></label><label>Mensaje<textarea id="btxt" rows="3">Hola {nombre}, el 25 de diciembre la tienda estará cerrada. Las recolecciones se reanudan el 26. ¡Felices fiestas! — {tienda}</textarea></label><button class="red">Preparar envío</button><div id="bres"></div></form></div>
  <div class="grid"><div class="card"><h3>Últimos 7 días por tipo</h3><div style="margin-top:8px">${byK.map(([l,n])=>`<div class="hbar"><b class="small">${esc(l)}</b><div class="tr"><div style="width:${n/mk*100}%"></div></div><span class="small">${n}</span></div>`).join('')||'<p class="small mut">Sin avisos.</p>'}</div></div>
   <div class="card grid"><div class="row sp"><h3>Historial</h3><select id="msgc" aria-label="Filtrar por cliente" style="width:auto">${opts([['','Todos los clientes'],...S.clients.map(c=>[c.id,c.id+' · '+c.name])],mc)}</select></div>
   <div class="chat">${lg.map(bub).join('')||'<p class="empty">Sin avisos.</p>'}</div></div></div></div>`;
}
function repFrom(){const t0=TODAY(),m0=new Date();m0.setDate(1);m0.setHours(0,0,0,0);return{mes:m0.getTime(),'30':t0-29*D,'7':t0-6*D,todo:0}[ui.rep]??0}
function pReportes(){
  const t0=TODAY(),from=repFrom();
  const L=S.ships.filter(s=>s.created>=from&&live(s)),venta=sum(L,s=>s.price),cost=sum(L,s=>s.cost);
  const byC=CN.map(c=>{const x=L.filter(s=>s.carrier===c),del=x.filter(s=>s.st===4&&s.pod);return{c,n:x.length,v:sum(x,s=>s.price),g:sum(x,s=>s.price-s.cost),avg:del.length?sum(del,s=>s.pod.t-s.created)/del.length/D:0}}).filter(x=>x.n).sort((a,b)=>b.v-a.v);
  const mv=Math.max(1,...byC.map(x=>x.v));
  const byCl=S.clients.map(c=>{const x=L.filter(s=>s.client===c.id);return{c,n:x.length,v:sum(x,s=>s.price),g:sum(x,s=>s.price-s.cost)}}).filter(x=>x.n).sort((a,b)=>b.v-a.v).slice(0,8);
  const byS=Object.entries(L.reduce((o,s)=>{const k=city(s.dest).s||city(s.dest).n;o[k]=(o[k]||0)+1;return o},{})).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const exp=L.filter(s=>EXPRESS.includes(s.svc)).length,rated=L.filter(s=>s.rating),avgR=rated.length?(sum(rated,s=>s.rating)/rated.length).toFixed(1):'—';
  const pays=PAYM.map(([k,l])=>[l,sum(L.filter(s=>s.pay?.m===k),s=>s.price)]).filter(x=>x[1]),mp=Math.max(1,...pays.map(p=>p[1]));
  const first=Math.min(...S.ships.map(s=>s.created)),nd=Math.min(31,Math.max(7,Math.ceil((now()-(from||first))/D)));
  const days=[...Array(nd)].map((_,i)=>t0-(nd-1-i)*D),dv=days.map(d=>sum(L.filter(s=>s.created>=d&&s.created<d+D),s=>s.price)),mx=Math.max(1,...dv),step=Math.ceil(nd/10);
  return`<div class="phead"><div><h1>Reportes</h1><p>Ganancia real por envío: lo que cobras menos lo que te cuesta cada guía.</p></div><select id="rep" aria-label="Periodo" style="width:auto">${opts([['7','Últimos 7 días'],['mes','Este mes'],['30','Últimos 30 días'],['todo','Todo']],ui.rep)}</select></div>
  <div class="kpis"><div class="kpi"><b>${L.length}</b><span class="small mut">Envíos</span></div><div class="kpi"><b>${money(venta)}</b><span class="small mut">Ventas</span></div><div class="kpi"><b>${money(cost)}</b><span class="small mut">Costo de guías</span></div><div class="kpi dark"><b>${money(venta-cost)}</b><span class="small mut">Ganancia · ${venta?Math.round((venta-cost)/venta*100):0}%</span></div><div class="kpi"><b>${money(L.length?venta/L.length:0)}</b><span class="small mut">Ticket promedio</span></div><div class="kpi"><b>${avgR}★</b><span class="small mut">Calificación (${rated.length})</span></div></div>
  <div class="card"><div class="row sp"><h2>Ventas por día</h2><span class="small mut">Mejor día: ${money(mx)}</span></div><div class="mini" style="margin-top:12px">${dv.map((v,i)=>`<div class="${v===mx?'top':''}" style="height:${v/mx*100}%" title="${esc(new Date(days[i]).toLocaleDateString('es-MX')+': '+money(v))}"></div>`).join('')}</div><div class="colx">${days.map((d,i)=>`<span>${i%step===0?new Date(d).getDate():''}</span>`).join('')}</div></div>
  <div class="g2"><div class="card"><h2>Por paquetería</h2><div style="margin-top:12px">${byC.map((x,i)=>`<div class="hbar${i===0?' top':''}"><b>${x.c}</b><div class="tr"><div style="width:${x.v/mv*100}%"></div></div><span class="small"><b>${money(x.v)}</b></span></div>`).join('')}</div>
    <div class="scroll" style="margin-top:14px"><table><thead><tr><th>Paquetería</th><th class="num">Envíos</th><th class="num">Ganancia</th><th class="num">Margen</th><th class="num">Días prom.</th></tr></thead><tbody>${byC.map(x=>`<tr><td>${cb(x.c)}</td><td class="num">${x.n}</td><td class="num">${money(x.g)}</td><td class="num">${Math.round(x.g/x.v*100)}%</td><td class="num">${x.avg?x.avg.toFixed(1):'—'}</td></tr>`).join('')}</tbody></table></div></div>
   <div class="card"><h2>Mejores clientes</h2><div class="scroll" style="margin-top:12px"><table><thead><tr><th>Cliente</th><th class="num">Envíos</th><th class="num">Ventas</th><th class="num">Ganancia</th></tr></thead><tbody>${byCl.map(x=>`<tr class="click" data-act="client" data-id="${esc(x.c.id)}" tabindex="0"><td>${esc(x.c.name)}</td><td class="num">${x.n}</td><td class="num">${money(x.v)}</td><td class="num">${money(x.g)}</td></tr>`).join('')}</tbody></table></div></div></div>
  <div class="g2"><div class="card"><h2>Destinos principales</h2><div style="margin-top:12px">${byS.map(([k,n],i)=>`<div class="hbar${i===0?' top':''}"><b>${esc(k)}</b><div class="tr"><div style="width:${n/byS[0][1]*100}%"></div></div><span class="small">${n}</span></div>`).join('')}</div></div>
   <div class="card"><h2>Mezcla de servicio y pago</h2><div class="kv" style="margin-top:12px"><div><span>Express</span><b>${exp} (${L.length?Math.round(exp/L.length*100):0}%)</b></div><div><span>Económico</span><b>${L.length-exp}</b></div><div><span>Internacionales</span><b>${L.filter(s=>city(s.dest).i).length}</b></div><div><span>Con incidencia</span><b>${L.filter(s=>s.ev.some(e=>e.bad)).length}</b></div></div>
    <div style="margin-top:14px">${pays.map(([l,v])=>`<div class="hbar"><b>${l}</b><div class="tr"><div style="width:${v/mp*100}%"></div></div><span class="small">${money(v)}</span></div>`).join('')}</div></div></div>
  <div class="card row sp"><div><h3>Exportar</h3><p class="small mut">Copia los ${L.length} envíos del periodo para pegarlos en Excel o Google Sheets.</p></div><button class="ghost" data-act="copycsv">Copiar como CSV</button></div>`;
}
function pTarifas(){
  const ex=rates('Guadalajara, JAL',5,ctxFor(null)),mx=Math.max(1,...ex.map(x=>x.price));
  return`<div class="phead"><div><h1>Tarifas</h1><p>Lo que te cuesta cada servicio y cuánto le ganas. Margen general: ${S.biz.margin}%.</p></div><button class="ghost" data-act="rtreset">Restaurar tarifas</button></div>
  <form class="card flat" id="frt"><div class="scroll"><table class="stack"><thead><tr><th>Paquetería</th><th>Servicio</th><th>Días base</th><th>Base 1 kg ($)</th><th>Kg adicional ($)</th><th>Margen propio (%)</th></tr></thead><tbody>
  ${CN.map(c=>CARR[c].sv.map(([sv],i)=>{const[d,b,p]=svcRow(S.rt,c,sv);return`<tr><td>${i?'':cb(c)}</td><td><b>${esc(sv)}</b></td><td><input aria-label="Días ${c} ${sv}" data-rt="${c}|${sv}|0" value="${d}" inputmode="numeric" style="width:80px"></td><td><input aria-label="Base ${c} ${sv}" data-rt="${c}|${sv}|1" value="${b}" inputmode="decimal" style="width:100px"></td><td><input aria-label="Kg adicional ${c} ${sv}" data-rt="${c}|${sv}|2" value="${p}" inputmode="decimal" style="width:100px"></td><td>${i?'':`<input aria-label="Margen ${c}" data-cm="${c}" value="${esc(S.carriers[c].margin)}" placeholder="${S.biz.margin}" inputmode="numeric" style="width:90px">`}</td></tr>`}).join('')).join('')}
  </tbody></table></div><div style="padding:16px" class="row"><button class="red">Guardar tarifas</button><span class="small mut">Costo base sin zona. Cada nivel de zona del destino suma 16%.</span></div></form>
  <div class="card"><h2>Ejemplo: 5 kg a Guadalajara</h2><div style="margin-top:12px">${ex.slice(0,8).map(x=>`<div class="hbar${x.rec?' top':''}"><b class="small">${esc(x.c)} ${esc(x.sv)}</b><div class="tr"><div style="width:${x.price/mx*100}%"></div></div><span class="small"><b>${money(x.price)}</b> · +${money(x.gain)}</span></div>`).join('')}</div></div>`;
}
function pAjustes(){
  const b=S.biz;
  return`<div class="phead"><div><h1>Configuración</h1><p>Tu marca, tu equipo y tus paqueterías.</p></div></div>
  <div class="g2"><form class="card grid" id="fbiz"><h3>Tu negocio</h3><label>Nombre<input id="bn" value="${esc(b.name)}"></label><label>Ciudad de la tienda<input id="bc" value="${esc(b.city)}"></label><label>Dirección<input id="ba" value="${esc(b.addr)}"></label><label>Horario<input id="bh" value="${esc(b.hours)}"></label>
   <div class="fg"><label>WhatsApp de la tienda<input id="bw" inputmode="tel" value="${esc(b.wa)}"></label><label>Correo<input id="be" value="${esc(b.email)}"></label></div><div class="fg"><label>Dominio de rastreo<input id="bd" value="${esc(b.domain)}"></label><label>Margen general (%)<input id="bm" inputmode="numeric" value="${esc(b.margin)}"></label></div>
   <label class="chk"><input type="checkbox" id="bauto"${b.auto?' checked':''}>Actualizar rastreo solo cada minuto (demo)</label><button>Guardar</button></form>
  <div class="card"><h3>Paqueterías conectadas</h3><p class="small mut" style="margin:4px 0 8px">Con tus cuentas de empresa. En el demo es de ejemplo.</p>
   ${CN.map(c=>`<div class="conn">${clogo(c)}<div><b>${c}</b><div class="small mut">${S.carriers[c].on?'Rastreo y guías activos':'Apagada: no sale en cotizaciones'} · recolección <input aria-label="Hora de recolección ${c}" data-act="pickh" data-c="${c}" value="${esc(S.carriers[c].pick)}" style="width:80px;min-height:32px;padding:2px 8px;display:inline-block"></div></div><label class="chk" style="min-height:0"><input type="checkbox" data-act="cartog" data-c="${c}"${S.carriers[c].on?' checked':''}>Activa</label></div>`).join('')}</div></div>
  <div class="g2"><div class="card grid"><h3>Equipo</h3>${S.users.map(u=>`<div class="addr"><div><b>${esc(u.name)}</b> <span class="tag">${esc(u.role)}</span><div class="small mut">PIN ••••</div></div>${u.id!==ui.user?`<button class="ghost sm" data-act="userdel" data-id="${esc(u.id)}">Quitar</button>`:'<span class="small mut">Tú</span>'}</div>`).join('')}
   <form id="fuser" class="grid"><div class="fg"><label>Nombre<input id="un"></label><label>Rol<select id="ur">${opts([['mostrador','Mostrador (no ve ganancias)'],['dueño','Dueño (ve todo)']])}</select></label><label>PIN<input id="up" inputmode="numeric" maxlength="4"></label></div><button class="ghost">Agregar usuario</button></form></div>
   <div class="card grid"><h3>Bitácora</h3><div style="max-height:320px;overflow-y:auto">${S.log.slice(0,60).map(l=>`<div class="small" style="padding:6px 0;border-bottom:1px solid var(--line)"><b>${esc(l.u)}</b> · ${esc(l.txt)} <span class="mut">· ${fdt(l.t)}</span></div>`).join('')}</div></div></div>
  <div class="card grid"><h3>Respaldo</h3><p class="small mut">Copia todos tus datos o restaura un respaldo pegándolo aquí.</p><div class="row"><button class="ghost" data-act="backup">Copiar respaldo</button><button class="ghost" data-act="reset">Reiniciar demo</button></div><textarea id="restore" rows="3" aria-label="Respaldo a restaurar" placeholder="Pega aquí un respaldo para restaurarlo"></textarea><button class="ghost" data-act="restore" style="justify-self:start">Restaurar</button></div>`;
}

/* ================= paleta, atajos, notificaciones ================= */
function paletteItems(q){
  q=q.toLowerCase().trim();const out=[];
  NAV.filter(n=>!n[2]||owner()).forEach(([k,l])=>out.push({t:'Ir a '+l,k:'Sección',run:()=>{ui.tab=k;closeAll();render()}}));
  out.push({t:'Nuevo envío',k:'N',run:()=>{ui.tab='nuevo';ui.nmode='cotizar';closeAll();render()}},{t:'Nuevo cliente',k:'Acción',run:()=>openModal(newClientModal())},{t:'Actualizar rastreo',k:'Acción',run:()=>{closeAll();runSync(false)}});
  S.clients.forEach(c=>out.push({t:c.id+' · '+c.name,k:'Cliente',s:c.phone+' '+c.rfc,run:()=>{closeAll();ui.dr=['client',c.id];openDrawer(clientDrawer(c))}}));
  S.ships.forEach(s=>out.push({t:s.guia+' · '+(cl(s.client)?.name||''),k:s.carrier,s:s.id+' '+s.dest,run:()=>{closeAll();ui.dr=['ship',s.id];openDrawer(shipDrawer(s))}}));
  return(q?out.filter(o=>(o.t+' '+(o.s||'')+' '+o.k).toLowerCase().includes(q)):out.slice(0,12)).slice(0,12);
}
let palSel=0,palList=[];
function openPalette(){openModal(`<input id="pal" placeholder="Busca guía, cliente, sección o acción…" autocomplete="off" aria-label="Buscar"><div class="palette" id="palr" role="listbox"></div><p class="note"><kbd>↑</kbd> <kbd>↓</kbd> para moverte, <kbd>Enter</kbd> para abrir, <kbd>Esc</kbd> para cerrar</p>`);palSel=0;palDraw('');$('pal').focus()}
function palDraw(q){palList=paletteItems(q);palSel=Math.min(palSel,Math.max(0,palList.length-1));$('palr').innerHTML=palList.map((o,i)=>`<button role="option" aria-selected="${i===palSel}" class="${i===palSel?'sel':''}" data-act="palgo" data-i="${i}">${esc(o.t)}<span class="k">${esc(o.k)}</span></button>`).join('')||'<p class="empty">Sin resultados</p>'}
function helpModal(){return`<div class="row sp"><h2>Atajos de teclado</h2><button class="x" data-act="close" aria-label="Cerrar">✕</button></div><div class="grid">${[['Ctrl K o /','Buscar cualquier cosa'],['N','Nuevo envío'],['M','Mostrador'],['E','Envíos'],['C','Clientes'],['?','Esta ayuda'],['Esc','Cerrar ventanas']].map(([k,t])=>`<div class="row sp"><span>${t}</span><kbd>${k}</kbd></div>`).join('')}</div>`}
function inboxDrawer(){
  return`<div class="row sp"><h2>Notificaciones</h2><button class="x" data-act="close" aria-label="Cerrar">✕</button></div><div class="row"><button class="ghost sm" data-act="readall">Marcar todas como leídas</button></div>
  <div class="card inbox">${S.inbox.slice(0,40).map(n=>`<div class="li${n.read?'':' unread'}" data-act="inb" data-id="${esc(n.id)}" role="button" tabindex="0"><span class="dot${n.read?'':' bad'}"></span><div><b>${esc(n.txt)}</b><div class="xs mut">${fdt(n.t)}</div></div><span class="xs mut">›</span></div>`).join('')||'<p class="empty">Sin notificaciones.</p>'}</div>`}

/* ================= render ================= */
function render(){
  document.title=S.biz.name+(ui.view==='panel'?' · Panel':' · Rastreo');
  $('bizname').textContent=S.biz.name;
  $('v-cliente').setAttribute('aria-pressed',ui.view==='cliente');$('v-panel').setAttribute('aria-pressed',ui.view==='panel');
  const inP=ui.view==='panel'&&!!me(),un=S.inbox.filter(n=>!n.read).length;
  $('bell').hidden=!inP;$('cmdk').hidden=!inP;$('bellc').hidden=!un;$('bellc').textContent=un;
  $('app').innerHTML=ui.view==='panel'?viewPanel():viewCliente();
  const h=ui.view==='panel'?'panel-'+ui.tab:ui.c==='track'&&ui.cship?'envio-'+(shp(ui.cship)?.guia||''):'cliente';
  if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h);
  if(ui.view==='panel'&&ui.tab==='mostrador'&&me()&&$('drawer').hidden&&$('modal').hidden)setTimeout(()=>$('scan')?.focus(),0);
}
let opener=null;
function openDrawer(html){if($('drawer').hidden)opener=document.activeElement;$('dpanel').innerHTML=html;$('drawer').hidden=false;$('dpanel').scrollTop=0;$('dpanel').querySelector('button,input')?.focus()}
function openModal(html){if($('modal').hidden&&$('drawer').hidden)opener=document.activeElement;$('mbox').innerHTML=html;$('modal').hidden=false;$('mbox').querySelector('input,button')?.focus()}
function closeAll(){const was=!$('drawer').hidden||!$('modal').hidden;$('drawer').hidden=true;$('modal').hidden=true;ui.dr=null;if(was&&opener&&document.contains(opener))opener.focus();opener=null}
function closeModal(){$('modal').hidden=true;if(!$('drawer').hidden)$('dpanel').querySelector('button')?.focus();else if(opener&&document.contains(opener)){opener.focus();opener=null}}
function refreshDrawer(){if($('drawer').hidden||!ui.dr)return;const[t,id]=ui.dr,top=$('dpanel').scrollTop;if(t==='ship'&&shp(id))$('dpanel').innerHTML=shipDrawer(shp(id));if(t==='client'&&cl(id))$('dpanel').innerHTML=clientDrawer(cl(id));if(t==='inbox')$('dpanel').innerHTML=inboxDrawer();$('dpanel').scrollTop=top}
function go(view){ui.view=view;closeAll();render();scrollTo(0,0)}
function barcode(g){let x=0,s='';for(const ch of g){const n=ch.charCodeAt(0);for(let k=0;k<3;k++){const w=1+((n>>k)&1)+((n>>(k+3))&1);s+=`<rect x="${x}" y="0" width="${w}" height="54" fill="#0b0c0d"/>`;x+=w+1+((n>>(k+1))&1)}}return`<svg viewBox="0 0 ${x} 54" preserveAspectRatio="none" style="width:100%;height:54px" aria-hidden="true">${s}</svg>`}
function receipt(s){const c=cl(s.client),pm=PAYM.find(p=>p[0]===s.pay?.m)?.[1];
  return`<div class="row sp"><h2>Recibo y etiqueta</h2><button class="x" data-act="close" aria-label="Cerrar">✕</button></div>
  <div class="receipt"><div class="row sp"><b style="font:800 20px 'Inter Tight'">${esc(S.biz.name)}</b><span class="xs">${fdt(s.created)}</span></div><p class="xs" style="color:#4f5862">${esc(S.biz.addr)} · ${esc(S.biz.wa)}</p>
   <div class="kv"><div><span>Cliente</span><b>${esc(s.client)} · ${esc(c?.name)}</b></div><div><span>Folio</span><b>${esc(s.id)}</b></div><div><span>Paquetería</span><b>${esc(s.carrier)} ${esc(s.svc)}</b></div><div><span>Destino</span><b>${esc(s.dest)}</b></div><div><span>Para</span><b>${esc(s.to)}</b></div><div><span>Peso</span><b>${esc(s.kg)} kg${s.pieces>1?` · ${s.pieces} bultos`:''}</b></div></div>
   ${barcode(s.guia)}<div class="mono" style="text-align:center;font-weight:700">${esc(s.guia)}</div>
   <div class="kv" style="border-top:1px dashed #9aa3ab;padding-top:10px"><div><span>Subtotal</span><b>${money(s.price/1.16)}</b></div><div><span>IVA 16%</span><b>${money(s.price-s.price/1.16)}</b></div><div><span>Pago</span><b>${s.pay?.st==='pagado'?esc(pm):s.pay?.st==='credito'?'Crédito':'Pendiente'}</b></div><div><span>Total</span><b style="font:800 24px 'Inter Tight'">${money(s.price)}</b></div></div>
   <p class="xs" style="color:#4f5862">Rastrea en ${esc(S.biz.domain)}/r/${esc(s.guia)} · Llega aprox. ${esc(relDay(s.eta))}</p></div>
  <div class="receipt" style="border:2px solid #0b0c0d"><div class="row sp"><b style="font:800 34px 'Inter Tight'">${esc(s.id)}</b><b style="font:800 20px 'Inter Tight'">${esc(s.carrier.toUpperCase())}</b></div><div class="row sp"><span>${esc(c?.name)}</span><span>${esc(city(s.dest).n)}</span></div><p class="xs" style="color:#4f5862">Etiqueta interna para identificar el paquete en tienda${s.pieces>1?` · pegar en los ${s.pieces} bultos`:''}</p></div>
  <div class="row"><button class="red" data-act="close">Listo</button><button class="ghost" data-act="copy" data-t="${esc(`${S.biz.name}\nFolio ${s.id}\n${s.carrier} ${s.svc} · Guía ${s.guia}\nDestino ${s.dest}\nTotal ${money(s.price)}\nRastreo: ${S.biz.domain}/r/${s.guia}`)}">Copiar datos</button>${c?`<a href="${esc(wa(c.phone,`Tu recibo de ${S.biz.name}\nFolio ${s.id} · ${s.carrier} ${s.svc}\nGuía ${s.guia}\nTotal ${money(s.price)}\nRastrea: ${S.biz.domain}/r/${s.guia}`))}" target="_blank" rel="noopener"><button class="ghost" tabindex="-1">Mandar por WhatsApp</button></a>`:''}</div><p class="note">En la versión real se imprime en tu impresora de tickets o de etiquetas.</p>`}
function newClientModal(){return`<div class="row sp"><h2>Nuevo cliente</h2><button class="x" data-act="close" aria-label="Cerrar">✕</button></div>
  <form id="fcl" class="grid"><label>Nombre o negocio<input id="ncn" required></label><label>WhatsApp<input id="ncw" inputmode="tel" placeholder="52 55 5555 0000" required></label><label>Etiquetas<input id="nct" placeholder="Empresa, Frecuente"></label><div id="ncdup"></div><button class="red">Crear y mandar acceso</button><p class="note">Se asigna el siguiente código y un PIN de 4 dígitos.</p></form>`}
function copy(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Copiado'),()=>openModal(`<div class="row sp"><h2>Copia este texto</h2><button class="x" data-act="close" aria-label="Cerrar">✕</button></div><textarea rows="10" readonly aria-label="Texto para copiar">${esc(t)}</textarea>`))}
function readNf(){const v=id=>$(id)?.value;if(!$('fnew'))return;nf.client=v('nc');nf.kg=v('nkg');nf.l=v('nl');nf.a=v('na');nf.h=v('nh');nf.pieces=Math.max(1,Math.min(20,parseInt(v('npc'))||1));nf.content=v('nco');nf.value=v('nval');nf.ins=$('nins').checked;nf.dest=v('nd');nf.cp=v('ncp');nf.to=v('nto');nf.phone=v('nph');nf.addr=v('nad');nf.disc=v('ndisc');nf.pm=v('npm');nf.paid=$('npaid').checked;nf.rate=document.querySelector('[name=nrate]:checked')?.value||nf.rate}
function readCf(){if(!$('fcsend'))return;cf.dest=$('cdest').value;cf.kg=$('ckg').value;cf.note=$('cnote').value;cf.pickup=$('cpick').checked;cf.value=$('cval').value;cf.ins=$('cins').checked;cf.rate=document.querySelector('[name=crate]:checked')?.value||cf.rate}
function softRender(t){const txt=t.matches('input[type=text],input:not([type]),input[inputmode],textarea');const go=()=>{const a=document.activeElement,id=a?.id,pos=a?.selectionStart;render();if(id&&$(id)){$(id).focus();try{$(id).setSelectionRange(pos,pos)}catch(e){}}};if(txt)setTimeout(go,180);else go()}
function rerenderKeep(id){const el=$(id),pos=el?.selectionStart;render();const n=$(id);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}}
function addShip(o){
  const c=o.carrier,svc=o.svc||CARR[c].sv[0][0],r=rates(o.dest,o.kg||1,ctxFor(o.client)).find(x=>x.c===c&&x.sv===svc);
  const s={id:'E'+(Math.max(1000,...S.ships.map(x=>+x.id.slice(1)))+1),guia:o.guia,carrier:c,svc,client:o.client,dest:o.dest,to:o.to||'Destinatario',phone:o.phone||'',addr:o.addr||'',cp:o.cp||'',content:o.content||'Paquete',kg:o.kg||1,pieces:o.pieces||1,value:+o.value||0,ins:o.ins||0,disc:o.disc||0,
    cost:o.cost??r?.cost??0,price:o.price??r?.price??0,days:r?.days||3,st:0,exc:null,created:now(),eta:addBiz(now(),r?.days||3),ev:[{t:now(),s:0,txt:'Recibido en tienda'}],rating:0,comment:'',pod:null,notes:[],cancel:false,inv:null,pay:o.pay||{st:'pendiente',m:'',t:0}};
  S.ships.unshift(s);notify(s,'0');log(`Alta de guía ${s.guia} (${c}) para ${s.client}`);return s;
}
function runSync(silent){let n=0;S.ships.forEach(s=>{if(s.st>0&&active(s)){const r=Math.random();if(r<.06&&!s.exc){setExc(s,pick(['demora','ausente'],Math.random));n++}else if(r<.45){advance(s);n++}}});n+=flushQueue();S.lastSync=now();save();if(!silent){render();refreshDrawer();toast(n?`${n} envíos actualizados · avisos enviados`:'Sin cambios en las paqueterías')}return n}
function csvOf(L){return['Folio,Fecha,Cliente,Paquetería,Servicio,Guía,Destino,Estatus,Pago,Costo,Precio,Ganancia',...L.map(s=>[s.id,new Date(s.created).toLocaleDateString('es-MX'),cl(s.client)?.name,s.carrier,s.svc,"'"+s.guia,s.dest,s.cancel?'Cancelado':s.exc?EXC[s.exc]:ST[s.st],s.pay?.st,owner()?s.cost:'',s.price,owner()?s.price-s.cost:''].map(x=>`"${String(x??'').replace(/"/g,'""')}"`).join(','))].join('\n')}
function tryPin(){if(ui.pin.length<4){render();return}const u=S.users.find(x=>x.pin===ui.pin);ui.pin='';if(u){ui.user=u.id;try{sessionStorage.setItem('paq-user',u.id)}catch(e){}log('Inició sesión');save();render();toast(`Hola, ${u.name}`)}else{render();toast('PIN incorrecto')}}

/* ================= acciones ================= */
const A={
  cgo:b=>{ui.c=b.dataset.k;if(ui.c==='avisos'){const c=cl(ui.me);if(c){c.seen=now();save()}}render();scrollTo(0,0)},
  cflt:b=>{ui.cflt=b.dataset.k;render()},
  ctrack:b=>{closeAll();ui.c='track';ui.cship=b.dataset.id;render();scrollTo(0,0)},
  cback:()=>{ui.c='home';ui.cship=null;ui.multi=null;render()},
  tryguia:b=>{$('tg').value=b.textContent;$('ftrack').requestSubmit()},
  trackg:b=>{$('tg').value=b.dataset.g;$('ftrack').requestSubmit()},
  qsize:b=>{qf.size=b.dataset.k;render()},
  logout:()=>{ui.me=null;ui.c='home';render()},
  cwa:()=>{const c=cl(ui.me);if(!c)return;c.wa=!c.wa;log(`${c.name} ${c.wa?'activó':'desactivó'} sus avisos`);save();render();toast(c.wa?'Listo, te avisaremos por WhatsApp':'Avisos desactivados')},
  rate:b=>{const s=shp(b.dataset.id),n=+b.dataset.n;s.rating=n;if(n<=3)inbox('rating',`${cl(s.client)?.name} calificó con ${n}★ su envío a ${city(s.dest).n}`,s.id);save();render();toast('¡Gracias por calificarnos!')},
  resched:b=>{const s=shp(b.dataset.id),t=+b.dataset.t;s.eta=t;s.ev.unshift({t:now(),s:s.st,txt:`Cliente reprogramó la entrega para ${relDay(t)}`});inbox('resched',`${cl(s.client)?.name} reprogramó la entrega de ${s.guia} para ${relDay(t)}`,s.id);save();render();toast('Entrega reprogramada')},
  repeat:b=>{const s=shp(b.dataset.id);cf={...cf,dest:city(s.dest).label,kg:String(s.kg),note:s.content,rate:null};ui.c='send';render();scrollTo(0,0);toast('Copiamos los datos de tu envío anterior')},
  askinv:b=>{const s=shp(b.dataset.id),c=cl(s.client);if(!c.rfc){ui.c='account';render();scrollTo(0,0);toast('Primero captura tus datos fiscales');return}const f={id:'F'+(301+S.invs.length),ship:s.id,client:c.id,t:now(),st:'solicitada'};S.invs.unshift(f);s.inv='solicitada';inbox('factura',`${c.name} pidió factura del envío ${s.guia}`,f.id);save();render();toast('Factura solicitada. Te avisamos cuando esté lista.')},
  bookdel:b=>{const c=cl(ui.me);c.book.splice(+b.dataset.i,1);save();render()},
  csize:b=>{readCf();cf.size=b.dataset.k;render()},
  copy:b=>copy(b.dataset.t),
  pin:b=>{const k=b.dataset.k;if(k==='⌫')ui.pin=ui.pin.slice(0,-1);else if(ui.pin.length<4)ui.pin+=k;tryPin()},
  lock:()=>{log('Cerró sesión');ui.user=null;ui.pin='';try{sessionStorage.removeItem('paq-user')}catch(e){}save();render()},
  tab:b=>{ui.tab=b.dataset.k;ui.lim=60;ui.sel=[];closeAll();render();scrollTo(0,0)},
  flt:b=>{if(b.dataset.f){ui.filt=b.dataset.f;ui.tab='envios'}else ui.tab=b.dataset.k;ui.lim=60;ui.range='todo';ui.sel=[];closeAll();render();scrollTo(0,0)},
  sort:b=>{const k=b.dataset.k;if(ui.sort===k)ui.dir*=-1;else{ui.sort=k;ui.dir=k==='cliente'||k==='destino'?1:-1}render()},
  more:()=>{ui.lim=(ui.lim||60)+60;render()},
  ship:b=>{ui.dr=['ship',b.dataset.id];openDrawer(shipDrawer(shp(b.dataset.id)))},
  client:b=>{ui.dr=['client',b.dataset.id];openDrawer(clientDrawer(cl(b.dataset.id)))},
  close:b=>{if(b.closest('#mbox')||b.parentElement?.id==='modal')closeModal();else closeAll()},
  adv:b=>{const s=shp(b.dataset.id);advance(s);log(`${s.guia}: ${ST[s.st]}`);save();render();refreshDrawer();toast(`${ST[s.st]} · aviso enviado`)},
  adv1:b=>{const s=shp(b.dataset.id);advance(s);log(`${s.guia} entregado a ${s.carrier}`);save();$('scanres').innerHTML=scanCard(s);toast(`Entregado a ${s.carrier} · cliente avisado`)},
  resolve:b=>{snap();const s=shp(b.dataset.id);resolve(s);log(`Resolvió incidencia de ${s.guia}`);save();render();refreshDrawer();toast('Incidencia resuelta',1)},
  receipt:b=>openModal(receipt(shp(b.dataset.id))),
  edit:b=>openModal(editModal(shp(b.dataset.id))),
  dup:b=>{const s=shp(b.dataset.id);nf={...NF0,client:s.client,dest:city(s.dest).label,to:s.to,phone:s.phone,addr:s.addr,cp:s.cp,content:s.content,kg:s.kg,rate:s.carrier+'|'+s.svc};ui.tab='nuevo';ui.nmode='cotizar';closeAll();render();scrollTo(0,0);toast('Envío duplicado, revisa y genera')},
  cancel:b=>openModal(`<h2>¿Cancelar este envío?</h2><p class="mut">La guía se marca como cancelada y no se cobra. Si ya pagó, registra la devolución.</p><div class="row"><button class="red" data-act="cancelok" data-id="${esc(b.dataset.id)}">Sí, cancelar</button><button class="ghost" data-act="close">No</button></div>`),
  cancelok:b=>{snap();const s=shp(b.dataset.id);s.cancel=true;s.exc=null;s.ev.unshift({t:now(),s:s.st,txt:'Envío cancelado en tienda'});log(`Canceló ${s.guia}`);save();closeModal();render();refreshDrawer();toast('Envío cancelado',1)},
  cobrar:b=>{const s=shp(b.dataset.id);openModal(`<h2>Cobrar ${money(s.price)}</h2><p class="mut">${esc(cl(s.client)?.name)} · ${esc(s.guia)}</p><div class="grid">${PAYM.filter(p=>p[0]!=='credito').map(([k,l])=>`<button class="${k==='efectivo'?'red':'ghost'}" data-act="payok" data-id="${s.id}" data-m="${k}">${l}</button>`).join('')}</div><button class="ghost" data-act="close">Cancelar</button>`)},
  payok:b=>{const s=shp(b.dataset.id);s.pay={st:'pagado',m:b.dataset.m,t:now()};log(`Cobró ${money(s.price)} (${b.dataset.m}) de ${s.guia}`);save();closeModal();if($('scanres')){$('scanres').innerHTML=scanCard(s)}else render();refreshDrawer();toast('Pago registrado')},
  cobrar2:b=>{const s=shp(b.dataset.id),m=$('pm-'+s.id).value;s.pay={st:'pagado',m,t:now()};log(`Cobró ${money(s.price)} (${m}) de ${s.guia}`);save();render();toast('Pago registrado')},
  payall:b=>{snap();const c=cl(b.dataset.id);S.ships.filter(s=>s.client===c.id&&live(s)&&s.pay?.st!=='pagado').forEach(s=>s.pay={st:'pagado',m:'transferencia',t:now()});log(`Registró pago total de ${c.name}`);save();render();refreshDrawer();toast('Saldo liquidado',1)},
  asclient:b=>{const s=shp(b.dataset.id);ui.me=s.client;ui.c='track';ui.cship=s.id;go('cliente')},
  asclientc:b=>{ui.me=b.dataset.id;ui.c='home';go('cliente')},
  sync:()=>runSync(false),
  handoff:b=>{snap();const c=b.dataset.c,p=S.ships.filter(s=>s.st===0&&s.carrier===c&&live(s));p.forEach(s=>advance(s));S.handoffs.push({c,t:now(),n:p.length,u:me()?.name});log(`Entregó ${p.length} paquetes a ${c}`);save();render();toast(`${p.length} paquetes entregados a ${c} · clientes avisados`,1)},
  manifest:b=>openModal(manifest(b.dataset.c)),
  nmode:b=>{ui.nmode=b.dataset.k;ui.tab='nuevo';render()},
  nsize:b=>{readNf();const z=SIZES.find(x=>x[0]===b.dataset.k);nf.size=z[0];nf.kg=z[2];[nf.l,nf.a,nf.h]=z[3];render()},
  ndest:b=>{readNf();nf.dest=b.dataset.d;render()},
  newclient:()=>openModal(newClientModal()),
  procreq:b=>{const r=S.reqs.find(x=>x.id===b.dataset.id),z=SIZES.find(x=>x[0]===r.size);nf={...NF0,client:r.client,size:r.size,kg:r.kg,l:z[3][0],a:z[3][1],h:z[3][2],dest:r.dest,content:r.note,req:r.id};ui.tab='nuevo';ui.nmode='cotizar';closeAll();render();scrollTo(0,0)},
  rejreq:b=>{snap();const r=S.reqs.find(x=>x.id===b.dataset.id);r.st='descartado';log(`Descartó pre-registro ${r.id}`);save();render();toast('Pre-registro descartado',1)},
  newfor:b=>{nf={...NF0,client:b.dataset.id};ui.tab='nuevo';ui.nmode='cotizar';closeAll();render();scrollTo(0,0)},
  impgo:()=>{ui.imp=$('imp').value;const rows=parseImp().filter(r=>r.ok);rows.forEach(r=>addShip({guia:r.guia,carrier:r.car,client:r.c.id,dest:r.dest,to:'Por confirmar',cost:0,price:0}));ui.imp=null;save();ui.tab='envios';ui.filt='hoy';render();toast(rows.length?`${rows.length} guías importadas · clientes avisados`:'No había guías válidas')},
  newpin:b=>{const c=cl(b.dataset.id);c.pin=String(1000+rint(9000));log(`Nuevo PIN para ${c.id}`);save();refreshDrawer();toast('PIN nuevo: '+c.pin)},
  deact:b=>{const c=cl(b.dataset.id);c.active=!c.active;log(`${c.active?'Reactivó':'Desactivó'} a ${c.name}`);save();render();refreshDrawer();toast(c.active?'Cliente reactivado':'Cliente desactivado')},
  seg:b=>{ui.seg=b.dataset.k;render()},
  autotog:b=>{S.auto[b.dataset.k]=b.checked?1:0;save();toast(b.checked?'Aviso activado':'Aviso desactivado')},
  evsel:b=>{ui.ev=b.dataset.k;render()},
  ins:b=>{const t=$('tpl'),p=t.selectionStart??t.value.length;t.value=t.value.slice(0,p)+b.dataset.v+t.value.slice(t.selectionEnd??p);t.focus();t.setSelectionRange(p+b.dataset.v.length,p+b.dataset.v.length);t.dispatchEvent(new Event('input',{bubbles:true}))},
  tplsave:()=>{S.tpl[ui.ev]=$('tpl').value;log('Editó plantilla de aviso');save();toast('Mensaje guardado')},
  tplreset:()=>{S.tpl[ui.ev]=TPL0[ui.ev];save();render()},
  copycsv:()=>copy(csvOf(S.ships.filter(s=>s.created>=repFrom()))),
  cartog:b=>{S.carriers[b.dataset.c].on=b.checked?1:0;log(`${b.checked?'Activó':'Apagó'} ${b.dataset.c}`);save();render()},
  emit:b=>{const f=S.invs.find(x=>x.id===b.dataset.id),s=shp(f.ship);f.st='emitida';if(s){s.inv='emitida';notify(s,'fact')}log(`Emitió factura ${f.id}`);save();render();toast('Factura emitida · cliente avisado')},
  selall:b=>{const L=shipFilter().slice(0,ui.lim||60).map(s=>s.id);ui.sel=b.checked?L:[];render()},
  selone:b=>{const id=b.dataset.id;ui.sel=b.checked?[...ui.sel,id]:ui.sel.filter(x=>x!==id);render()},
  bk:b=>{const L=ui.sel.map(shp).filter(Boolean),k=b.dataset.k;
    if(k==='none'){ui.sel=[];render();return}
    if(k==='csv'){copy(csvOf(L));return}
    snap();
    if(k==='aviso')L.forEach(s=>notify(s,s.exc?'x':String(Math.min(s.st,4)),true));
    if(k==='entregar')L.filter(s=>s.st===0&&live(s)).forEach(s=>advance(s));
    if(k==='pagado')L.filter(s=>s.pay?.st!=='pagado').forEach(s=>s.pay={st:'pagado',m:'efectivo',t:now()});
    log(`Acción masiva "${b.textContent}" en ${L.length} envíos`);ui.sel=[];save();render();toast(`Listo: ${L.length} envíos`,1)},
  palgo:b=>palList[+b.dataset.i]?.run(),
  inb:b=>{const n=S.inbox.find(x=>x.id===b.dataset.id);n.read=1;save();closeAll();
    if(['addr','resched','rating'].includes(n.type)&&shp(n.ref)){render();ui.dr=['ship',n.ref];openDrawer(shipDrawer(shp(n.ref)));return}
    ui.tab=n.type==='factura'?'facturas':n.type==='prereg'?'nuevo':'inicio';if(n.type==='prereg')ui.nmode='cotizar';render()},
  readall:()=>{S.inbox.forEach(n=>n.read=1);save();render();refreshDrawer()},
  userdel:b=>{S.users=S.users.filter(u=>u.id!==b.dataset.id);log('Quitó un usuario');save();render()},
  backup:()=>copy(JSON.stringify(S)),
  restore:()=>{try{const d=JSON.parse($('restore').value);if(d.v!==3||!Array.isArray(d.ships))throw 0;snap();S=d;save();render();toast('Respaldo restaurado',1)}catch(e){toast('Ese texto no es un respaldo válido')}},
  rtreset:()=>{snap();S.rt={};CN.forEach(c=>S.carriers[c].margin='');save();render();toast('Tarifas restauradas',1)},
  scanex:b=>{$('scan').value=b.dataset.g;$('fscan').requestSubmit()},
  preg:b=>{ui.preg=b.dataset.g;ui.tab='nuevo';ui.nmode='registrar';render()},
  reset:()=>openModal(`<h2>¿Reiniciar el demo?</h2><p class="mut">Se borran los cambios y vuelven los datos de ejemplo.</p><div class="row"><button class="red" data-act="resetok">Sí, reiniciar</button><button class="ghost" data-act="close">Cancelar</button></div>`),
  resetok:()=>{S=seed();save();ui.me='P001';ui.c='home';closeAll();render();toast('Demo reiniciado')}
};

/* ================= eventos ================= */
const CHKACT=['selall','selone'];
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  if(b.tagName==='INPUT'){if(CHKACT.includes(b.dataset.act)){e.stopPropagation();A[b.dataset.act](b)}return}
  if(b.tagName==='TR'&&e.target.closest('input,select,textarea,a'))return;
  const f=A[b.dataset.act];if(f){e.preventDefault();f(b,e)}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset?.act&&A[t.dataset.act]){if(!CHKACT.includes(t.dataset.act))A[t.dataset.act](t);return}
  if(t.id==='fcar'){ui.car=t.value;render()}
  else if(t.id==='frange'){ui.range=t.value;render()}
  else if(t.id==='ksort'){ui.ksort=t.value;render()}
  else if(t.id==='rep'){ui.rep=t.value;render()}
  else if(t.id==='msgc'){ui.msgClient=t.value;render()}
  else if(t.id==='qdest'){qf.dest=t.value;render()}
  else if(t.id==='rsort'){readNf();ui.rsort=t.value;render()}
  else if(t.id==='rexp'){readNf();ui.rexp=t.checked;render()}
  else if(t.id==='excsel'&&t.value){const s=shp(ui.dr[1]);setExc(s,t.value);log(`Incidencia en ${s.guia}: ${EXC[t.value]}`);save();render();refreshDrawer();toast('Incidencia registrada · cliente avisado')}
  else if(t.id==='nbook'&&t.value!==''){readNf();const b=cl(nf.client).book[+t.value];Object.assign(nf,{to:b.name,phone:b.phone,dest:b.dest,addr:b.addr,cp:b.cp});render()}
  else if(t.id==='cbook'&&t.value!==''){readCf();const b=cl(ui.me).book[+t.value];cf.book=t.value;cf.dest=b.dest;render()}
  else if(t.closest('#fnew')){readNf();softRender(t)}
  else if(t.closest('#fcsend')){readCf();softRender(t)}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='q'){ui.q=t.value;ui.lim=60;rerenderKeep('q')}
  else if(t.id==='kq'){ui.kq=t.value;rerenderKeep('kq')}
  else if(t.id==='cq'){ui.cq=t.value;rerenderKeep('cq')}
  else if(t.id==='tg'){const parts=t.value.split(/[\s,;]+/).filter(Boolean),d=$('tdet');d.innerHTML=parts.length>1?`${parts.length} guías ${parts.map(p=>detect(p)?cb(detect(p)):'').join(' ')}`:parts[0]?(detect(parts[0])?`Detectamos ${cb(detect(parts[0]))}`:'Sigue escribiendo…'):''}
  else if(t.id==='rg'){const c=detect(t.value);$('rdet').innerHTML=c?`Detectada: ${cb(c)}`:t.value?'<span class="mut">No reconocida, elige la paquetería</span>':'';if(c)$('rcar').value=c}
  else if(t.id==='tpl'){const ex=tplExample(ui.ev),txt=fill(t.value,ex,cl(ex.client));$('tplprev').textContent=txt;$('tpltest').href=wa(S.biz.wa,txt)}
  else if(t.id==='imp'){ui.imp=t.value;$('impres').innerHTML=impPreview()}
  else if(t.id==='cutc'){const exp=cashToday().by.efectivo,d=(+t.value||0)-exp;$('cutd').innerHTML=t.value?`Diferencia: <b class="${d<0?'red-t':''}">${d>=0?'+':''}${money(d)}</b>${d<0?' (falta dinero)':d>0?' (sobra dinero)':' · cuadra'}`:''}
  else if(t.id==="ncn"||t.id==="ncw"){const n=$('ncn').value.trim().toLowerCase(),p=$("ncw").value.replace(/\D/g,'');const d=S.clients.find(c=>(n.length>3&&c.name.toLowerCase().includes(n))||(p.length>=10&&c.phone.replace(/\D/g,'').endsWith(p.slice(-10))));$('ncdup').innerHTML=d?`<div class="warn">¿Ya existe? ${esc(d.id)} · ${esc(d.name)} · ${esc(d.phone)}</div>`:''}
  else if(t.id==='pal'){palSel=0;palDraw(t.value)}
  else if(t.dataset?.act==='pickh'){S.carriers[t.dataset.c].pick=t.value;save()}
});
document.addEventListener('keydown',e=>{
  const typing=e.target.matches('input,textarea,select');
  if(e.key==='Escape'){if(!$('modal').hidden){closeModal();return}if(!$('drawer').hidden){closeAll();return}}
  if(!$('modal').hidden&&$('pal')){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(palList.length){palSel=(palSel+(e.key==='ArrowDown'?1:-1)+palList.length)%palList.length;palDraw($('pal').value)}}else if(e.key==='Enter'){e.preventDefault();palList[palSel]?.run()}return}
  if(e.key==='Tab'){const box=!$('modal').hidden?$('mbox'):!$('drawer').hidden?$('dpanel'):null;if(box){const f=[...box.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled&&x.tabIndex!==-1&&x.offsetParent!==null);if(f.length){const a=f[0],z=f[f.length-1];if(!box.contains(document.activeElement)){e.preventDefault();a.focus()}else if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}return}
  if((e.key==='Enter'||e.key===' ')&&(e.target.matches('tr.click,th.sort,.inbox .li'))){e.preventDefault();e.target.click();return}
  if(ui.view==='panel'&&!me()&&!typing&&/^[0-9]$|^Backspace$/.test(e.key)){A.pin({dataset:{k:e.key==='Backspace'?'⌫':e.key}});return}
  if(ui.view!=='panel'||!me())return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();return}
  if(typing||e.ctrlKey||e.metaKey||e.altKey||!$('modal').hidden||!$('drawer').hidden)return;
  const K={'/':()=>openPalette(),n:()=>A.tab({dataset:{k:'nuevo'}}),m:()=>A.tab({dataset:{k:'mostrador'}}),e:()=>A.tab({dataset:{k:'envios'}}),c:()=>A.tab({dataset:{k:'clientes'}}),'?':()=>openModal(helpModal())}[e.key.toLowerCase()];
  if(K){e.preventDefault();K()}
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;
  if(f.id==='ftrack'){const parts=[...new Set($('tg').value.split(/[\s,;]+/).map(x=>x.toUpperCase()).filter(Boolean))];if(!parts.length)return;
    S.recent=[...parts,...S.recent.filter(g=>!parts.includes(g))].slice(0,6);save();
    if(parts.length>1){ui.multi=parts;ui.c='multi';render();scrollTo(0,0);return}
    const g=parts[0],s=S.ships.find(x=>x.guia===g);if(s){ui.c='track';ui.cship=s.id;render();scrollTo(0,0)}else{const dc=detect(g),u=dc&&carrierUrl(dc,g);$('tdet').innerHTML=`<span style="color:#fff">No encontramos esa guía en nuestra tienda${dc?`. Parece de ${esc(dc)}: `:'. '}</span>${u?`<a style="color:#fff" href="${esc(u)}" target="_blank" rel="noopener">buscarla en ${esc(dc)}</a>`:''}`}}
  else if(f.id==='flogin'){const c=cl($('lc').value.trim().toUpperCase());if(c&&c.active&&c.pin===$('lp').value.trim()){ui.me=c.id;ui.c='home';render();scrollTo(0,0)}else toast('Código o PIN incorrecto')}
  else if(f.id==='fcsend'){readCf();const c=cl(ui.me);if(!cf.rate){toast('Elige una opción');return}const[car,sv]=cf.rate.split('|');
    const id='R'+(503+S.reqs.length);S.reqs.push({id,client:c.id,dest:cf.dest,size:cf.size,kg:+cf.kg||SIZES.find(x=>x[0]===cf.size)[2],pickup:cf.pickup,t:now(),st:'pendiente',note:[`Eligió ${car} ${sv}`,cf.note,cf.ins?`Asegurar por ${money(+cf.value||0)}`:''].filter(Boolean).join(' · ')});inbox('prereg',`${c.name} pre-registró un envío a ${city(cf.dest).n}${cf.pickup?' (pide recolección)':''}`,id);save();
    const pk=cf.pickup;cf={...cf,note:'',value:'',ins:false,pickup:false};render();
    openModal(`<h2>¡Listo! Folio ${esc(id)}</h2><p>${pk?'Te confirmamos por WhatsApp la hora de recolección.':'Llévalo a la tienda y di tu folio. Ya tenemos todo listo.'}</p><div class="kv"><div><span>Destino</span><b>${esc(cf.dest)}</b></div><div><span>Paquetería</span><b>${esc(car)} ${esc(sv)}</b></div></div><p class="small mut">${esc(S.biz.hours)} · ${esc(S.biz.addr)}</p><button class="red" data-act="close">Entendido</button>`)}
  else if(f.id==='facc'){const c=cl(ui.me);c.name=$('acn').value.trim()||c.name;c.phone=$('acp').value.trim()||c.phone;c.email=$('acm').value.trim();c.wa=$('acwa').checked;save();render();toast('Datos guardados')}
  else if(f.id==='ffis'){const c=cl(ui.me),rfc=$('frfc').value.trim().toUpperCase();if(rfc&&!/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(rfc)){toast('Revisa tu RFC (12 o 13 caracteres)');return}if($('fcp').value&&!/^\d{5}$/.test($('fcp').value)){toast('El C.P. fiscal es de 5 dígitos');return}Object.assign(c,{rfc,cpf:$('fcp').value,razon:$('frz').value.trim(),regimen:$('frg').value});save();render();toast('Datos fiscales guardados')}
  else if(f.id==='fbook'){const c=cl(ui.me),n=$('bkn').value.trim();if(!n){toast('Escribe el nombre');return}c.book.push({name:n,phone:$('bkp').value.trim(),dest:$('bkd').value,cp:$('bkc').value.trim(),addr:$('bka').value.trim()});save();render();toast('Contacto guardado')}
  else if(f.id==='fpin'){const c=cl(ui.me);if($('pin0').value!==c.pin){toast('El PIN actual no coincide');return}if(!/^\d{4}$/.test($('pin1').value)){toast('El PIN nuevo debe ser de 4 dígitos');return}c.pin=$('pin1').value;save();render();toast('PIN actualizado')}
  else if(f.id==='faddr'){const s=shp(f.dataset.id);s.addr=$('fa1').value.trim();s.cp=$('fa2').value.trim();s.ev.unshift({t:now(),s:s.st,txt:'El cliente envió la dirección corregida'+($('fa3').value?': '+$('fa3').value:'')});inbox('addr',`${cl(s.client)?.name} corrigió la dirección de ${s.guia}`,s.id);resolve(s);save();render();toast('¡Gracias! Lo liberamos hoy mismo')}
  else if(f.id==='fcom'){const s=shp(f.dataset.id);s.comment=$('ccom').value.trim();if(s.comment)inbox('rating',`${cl(s.client)?.name} dejó un comentario: "${s.comment.slice(0,60)}"`,s.id);save();render();toast('Comentario enviado')}
  else if(f.id==='fscan'){const g=$('scan').value.replace(/\s/g,'').toUpperCase();if(!g)return;const s=S.ships.find(x=>x.guia===g||x.id===g);
    if(s){ui.scan=[s.id,...ui.scan.filter(x=>x!==s.id)].slice(0,10);$('scanres').innerHTML=scanCard(s)}else{const dc=detect(g);$('scanres').innerHTML=`<div class="alert" style="margin-top:8px">No está registrada.${dc?` Parece de ${esc(dc)}.`:''} <button type="button" class="link" data-act="preg" data-g="${esc(g)}">Registrarla ahora</button></div>`}
    $('scan').value='';$('scan').focus()}
  else if(f.id==='fnew'){readNf();if(!nf.client){toast('Elige un cliente');$('nc').focus();return}const sel=rates(nf.dest,billable(nf.kg,nf.l,nf.a,nf.h),ctxFor(nf.client,{pieces:nf.pieces})).find(x=>x.c+'|'+x.sv===nf.rate);if(!sel){toast('Elige una paquetería');return}
    const c=cl(nf.client),ins=nf.ins?Math.max(50,Math.round((+nf.value||0)*0.02)):0,disc=Math.max(0,Math.min(50,+nf.disc||0)),price=Math.max(sel.cost,Math.round(sel.price*(1-disc/100)))+ins;
    if(nf.pm==='credito'&&balance(c)+price>c.credit.limit){toast('Rebasa el límite de crédito del cliente');return}
    const pay=nf.pm==='credito'?{st:'credito',m:'credito',t:now()}:nf.paid?{st:'pagado',m:nf.pm,t:now()}:{st:'pendiente',m:'',t:0};
    const s=addShip({guia:guiaFor(sel.c),carrier:sel.c,svc:sel.sv,client:nf.client,dest:nf.dest,to:nf.to||'Destinatario',phone:nf.phone,addr:nf.addr,cp:nf.cp,content:nf.content||'Paquete',kg:billable(nf.kg,nf.l,nf.a,nf.h),pieces:nf.pieces,value:nf.value,ins:ins?1:0,disc,cost:sel.cost*1,price,pay});
    if(nf.req){const r=S.reqs.find(x=>x.id===nf.req);if(r)r.st='procesado'}
    if(nf.to&&c&&!c.book.some(b=>b.name===nf.to))c.book.push({name:nf.to,phone:nf.phone,dest:nf.dest,addr:nf.addr,cp:nf.cp});
    nf={...NF0};save();render();openModal(receipt(s));toast('Guía generada · cliente avisado por WhatsApp')}
  else if(f.id==='freg'){const g=$('rg').value.replace(/\s/g,'').toUpperCase();if(g.length<8){toast('Revisa el número de guía');return}if(S.ships.some(s=>s.guia===g)){toast('Esa guía ya está registrada');return}
    const pm=$('rpm').value,s=addShip({guia:g,carrier:$('rcar').value,client:$('rcl').value,dest:$('rd').value,to:$('rto').value.trim(),cost:+($('rcost')?.value)||0,price:+$('rprice').value||0,pay:pm?{st:'pagado',m:pm,t:now()}:{st:'pendiente',m:'',t:0}});ui.preg='';save();ui.tab='envios';ui.filt='hoy';render();toast(`Guía ${s.guia} registrada · cliente avisado`)}
  else if(f.id==='fcl'){const name=$("ncn").value.trim(),ph=$("ncw").value.trim();if(!name||ph.replace(/\D/g,'').length<10){toast('Escribe nombre y WhatsApp de 10 dígitos o más');return}
    const id='P'+String(Math.max(...S.clients.map(c=>+c.id.slice(1)))+1).padStart(3,'0');
    S.clients.push({id,name,phone:ph,tags:$('nct').value.split(',').map(x=>x.trim()).filter(Boolean),pin:String(1000+rint(9000)),wa:true,notes:'',created:now(),email:'',rfc:'',razon:'',cpf:'',regimen:'',disc:0,credit:{on:0,limit:0},book:[],active:true});
    log(`Creó cliente ${id} · ${name}`);const inNew=ui.tab==='nuevo'&&ui.view==='panel';if(inNew){readNf();nf.client=id}save();closeAll();render();if(!inNew){ui.dr=['client',id];openDrawer(clientDrawer(cl(id)))}toast(`Cliente ${id} creado`)}
  else if(f.id==='fcli'){const c=cl(f.dataset.id);c.name=$('kn').value.trim()||c.name;c.phone=$('kp').value.trim()||c.phone;c.wa=$('kwa').checked;c.tags=$('ktags').value.split(',').map(x=>x.trim()).filter(Boolean);c.notes=$('knotes').value;
    if($('kdisc')){c.disc=Math.max(0,Math.min(50,+$('kdisc').value||0));c.credit={on:$('kcred').checked?1:0,limit:+$('klim').value||0}}log(`Actualizó cliente ${c.id}`);save();render();refreshDrawer();toast('Cliente actualizado')}
  else if(f.id==='fedit'){const s=shp(f.dataset.id);Object.assign(s,{to:$('ed1').value.trim()||s.to,phone:$('ed2').value.trim(),addr:$('ed3').value.trim(),cp:$('ed4').value.trim(),content:$('ed5').value.trim()||s.content});if($('ed6')){s.price=+$('ed6').value||s.price;s.cost=+$('ed7').value||s.cost}log(`Editó ${s.guia}`);save();closeModal();render();refreshDrawer();toast('Envío actualizado')}
  else if(f.id==='fnote'){const s=shp(f.dataset.id),t=$('ntxt').value.trim();if(!t)return;s.notes.push({t:now(),u:me()?.name||'',txt:t});save();refreshDrawer();toast('Nota agregada')}
  else if(f.id==='fcut'){const exp=cashToday().by.efectivo,cnt=+$('cutc').value;if($('cutc').value===''){toast('Escribe el efectivo contado');return}S.cuts.push({t:now(),u:me()?.name,exp,cnt});log(`Corte de caja: esperado ${money(exp)}, contado ${money(cnt)}`);save();render();toast(cnt===exp?'Corte guardado · cuadra':'Corte guardado con diferencia de '+money(cnt-exp))}
  else if(f.id==='fquiet'){const pf=parseInt($('qfrom').value),pt=parseInt($('qto').value);S.biz.quiet={on:$('qon').checked?1:0,from:Math.max(0,Math.min(23,isNaN(pf)?21:pf)),to:Math.max(0,Math.min(23,isNaN(pt)?8:pt))};save();render();toast('Horario guardado')}
  else if(f.id==='fbroad'){const seg=$('bseg').value,txt=$('btxt').value;const L=S.clients.filter(c=>c.wa&&c.active&&(SEG[seg]||SEG.todos)(c));
    L.forEach(c=>S.msgs.unshift({t:now(),to:c.id,ship:null,k:'promo',txt:fill(txt,{},c),sent:true}));log(`Mensaje masivo a ${L.length} clientes`);save();
    $('bres').innerHTML=`<p class="small"><b>${L.length} mensajes listos.</b> En la versión real salen solos. Aquí puedes abrirlos uno por uno:</p><div class="row">${L.slice(0,12).map(c=>`<a class="small" href="${esc(wa(c.phone,fill(txt,{},c)))}" target="_blank" rel="noopener">${esc(c.name.split(' ')[0])}</a>`).join(' · ')}</div>`;toast(`${L.length} mensajes preparados`)}
  else if(f.id==='frt'){f.querySelectorAll('[data-rt]').forEach(i=>{const[c,sv,ix]=i.dataset.rt.split('|'),k=c+'|'+sv;const row=(S.rt[k]||svcRow({},c,sv)).slice();row[+ix]=Math.max(0,+i.value||0);S.rt[k]=row});f.querySelectorAll('[data-cm]').forEach(i=>S.carriers[i.dataset.cm].margin=i.value.trim());log('Actualizó tarifas');save();render();toast('Tarifas guardadas')}
  else if(f.id==='fbiz'){Object.assign(S.biz,{name:$('bn').value.trim()||S.biz.name,city:$('bc').value.trim()||S.biz.city,addr:$('ba').value.trim(),hours:$('bh').value.trim(),wa:$('bw').value.trim(),email:$('be').value.trim(),domain:$('bd').value.trim()||S.biz.domain,margin:Math.max(0,Math.min(300,+$('bm').value||0)),auto:$('bauto').checked?1:0});log('Actualizó configuración');save();render();toast('Configuración guardada')}
  else if(f.id==='fuser'){const n=$('un').value.trim(),p=$('up').value;if(!n||!/^\d{4}$/.test(p)){toast('Nombre y PIN de 4 dígitos');return}if(S.users.some(u=>u.pin===p)){toast('Ese PIN ya lo usa alguien');return}S.users.push({id:uid('U'),name:n,role:$('ur').value,pin:p});log(`Agregó usuario ${n}`);save();render();toast('Usuario agregado')}
});
$('v-cliente').onclick=()=>go('cliente');
$('v-panel').onclick=()=>go('panel');
$('bell').onclick=()=>{ui.dr=['inbox'];openDrawer(inboxDrawer())};
$('cmdk').onclick=()=>openPalette();
$('logo').onclick=e=>{e.preventDefault();ui.c='home';ui.cship=null;ui.multi=null;go('cliente')};
function fromHash(){const h=location.hash.slice(1);
  if(h.startsWith('panel-')){ui.view='panel';const t=h.slice(6);if(NAV.some(n=>n[0]===t))ui.tab=t}
  else if(h==='panel'){ui.view='panel'}
  else if(h.startsWith('envio-')){const s=S.ships.find(x=>x.guia===h.slice(6));ui.view='cliente';if(s){ui.c='track';ui.cship=s.id}}
  else if(h==='cliente'){ui.view='cliente';if(ui.c==='track')ui.c='home'}}
addEventListener('hashchange',()=>{fromHash();render()});
addEventListener('claude:export',e=>e.detail.setRows('#app',S.ships.map(s=>({Folio:s.id,Fecha:new Date(s.created).toLocaleDateString('es-MX'),Cliente:s.client+' '+(cl(s.client)?.name||''),Paquetería:s.carrier+' '+s.svc,Guía:s.guia,Destino:s.dest,Estatus:s.cancel?'Cancelado':s.exc?EXC[s.exc]:ST[s.st],Pago:s.pay?.st,Precio:s.price}))));
const autoTimer=setInterval(()=>{if(!S.biz.auto||ui.view!=='panel'||!me())return;runSync(true);const a=document.activeElement;if(!(a&&a.matches('input,textarea,select'))&&$('modal').hidden){render();refreshDrawer()}},60000);
fromHash();
const hot=window.claude?.hot;
hot?.snapshot(()=>({ui,nf,cf,qf}));
const start=d=>{if(d?.ui){ui=Object.assign(ui,d.ui);if(d.nf)nf=Object.assign(nf,d.nf);if(d.cf)cf=Object.assign(cf,d.cf);if(d.qf)qf=Object.assign(qf,d.qf)}render()};
hot?.ready?hot.ready(start):start({});
}
