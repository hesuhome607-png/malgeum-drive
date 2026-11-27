const KIND_BY_EXT = {
  image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'heic', 'bmp'],
  video: ['mp4', 'mov', 'avi', 'mkv', 'webm'],
  audio: ['mp3', 'wav', 'm4a', 'flac', 'aac', 'ogg'],
  doc: ['doc', 'docx', 'hwp', 'hwpx', 'txt', 'md', 'ppt', 'pptx', 'key'],
  sheet: ['xls', 'xlsx', 'csv', 'numbers'],
  pdf: ['pdf'],
  archive: ['zip', '7z', 'rar', 'tar', 'gz', 'alz', 'egg'],
}

export const KIND_LABELS = {
  folder: '폴더',
  image: '이미지',
  video: '동영상',
  audio: '오디오',
  doc: '문서',
  sheet: '스프레드시트',
  pdf: 'PDF',
  archive: '압축 파일',
  other: '기타 파일',
}

export function getKind(item) {
  if (item.type === 'folder') return 'folder'
  const ext = item.name.split('.').pop().toLowerCase()
  const match = Object.entries(KIND_BY_EXT).find(([, exts]) => exts.includes(ext))
  return match ? match[0] : 'other'
}

export function formatBytes(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** exp
  return `${value >= 100 || exp === 0 ? Math.round(value) : value.toFixed(1)} ${units[exp]}`
}

export function formatDate(iso) {
  const date = new Date(iso)
  const now = new Date()
  const sameDay = date.toDateString() === now.toDateString()
  if (sameDay) {
    return date.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
  }
  return date.toLocaleDateString('ko-KR', {
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// 휴지통에 들어간 폴더 안의 항목도 휴지통에 있는 것으로 본다.
export function isInTrash(item, byId) {
  let current = item
  while (current) {
    if (current.trashed) return true
    current = byId.get(current.parentId)
  }
  return false
}

export function getPath(folderId, byId) {
  const path = []
  let current = byId.get(folderId)
  while (current) {
    path.unshift(current)
    current = byId.get(current.parentId)
  }
  return path
}

export function getDescendantIds(id, items) {
  const ids = [id]
  for (let i = 0; i < ids.length; i += 1) {
    items.forEach((item) => {
      if (item.parentId === ids[i]) ids.push(item.id)
    })
  }
  return ids
}
