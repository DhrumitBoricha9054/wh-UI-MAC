import { useEffect, useMemo } from 'react'
import { useChat } from '../state/ChatContext'

export default function MediaViewer() {
  const { viewer, closeMedia, stepMedia } = useChat()

  const current = useMemo(() => {
    if (!viewer.open || !viewer.mediaList || viewer.mediaList.length === 0) return null
    const item = viewer.mediaList[Math.max(0, Math.min(viewer.index, viewer.mediaList.length - 1))]
    return { list: viewer.mediaList, item, index: viewer.index, count: viewer.mediaList.length }
  }, [viewer])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); closeMedia() }
      if (e.key === 'ArrowRight') { e.preventDefault(); stepMedia(1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepMedia(-1) }
    }
    if (viewer.open) {
      document.addEventListener('keydown', onKey, { capture: true })
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', onKey, { capture: true })
      document.body.style.overflow = ''
    }
  }, [viewer.open, closeMedia, stepMedia])

  if (!viewer.open || !current) return null

  const isPdf = current.item.type === 'pdf'
  const pdfSrc = isPdf ? `${current.item.url}#toolbar=1&navpanes=0&view=FitH` : current.item.url

  return (
    <div
      className="media-viewer-overlay"
      onClick={closeMedia}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); stepMedia(1) }
        if (e.key === 'ArrowLeft') { e.preventDefault(); stepMedia(-1) }
      }}
    >
      <div className={`media-viewer ${isPdf ? 'pdf-mode' : ''}`} onClick={(e) => e.stopPropagation()}>
        {current.item.type === 'image' && (
          <img src={current.item.url} alt={current.item.name || 'image'} />
        )}
        {current.item.type === 'video' && (
          <video src={current.item.url} controls autoPlay />
        )}
        {current.item.type === 'audio' && (
          <audio src={current.item.url} controls autoPlay />
        )}
        {isPdf && (
          <div className="pdf-modal-shell">
            <div className="pdf-modal-toolbar">
              <div className="pdf-modal-title-wrap">
                <span className="pdf-modal-badge">PDF</span>
                <span className="pdf-modal-filename" title={current.item.name || 'document.pdf'}>
                  {current.item.name || 'document.pdf'}
                </span>
              </div>
              <div className="pdf-modal-toolbar-actions">
                <a
                  href={current.item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pdf-toolbar-btn"
                >
                  Open in Tab
                </a>
                <a
                  href={current.item.url}
                  download={current.item.name || 'document.pdf'}
                  className="pdf-toolbar-btn primary"
                >
                  Download PDF
                </a>
                <button
                  type="button"
                  className="pdf-toolbar-close"
                  onClick={closeMedia}
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
            </div>
            <iframe
              src={pdfSrc}
              title={current.item.name || 'document.pdf'}
              className="pdf-modal-iframe"
            />
          </div>
        )}
      </div>
      <div className="media-viewer-nav">
        <button onClick={(e) => { e.stopPropagation(); stepMedia(-1) }} aria-label="Previous">‹</button>
        <div className="counter">{current.index + 1} / {current.count}</div>
        <button onClick={(e) => { e.stopPropagation(); stepMedia(1) }} aria-label="Next">›</button>
      </div>
      {!isPdf && (
        <button className="media-viewer-close" onClick={closeMedia} aria-label="Close">
          ✕
        </button>
      )}
    </div>
  )
}


