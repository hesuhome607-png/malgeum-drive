import { useEffect, useMemo, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import AppHeader from '../components/AppHeader.jsx'
import SideNav from '../components/SideNav.jsx'
import QuickActions from '../components/QuickActions.jsx'
import StatCards from '../components/StatCards.jsx'
import FileBrowser from '../components/FileBrowser.jsx'
import UploadPanel from '../components/UploadPanel.jsx'
import DropOverlay from '../components/DropOverlay.jsx'
import NewFolderDialog from '../components/NewFolderDialog.jsx'
import useDrive from '../hooks/useDrive.js'
import LinearProgress from '@mui/material/LinearProgress'
import { MAX_FILE_SIZE, STORAGE_LIMIT } from '../data/files.js'
import { NAV_ITEMS } from '../data/navItems.js'
import { formatBytes, getPath } from '../utils/fileUtils.js'
import { supabase } from '../lib/supabase.js'

const SIDEBAR_WIDTH = 264
const ROOT = { id: 'root', name: '내 드라이브' }
const RECENT_LIMIT = 12

const EMPTY_MESSAGES = {
  drive: { title: '아직 비어 있는 폴더예요', desc: '파일을 이 화면에 끌어 놓거나 "파일 올리기"를 눌러 보세요.' },
  recent: { title: '최근 파일이 없어요', desc: '파일을 올리면 여기에 모여요.' },
  starred: { title: '중요 표시한 항목이 없어요', desc: '파일 옆 별을 누르면 여기서 바로 찾을 수 있어요.' },
  trash: { title: '휴지통이 비어 있어요', desc: '삭제한 항목은 여기에서 복원하거나 영구 삭제할 수 있어요.' },
  search: { title: '검색 결과가 없어요', desc: '다른 단어로 검색해 보세요.' },
}

function HomePage({ user }) {
  const drive = useDrive(user.id)
  const { byId, liveItems, trashItems } = drive

  const [view, setView] = useState('drive')
  const [folderId, setFolderId] = useState('root')
  const [query, setQuery] = useState('')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [folderDialogOpen, setFolderDialogOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [notice, setNotice] = useState('')
  const fileInputRef = useRef(null)

  const uploadTarget = view === 'drive' ? folderId : 'root'
  const uploadTargetName = (byId.get(uploadTarget) ?? ROOT).name

  const { uploadFiles } = drive
  useEffect(() => {
    let depth = 0
    const hasFiles = (event) => event.dataTransfer?.types?.includes('Files')
    const onEnter = (event) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      depth += 1
      setDragging(true)
    }
    const onOver = (event) => {
      if (hasFiles(event)) event.preventDefault()
    }
    const onLeave = (event) => {
      if (!hasFiles(event)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setDragging(false)
    }
    const onDrop = (event) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      depth = 0
      setDragging(false)
      uploadFiles(event.dataTransfer.files, uploadTarget)
    }
    window.addEventListener('dragenter', onEnter)
    window.addEventListener('dragover', onOver)
    window.addEventListener('dragleave', onLeave)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragenter', onEnter)
      window.removeEventListener('dragover', onOver)
      window.removeEventListener('dragleave', onLeave)
      window.removeEventListener('drop', onDrop)
    }
  }, [uploadFiles, uploadTarget])

  const folderSizes = useMemo(() => {
    const sizes = new Map()
    drive.items.forEach((item) => {
      if (!item.size) return
      let parent = byId.get(item.parentId)
      while (parent) {
        sizes.set(parent.id, (sizes.get(parent.id) ?? 0) + item.size)
        parent = byId.get(parent.parentId)
      }
    })
    return sizes
  }, [drive.items, byId])

  const files = liveItems.filter((item) => item.type === 'file')
  const counts = {
    starred: liveItems.filter((item) => item.starred).length,
    trash: trashItems.length,
  }

  const keyword = query.trim().toLowerCase()
  const mode = keyword ? 'search' : view

  let browser
  if (mode === 'search') {
    browser = {
      title: `‘${query.trim()}’ 검색 결과`,
      items: liveItems.filter((item) => item.name.toLowerCase().includes(keyword)),
    }
  } else if (mode === 'drive') {
    browser = {
      path: [ROOT, ...getPath(folderId, byId)],
      items: liveItems.filter((item) => item.parentId === folderId),
    }
  } else if (mode === 'recent') {
    browser = {
      title: '최근 파일',
      items: [...files].sort((a, b) => b.modified.localeCompare(a.modified)).slice(0, RECENT_LIMIT),
      defaultSort: 'modified',
    }
  } else if (mode === 'starred') {
    browser = { title: '중요 파일', items: liveItems.filter((item) => item.starred) }
  } else {
    browser = { title: '휴지통', items: trashItems }
  }

  const changeView = (nextView) => {
    setView(nextView)
    setFolderId('root')
    setQuery('')
    setMobileNavOpen(false)
  }

  const openUploadPicker = () => {
    setMobileNavOpen(false)
    fileInputRef.current?.click()
  }

  const handleOpen = async (item) => {
    if (item.type === 'folder') {
      setView('drive')
      setFolderId(item.id)
      setQuery('')
      return
    }
    // 비동기 작업 뒤에 창을 열면 팝업 차단에 걸리므로 창을 먼저 연다.
    const tab = window.open('', '_blank')
    const url = await drive.getFileUrl(item)
    if (!tab) return
    if (!url) {
      tab.close()
      return
    }
    tab.opener = null
    tab.location.href = url
  }

  // 다른 출처 URL에서는 download 속성이 무시되어 한글 파일명이 깨지므로 blob으로 받아 저장한다.
  const handleDownload = async (item) => {
    setNotice(`‘${item.name}’을(를) 내려받고 있어요.`)
    const blob = await drive.downloadFile(item)
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = item.name
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) setNotice(`로그아웃하지 못했어요. (${error.message})`)
  }

  const handleTrash = (id) => {
    drive.moveToTrash(id)
    setNotice(`‘${byId.get(id)?.name}’을(를) 휴지통으로 옮겼어요.`)
  }

  const handleDeleteForever = (id) => {
    const name = byId.get(id)?.name
    if (!window.confirm(`‘${name}’을(를) 영구 삭제할까요? 되돌릴 수 없어요.`)) return
    drive.deleteForever(id)
    setNotice(`‘${name}’을(를) 영구 삭제했어요.`)
  }

  const handleEmptyTrash = () => {
    if (!window.confirm('휴지통의 모든 항목을 영구 삭제할까요? 되돌릴 수 없어요.')) return
    drive.emptyTrash()
    setNotice('휴지통을 비웠어요.')
  }

  const currentNames = liveItems
    .filter((item) => item.parentId === uploadTarget && item.type === 'folder')
    .map((item) => item.name)

  const viewLabel = NAV_ITEMS.find((item) => item.id === view)?.label

  const sideNav = (
    <SideNav
      view={view}
      onViewChange={changeView}
      onUploadClick={openUploadPicker}
      counts={counts}
      used={drive.usedBytes}
      limit={STORAGE_LIMIT}
    />
  )

  return (
    <Box sx={{ minHeight: '100svh', bgcolor: 'background.default' }}>
      <Box
        component="a"
        href="#main"
        sx={{
          position: 'absolute',
          left: 16,
          top: -48,
          zIndex: 2000,
          px: 2,
          py: 1,
          borderRadius: 2,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          '&:focus': { top: 16 },
        }}
      >
        본문 바로가기
      </Box>

      <AppHeader
        query={query}
        onQueryChange={setQuery}
        onMenuClick={() => setMobileNavOpen(true)}
        userEmail={user.email}
        onSignOut={handleSignOut}
      />

      <Box sx={{ display: 'flex' }}>
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            position: 'sticky',
            top: 64,
            height: 'calc(100svh - 64px)',
          }}
        >
          {sideNav}
        </Box>
        <Drawer
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
          sx={{ display: { md: 'none' } }}
          slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH } } }}
        >
          {sideNav}
        </Drawer>

        <Box
          component="main"
          id="main"
          tabIndex={-1}
          sx={{
            flex: 1,
            minWidth: 0,
            px: { xs: 2, sm: 3 },
            py: 3,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            gap: 3,
            alignContent: 'start',
            outline: 'none',
          }}
        >
          <Box>
            <Typography variant="h1">{mode === 'search' ? '검색' : viewLabel}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              어디서 접속해도 그대로 열리는 나만의 클라우드 서랍이에요.
            </Typography>
          </Box>

          {drive.loading && <LinearProgress aria-label="파일 목록 불러오는 중" sx={{ borderRadius: 999 }} />}

          {mode === 'drive' && folderId === 'root' && (
            <>
              <Alert severity="info" variant="outlined" sx={{ borderRadius: 3, bgcolor: 'background.paper' }}>
                올린 파일은 내 계정에만 안전하게 보관돼요. 파일 하나는 {formatBytes(MAX_FILE_SIZE)}까지 올릴 수
                있어요.
              </Alert>
              <StatCards
                used={drive.usedBytes}
                limit={STORAGE_LIMIT}
                fileCount={files.length}
                folderCount={liveItems.length - files.length}
                starredCount={counts.starred}
              />
              <QuickActions
                onUpload={openUploadPicker}
                onNewFolder={() => setFolderDialogOpen(true)}
                onShowRecent={() => changeView('recent')}
                onShowStarred={() => changeView('starred')}
              />
            </>
          )}

          <FileBrowser
            key={`${mode}-${browser.defaultSort ?? 'name'}`}
            title={browser.title}
            path={browser.path}
            defaultSort={browser.defaultSort}
            onNavigate={setFolderId}
            items={browser.items}
            folderSizes={folderSizes}
            isTrash={mode === 'trash'}
            emptyMessage={EMPTY_MESSAGES[mode]}
            headerAction={
              mode === 'trash' ? (
                <Button
                  color="error"
                  variant="outlined"
                  onClick={handleEmptyTrash}
                  disabled={trashItems.length === 0}
                >
                  휴지통 비우기
                </Button>
              ) : mode === 'drive' && folderId !== 'root' ? (
                <Button variant="outlined" onClick={() => setFolderDialogOpen(true)}>
                  새 폴더
                </Button>
              ) : null
            }
            onOpen={handleOpen}
            onDownload={handleDownload}
            onToggleStar={drive.toggleStar}
            onTrash={handleTrash}
            onRestore={drive.restore}
            onDeleteForever={handleDeleteForever}
          />
        </Box>
      </Box>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          uploadFiles(event.target.files, uploadTarget)
          event.target.value = ''
        }}
      />

      <NewFolderDialog
        open={folderDialogOpen}
        onClose={() => setFolderDialogOpen(false)}
        onCreate={(name) => drive.createFolder(name, uploadTarget)}
        existingNames={currentNames}
      />
      <DropOverlay open={dragging} targetName={uploadTargetName} />
      <UploadPanel uploads={drive.uploads} onClose={drive.clearUploads} />
      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={3500}
        onClose={() => setNotice('')}
        message={notice}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      />
      <Snackbar
        open={Boolean(drive.error)}
        onClose={drive.clearError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="error" variant="filled" onClose={drive.clearError}>
          {drive.error}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default HomePage
