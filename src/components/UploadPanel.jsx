import { useState } from 'react'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import IconButton from '@mui/material/IconButton'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import FileIcon from './FileIcon.jsx'
import { formatBytes, getKind } from '../utils/fileUtils.js'

function UploadPanel({ uploads, onClose }) {
  const [open, setOpen] = useState(true)
  if (uploads.length === 0) return null

  const active = uploads.filter((upload) => upload.status === 'uploading').length
  const failed = uploads.filter((upload) => upload.status === 'error').length
  const finished = uploads.length - failed
  let heading = `${finished}개 업로드 완료`
  if (active > 0) heading = `${active}개 올리는 중`
  else if (failed > 0) heading = `${finished}개 완료 · ${failed}개 실패`

  return (
    <Paper
      elevation={8}
      component="section"
      aria-label="업로드 진행 상황"
      sx={{
        position: 'fixed',
        right: { xs: 16, sm: 24 },
        bottom: { xs: 16, sm: 24 },
        left: { xs: 16, sm: 'auto' },
        width: { sm: 360 },
        borderRadius: 3,
        overflow: 'hidden',
        zIndex: (theme) => theme.zIndex.snackbar,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          pl: 2,
          pr: 1,
          py: 1,
          bgcolor: 'sky.soft',
        }}
      >
        <Typography role="status" sx={{ flex: 1, fontWeight: 700, fontSize: '0.9375rem' }}>
          {heading}
        </Typography>
        <IconButton
          size="small"
          aria-label={open ? '목록 접기' : '목록 펼치기'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          sx={{ transform: open ? 'none' : 'rotate(180deg)' }}
        >
          <ExpandMoreRoundedIcon />
        </IconButton>
        <IconButton size="small" aria-label="완료된 업로드 닫기" onClick={onClose} disabled={active > 0}>
          <CloseRoundedIcon />
        </IconButton>
      </Box>
      <Collapse in={open}>
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, maxHeight: 260, overflowY: 'auto' }}>
          {uploads.map((upload) => {
            const done = upload.status === 'done'
            const error = upload.status === 'error'
            return (
              <Box
                component="li"
                key={upload.id}
                sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.25 }}
              >
                <FileIcon kind={getKind({ ...upload, type: 'file' })} size={32} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {upload.name}
                  </Typography>
                  {done && (
                    <Typography variant="caption" color="text.secondary">
                      {formatBytes(upload.size)}
                    </Typography>
                  )}
                  {error && (
                    <Typography variant="caption" color="error" sx={{ display: 'block' }}>
                      {upload.message}
                    </Typography>
                  )}
                  {!done && !error && (
                    <LinearProgress
                      variant="determinate"
                      value={upload.progress}
                      aria-label={`${upload.name} ${Math.round(upload.progress)}%`}
                      sx={{ mt: 0.75, height: 6, borderRadius: 999 }}
                    />
                  )}
                </Box>
                {done && <CheckCircleRoundedIcon sx={{ color: 'success.main' }} aria-label="완료" />}
                {error && <ErrorRoundedIcon sx={{ color: 'error.main' }} aria-label="실패" />}
              </Box>
            )
          })}
        </Box>
      </Collapse>
    </Paper>
  )
}

export default UploadPanel
