import { toPng } from 'html-to-image'
import JSZip from 'jszip'

/**
 * Sanitizes a filename to prevent invalid filesystem characters
 */
export function sanitizeFilename(name: string, fallback: string = 'card'): string {
  if (!name || typeof name !== 'string') return fallback
  const clean = name.replace(/[/\\?%*:|"<>]/g, '').trim()
  return clean || fallback
}

/**
 * Helper to download a Data URL as a file
 */
export function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement('a')
  link.download = filename
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Exports a single DOM card element to PNG file
 */
export async function exportSingleCard(
  element: HTMLElement,
  cardName: string,
  scale: number = 2
): Promise<void> {
  const filename = `${sanitizeFilename(cardName)}.png`
  
  // Render PNG with html-to-image at specified scale/pixelRatio
  const dataUrl = await toPng(element, {
    pixelRatio: scale,
    cacheBust: false,
    style: {
      transform: 'none',
      transition: 'none'
    }
  })

  downloadDataUrl(dataUrl, filename)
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

    const dataUrl = await toPng(el, {
      pixelRatio: scale,
      cacheBust: false,
      style: {
        transform: 'none',
        transition: 'none'
      }
    })

    // Extract base64 content
    const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '')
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
