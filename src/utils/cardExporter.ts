import { toPng } from 'html-to-image'
import JSZip from 'jszip'
import { writePngDpi } from 'png-dpi-reader-writer'

/**
 * Sanitizes a filename to prevent invalid filesystem characters
 */
export function sanitizeFilename(name: string, fallback: string = 'card'): string {
  if (!name || typeof name !== 'string') return fallback
  const clean = name.replace(/[/\\?%*:|"<>]/g, '').trim()
  return clean || fallback
}

/**
 * Helper to download a File/Blob URL or Data URL
 */
export function downloadDataUrl(url: string, filename: string) {
  const link = document.createElement('a')
  link.download = filename
  link.href = url
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Applies a specific DPI to a base64 PNG data URL and returns a Blob URL
 */
export async function applyDpiAndGetUrl(dataUrl: string, dpi: number = 300): Promise<string> {
  const res = await fetch(dataUrl)
  const arrayBuffer = await res.arrayBuffer()
  const newByteArray = writePngDpi(arrayBuffer, dpi)
  const blob = new Blob([newByteArray], { type: 'image/png' })
  return URL.createObjectURL(blob)
}

/**
 * Generates the data URL for a card, supporting custom 'bleed' logic
 */
export async function getCardDataUrl(element: HTMLElement, scale: number | string): Promise<string> {
  let isBleed = false
  let bleedMultiplier = 1

  if (scale === 'bleed') {
    isBleed = true
    bleedMultiplier = 1
  } else if (typeof scale === 'string' && scale.startsWith('bleed_')) {
    isBleed = true
    bleedMultiplier = parseInt(scale.split('_')[1], 10) || 1
  }

  if (isBleed) {
    const pixelRatio = (744 * bleedMultiplier) / 420
    const dataUrl = await toPng(element, {
      pixelRatio,
      cacheBust: false,
      style: {
        transform: 'none',
        transition: 'none'
      }
    })

    const img = new Image()
    img.src = dataUrl
    await new Promise((resolve) => { img.onload = resolve })

    const canvas = document.createElement('canvas')
    const finalWidth = 816 * bleedMultiplier
    const finalHeight = 1110 * bleedMultiplier
    const cardWidth = 744 * bleedMultiplier
    const cardHeight = 1038 * bleedMultiplier

    canvas.width = finalWidth
    canvas.height = finalHeight
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, finalWidth, finalHeight)
      
      // Draw card exactly in the center
      const offsetX = (finalWidth - cardWidth) / 2
      const offsetY = (finalHeight - cardHeight) / 2
      ctx.drawImage(img, offsetX, offsetY, cardWidth, cardHeight)
    }
    return canvas.toDataURL('image/png')
  }

  // Normal scale
  return await toPng(element, {
    pixelRatio: Number(scale),
    cacheBust: false,
    style: {
      transform: 'none',
      transition: 'none'
    }
  })
}

/**
 * Exports a single DOM card element to PNG file
 */
export async function exportSingleCard(
  element: HTMLElement,
  cardName: string,
  scale: number | string = 'bleed'
): Promise<void> {
  const filename = `${sanitizeFilename(cardName)}.png`
  const dataUrl = await getCardDataUrl(element, scale)
  const finalUrl = await applyDpiAndGetUrl(dataUrl, 300)
  downloadDataUrl(finalUrl, filename)
  URL.revokeObjectURL(finalUrl)
}

/**
 * Exports an array of card DOM elements to a downloadable ZIP file containing individual PNGs
 */
export async function exportCardsToZip(
  cardElements: HTMLElement[],
  cardDataList: any[],
  scale: number = 2,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const zip = new JSZip()
  const total = cardElements.length

  if (total === 0) return

  const padLength = String(total).length

  for (let i = 0; i < total; i++) {
    const el = cardElements[i]
    const cardData = cardDataList[i] || {}
    const rawName = cardData.name || `card_${i + 1}`
    const safeName = sanitizeFilename(rawName, `card_${i + 1}`)
    const indexStr = String(i + 1).padStart(padLength, '0')
    const fileName = `${indexStr}_${safeName}.png`

    if (onProgress) {
      onProgress(i + 1, total)
    }

    // Small delay to ensure clean frame rendering
    await new Promise((resolve) => setTimeout(resolve, 60))

    const dataUrl = await getCardDataUrl(el, scale)
    
    // Apply 300 DPI
    const res = await fetch(dataUrl)
    const arrayBuffer = await res.arrayBuffer()
    const newByteArray = writePngDpi(arrayBuffer, 300)
    const blob = new Blob([newByteArray], { type: 'image/png' })
    const base64Data = await new Promise<string>((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        resolve(result.replace(/^data:image\/png;base64,/, ''))
      }
      reader.readAsDataURL(blob)
    })

    zip.file(fileName, base64Data, { base64: true })
  }

  // Generate zip file
  const content = await zip.generateAsync({ type: 'blob' })
  
  // Download zip file
  const zipUrl = URL.createObjectURL(content)
  const link = document.createElement('a')
  link.href = zipUrl
  link.download = `tcg_cards_${scale}x.zip`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(zipUrl)
}
