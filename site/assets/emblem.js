/* Project the two block faces and the coin from the SatOcula mark. */
window.mountSatGlyphEmblem = function (holder, region) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '-164 -104 328 208');
  svg.setAttribute('aria-hidden','true');
  const faces = [];
  const eyePoints = new Set();
  const highlights = new Set();
  function polygon(points, fill) {
    const el = document.createElementNS(ns,'polygon');
    el.setAttribute('fill',fill);
    el.setAttribute('stroke',fill);
    el.setAttribute('stroke-width','.45');
    faces.push({points,el});
  }
  function rim(x,y,w,h,z){
    return [[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]];
  }
  function walls(a,b,colors){
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      polygon([a[i],a[j],b[j],b[i]],colors[i]);
    }
  }
  for(const x of [-125,-7]){
    const back=rim(x,-21,97,97,-17), edge=rim(x,-21,97,97,8);
    const face=rim(x+2,-19,93,93,10);
    walls(back,edge,['#9a69fa','#4c2294','#36176e','#6b34cf']);
    walls(edge,face,['#ae83ff','#945af5','#6229bf','#a36dff']);
    const hole=rim(x+43,-4,45,48,10),floor=rim(x+43,-4,45,48,4);
    walls(face,hole,['#8641f2','#8641f2','#8641f2','#8641f2']);
    walls(hole,floor,['#140927','#311555','#311555','#140927']);
    polygon(floor,'#050505');
    const glint = rim(x+66,1,16,16,4.5);
    polygon(glint,'#ffffff');
    for (const point of [...hole, ...floor, ...glint]) eyePoints.add(point);
    for (const point of glint) highlights.add(point);
  }
  const coin={x:95,y:-50,r:23};
  const circle=z=>Array.from({length:48},(_,i)=>{
    const a=i*Math.PI/24;return [coin.x+coin.r*Math.cos(a),coin.y+coin.r*Math.sin(a),z];
  });
  const front=circle(13),back=circle(3);
  for(let i=0;i<48;i++){
    const j=(i+1)%48;
    polygon([front[i],front[j],back[j],back[i]],i%2?'#5525a5':'#7034d5');
  }
  const disk=document.createElementNS(ns,'g');
  const surface=document.createElementNS(ns,'circle');
  surface.setAttribute('r',coin.r);surface.setAttribute('fill','#8641f2');disk.append(surface);
  const texture=document.createElementNS(ns,'svg');
  for(const [key,value] of Object.entries({x:-23,y:-23,width:46,height:46,viewBox:'846.5 397 128 128'})) texture.setAttribute(key,value);
  const img=document.createElementNS(ns,'image');
  img.setAttribute('href',holder.querySelector('img').getAttribute('src'));
  img.setAttribute('width',1254);img.setAttribute('height',1254);
  texture.append(img);
  const clip=document.createElementNS(ns,'clipPath');clip.id='sg-coin-clip';clip.append(surface.cloneNode());svg.append(clip);
  const crop=document.createElementNS(ns,'g');crop.setAttribute('clip-path','url(#sg-coin-clip)');crop.append(texture);disk.append(crop);
  let x=0,y=0,tx=0,ty=0,frame=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function draw(){
    const yaw=-.32+x*.30,pitch=.19+y*.19;
    const eyeX = x * (x < 0 ? 13 : 6);
    const eyeY = y * 9;
    function point(vertex){
      let [a,b,c] = vertex;
      if (eyePoints.has(vertex)) {
        a += eyeX;
        b += eyeY;
        if (highlights.has(vertex)) {
          a += x * 4;
          b += y * 4;
        }
      }
      const px=a*Math.cos(yaw)+c*Math.sin(yaw),pz=c*Math.cos(yaw)-a*Math.sin(yaw);
      return [px,b*Math.cos(pitch)-pz*Math.sin(pitch),b*Math.sin(pitch)+pz*Math.cos(pitch)];
    }
    const layers=faces.map(({points,el})=>{
      const pts=points.map(point);
      el.setAttribute('points',pts.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' '));
      return {el,z:pts.reduce((n,p)=>n+p[2],0)/pts.length};
    });
    const o=point([coin.x,coin.y,13]),i=point([coin.x+1,coin.y,13]),j=point([coin.x,coin.y+1,13]);
    disk.setAttribute('transform','matrix('+[i[0]-o[0],i[1]-o[1],j[0]-o[0],j[1]-o[1],o[0],o[1]].join(' ')+')');
    // The entire coin sits above the blocks, so its face covers its rim.
    layers.sort((a,b)=>a.z-b.z).forEach(f=>svg.appendChild(f.el));svg.appendChild(disk);
  }
  function tick(){
    x+=(tx-x)*.13;y+=(ty-y)*.13;draw();
    frame=Math.abs(tx-x)+Math.abs(ty-y)>.004?requestAnimationFrame(tick):0;
  }
  function target(a,b){tx=a;ty=b;if(!frame && !reduce.matches)frame=requestAnimationFrame(tick);}
  function move(e){
    if(e.pointerType==='touch')return;
    const bounds = region.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const axis = (offset, size) => Math.max(-1, Math.min(1, 2*offset/size-1));
    target(axis(e.clientX-bounds.left,bounds.width),axis(e.clientY-bounds.top,bounds.height));
  }
  const reset=()=>target(0,0);
  draw();holder.append(svg);holder.classList.add('ready');
  region.addEventListener('pointermove',move);region.addEventListener('pointerleave',reset);
  return ()=>{cancelAnimationFrame(frame);region.removeEventListener('pointermove',move);region.removeEventListener('pointerleave',reset);};
};
