'use client'

import { useCallback, useEffect, useRef } from 'react'
import { useDashboardPreview } from '@/components/dashboard-v2/PreviewContext'

// The classroom is a separate static app. Inside the V2 dashboard we add a small
// stylesheet to it (same origin) so it uses the V2 colours and Geist instead of its
// teal header and serif headings. Outside V2 it is left exactly as it is.
const V2_STUDIO_CSS = `
body{background:#efefec;color:#141414;font:15px/1.45 'Geist',ui-sans-serif,system-ui,sans-serif;letter-spacing:-.01em}
header{margin:0 0 4px;padding:14px 20px;border-radius:22px;background:#0e0e10}
header strong{font-weight:600;letter-spacing:-.02em}
main{padding-inline:0}
h1,h2,.card,.practice summary{font-family:inherit;letter-spacing:-.035em;font-weight:600}
h1{font-size:clamp(28px,3.4vw,44px)}
h2{font-size:22px}
small{color:#6b6b6b;font-family:'Geist Mono',ui-monospace,monospace;font-size:11px}
.panel{border:0;border-radius:22px}
#lobby{margin-top:4vh}
button,select,input{border:0;border-radius:999px;padding:10px 14px;background:#f5f5f3}
textarea{border-radius:14px}
button:hover:enabled{background:#ebebe8}
input:focus-visible,select:focus-visible,button:focus-visible{outline:2px solid #2546f5;outline-offset:2px}
button[aria-pressed=true],#create,form button,#export{background:#c6f432;color:#233000;font-weight:600}
button[aria-pressed=true]:hover:enabled,#create:hover:enabled,form button:hover:enabled,#export:hover:enabled{background:#b5e31f;color:#233000}
#code,.card{background:#e8ecff;border-radius:14px}
.palette{background:#f5f5f3;border:0}
#sheet{border:0;border-radius:16px}
.item{border-top-color:#ebebe8}
`

export default function LessonStudioFrame({ src }: { src: string }) {
  const preview = useDashboardPreview()
  const frame = useRef<HTMLIFrameElement>(null)

  const restyle = useCallback(() => {
    const doc = frame.current?.contentDocument
    if (!preview || !doc?.head || doc.getElementById('v2-studio')) return
    const style = doc.createElement('style')
    style.id = 'v2-studio'
    style.textContent = V2_STUDIO_CSS
    doc.head.appendChild(style)
  }, [preview])

  // The frame can finish loading before React attaches onLoad, so also try once mounted.
  useEffect(() => {
    if (frame.current?.contentDocument?.readyState === 'complete') restyle()
  }, [restyle])

  return (
    <iframe
      ref={frame}
      title="Interactive Maths classroom"
      src={src}
      onLoad={restyle}
      style={{ width: '100%', height: preview ? 'calc(100dvh - 230px)' : '88dvh', minHeight: 520, border: 0, borderRadius: preview ? 22 : 0, background: preview ? '#efefec' : '#f4f5ef' }}
      allowFullScreen
    />
  )
}
