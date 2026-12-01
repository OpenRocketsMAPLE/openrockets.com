(() => {
  const targets = Array.from(document.querySelectorAll('[data-leafcloud-sponsor]'))
  if (!targets.length) return

  const reveal = () => {
    for (const target of targets) {
      target.hidden = false
      target.removeAttribute('aria-hidden')
    }
  }

  fetch('/cdn-cgi/trace', { cache: 'no-store' })
    .then((response) => response.ok ? response.text() : '')
    .then((text) => {
      const match = text.match(/^loc=([A-Z]{2})$/m)
      if (match && (match[1] === 'DE' || match[1] === 'LK')) reveal()
    })
    .catch(() => {})
})()
