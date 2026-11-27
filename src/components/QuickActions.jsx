import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded'
import CreateNewFolderRoundedIcon from '@mui/icons-material/CreateNewFolderRounded'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import StarRoundedIcon from '@mui/icons-material/StarRounded'

function QuickActions({ onUpload, onNewFolder, onShowRecent, onShowStarred }) {
  const actions = [
    { label: '파일 올리기', desc: '끌어 놓아도 돼요', icon: CloudUploadRoundedIcon, onClick: onUpload },
    { label: '새 폴더', desc: '지금 위치에 만들기', icon: CreateNewFolderRoundedIcon, onClick: onNewFolder },
    { label: '최근 파일', desc: '방금 작업한 파일', icon: ScheduleRoundedIcon, onClick: onShowRecent },
    { label: '중요 파일', desc: '별표한 항목 모아보기', icon: StarRoundedIcon, onClick: onShowStarred },
  ]

  return (
    <Box component="section" aria-labelledby="quick-title">
      <Typography id="quick-title" variant="h2" sx={{ mb: 1.5 }}>
        빠른 메뉴
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        }}
      >
        {actions.map(({ label, desc, icon: Icon, onClick }) => (
          <ButtonBase
            key={label}
            onClick={onClick}
            focusRipple
            sx={{
              justifyContent: 'flex-start',
              gap: 1.5,
              p: 2,
              borderRadius: 3,
              border: 1,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              textAlign: 'left',
              transition: 'border-color 0.2s, transform 0.2s',
              '&:hover': { borderColor: 'primary.main', transform: 'translateY(-2px)' },
              '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'none',
                '&:hover': { transform: 'none' },
              },
            }}
          >
            <Box
              aria-hidden
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                borderRadius: 2.5,
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'sky.soft',
                color: 'primary.main',
              }}
            >
              <Icon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.9375rem' }}>{label}</Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: { xs: 'none', sm: 'block' } }}
              >
                {desc}
              </Typography>
            </Box>
          </ButtonBase>
        ))}
      </Box>
    </Box>
  )
}

export default QuickActions
