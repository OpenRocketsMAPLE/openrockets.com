(() => {
  const migadu = document.querySelectorAll('[data-migadu-sponsor]')
  const leafCloud = document.querySelectorAll('[data-leafcloud-sponsor]')
  if (!migadu.length && !leafCloud.length) return

  const reveal = (targets) => {
    for (const target of targets) {
      target.hidden = false
      target.removeAttribute('aria-hidden')
    }
  }

  fetch('/cdn-cgi/trace', { cache: 'no-store' })
    .then((response) => response.ok ? response.text() : '')
    .then((text) => {
      const country = text.match(/^loc=([A-Z]{2})\r?$/m)?.[1]
      if (!country || country === 'XX' || country === 'T1') return
      if (country !== 'AU') reveal(leafCloud)
      if (country === 'DE' || country === 'LK') reveal(migadu)
    })
    .catch(() => {})
})()
