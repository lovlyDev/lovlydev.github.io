import { drawDom } from './liquid-glass/dom-snapshot'

// Keep the foreground in the same coordinate system as the undeformed glass.
// React Icons uses filled SVG paths. Paint them synchronously so even a first
// gesture cannot race the browser's SVG image decoder.
function paintContent(layer, card, rect) {
  const content = card.querySelector(':scope > .reflection + *')
  layer.width = Math.ceil(rect.width * 3)
  layer.height = Math.ceil(rect.height * 3)
  const ctx = layer.getContext('2d')
  ctx.scale(layer.width / rect.width, layer.height / rect.height)
  drawDom(ctx, content, { origin: rect, skip: el => el instanceof SVGSVGElement })
  for (const svg of content.querySelectorAll('svg')) {
    const box = svg.getBoundingClientRect()
    const view = svg.viewBox.baseVal
    const scale = Math.min(box.width / view.width, box.height / view.height)
    ctx.save()
    ctx.translate(box.left - rect.left + (box.width - view.width * scale) / 2,
                  box.top - rect.top + (box.height - view.height * scale) / 2)
    ctx.scale(scale, scale)
    ctx.translate(-view.x, -view.y)
    ctx.fillStyle = getComputedStyle(svg).color
    for (const path of svg.querySelectorAll('path')) {
      ctx.fill(new Path2D(path.getAttribute('d')), getComputedStyle(path).fillRule)
    }
    ctx.restore()
  }
}

