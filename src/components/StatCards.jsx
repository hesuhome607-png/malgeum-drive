import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import { formatBytes } from '../utils/fileUtils.js'

function StatCards({ used, limit, fileCount, folderCount, starredCount }) {
  const stats = [
    { label: '사용 중', value: formatBytes(used), note: `${Math.round((used / limit) * 100)}% 사용` },
    { label: '남은 공간', value: formatBytes(Math.max(0, limit - used)), note: `총 ${formatBytes(limit)}` },
    { label: '파일', value: `${fileCount}개`, note: `폴더 ${folderCount}개` },
    { label: '중요 표시', value: `${starredCount}개`, note: '별표한 항목' },
  ]

  return (
    <Box
      component="section"
      aria-label="드라이브 현황"
      sx={{
        display: 'grid',
        gap: 1.5,
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
      }}
    >
      {stats.map(({ label, value, note }) => (
        <Card key={label} sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" component="p">
            {label}
          </Typography>
          <Typography sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 800, my: 0.25 }}>
            {value}
          </Typography>
          <Typography variant="caption" color="text.secondary" component="p">
            {note}
          </Typography>
        </Card>
      ))}
    </Box>
  )
}

export default StatCards
