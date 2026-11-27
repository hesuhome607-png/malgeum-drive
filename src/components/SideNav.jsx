import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import StorageGauge from './StorageGauge.jsx'
import { NAV_ITEMS } from '../data/navItems.js'

function SideNav({ view, onViewChange, onUploadClick, counts, used, limit }) {
  return (
    <Box
      component="nav"
      aria-label="드라이브 메뉴"
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%', p: 2 }}
    >
      <Button
        variant="contained"
        size="large"
        startIcon={<AddRoundedIcon />}
        onClick={onUploadClick}
        sx={{ borderRadius: 3, py: 1.5, alignSelf: 'flex-start', px: 3 }}
      >
        파일 올리기
      </Button>

      <List disablePadding sx={{ display: 'grid', gap: 0.5 }}>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const selected = view === id
          return (
            <ListItemButton
              key={id}
              selected={selected}
              aria-current={selected ? 'page' : undefined}
              onClick={() => onViewChange(id)}
              sx={{
                borderRadius: 999,
                '&.Mui-selected': {
                  bgcolor: 'sky.soft',
                  color: 'primary.main',
                  fontWeight: 700,
                },
                '&.Mui-selected:hover': { bgcolor: 'sky.soft' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: selected ? 'primary.main' : 'text.secondary' }}>
                <Icon />
              </ListItemIcon>
              <ListItemText
                primary={label}
                slotProps={{ primary: { sx: { fontWeight: selected ? 700 : 500 } } }}
              />
              {counts[id] > 0 && (
                <Box component="span" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                  {counts[id]}
                </Box>
              )}
            </ListItemButton>
          )
        })}
      </List>

      <Box sx={{ mt: 'auto' }}>
        <StorageGauge used={used} limit={limit} />
      </Box>
    </Box>
  )
}

export default SideNav
