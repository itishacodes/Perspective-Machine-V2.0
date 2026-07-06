'use client'

import { useEffect, useRef, useState } from 'react'

let mermaidInitialized = false;

export default function Mermaid({ chart }) {
  const ref = useRef(null)
  const [svg, setSvg] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true;
    async function renderDiagram() {
      try {
        const mermaid = (await import('mermaid')).default
        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            theme: 'base',
            themeVariables: {
              background: '#F7FBF1',
              primaryColor: '#F1E84A',
              primaryTextColor: '#2B3A2A',
              lineColor: '#2B3A2A',
              textColor: '#2B3A2A',
              fontSize: '13px',
              fontFamily: 'JetBrains Mono, monospace',
              edgeLabelBackground: '#F7FBF1',
              mainBkg: '#F1E84A',
              nodeBorder: '#2B3A2A',
              actorBorder: '#2B3A2A',
              signalColor: '#2B3A2A',
              signalTextColor: '#2B3A2A',
            },
          })
          mermaidInitialized = true;
        }

        const id = `mermaid-${Math.floor(Math.random() * 1000000)}`
        const { svg: renderedSvg } = await mermaid.render(id, chart)
        if (active) {
          setSvg(renderedSvg)
          setError(null)
        }
      } catch (err) {
        console.error('Mermaid render error:', err)
        if (active) {
          setError(err.message || 'Failed to render diagram')
        }
      }
    }

    renderDiagram()
    return () => { active = false }
  }, [chart])

  if (error) {
    return (
      <div className="p-3 bg-red-50 text-red-700 text-xs font-mono border border-red-200 rounded">
        Diagram error. Showing source:
        <pre className="mt-2 whitespace-pre-wrap">{chart}</pre>
      </div>
    )
  }

  if (!svg) {
    return <div className="text-xs font-mono animate-pulse">rendering diagram...</div>
  }

  return (
    <div 
      className="w-full overflow-x-auto p-3 bg-[#F7FBF1] rounded-lg border border-[#2B3A2A] flex justify-center" 
      dangerouslySetInnerHTML={{ __html: svg }} 
    />
  )
}
