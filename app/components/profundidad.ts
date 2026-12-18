// Paisaje con profundidad: cada punto del valle se mueve según su distancia
// (mapa de grises derivado del afiche, blanco = cerca). Sin WebGL queda la imagen fija.

const VS = `attribute vec2 p;varying vec2 v;
void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;

// F: profundidad que no se mueve (el valle medio); la cámara gira alrededor de ella.
const FS = `precision highp float;
uniform sampler2D img,dep;uniform vec2 cam,foco;uniform float push;varying vec2 v;
vec2 off(vec2 s){float d=texture2D(dep,s).r-.32;return cam*d+(s-foco)*push*d;}
void main(){
  vec2 s=v;
  for(int i=0;i<6;i++)s=v-off(clamp(s,0.,1.));
  gl_FragColor=texture2D(img,clamp(s,.0005,.9995));
}`;

export function profundidad(cv: HTMLCanvasElement, srcImg: string, srcDep: string, foco: [number, number], listo: () => void) {
  const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (t: number, s: string) => {
    const o = gl.createShader(t)!;
    gl.shaderSource(o, s);
    gl.compileShader(o);
    return o;
  };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n);
  const uCam = u("cam"), uPush = u("push");
  gl.uniform2f(u("foco"), foco[0], foco[1]);
  gl.uniform1i(u("img"), 0);
  gl.uniform1i(u("dep"), 1);

  let ready = 0, alive = true;
  const tex = (unit: number, src: string) => {
    const im = new Image();
    im.src = src;
    im.decode().then(() => {
      if (!alive) return;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, k, val);
      if (++ready === 2) listo();
    }).catch(() => {});
  };
  tex(0, srcImg);
  tex(1, srcDep);

  const dpr = Math.min(2, devicePixelRatio || 1);
  const max = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE) / 1.5);
  return {
    // cx, cy: desplazamiento de lo cercano (fracción del afiche); push: avance de la cámara; escala: zoom actual.
    draw(cx: number, cy: number, push: number, escala: number) {
      if (ready < 2) return;
      // La resolución sigue al zoom, en escalones, para que el valle no se ablande al entrar.
      const w = Math.min(max, Math.ceil((cv.clientWidth * dpr * escala) / 128) * 128);
      if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 1.5); gl.viewport(0, 0, cv.width, cv.height); }
      gl.uniform2f(uCam, cx, cy);
      gl.uniform1f(uPush, push);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    fin() {
      alive = false;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
