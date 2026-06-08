export const CORRIDOR_SHAPE_POLYGON = 'polygon'
export const CORRIDOR_SHAPE_IMAGE_ALPHA = 'imageAlpha'

export const clampPercent = (value) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.min(100, n))
}

export const normalizePoint = (point) => ({
  x: clampPercent(point?.x),
  y: clampPercent(point?.y),
})

export const normalizePoints = (points = [], min = 3, fallback = []) => {
  const src = Array.isArray(points) ? points : []
  const normalized = src.map((point) => normalizePoint(point))
  if (normalized.length >= min) return normalized
  return Array.isArray(fallback) ? fallback.map((point) => normalizePoint(point)) : []
}

export const polygonToClipPath = (points = []) => {
  const normalized = normalizePoints(points, 3)
  if (normalized.length < 3) return ''
  return `polygon(${normalized.map((point) => `${point.x}% ${point.y}%`).join(', ')})`
}

export const getDoorShapeKind = (door) => (
  door?.shapeKind === CORRIDOR_SHAPE_IMAGE_ALPHA ? CORRIDOR_SHAPE_IMAGE_ALPHA : CORRIDOR_SHAPE_POLYGON
)

export const isImageAlphaDoor = (door) => getDoorShapeKind(door) === CORRIDOR_SHAPE_IMAGE_ALPHA

export const getDoorHitPoints = (door, useMobile = false) => {
  const mobile = useMobile && Array.isArray(door?.mobilePoints) && door.mobilePoints.length >= 3
    ? door.mobilePoints
    : null
  return normalizePoints(mobile || door?.points || [], 3)
}

export const getDoorVisualAsset = (door, useMobile = false) => {
  const asset = door?.visualAsset && typeof door.visualAsset === 'object' ? door.visualAsset : null
  if (!asset) return { imageURL: '', label: '' }
  const shouldUseMobile = useMobile && asset.useMobileImage === true
  const picked = shouldUseMobile && asset.mobileImage && typeof asset.mobileImage === 'object'
    ? asset.mobileImage
    : asset.image
  if (typeof picked === 'string') return { imageURL: picked, label: '' }
  return {
    imageURL: typeof picked?.imageURL === 'string' ? picked.imageURL : '',
    label: typeof picked?.label === 'string' ? picked.label : '',
  }
}

export const pointsBounds = (points = []) => {
  const normalized = normalizePoints(points, 1)
  if (!normalized.length) return null
  const xs = normalized.map((point) => point.x)
  const ys = normalized.map((point) => point.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  return {
    left: minX,
    top: minY,
    width: Math.max(0, maxX - minX),
    height: Math.max(0, maxY - minY),
  }
}

export const getDoorVisualRect = (door, useMobile = false) => {
  const mobile = useMobile && Array.isArray(door?.mobileVisualRect) && door.mobileVisualRect.length >= 4
    ? door.mobileVisualRect
    : null
  const rect = mobile || (Array.isArray(door?.visualRect) && door.visualRect.length >= 4 ? door.visualRect : null)
  if (rect) return normalizePoints(rect, 4)
  const bounds = pointsBounds(getDoorHitPoints(door, useMobile))
  if (!bounds) return []
  return [
    { x: bounds.left, y: bounds.top },
    { x: bounds.left + bounds.width, y: bounds.top },
    { x: bounds.left + bounds.width, y: bounds.top + bounds.height },
    { x: bounds.left, y: bounds.top + bounds.height },
  ]
}

export const rectToStyle = (rect = []) => {
  const bounds = pointsBounds(rect)
  if (!bounds || bounds.width <= 0 || bounds.height <= 0) return { display: 'none' }
  return {
    left: `${bounds.left}%`,
    top: `${bounds.top}%`,
    width: `${bounds.width}%`,
    height: `${bounds.height}%`,
  }
}

export const pointInPolygon = (point, polygon = []) => {
  const x = Number(point?.x)
  const y = Number(point?.y)
  const pts = normalizePoints(polygon, 3)
  if (!Number.isFinite(x) || !Number.isFinite(y) || pts.length < 3) return false
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const xi = pts[i].x
    const yi = pts[i].y
    const xj = pts[j].x
    const yj = pts[j].y
    const intersects = ((yi > y) !== (yj > y)) && x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi
    if (intersects) inside = !inside
  }
  return inside
}

