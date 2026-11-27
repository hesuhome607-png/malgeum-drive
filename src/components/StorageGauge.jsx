import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import { formatBytes } from '../utils/fileUtils.js'

function StorageGauge({ used, limit }) {
  const percent = Math.min(100, (used / limit) * 100)
  const color = percent >= 90 ? 'error' : percent >= 75 ? 'warning' : 'primary'

  return (
    <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'sky.surface' }}>
      <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
        저장 공간
      </Typography>
      <LinearProgress
        variant="determinate"
        value={percent}
        color={color}
        aria-label={`저장 공간 ${Math.round(percent)}% 사용 중`}
        sx={{ height: 8, borderRadius: 999, bgcolor: 'divider' }}
      />
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
        {formatBytes(limit)} 중 {formatBytes(used)} 사용
      </Typography>
    </Box>
  )
}

export default StorageGauge
