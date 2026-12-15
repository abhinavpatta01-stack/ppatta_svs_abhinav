/* Grainient background: a plain JavaScript (WebGL2) port of the React Bits Grainient component.
   Usage: Grainient(containerElement, { colors, angle, flow, bands, silk, softness, lightMode })
   Returns an object with set(name, value) to change a setting later, or null if WebGL2 is unavailable. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* ---- Grainient (vanilla port of the React Bits component, WebGL2) ---- */
  var VERT =
    "#version 300 es\nout vec2 vUv;\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUv=p;gl_Position=vec4(p*2.0-1.0,0.0,1.0);}";
  var FIELD =
    "#version 300 es\nprecision highp float;precision highp int;uniform float uAspect;uniform float uTime;uniform vec3 uRamp[8];uniform int uCount;uniform int uType;uniform vec2 uDir;uniform float uExtent;uniform float uBands;uniform float uSoftness;uniform float uFlow;uniform float uScale;uniform float uSilk;uniform vec4 uStir[24];uniform float uStirWeight[24];uniform vec4 uTwirl[4];uniform vec2 uSeed;uniform float uContrast;uniform float uSaturation;uniform float uSettle;uniform float uReveal;in vec2 vUv;out vec4 outColor;\n" +
    "vec2 hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(0.1031,0.103,0.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy)*2.0-1.0;}\n" +
    "float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*f*(f*(f*6.0-15.0)+10.0);float a=dot(hash2(i),f);float b=dot(hash2(i+vec2(1.0,0.0)),f-vec2(1.0,0.0));float c=dot(hash2(i+vec2(0.0,1.0)),f-vec2(0.0,1.0));float d=dot(hash2(i+vec2(1.0,1.0)),f-vec2(1.0,1.0));return 0.5+0.5*mix(mix(a,b,u.x),mix(c,d,u.x),u.y);}\n" +
    "vec2 drift(vec2 p,float t){vec2 w1=vec2(noise(p*0.85+vec2(t*0.11,t*0.07)),noise(p*0.85+vec2(4.1,1.7)-vec2(t*0.08,t*0.12)));vec2 w2=vec2(noise(p*1.55+w1*1.8+vec2(1.3,7.1)+t*0.05),noise(p*1.55+w1*1.8+vec2(6.4,2.2)-t*0.06));return (w1-0.5)*1.1+(w2-0.5)*0.55;}\n" +
    "vec2 warp(vec2 p){vec2 q=p/uScale;if(uType==1){float turn=uTime*0.35;q=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*q;}else{q+=vec2(-uDir.y,uDir.x)*uTime*0.45;}return p+drift(q+uSeed,uTime)*uFlow*uScale*uSettle;}\n" +
    "float coord(vec2 p){vec2 w=warp(p);return uType==1?1.0-length(w)*1.1:dot(w,uDir)/uExtent+0.5;}\n" +
    "vec3 labToRgb(vec3 lab){float l=lab.x+0.3963377774*lab.y+0.2158037573*lab.z;float m=lab.x-0.1055613458*lab.y-0.0638541728*lab.z;float s=lab.x-0.0894841775*lab.y-1.2914855480*lab.z;l=l*l*l;m=m*m*m;s=s*s*s;return vec3(4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s);}\n" +
    "vec3 encode(vec3 c){c=clamp(c,0.0,1.0);return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(0.0031308,c));}\n" +
    "void main(){vec2 p=(vUv-0.5)*vec2(uAspect,1.0);\n" +
    "for(int i=0;i<24;i++){float w=uStirWeight[i];if(w<=0.0)continue;vec2 d=p-uStir[i].xy;p-=uStir[i].zw*w*exp(-dot(d,d)/0.045);}\n" +
    "for(int i=0;i<4;i++){float angle=uTwirl[i].z;if(angle==0.0)continue;vec2 d=p-uTwirl[i].xy;float a=angle*exp(-dot(d,d)/(uTwirl[i].w*uTwirl[i].w));float c=cos(a);float s=sin(a);p=uTwirl[i].xy+mat2(c,-s,s,c)*d;}\n" +
    "float raw=coord(p);float s=raw;if(uBands>1.0){s*=uBands;float cycle=floor(s);s=fract(s);if(mod(cycle,2.0)>0.5)s=1.0-s;}s=clamp(s,0.0,1.0);\n" +
    "float scaled=s*float(uCount-1);int index=int(min(floor(scaled),float(uCount-2)));float f=scaled-float(index);float edge=max(uSoftness*0.5,fwidth(scaled)*0.75);float shaped=smoothstep(0.5-edge,0.5+edge,f);\n" +
    "vec3 from=uRamp[0];vec3 to=uRamp[1];for(int i=0;i<7;i++){if(i==index){from=uRamp[i];to=uRamp[i+1];}}vec3 lab=mix(from,to,shaped);\n" +
    "if(uSilk>0.0){vec2 grad=vec2(coord(p+vec2(0.004,0.0))-raw,coord(p+vec2(0.0,0.004))-raw)/0.004;vec2 slope=grad*sin(3.14159265*clamp(raw,0.0,1.0)*uBands)*uSilk*4.0;vec3 normal=normalize(vec3(-slope,1.0));vec3 light=normalize(vec3(-uDir.y,uDir.x,1.2));float diffuse=dot(normal,light)-light.z;lab=uRamp[0]+(lab-uRamp[0])*(1.0+(diffuse*0.35+max(diffuse,0.0)*diffuse*0.6)*uSilk);}\n" +
    "lab=mix(uRamp[0],lab,smoothstep(0.0,1.0,uReveal*1.5-length(vUv-0.5)*0.6));lab.x=(lab.x-0.55)*uContrast+0.55;lab.yz*=uSaturation;outColor=vec4(encode(labToRgb(lab)),1.0);}";
  var COMP =
    "#version 300 es\nprecision highp float;uniform sampler2D uField;uniform float uGrain;uniform float uGrainSize;uniform float uFrame;in vec2 vUv;out vec4 outColor;\n" +
    "float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n" +
    "float clump(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);}\n" +
    "void main(){vec3 color=texture(uField,vUv).rgb;vec2 pixel=gl_FragCoord.xy+uFrame*vec2(17.0,59.0);float fine=hash(pixel)+hash(pixel+7.13)-1.0;float coarse=(clump(pixel/max(uGrainSize,1.0))-0.5)*2.0;float grain=mix(fine,coarse,clamp(uGrainSize-1.0,0.0,1.0)*0.8);float luma=dot(color,vec3(0.2126,0.7152,0.0722));color+=grain*uGrain*(0.45+2.2*luma*(1.0-luma));outColor=vec4(clamp(color,0.0,1.0),1.0);}";
  function clamp(v, a, b) {
    return Math.min(b, Math.max(a, v));
  }
  function lin(v) {
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function toLab(c) {
    var r = lin(c[0]),
      g = lin(c[1]),
      b = lin(c[2]),
      l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  }
  function Grainient(box, o) {
    var cv = document.createElement("canvas");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    cv.setAttribute("aria-hidden", "true");
    box.appendChild(cv);
    var gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) {
      cv.remove();
      return null;
    }
    function sh(t, src) {
      var s = gl.createShader(t);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    function link(fs) {
      var v = sh(gl.VERTEX_SHADER, VERT),
        f = sh(gl.FRAGMENT_SHADER, fs),
        p = gl.createProgram();
      if (!v || !f) return null;
      gl.attachShader(p, v);
      gl.attachShader(p, f);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      var u = {},
        n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) {
        var inf = gl.getActiveUniform(p, i);
        if (inf) {
          var nm = inf.name.replace(/\[0\]$/, "");
          u[nm] = gl.getUniformLocation(p, nm);
        }
      }
      return { p: p, u: u };
    }
    var F = link(FIELD),
      C = link(COMP);
    if (!F || !C) {
      cv.remove();
      return null;
    }
    var fu = F.u,
      cu = C.u,
      vao = gl.createVertexArray(),
      tex = gl.createTexture(),
      fb = gl.createFramebuffer(),
      fs = { w: 0, h: 0 };
    gl.bindTexture(gl.TEXTURE_2D, tex);
    [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ].forEach(function (a) {
      gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]);
    });
    var probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    function parse(c) {
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = "#000";
      probe.fillStyle = c;
      probe.fillRect(0, 0, 1, 1);
      var d = probe.getImageData(0, 0, 1, 1).data;
      return [d[0] / 255, d[1] / 255, d[2] / 255];
    }
    var s = o,
      ramp = new Float32Array(24),
      stirs = new Float32Array(96),
      sw = new Float32Array(24),
      tw = new Float32Array(16),
      trail = [],
      ptr = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, inside: false, fresh: true },
      view = { w: 1, h: 1, r: 1 },
      pkey = "",
      time = 0,
      seed = 0,
      gclock = 0,
      raf = 0,
      last = 0,
      vis = true;
    function pal() {
      var key = s.colors.join() + "|" + s.lightMode;
      if (key === pkey) return;
      pkey = key;
      var labs = s.colors.map(function (c) {
        return toLab(parse(c));
      });
      if (!s.lightMode) {
        labs.forEach(function (l, i) {
          ramp.set(l, i * 3);
        });
      } else {
        var blank = labs.map(function (l) {
            return Math.abs(l[0] - labs[0][0]) < 0.1;
          }),
          tints = labs
            .filter(function (_, i) {
              return !blank[i];
            })
            .reverse();
        labs.forEach(function (_, i) {
          var t = blank[i] ? [1, 0, 0] : tints.shift();
          ramp.set([t[0] + (1 - t[0]) * 0.2, t[1] * 0.8, t[2] * 0.8], i * 3);
        });
      }
    }
    function draw() {
      var asp = view.w / view.h,
        rad = (s.angle * Math.PI) / 180;
      pal();
      gl.bindVertexArray(vao);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, fs.w, fs.h);
      gl.useProgram(F.p);
      gl.uniform1f(fu.uAspect, asp);
      gl.uniform1f(fu.uTime, time);
      gl.uniform3fv(fu.uRamp, ramp);
      gl.uniform1i(fu.uCount, s.colors.length);
      gl.uniform1i(fu.uType, 0);
      gl.uniform2f(fu.uDir, Math.sin(rad), Math.cos(rad));
      gl.uniform1f(fu.uExtent, asp * Math.abs(Math.sin(rad)) + Math.abs(Math.cos(rad)));
      gl.uniform1f(fu.uBands, s.bands);
      gl.uniform1f(fu.uSoftness, s.softness);
      gl.uniform1f(fu.uFlow, s.flow);
      gl.uniform1f(fu.uScale, 1);
      gl.uniform1f(fu.uSilk, s.silk);
      gl.uniform4fv(fu.uStir, stirs);
      gl.uniform1fv(fu.uStirWeight, sw);
      gl.uniform4fv(fu.uTwirl, tw);
      gl.uniform2f(fu.uSeed, 0, 0);
      gl.uniform1f(fu.uContrast, 1);
      gl.uniform1f(fu.uSaturation, 1);
      gl.uniform1f(fu.uSettle, 1);
      gl.uniform1f(fu.uReveal, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.useProgram(C.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(cu.uField, 0);
      gl.uniform1f(cu.uGrain, 0.08);
      gl.uniform1f(cu.uGrainSize, 1.2 * view.r);
      gl.uniform1f(cu.uFrame, seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function resize() {
      view.w = Math.max(1, box.clientWidth);
      view.h = Math.max(1, box.clientHeight);
      view.r = Math.min(devicePixelRatio || 1, 2);
      var pw = Math.max(1, Math.round(view.w * view.r)),
        ph = Math.max(1, Math.round(view.h * view.r));
      if (cv.width !== pw) cv.width = pw;
      if (cv.height !== ph) cv.height = ph;
      var w = Math.max(1, Math.round(cv.width / 2)),
        h = Math.max(1, Math.round(cv.height / 2));
      if (w !== fs.w || h !== fs.h) {
        fs.w = w;
        fs.h = h;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      draw();
      wake();
    }
    function touches(dt, asp) {
      var f = 1 - Math.exp(-dt / 0.06),
        px = ptr.sx,
        py = ptr.sy;
      ptr.sx += (ptr.x - ptr.sx) * f;
      ptr.sy += (ptr.y - ptr.sy) * f;
      var vx = ((ptr.sx - px) / dt) * asp,
        vy = (ptr.sy - py) / dt,
        head = trail[0];
      trail.forEach(function (t) {
        if (t.done) t.age += dt;
      });
      if (ptr.inside && Math.hypot(vx, vy) > 0.02 && !reduce) {
        if (!head || head.done) {
          trail.unshift({ x: 0, y: 0, vx: 0, vy: 0, age: 0, grow: 0, done: false });
          if (trail.length > 24) trail.pop();
        }
        var l = trail[0];
        l.x = (ptr.sx - 0.5) * asp;
        l.y = ptr.sy - 0.5;
        l.vx = vx;
        l.vy = vy;
        l.grow = Math.min(1, l.grow + dt / 0.06);
        l.done = l.grow >= 1;
      } else if (head) head.done = true;
      while (trail.length && trail[trail.length - 1].age > 1.3) trail.pop();
      for (var i = 0; i < 24; i++) {
        var t = trail[i];
        if (!t) {
          sw[i] = 0;
          continue;
        }
        var fade = 1 - t.age / 1.3,
          cap = Math.min(1, 2.2 / Math.max(Math.hypot(t.vx, t.vy), 0.001));
        stirs.set([t.x, t.y, t.vx * cap, t.vy * cap], i * 4);
        sw[i] = fade * fade * t.grow * 0.05;
      }
    }
    function frame(now) {
      raf = 0;
      if (!vis || document.hidden) return;
      var dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60;
      last = now;
      if (!reduce) time += dt * 0.16;
      gclock += dt;
      if (!reduce && gclock > 1 / 24) {
        gclock = 0;
        seed = (seed + 1) % 97;
      }
      touches(dt, view.w / view.h);
      draw();
      if (!reduce || trail.length) raf = requestAnimationFrame(frame);
      else last = 0;
    }
    function wake() {
      if (!raf && vis && !document.hidden) raf = requestAnimationFrame(frame);
    }
    window.addEventListener(
      "pointermove",
      function (e) {
        if (!vis) return;
        var b = box.getBoundingClientRect(),
          x = (e.clientX - b.left) / Math.max(1, b.width),
          y = 1 - (e.clientY - b.top) / Math.max(1, b.height);
        ptr.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
        ptr.x = x;
        ptr.y = y;
        if (ptr.fresh || !ptr.inside) {
          ptr.sx = x;
          ptr.sy = y;
          ptr.fresh = false;
        }
        wake();
      },
      { passive: true },
    );
    document.addEventListener("visibilitychange", function () {
      last = 0;
      wake();
    });
    new ResizeObserver(resize).observe(box);
    new IntersectionObserver(function (es) {
      vis = es.some(function (e) {
        return e.isIntersecting;
      });
      if (vis) {
        last = 0;
        wake();
      }
    }).observe(box);
    resize();
    return {
      set: function (k, v) {
        s[k] = v;
        draw();
        wake();
      },
    };
  }

  window.Grainient = Grainient;
})();
