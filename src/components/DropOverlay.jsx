import Box from '@mui/material/Box'
import Fade from '@mui/material/Fade'
import Typography from '@mui/material/Typography'
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded'

function DropOverlay({ open, targetName }) {
  return (
    <Fade in={open}>
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: (theme) => theme.zIndex.modal,
          display: 'grid',
          placeItems: 'center',
          p: 3,
          bgcolor: 'sky.drop',
          backdropFilter: 'blur(2px)',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 480,
            textAlign: 'center',
            p: 5,
            borderRadius: 4,
            border: 2,
            borderStyle: 'dashed',
            borderColor: 'primary.main',
            bgcolor: 'background.paper',
          }}
        >
          <CloudUploadRoundedIcon sx={{ fontSize: 56, color: 'primary.main' }} />
          <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', mt: 1 }}>
            여기에 놓으면 업로드돼요
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {targetName}에 저장됩니다
          </Typography>
        </Box>
      </Box>
    </Fade>
  )
}

export default DropOverlay
