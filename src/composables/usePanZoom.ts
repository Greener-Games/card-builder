import { ref } from 'vue'

export function usePanZoom() {
  const scale = ref(1)
  const translateX = ref(0)
  const translateY = ref(0)
  const isDragging = ref(false)
  const lastMouseX = ref(0)
  const lastMouseY = ref(0)
  const isDragClick = ref(false)

  const handleWheel = (e: WheelEvent, disabled: boolean = false) => {
    if (disabled) return
    e.preventDefault()

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const zoomFactor = 0.05
    const oldScale = scale.value
    let newScale = oldScale

    if (e.deltaY < 0) {
      newScale = Math.min(oldScale + zoomFactor, 3)
    } else {
      newScale = Math.max(oldScale - zoomFactor, 0.1)
    }

    const unscaledX = (mouseX - translateX.value) / oldScale
    const unscaledY = (mouseY - translateY.value) / oldScale

    translateX.value = mouseX - unscaledX * newScale
    translateY.value = mouseY - unscaledY * newScale

    scale.value = newScale
  }

  const handleMouseDown = (e: MouseEvent, disabled: boolean = false) => {
    if (disabled) return
    if (e.button !== 0 && e.button !== 1 && e.button !== 2) return
    isDragging.value = true
    isDragClick.value = false
    lastMouseX.value = e.clientX
    lastMouseY.value = e.clientY
  }

  const handleMouseMove = (e: MouseEvent, disabled: boolean = false) => {
    if (disabled) return
    if (!isDragging.value) return

    const deltaX = e.clientX - lastMouseX.value
    const deltaY = e.clientY - lastMouseY.value

    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      isDragClick.value = true
    }

    translateX.value += deltaX
    translateY.value += deltaY

    lastMouseX.value = e.clientX
    lastMouseY.value = e.clientY
  }

  const handleMouseUp = () => {
    isDragging.value = false
  }

  const resetView = () => {
    scale.value = 1
    translateX.value = 0
    translateY.value = 0
  }

  const zoomIn = () => {
    scale.value = Math.min(scale.value + 0.1, 3)
  }

  const zoomOut = () => {
    scale.value = Math.max(scale.value - 0.1, 0.1)
  }

  return {
    scale,
    translateX,
    translateY,
    isDragging,
    isDragClick,
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    resetView,
    zoomIn,
    zoomOut
  }
}
