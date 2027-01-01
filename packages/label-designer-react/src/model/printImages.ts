/** 在隐藏 iframe 中按物理尺寸（mm）打印图片，每张图片一页 */
export const printImages = async (sources: string[], w: number, h: number): Promise<void> => {
  if (sources.length === 0) return

  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'
  document.body.appendChild(iframe)

  const doc = iframe.contentDocument!
  const win = iframe.contentWindow!
  const style = doc.createElement('style')
  // 固定页高并裁剪，避免毫米换算的舍入误差撑出空白页
  style.textContent = `
    @page { size: ${w}mm ${h}mm; margin: 0; }
    html, body { margin: 0; padding: 0; }
    .page { width: ${w}mm; height: ${h}mm; overflow: hidden; break-inside: avoid; }
    .page + .page { break-before: page; }
    img { display: block; width: 100%; height: 100%; }
  `
  doc.head.appendChild(style)

  try {
    await Promise.all(sources.map((src) => new Promise<void>((resolve, reject) => {
      const page = doc.createElement('div')
      page.className = 'page'
      const img = doc.createElement('img')
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('标签图片生成失败'))
      img.src = src
      page.appendChild(img)
      doc.body.appendChild(page)
    })))
  } catch (e) {
    iframe.remove()
    throw e
  }

  win.addEventListener('afterprint', () => setTimeout(() => iframe.remove()), {once: true})
  win.focus()
  win.print()
}
