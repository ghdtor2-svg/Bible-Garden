(() => {
  "use strict";

  function random(seed) {
    return () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  }

  function surface(canvas, w, h, stretch) {
    const width = canvas.clientWidth || canvas.width || w;
    const height = canvas.clientHeight || canvas.height || h;
    const pixel = Math.min(globalThis.devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * pixel);
    canvas.height = Math.round(height * pixel);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const sx = canvas.width / w, sy = canvas.height / h;
    const scale = Math.min(sx, sy);
    if (stretch) ctx.scale(sx, sy);
    else ctx.setTransform(scale, 0, 0, scale, (canvas.width - w * scale) / 2, (canvas.height - h * scale) / 2);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    return ctx;
  }

  function line(c, x, y, u, v, color, weight = 1) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(u, v);
    c.strokeStyle = color; c.lineWidth = weight; c.stroke();
  }
  function oval(c, x, y, rx, ry, angle, color) {
    c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    c.fillStyle = color; c.fill();
  }
  function curve(c, x, y, a, b, u, v, color, weight) {
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(a, b, u, v);
    c.strokeStyle = color; c.lineWidth = weight; c.stroke();
  }

  globalThis.drawGarden = canvas => {
    const c = surface(canvas, 600, 320, true);
    if (!c) return;
    const r = random(1485), sky = "#344e40", straw = "#e0c999";
    // Radial cuts are interrupted at uneven intervals like ink on textured paper.
    const sunX = 382, sunY = 91, radius = 32;
    for (let i = 0; i < 150; i++) {
      const a = Math.PI * 2 * i / 150;
      const cs = Math.cos(a), sn = Math.sin(a);
      const end = radius + 10 + r() * 21 + (i % 5 === 0 ? 22 : 0);
      const start = radius + 3 + r() * 2;
      line(c, sunX + cs * start, sunY + sn * start, sunX + cs * end, sunY + sn * end, "#c6b68191", .65);
    }
    oval(c, sunX, sunY, radius, radius, 0, straw);
    for (let i = 0; i < 260; i++) {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * radius;
      const x = sunX + Math.cos(a) * rad, y = sunY + Math.sin(a) * rad;
      line(c, x, y, x + .25 + r(), y - .15, "#947d554c", .55);
    }
    for (const [x,y,s] of [[289,70,6],[309,64,4],[269,81,3]]) {
      curve(c,x-s,y-2,x-2,y-2,x,y+1,"#d5cfab",.9);
      curve(c,x,y+1,x+2,y-3,x+s,y-4,"#d5cfab",.9);
    }
    function hill(top, fill, ink, density, direction) {
      c.save();
      c.beginPath(); c.moveTo(-5, 331);
      for (let x = -5; x <= 605; x += 2) c.lineTo(x, top(x));
      c.lineTo(605, 331); c.closePath(); c.fillStyle = fill; c.fill(); c.clip();
      for (let j = 2; j < 205; j += density) {
        const shift = r() * .8;
        c.beginPath();
        for (let x = -5; x <= 605; x += 2) {
          const y = top(x + direction*j*.6) + j + shift + Math.sin(x*.06+j)*.6 + r()*.65;
          if (x === -5 || r() < .017) c.moveTo(x,y); else c.lineTo(x,y);
        }
        c.strokeStyle = ink; c.lineWidth = .55 + r() * .55; c.stroke();
      }
      c.restore();
    }
    hill(x => 172 - .045*x + 13*Math.sin(x*.018+.7) + 5*Math.cos(x*.039), "#73836c", "#a9af8f", 3.1, -1);
    hill(x => 202 - .043*x + 24*Math.sin(x*.012+1.5), "#8d997c", "#c8c9a5", 3.3, 1);
    const ridge = x => 222 - x*.075 + 24*Math.sin(x*.014+1);
    hill(ridge, "#526c55", "#b3bd96", 3, -1);
    function cypress(x, base, height, width, body, light) {
      line(c,x,base+1,x+.2,base-height*.82,body,Math.max(1,width*.22));
      for (let i = 0; i < 120; i++) {
        const f = i/119;
        const w = Math.pow(Math.sin(Math.PI*f),.7) * width*(1.1-.55*f);
        const y = base-height*.08-f*height*.92;
        const center = x + Math.sin(f*4)*width*.12;
        const left = center-w*(.7+r()*.35), right = center+w*(.7+r()*.35);
        line(c,left,y+1,right,y-1,body,1.5);
        if (i%2===0) line(c,left+.25+r()*w*.3,y,left+1+r()*w*.65,y-2.5,light,.6);
        if (i%7===0) line(c,center+w*.2,y,center+w*.52,y-3,light,.5);
      }
    }
    for (let i=0; i<30; i++) {
      const x=110+i*15+r()*7, h=4+r()*9;
      cypress(x,ridge(x)+1,h,h*.14, "#52654e","#a2ad86");
    }
    const front = x => 307 - x*.111 + 22*Math.cos(x*.013);
    hill(front, "#415946", "#91a080", 3.7, 1);
    [[416,44,4],[428,59,5],[448,35,3],[490,67,6],[503,89,8],[524,55,5],
      [540,80,7],[562,117,9],[580,96,8],[595,119,10]].forEach(([x,h,w]) =>
      cypress(x,front(x)+1,h,w,"#2d4638","#9aa786"));
    const bank = x => 316 - x*.027 + 16*Math.sin(x*.014+.4);
    hill(bank, "#314b3a", "#879477", 3.8, -1);
    for(let i=0;i<170;i++) {
      const x=120+r()*490, y=bank(x)+3+r()*31, h=2+r()*7;
      curve(c,x,y,x-2,y-h*.5,x-1-r()*3,y-h,"#bdc5a281",.65);
    }
    c.globalCompositeOperation = "destination-in";
    const fade=c.createLinearGradient(0,0,600,0);
    fade.addColorStop(0,"transparent"); fade.addColorStop(.28,"#0009"); fade.addColorStop(.49,"#000");
    c.fillStyle=fade; c.fillRect(0,0,600,320); c.globalCompositeOperation="source-over";
  };

  globalThis.drawFlower = (canvas, index) => {
    const c = surface(canvas, 112, 112, false);
    if (!c) return;
    const r = random(913 + index*23);
    const greens = ["#758450","#69804f","#748c76","#7d907a","#69804d","#73865e"];
    const stem = greens[index] || greens[0];
    function stalk(x,y,a,b,u,v,width=1.6) { curve(c,x,y,a,b,u,v,stem,width); }
    function leaf(x,y,len,width,angle,fill=stem) {
      c.save(); c.translate(x,y); c.rotate(angle);
      c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(-width,-len*.26,-width*.8,-len*.65,0,-len);
      c.bezierCurveTo(width*.75,-len*.72,width,-len*.29,0,0); c.fillStyle=fill; c.fill();
      curve(c,0,-1,-1,-len*.52,0,-len*.87,"#d2d3a6",.65);
      c.restore();
    }
    function blossom(x,y,size,n,color,edge,center,wide,tilt=0) {
      c.save(); c.translate(x,y); c.rotate(tilt); c.scale(1,.87);
      for(let i=0;i<n;i++) {
        c.save(); c.rotate(i*Math.PI*2/n+r()*.08); const len=size*(.86+.17*r()), w=size*wide;
        c.beginPath(); c.moveTo(0,1); c.bezierCurveTo(-w*.55,-len*.16,-w*1.06,-len*.65,-w*.74,-len*.89);
        c.quadraticCurveTo(-w*.51,-len*1.1,-w*.1,-len*.96);
        c.quadraticCurveTo(w*.63,-len*1.12,w*.88,-len*.86);
        c.bezierCurveTo(w,-len*.53,w*.4,-len*.17,0,1); c.fillStyle=color; c.fill();
        c.strokeStyle=edge; c.lineWidth=.65; c.stroke();
        curve(c,0,-2,-w*.15,-len*.4,-w*.35,-len*.78,edge,.6);
        curve(c,1,-2,w*.3,-len*.4,w*.32,-len*.81,edge,.45); c.restore();
      }
      oval(c,0,0,size*.24,size*.22,0,center);
      for(let i=0;i<Math.max(6,size*1.5);i++){
        const ang=r()*Math.PI*2, rad=Math.sqrt(r())*size*.21;
        oval(c,Math.cos(ang)*rad,Math.sin(ang)*rad,.38,.38,0,"#7a614a");
      } c.restore();
    }
    if (index===0 || index===1 || index===4) {
      const poppy=index===4, cosmos=index===1;
      const heads=poppy?[[41,35,20],[79,49,12]]:cosmos?[[39,43,16],[70,27,18],[83,60,9]]:[[40,41,16],[67,24,17],[80,53,11]];
      heads.forEach(([x,y,s],i)=>{
        stalk(49+i*2,103,45+i*13,70,x,y,1.65);
        if(poppy) blossom(x,y,s,5,"#df8d66","#ae6449","#4e5340",.64,-.34+i);
        else if(cosmos) blossom(x,y,s,8,"#dfa0a9","#b77486","#dda54f",.38,.15+i);
        else blossom(x,y,s,14,"#ebc15a","#ba8f36","#946d36",.16,.1+i);
      });
      [[50,91,-.89,20],[54,82,.98,17],[47,69,-.97,13],[63,65,.79,12]].forEach(([x,y,a,l])=>{
        leaf(x,y,l,poppy?3.2:2.7,a);
        if(cosmos || poppy) {leaf(x-3,y-3,l*.75,1.5,a-.4);leaf(x+2,y-5,l*.7,1.6,a+.35);}
      });
      if(poppy) {stalk(51,96,74,72,77,28);curve(c,77,28,81,15,85,28,stem,1.3);oval(c,85,30,3.2,5,-.1,stem);}
    } else if(index===2) {
      [[32,43],[58,28],[79,42]].forEach(([x,y],i)=>{
        stalk(49,103,47+i*6,66,x,y);
        for(let k=0;k<5;k++){
          const a=k*2.38,rad=5+Math.sqrt(k)*4;
          const u=x+Math.cos(a)*rad,v=y+Math.sin(a)*rad;
          stalk(x,y+11,x,y,u,v,.8);
          blossom(u,v,5.9+r()*2,5,"#91b7c9","#7192ad","#e4bc66",.42,a);
        }
      });
      leaf(49,88,22,4,-.87);leaf(53,78,21,4,.79);leaf(43,65,14,3,-.79);
    } else if(index===3) {
      [[31,35,-.31],[48,24,-.13],[66,18,.17],[82,34,.32],[72,51,.37]].forEach(([x,y,a],i)=>{
        stalk(48+i,102,52+i*3,70,x,y,1.3);
        c.save();c.translate(x,y);c.rotate(a);
        for(let k=0;k<7;k++){
          const w=1.4+Math.sin(k/7*Math.PI)*2.1;
          oval(c,-w*.72,k*3.0,w*.78,3.2,-.67,k%2?"#927da6":"#a38cad");
          oval(c,w*.72,k*3.0+1,w*.77,3.3,.66,k%2?"#aa94b6":"#816d94");
          line(c,-w, k*3-1,-w*.6,k*3-.7,"#d4c3d8",.65);
        }c.restore();
      });
      leaf(50,92,28,2.2,-.75);leaf(55,87,27,2.1,.67);leaf(54,77,20,2,-.5);
    } else {
      stalk(31,102,63,72,79,16,2.1);
      [[38,95,-.94,24],[42,88,.88,29],[48,80,-.64,28],[52,74,1.14,28],[58,64,-.61,27],
        [62,57,.91,27],[66,47,-.45,24],[69,40,.86,22],[73,31,-.37,19],[76,23,.48,17]].forEach(([x,y,a,l],i)=>{
        leaf(x,y,l,l*.19,a,i%3===0?"#81906a":i%3===1?"#899775":"#687e5c");
      });
      [[47,84],[60,61],[64,55]].forEach(([x,y])=>{
        stalk(x,y,x-5,y+1,x-6,y+5,.8);
        oval(c,x-6,y+6,2.9,4,.3,"#656958");
        oval(c,x-6.8,y+4.8,.7,1.0,.3,"#b1b297");
      });
    }
  };
})();