// The mesh carries the shape of the glass, never the wallpaper coordinates.
const vertex = `#version 300 es
uniform vec2 size, extent, contact, pull, grid;
uniform vec2 margin;
out vec2 local, screenOffset;
const vec2 corners[6] = vec2[6](vec2(0,0), vec2(1,0), vec2(0,1),
                                vec2(0,1), vec2(1,0), vec2(1,1));
void main() {
  float tile = float(gl_VertexID / 6);
  vec2 cell = vec2(mod(tile, grid.x), floor(tile / grid.x));
  local = (cell + corners[gl_VertexID % 6]) / grid * (size + 2.*margin) - margin;
  vec2 delta = local - contact;
  float radius = min(size.x, size.y) * .38 + length(pull) * .49;
  float weight = .28 + .72 * exp(-.5 * dot(delta,delta) / (radius*radius));
  vec2 pos = local - size*.5 + weight*pull;
  screenOffset = pos;
  gl_Position = vec4(pos * vec2(2.,-2.) / extent, 0., 1.);
}`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D wallpaper;
uniform sampler2D foreground;
uniform vec2 size, contact, pull, bend;
uniform vec4 imageRect;
uniform vec4 neighbors[8];
uniform int neighborCount;
in vec2 local, screenOffset;
out vec4 color;
void main() {
  vec2 p = local - size*.5;
  float radius = min(size.x,size.y)*.5;
  vec2 q = abs(p) - size*.5 + radius;
  float d = length(max(q,0.)) + min(max(q.x,q.y),0.) - radius;
  float band = .7 * radius;
  for (int i=0; i<neighborCount; i++) {
    vec4 shape = neighbors[i];
    vec2 adjacent = screenOffset - shape.xy;
    float r = min(shape.z,shape.w);
    vec2 b = abs(adjacent) - shape.zw + r;
    float d2 = length(max(b,0.)) + min(max(b.x,b.y),0.) - r;
    // Smooth minimum of the two contours, including the contact neck.
    float softness = min(22., min(radius,r)*.8);
    float mixGlass = clamp(.5 + .5*(d-d2)/softness, 0., 1.);
    d = mix(d,d2,mixGlass) - softness*mixGlass*(1.-mixGlass);
    p = mix(p,adjacent,mixGlass);
    band = mix(band,.7*r,mixGlass);
  }
  float aa = max(fwidth(d), .3);
  float mask = 1. - smoothstep(-aa*.65, aa*.65, d);
  vec2 normal = normalize(vec2(dFdx(d),dFdy(d)) + .00001);
  float shine = max(0., dot(normal,vec2(-.6,.8)));
  float nearHand = exp(-dot(local-contact,local-contact)/29000.);
  float tension = smoothstep(0.,min(75.,radius),length(pull));
  // Match GlassCard's radial falloff at the current rim. The interior is
  // translucent so the browser composites the real page behind the glass.
  float k = pow(max(0.,1. - abs(d)/band),12.);
  float coverage = smoothstep(.001,.08,k);
  vec3 tint = vec3(8.,6.,16.)/255.;
  vec3 rgb = tint*.36;
  float alpha = .36 + .64*coverage;
  if (coverage > 0.) {
    vec2 shift = -p / max(length(p),.001) * bend * k;
    vec2 uv = (screenOffset + shift - imageRect.xy) / imageRect.zw;
    vec2 split = vec2(normal.x,-normal.y) * k * (1.1 + 1.8*tension) / imageRect.zw;
    vec3 refracted = vec3(texture(wallpaper,uv+split).r,texture(wallpaper,uv).g,
                          texture(wallpaper,uv-split).b);
    rgb += refracted * .64 * .64 * coverage;
  }
  float rim = exp(-abs(d+.65)*1.55);
  rgb += vec3(.87,.93,1.) * (rim*(.17+.28*shine+.5*nearHand*tension)
         + nearHand*tension*(.045+.1*exp(-abs(d)*.11)));
  color = vec4(rgb, alpha) * mask;
  vec4 ink = texture(foreground,local/size,-.85) * mask;
  color = ink + color * (1. - ink.a);
}`

export function elasticGlass(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const uniform = name => gl.getUniformLocation(program, name)
  const pull = uniform('pull')
  const neighbors = uniform('neighbors[0]')
  const neighborCount = uniform('neighborCount')
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const foreground = gl.createTexture()
  const layer = document.createElement('canvas')
  gl.uniform1i(uniform('foreground'), 1)
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, foreground)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.activeTexture(gl.TEXTURE0)
  let uploaded
  let count = 0
  let nearby = []
  let boundary = [], spread

  function separate() {
    for (const { el } of nearby) delete el.dataset.joined
    nearby = []
  }

  return {
    separate,
    prepare(card, rect, x, y, limit) {
      const image = card.closest('main').querySelector('.wallpaper')
      if (!image?.naturalWidth || !card.hasAttribute('data-glass-ready') || gl.isContextLost()) return false
      const avatar = card.querySelector('img')
      if (avatar && !avatar.naturalWidth) return false
      const player = card.closest('.music.open')
      separate()
      paintContent(layer,card,rect)
      const members = player ? player.querySelectorAll('.control') :
        card.closest('.profile')?.querySelectorAll('.liquid') ??
          []
      const cx = rect.left + rect.width/2, cy = rect.top + rect.height/2
      let mx = limit+18, my = limit+18
      const radius = rect.height / 2
      spread = rect.height * .38
      // Sample the perimeter of the actual pill, including both straight sides.
      // Precompute distances to the hand once, outside the animation loop.
      boundary = []
      const point = (px,py) => boundary.push([px,py,(px+rect.width/2-x)**2+(py+radius-y)**2])
      const half = Math.max(0,rect.width/2-radius)
      for (let i=0; i<48; i++) {
        const angle = 2*Math.PI*i/48
        point(Math.sign(Math.cos(angle))*half+radius*Math.cos(angle),radius*Math.sin(angle))
      }
      for (let px=-half; px<=half; px+=6) {
        point(px,-radius)
        point(px,radius)
      }
      for (const el of members) {
        if (el === card || !el.offsetWidth || getComputedStyle(el).visibility === 'hidden') continue
        const box = el.getBoundingClientRect()
        const dx = box.left + box.width/2 - cx, dy = box.top + box.height/2 - cy
        const gapX = Math.max(0,Math.abs(dx)-(box.width+rect.width)/2)
        const gapY = Math.max(0,Math.abs(dy)-(box.height+rect.height)/2)
        if (Math.hypot(gapX,gapY) > limit+12) continue
        nearby.push({ el, cx, cy })
        mx = Math.max(mx,Math.abs(dx)+(box.width-rect.width)/2+limit*.4+10)
        my = Math.max(my,Math.abs(dy)+(box.height-rect.height)/2+limit*.4+10)
      }
      gl.activeTexture(gl.TEXTURE1)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.activeTexture(gl.TEXTURE0)
      const box = image.getBoundingClientRect()
      const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight)
      const w = image.naturalWidth * scale
      const h = image.naturalHeight * scale
      const [px, py] = getComputedStyle(image).objectPosition.split(' ').map(value => parseFloat(value)/100)
      gl.uniform2f(uniform('margin'), mx,my)
      const width = rect.width + 2 * mx
      const height = rect.height + 2 * my
      const dpr = Math.min(Math.max(1.5,devicePixelRatio), 2)
      if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr)
      if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr)
      canvas.style.width = width + 'px'
      canvas.style.height = height + 'px'
      gl.viewport(0, 0, canvas.width, canvas.height)
      if (uploaded !== image.currentSrc) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
        uploaded = image.currentSrc
      }
      gl.uniform4f(uniform('imageRect'),
        box.left + (box.width-w)*px - rect.left - rect.width/2,
        box.top + (box.height-h)*py - rect.top - rect.height/2, w, h)
      gl.uniform2f(uniform('bend'), window.innerWidth * .065 * .16, window.innerHeight * .065 * .16)
      gl.uniform2f(uniform('size'), rect.width, rect.height)
      gl.uniform2f(uniform('extent'), width, height)
      gl.uniform2f(uniform('contact'), x, y)
      const cols = Math.ceil(width / 5)
      const rows = Math.ceil(height / 5)
      gl.uniform2f(uniform('grid'), cols, rows)
      count = cols * rows * 6
      return true
    },
    draw(x, y) {
      const shapes = []
      const sigma = spread + Math.hypot(x,y)*.49
      const boxes = nearby.map(other => other.el.getBoundingClientRect())
      for (const [i,{el,cx,cy}] of nearby.entries()) {
        const b = boxes[i]
        const dx = b.left+b.width/2-cx, dy = b.top+b.height/2-cy
        const r = b.height/2
        const reach = r + Math.min(11, r*.4) + (el.hasAttribute('data-joined') ? 2 : 0)
        const touching = boundary.some(([px,py,distance]) => {
          const weight = .28 + .72*Math.exp(-.5*distance/(sigma*sigma))
          const u = Math.max(0,Math.abs(px+weight*x-dx)-b.width/2+r)
          const v = py+weight*y-dy
          return u*u+v*v < reach*reach
        })
        el.toggleAttribute('data-joined', touching)
        if (touching) shapes.push(dx,dy,b.width/2,r)
      }
      gl.uniform1i(neighborCount,shapes.length/4)
      if (shapes.length) gl.uniform4fv(neighbors,shapes)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(pull, x, y)
      gl.drawArrays(gl.TRIANGLES, 0, count)
    },
    dispose() {
      separate()
      gl.deleteTexture(texture)
      gl.deleteTexture(foreground)
      gl.deleteProgram(program)
    },
  }
}

