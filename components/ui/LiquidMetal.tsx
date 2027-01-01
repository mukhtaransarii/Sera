'use client'

import { useEffect, useRef } from 'react'
import { fragmentShader, vertexShader } from '@/components/ui/liquidMetalShader'

type Props = React.ComponentProps<'div'> & {
  wave?: number // how much the edges move, in px. 0 = straight edges
  rim?: number // width of the dark edge, in px
  speed?: number // 1 = normal, 0 = still. can change at any time, the metal speeds up softly
}

// a normal div with a moving liquid metal background.
// size, round corners and spacing come from className:
// <LiquidMetal className="w-60 h-32 rounded-3xl p-4">text</LiquidMetal>
export default function LiquidMetal({ wave = 0, rim = 8, speed = 1, className = '', children, ...props }: Props) {
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const speedRef = useRef(speed) // ref, so a new speed doesn't restart the metal
  speedRef.current = speed
  const isStill = speed === 0
  const space = Math.ceil(wave * 1.5) // canvas is bigger than the div, so moving edges are not cut

  useEffect(() => {
    const box = boxRef.current!
    const canvas = canvasRef.current!
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
    const program = gl && createProgram(gl)
    if (!gl || !program) return // no WebGL: the CSS background stays

    // one big triangle covers the canvas
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.useProgram(program)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const uTime = uniform('u_time')
    const noMotion = isStill || matchMedia('(prefers-reduced-motion: reduce)').matches

    let frame = 0
    let isVisible = false

    // all start from the same clock, so every LiquidMetal looks the same
    let lastNow = performance.now()
    let time = lastNow / 1000
    let currentSpeed = speedRef.current

    const draw = () => {
      const now = performance.now()
      currentSpeed += (speedRef.current - currentSpeed) * 0.05
      time += (now - lastNow) / 1000 * currentSpeed
      lastNow = now
      gl.uniform1f(uTime, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const loop = () => {
      draw()
      frame = requestAnimationFrame(loop)
    }

    const resize = () => {
      const scale = Math.min(devicePixelRatio, 2)
      const width = box.offsetWidth
      const height = box.offsetHeight
      canvas.width = Math.round((width + space * 2) * scale)
      canvas.height = Math.round((height + space * 2) * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniform('u_canvas'), canvas.width, canvas.height)
      gl.uniform2f(uniform('u_size'), width * scale, height * scale)
      gl.uniform1f(uniform('u_radius'), (parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0) * scale)
      gl.uniform1f(uniform('u_wave'), wave * scale)
      gl.uniform1f(uniform('u_rim'), rim * scale)
      draw()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(box)

    // don't use the graphics card when the div is not on screen
    const viewObserver = new IntersectionObserver(([entry]) => {
      if (noMotion || entry.isIntersecting === isVisible) return
      isVisible = entry.isIntersecting
      cancelAnimationFrame(frame)
      if (isVisible) frame = requestAnimationFrame(loop)
    })
    viewObserver.observe(box)

    canvas.style.opacity = '1'
    box.style.background = 'none'

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      viewObserver.disconnect()
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [wave, rim, isStill, space])

  return (
    <div ref={boxRef} className={`relative isolate bg-linear-to-tr from-slate-300 via-zinc-900 to-slate-200 ${className}`} {...props}>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute -z-10 max-w-none pointer-events-none opacity-0"
        style={{ inset: -space, width: `calc(100% + ${space * 2}px)`, height: `calc(100% + ${space * 2}px)` }}
      />
      {children}
    </div>
  )
}

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program

  console.log('LiquidMetal shader failed', gl.getProgramInfoLog(program))
  return null
}
