import Box from '@mui/material/Box'
import FolderRoundedIcon from '@mui/icons-material/FolderRounded'
import ImageRoundedIcon from '@mui/icons-material/ImageRounded'
import MovieRoundedIcon from '@mui/icons-material/MovieRounded'
import AudiotrackRoundedIcon from '@mui/icons-material/AudiotrackRounded'
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded'
import TableChartRoundedIcon from '@mui/icons-material/TableChartRounded'
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded'
import FolderZipRoundedIcon from '@mui/icons-material/FolderZipRounded'
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded'

const ICONS = {
  folder: FolderRoundedIcon,
  image: ImageRoundedIcon,
  video: MovieRoundedIcon,
  audio: AudiotrackRoundedIcon,
  doc: DescriptionRoundedIcon,
  sheet: TableChartRoundedIcon,
  pdf: PictureAsPdfRoundedIcon,
  archive: FolderZipRoundedIcon,
  other: InsertDriveFileRoundedIcon,
}

function FileIcon({ kind, size = 40 }) {
  const Icon = ICONS[kind] ?? ICONS.other
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 2,
        bgcolor: 'sky.soft',
        color: `fileKind.${kind}`,
      }}
    >
      <Icon sx={{ fontSize: size * 0.6 }} />
    </Box>
  )
}

export default FileIcon
