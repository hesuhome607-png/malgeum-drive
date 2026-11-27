import { useState } from 'react'
import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import RestoreRoundedIcon from '@mui/icons-material/RestoreRounded'
import DeleteForeverRoundedIcon from '@mui/icons-material/DeleteForeverRounded'
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded'
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded'
import FileIcon from './FileIcon.jsx'
import { KIND_LABELS, formatBytes, formatDate, getKind } from '../utils/fileUtils.js'

const SORTS = {
  name: { label: '이름순', compare: (a, b) => a.name.localeCompare(b.name, 'ko') },
  modified: { label: '최근 수정순', compare: (a, b) => b.modified.localeCompare(a.modified) },
  size: { label: '크기순', compare: (a, b) => (b.size ?? 0) - (a.size ?? 0) },
}

function sortItems(items, sortKey) {
  return [...items].sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
    return SORTS[sortKey].compare(a, b)
  })
}

function FileBrowser({
  title,
  path,
  defaultSort = 'name',
  onNavigate,
  items,
  folderSizes,
  isTrash,
  emptyMessage,
  headerAction,
  onOpen,
  onDownload,
  onToggleStar,
  onTrash,
  onRestore,
  onDeleteForever,
}) {
  const [viewMode, setViewMode] = useState('list')
  const [sortKey, setSortKey] = useState(defaultSort)
  const [menu, setMenu] = useState(null)

  const sorted = sortItems(items, sortKey)
  const closeMenu = () => setMenu(null)
  const runAndClose = (action) => () => {
    action(menu.item.id)
    closeMenu()
  }

  const sizeOf = (item) =>
    item.type === 'folder' ? formatBytes(folderSizes.get(item.id) ?? 0) : formatBytes(item.size)

  const moreButton = (item) => (
    <IconButton
      aria-label={`${item.name} 더 보기`}
      aria-haspopup="menu"
      onClick={(event) => setMenu({ anchor: event.currentTarget, item })}
      size="small"
    >
      <MoreVertRoundedIcon fontSize="small" />
    </IconButton>
  )

  const nameButton = (item, children, sx) => (
    <ButtonBase
      onClick={() => onOpen(item)}
      disabled={isTrash}
      focusRipple
      aria-label={`${item.name} ${item.type === 'folder' ? '폴더 열기' : '파일 열기'}`}
      sx={{
        justifyContent: 'flex-start',
        textAlign: 'left',
        borderRadius: 2,
        '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
        '&.Mui-disabled': { pointerEvents: 'none' },
        ...sx,
      }}
    >
      {children}
    </ButtonBase>
  )

  return (
    <Box component="section" aria-labelledby="browser-title">
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1.5,
          mb: 1.5,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 200 }}>
          {path ? (
            <Breadcrumbs aria-label="현재 위치">
              {path.map((folder, index) =>
                index === path.length - 1 ? (
                  <Typography
                    key={folder.id}
                    id="browser-title"
                    variant="h2"
                    component="h2"
                    aria-current="page"
                  >
                    {folder.name}
                  </Typography>
                ) : (
                  <Link
                    key={folder.id}
                    component="button"
                    underline="hover"
                    color="text.secondary"
                    onClick={() => onNavigate(folder.id)}
                    sx={{ fontSize: '1.125rem', fontWeight: 600 }}
                  >
                    {folder.name}
                  </Link>
                ),
              )}
            </Breadcrumbs>
          ) : (
            <Typography id="browser-title" variant="h2">
              {title}
            </Typography>
          )}
        </Box>

        {headerAction}

        <TextField
          select
          size="small"
          label="정렬"
          value={sortKey}
          onChange={(event) => setSortKey(event.target.value)}
          sx={{ minWidth: 128 }}
        >
          {Object.entries(SORTS).map(([key, { label }]) => (
            <MenuItem key={key} value={key}>
              {label}
            </MenuItem>
          ))}
        </TextField>

        <ToggleButtonGroup
          size="small"
          exclusive
          value={viewMode}
          onChange={(event, value) => value && setViewMode(value)}
          aria-label="보기 방식"
        >
          <ToggleButton value="list" aria-label="목록으로 보기">
            <ViewListRoundedIcon fontSize="small" />
          </ToggleButton>
          <ToggleButton value="grid" aria-label="바둑판으로 보기">
            <GridViewRoundedIcon fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {sorted.length === 0 ? (
        <Card
          sx={{
            p: { xs: 4, sm: 6 },
            textAlign: 'center',
            borderStyle: 'dashed',
            bgcolor: 'sky.surface',
          }}
        >
          <CloudUploadRoundedIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} aria-hidden />
          <Typography sx={{ fontWeight: 700 }}>{emptyMessage.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {emptyMessage.desc}
          </Typography>
        </Card>
      ) : viewMode === 'list' ? (
        <Card sx={{ overflowX: 'auto' }}>
          <Table size="small" aria-labelledby="browser-title">
            <TableHead>
              <TableRow>
                <TableCell sx={{ py: 1.5 }}>이름</TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' }, width: 140 }}>수정한 날짜</TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' }, width: 110 }} align="right">
                  크기
                </TableCell>
                <TableCell sx={{ width: 96 }} align="right">
                  <Box component="span" sx={visuallyHidden}>
                    작업
                  </Box>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map((item) => {
                const kind = getKind(item)
                return (
                  <TableRow key={item.id} hover>
                    <TableCell sx={{ py: 1 }}>
                      {nameButton(
                        item,
                        <>
                          <FileIcon kind={kind} size={36} />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600, wordBreak: 'break-all' }}
                            >
                              {item.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ display: { xs: 'block', sm: 'none' } }}
                            >
                              {formatDate(item.modified)} · {sizeOf(item)}
                            </Typography>
                          </Box>
                        </>,
                        { gap: 1.5, width: '100%', py: 0.5 },
                      )}
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' }, color: 'text.secondary' }}>
                      {formatDate(item.modified)}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ display: { xs: 'none', sm: 'table-cell' }, color: 'text.secondary' }}
                    >
                      {sizeOf(item)}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {!isTrash && (
                        <IconButton
                          size="small"
                          aria-label={item.starred ? `${item.name} 중요 표시 해제` : `${item.name} 중요 표시`}
                          aria-pressed={item.starred}
                          onClick={() => onToggleStar(item.id)}
                          sx={{ color: item.starred ? 'warning.main' : 'text.secondary' }}
                        >
                          {item.starred ? (
                            <StarRoundedIcon fontSize="small" />
                          ) : (
                            <StarOutlineRoundedIcon fontSize="small" />
                          )}
                        </IconButton>
                      )}
                      {moreButton(item)}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Box
          component="ul"
          sx={{
            listStyle: 'none',
            m: 0,
            p: 0,
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          }}
        >
          {sorted.map((item) => {
            const kind = getKind(item)
            return (
              <Card component="li" key={item.id} sx={{ position: 'relative', p: 1.5 }}>
                {nameButton(
                  item,
                  <>
                    <FileIcon kind={kind} size={56} />
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        mt: 1.5,
                        width: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={item.name}
                    >
                      {item.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {KIND_LABELS[kind]} · {sizeOf(item)}
                    </Typography>
                  </>,
                  { flexDirection: 'column', alignItems: 'flex-start', width: '100%', p: 0.5 },
                )}
                <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex' }}>
                  {item.starred && !isTrash && (
                    <StarRoundedIcon
                      fontSize="small"
                      sx={{ color: 'warning.main', alignSelf: 'center' }}
                      aria-label="중요 표시됨"
                    />
                  )}
                  {moreButton(item)}
                </Box>
              </Card>
            )
          })}
        </Box>
      )}

      <Menu anchorEl={menu?.anchor} open={Boolean(menu)} onClose={closeMenu}>
        {menu && !isTrash && menu.item.type === 'file' && (
          <MenuItem
            onClick={() => {
              onDownload(menu.item)
              closeMenu()
            }}
          >
            <ListItemIcon>
              <DownloadRoundedIcon fontSize="small" />
            </ListItemIcon>
            내려받기
          </MenuItem>
        )}
        {menu && !isTrash && [
          <MenuItem key="star" onClick={runAndClose(onToggleStar)}>
            <ListItemIcon>
              {menu.item.starred ? <StarOutlineRoundedIcon fontSize="small" /> : <StarRoundedIcon fontSize="small" />}
            </ListItemIcon>
            {menu.item.starred ? '중요 표시 해제' : '중요 표시'}
          </MenuItem>,
          <MenuItem key="trash" onClick={runAndClose(onTrash)}>
            <ListItemIcon>
              <DeleteOutlineRoundedIcon fontSize="small" />
            </ListItemIcon>
            휴지통으로 이동
          </MenuItem>,
        ]}
        {menu && isTrash && [
          <MenuItem key="restore" onClick={runAndClose(onRestore)}>
            <ListItemIcon>
              <RestoreRoundedIcon fontSize="small" />
            </ListItemIcon>
            복원
          </MenuItem>,
          <MenuItem key="forever" onClick={runAndClose(onDeleteForever)} sx={{ color: 'error.main' }}>
            <ListItemIcon sx={{ color: 'inherit' }}>
              <DeleteForeverRoundedIcon fontSize="small" />
            </ListItemIcon>
            영구 삭제
          </MenuItem>,
        ]}
      </Menu>
    </Box>
  )
}

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
}

export default FileBrowser
