import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import InputBase from '@mui/material/InputBase'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import CloudRoundedIcon from '@mui/icons-material/CloudRounded'

function AppHeader({ query, onQueryChange, onMenuClick, userEmail, onSignOut }) {
  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
    >
      <Toolbar sx={{ gap: { xs: 1, sm: 2 }, minHeight: { xs: 64 } }}>
        <IconButton
          edge="start"
          aria-label="메뉴 열기"
          onClick={onMenuClick}
          sx={{ display: { md: 'none' } }}
        >
          <MenuRoundedIcon />
        </IconButton>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            width: { md: 248 },
            flexShrink: 0,
          }}
        >
          <Box
            aria-hidden
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
            }}
          >
            <CloudRoundedIcon fontSize="small" />
          </Box>
          <Typography
            component="p"
            sx={{ fontWeight: 800, fontSize: '1.125rem', display: { xs: 'none', sm: 'block' } }}
          >
            맑음드라이브
          </Typography>
        </Box>

        <Box
          component="form"
          role="search"
          onSubmit={(event) => event.preventDefault()}
          sx={{
            flex: 1,
            maxWidth: 640,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            height: 44,
            borderRadius: 999,
            bgcolor: 'sky.surface',
            border: 1,
            borderColor: 'transparent',
            '&:focus-within': { borderColor: 'primary.main', bgcolor: 'background.paper' },
          }}
        >
          <SearchRoundedIcon sx={{ color: 'text.secondary' }} aria-hidden />
          <InputBase
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="드라이브에서 검색"
            inputProps={{ 'aria-label': '파일과 폴더 검색' }}
            sx={{ flex: 1, fontSize: '0.9375rem' }}
          />
          {query && (
            <IconButton size="small" aria-label="검색어 지우기" onClick={() => onQueryChange('')}>
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          )}
        </Box>

        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            color="text.secondary"
            title={userEmail}
            sx={{
              display: { xs: 'none', lg: 'block' },
              maxWidth: 220,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {userEmail}
          </Typography>
          <Tooltip title="로그아웃">
            <IconButton aria-label="로그아웃" onClick={onSignOut}>
              <LogoutRoundedIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  )
}

export default AppHeader
