/** 在隐藏 iframe 中按物理尺寸（mm）打印图片 */
export const printImage = (src: string, w: number, h: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    const iframe = document.createElement('iframe')
    iframe.setAttribute('aria-hidden', 'true')
    iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'
    document.body.appendChild(iframe)

    const doc = iframe.contentDocument!
    const win = iframe.contentWindow!
    const style = doc.createElement('style')
    style.textContent = `
      @page { size: ${w}mm ${h}mm; margin: 0; }
      html, body { margin: 0; padding: 0; }
      img { display: block; width: ${w}mm; height: ${h}mm; break-inside: avoid; }
    `
    doc.head.appendChild(style)

    const img = doc.createElement('img')
    img.onload = () => {
      win.addEventListener('afterprint', () => setTimeout(() => iframe.remove()), {once: true})
      win.focus()
      win.print()
      resolve()
    }
    img.onerror = () => {
      iframe.remove()
      reject(new Error('标签图片生成失败'))
    }
    img.src = src
    doc.body.appendChild(img)
  })
}
