import { useCallback, useEffect, useMemo, useState } from 'react'
import { BUCKET, SUPABASE_KEY, SUPABASE_URL, supabase } from '../lib/supabase.js'
import { MAX_FILE_SIZE } from '../data/files.js'
import { formatBytes, getDescendantIds, isInTrash } from '../utils/fileUtils.js'

const COLUMNS = 'id,name,type,size,parent_id,storage_path,mime_type,starred,trashed,created_at'
const SIGNED_URL_SECONDS = 60

const toItem = (row) => ({
  id: row.id,
  name: row.name,
  type: row.type,
  size: row.size ?? undefined,
  parentId: row.parent_id ?? 'root',
  modified: row.created_at,
  starred: row.starred,
  trashed: row.trashed,
  storagePath: row.storage_path,
  mimeType: row.mime_type,
})

const toParentId = (parentId) => (parentId === 'root' ? null : parentId)

function readError(responseText) {
  try {
    return JSON.parse(responseText).message
  } catch {
    return '파일을 올리지 못했어요.'
  }
}

// supabase-js 업로드는 진행률을 알려 주지 않아서 Storage REST API에 XHR로 직접 올린다.
function uploadWithProgress(path, file, token, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`)
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('apikey', SUPABASE_KEY)
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress((event.loaded / event.total) * 100)
    }
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(readError(xhr.responseText))))
    xhr.onerror = () => reject(new Error('네트워크 오류로 올리지 못했어요.'))
    xhr.send(file)
  })
}

export default function useDrive(userId) {
  const [items, setItems] = useState([])
  const [uploads, setUploads] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    supabase
      .from('items')
      .select(COLUMNS)
      .then(({ data, error: loadError }) => {
        if (ignore) return
        if (loadError) setError(`목록을 불러오지 못했어요. (${loadError.message})`)
        else setItems(data.map(toItem))
        setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [userId])

  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items])

  const usedBytes = useMemo(
    () => items.reduce((sum, item) => sum + (item.size ?? 0), 0),
    [items],
  )

  const setUpload = (id, changes) =>
    setUploads((prev) => prev.map((upload) => (upload.id === id ? { ...upload, ...changes } : upload)))

  const uploadOne = useCallback(
    async (upload, file, token) => {
      const path = `${userId}/${upload.id}`
      try {
        await uploadWithProgress(path, file, token, (progress) =>
          setUpload(upload.id, { progress: Math.min(99, progress) }),
        )
        const { data, error: insertError } = await supabase
          .from('items')
          .insert({
            id: upload.id,
            name: file.name,
            type: 'file',
            size: file.size,
            parent_id: toParentId(upload.parentId),
            storage_path: path,
            mime_type: file.type || null,
          })
          .select(COLUMNS)
          .single()
        if (insertError) {
          await supabase.storage.from(BUCKET).remove([path])
          throw insertError
        }
        setItems((prev) => [...prev, toItem(data)])
        setUpload(upload.id, { status: 'done', progress: 100 })
      } catch (uploadError) {
        setUpload(upload.id, { status: 'error', message: uploadError.message })
      }
    },
    [userId],
  )

  const uploadFiles = useCallback(
    async (fileList, parentId) => {
      const files = Array.from(fileList)
      if (files.length === 0) return
      const entries = files.map((file) => {
        const tooBig = file.size > MAX_FILE_SIZE
        return {
          file,
          upload: {
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            parentId,
            progress: 0,
            status: tooBig ? 'error' : 'uploading',
            message: tooBig ? `파일 하나는 ${formatBytes(MAX_FILE_SIZE)}까지 올릴 수 있어요.` : '',
          },
        }
      })
      setUploads((prev) => [...entries.map((entry) => entry.upload), ...prev])

      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      const pending = entries.filter((entry) => entry.upload.status === 'uploading')
      if (!token) {
        pending.forEach(({ upload }) => setUpload(upload.id, { status: 'error', message: '다시 로그인해 주세요.' }))
        return
      }
      await Promise.all(pending.map(({ upload, file }) => uploadOne(upload, file, token)))
    },
    [uploadOne],
  )

  const clearUploads = useCallback(() => {
    setUploads((prev) => prev.filter((upload) => upload.status === 'uploading'))
  }, [])

  const createFolder = useCallback(async (name, parentId) => {
    const { data, error: insertError } = await supabase
      .from('items')
      .insert({ name, type: 'folder', parent_id: toParentId(parentId) })
      .select(COLUMNS)
      .single()
    if (insertError) {
      setError(`폴더를 만들지 못했어요. (${insertError.message})`)
      return
    }
    setItems((prev) => [...prev, toItem(data)])
  }, [])

  // 화면을 먼저 바꾸고, 저장에 실패하면 되돌린다.
  const patchItem = useCallback(
    async (id, changes, dbChanges) => {
      const before = byId.get(id)
      if (!before) return
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)))
      const { error: updateError } = await supabase.from('items').update(dbChanges).eq('id', id)
      if (updateError) {
        setItems((prev) => prev.map((item) => (item.id === id ? before : item)))
        setError(`변경 사항을 저장하지 못했어요. (${updateError.message})`)
      }
    },
    [byId],
  )

  const toggleStar = useCallback(
    (id) => {
      const starred = !byId.get(id)?.starred
      patchItem(id, { starred }, { starred })
    },
    [byId, patchItem],
  )

  const moveToTrash = useCallback((id) => patchItem(id, { trashed: true }, { trashed: true }), [patchItem])

  const restore = useCallback((id) => patchItem(id, { trashed: false }, { trashed: false }), [patchItem])

  // 하위 항목의 DB 행은 on delete cascade로 지워지고, Storage 파일은 직접 지운다.
  const removeRoots = useCallback(
    async (rootIds) => {
      if (rootIds.length === 0) return
      const ids = new Set(rootIds.flatMap((id) => getDescendantIds(id, items)))
      const paths = items.filter((item) => ids.has(item.id) && item.storagePath).map((item) => item.storagePath)
      if (paths.length > 0) {
        const { error: removeError } = await supabase.storage.from(BUCKET).remove(paths)
        if (removeError) {
          setError(`파일을 지우지 못했어요. (${removeError.message})`)
          return
        }
      }
      const { error: deleteError } = await supabase.from('items').delete().in('id', rootIds)
      if (deleteError) {
        setError(`항목을 지우지 못했어요. (${deleteError.message})`)
        return
      }
      setItems((prev) => prev.filter((item) => !ids.has(item.id)))
    },
    [items],
  )

  const deleteForever = useCallback((id) => removeRoots([id]), [removeRoots])

  const emptyTrash = useCallback(
    () => removeRoots(items.filter((item) => item.trashed).map((item) => item.id)),
    [items, removeRoots],
  )

  // 비공개 버킷이라 잠깐만 유효한 서명 URL을 만들어 연다.
  const getFileUrl = useCallback(async (item) => {
    const { data, error: urlError } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(item.storagePath, SIGNED_URL_SECONDS)
    if (urlError) {
      setError(`파일 주소를 만들지 못했어요. (${urlError.message})`)
      return null
    }
    return data.signedUrl
  }, [])

  const downloadFile = useCallback(async (item) => {
    const { data, error: downloadError } = await supabase.storage.from(BUCKET).download(item.storagePath)
    if (downloadError) {
      setError(`파일을 내려받지 못했어요. (${downloadError.message})`)
      return null
    }
    return data
  }, [])

  const clearError = useCallback(() => setError(''), [])

  const liveItems = useMemo(() => items.filter((item) => !isInTrash(item, byId)), [items, byId])
  const trashItems = useMemo(() => items.filter((item) => item.trashed), [items])

  return {
    items,
    byId,
    liveItems,
    trashItems,
    usedBytes,
    loading,
    error,
    clearError,
    uploads,
    uploadFiles,
    clearUploads,
    createFolder,
    toggleStar,
    moveToTrash,
    restore,
    deleteForever,
    emptyTrash,
    getFileUrl,
    downloadFile,
  }
}
