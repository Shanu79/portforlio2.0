import { useEffect, useRef, useState } from 'react';
import { useFx } from '../lib/fx';
import { useBooted } from '../lib/boot';

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Depth parallax: each pixel is shifted by (depth - focus) * offset, so the
// figure and the wall move against each other. uReveal sweeps a scan line that
// turns the coloured depth map into the photo, like a render finishing.
const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uImg;
uniform sampler2D uDepth;
uniform vec2 uOffset;
uniform float uReveal;
uniform float uTime;

void main() {
  vec2 uv = (vUv - 0.5) * 0.9 + 0.5;
  float d = texture2D(uDepth, uv).r;
  vec2 p = uv + uOffset * (d - 0.45) * 0.055;
  d = texture2D(uDepth, p).r;
  p = uv + uOffset * (d - 0.45) * 0.055;

  vec3 photo = texture2D(uImg, p).rgb;
  // HUD grade: a touch of cyan in the shadows, yellow in the highlights.
  float lum = dot(photo, vec3(0.299, 0.587, 0.114));
  photo = mix(photo, mix(vec3(0.0, 0.55, 0.62), vec3(1.0, 0.95, 0.35), lum), 0.14);

  // Depth view: near = yellow, mid = red, far = cyan, with moving contour bands.
  vec3 far = vec3(0.0, 0.55, 0.62);
  vec3 mid = vec3(0.85, 0.0, 0.24);
  vec3 near = vec3(0.99, 0.93, 0.04);
  vec3 depthCol = d < 0.5 ? mix(far, mid, d * 2.0) : mix(mid, near, d * 2.0 - 1.0);
  depthCol *= 0.25 + 0.75 * smoothstep(0.02, 0.6, d);
  float bands = step(0.82, fract(d * 18.0 - uTime * 0.6));
  depthCol += vec3(0.0, 0.94, 1.0) * bands * 0.35;

  float line = 1.06 - uReveal * 1.2;
  float m = smoothstep(line - 0.006, line + 0.006, vUv.y);
  vec3 col = mix(depthCol, photo, m);
  col += vec3(0.0, 0.94, 1.0) * exp(-abs(vUv.y - line) * 70.0) * step(line, 1.0) * step(-0.05, line);

  // Scanlines and a faint chromatic flicker.
  col *= 0.9 + 0.1 * sin(gl_FragCoord.y * 1.6);
  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

function loadTexture(gl, unit, url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      resolve(tex);
    };
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * A photo that moves in 3D using a depth map. Pointer-driven on desktop,
 * a slow circular camera path when idle or on touch. Static image fallback.
 */
export default function DepthPortrait({ src, depth, alt, width, height }) {
  const canvasRef = useRef(null);
  const [live, setLive] = useState(false);
  const { lowFx } = useFx();
  const booted = useBooted();

  useEffect(() => {
    // Waits for the boot screen to go, so the depth-scan reveal is actually seen.
    if (!booted || lowFx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;

    let raf = 0;
    let disposed = false;
    let visible = true;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let lastPointer = -1e9;
    let start = 0;

    let program;
    try {
      program = gl.createProgram();
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    } catch (err) {
      console.warn('DepthPortrait: falling back to static image', err);
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name) => gl.getUniformLocation(program, name);
    const uOffset = u('uOffset');
    const uReveal = u('uReveal');
    const uTime = u('uTime');
    gl.uniform1i(u('uImg'), 0);
    gl.uniform1i(u('uDepth'), 1);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width: w, height: h } = canvas.getBoundingClientRect();
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf && start) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);

    const onPointer = (e) => {
      if (e.pointerType === 'touch') return;
      const r = canvas.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      target.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth / 2)));
      target.y = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight / 2)));
      lastPointer = performance.now();
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    function frame(now) {
      raf = 0;
      if (disposed || !visible) return;
      const t = (now - start) / 1000;
      if (now - lastPointer > 2500) {
        // Idle: DepthFlow's "Circle" camera motion.
        target.x = Math.sin(t * 0.55) * 0.75;
        target.y = Math.cos(t * 0.55) * 0.45;
      }
      current.x += (target.x - current.x) * 0.05;
      current.y += (target.y - current.y) * 0.05;
      gl.uniform2f(uOffset, current.x, -current.y);
      gl.uniform1f(uReveal, Math.min(1, Math.max(0, (t - 0.35) / 1.9)));
      gl.uniform1f(uTime, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(frame);
    }

    Promise.all([loadTexture(gl, 0, src), loadTexture(gl, 1, depth)])
      .then(() => {
        if (disposed) return;
        start = performance.now();
        setLive(true);
        raf = requestAnimationFrame(frame);
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      // Free GPU objects but keep the context: getContext() returns this same
      // context on remount (React dev mode mounts effects twice).
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, [src, depth, lowFx, booted]);

  return (
    <div className={`depth ${live && !lowFx ? 'is-live' : ''}`}>
      <img className="depth__img" src={src} alt={alt} width={width} height={height} fetchPriority="high" />
      <canvas ref={canvasRef} className="depth__canvas" aria-hidden="true" />
    </div>
  );
}
