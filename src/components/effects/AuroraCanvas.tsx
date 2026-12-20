'use client';

import * as React from 'react';

/**
 * AuroraCanvas — lightweight raw-WebGL aurora shader for the landing hero.
 * Lazy-mounted (render only when `active`), CSS `.aurora` gradient is the
 * fallback when WebGL is unavailable or reduced-motion is preferred.
 * Loop pauses when the tab is hidden; transform/opacity-free (shader uniforms).
 */

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.1; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  float t = u_time * 0.05;
  vec3 col = vec3(0.027, 0.043, 0.094); // #070B18 canvas

  // three drifting aurora bands
  vec3 teal   = vec3(0.078, 0.722, 0.651); // #14B8A6
  vec3 cyan   = vec3(0.024, 0.714, 0.831); // #06B6D4
  vec3 indigo = vec3(0.310, 0.275, 0.898); // #4F46E5
  vec3 violet = vec3(0.486, 0.227, 0.929); // #7C3AED

  for(int i=0;i<3;i++){
    float fi = float(i);
    float y = uv.y*2.2 + fi*0.9 + t*(0.6+fi*0.25) + fbm(vec2(uv.x*2.0+fi*7.0, t+fi))*0.8;
    float band = exp(-pow((uv.x - 0.5 - 0.35*sin(y*1.4+t+fi))*2.4, 2.0));
    float shimmer = fbm(vec2(uv.x*6.0, y*3.0 - t*2.0));
    vec3 c = mix(teal, cyan, fi/2.0);
    c = mix(c, mix(indigo, violet, shimmer), fi/2.0);
    col += c * band * (0.10 + 0.16*shimmer) * (1.0 - uv.y*0.6);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

export function AuroraCanvas({ className }: { className?: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [supported, setSupported] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) { setSupported(false); return; }

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setSupported(false); return; }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 0 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced && !document.hidden) raf = requestAnimationFrame(draw);
      else if (reduced) { /* single static frame */ }
    };
    const onVis = () => {
      if (reduced) return;
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(draw);
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(draw);
    setSupported(true);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  if (supported === false) return null; // CSS .aurora fallback stays visible underneath
  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
