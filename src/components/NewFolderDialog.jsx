import { useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'

function NewFolderDialog({ open, onClose, onCreate, existingNames }) {
  const [name, setName] = useState('새 폴더')
  const trimmed = name.trim()
  const duplicate = existingNames.includes(trimmed)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!trimmed || duplicate) return
    onCreate(trimmed)
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: { component: 'form', onSubmit: handleSubmit, sx: { borderRadius: 3 } },
        transition: { onEnter: () => setName('새 폴더') },
      }}
    >
      <DialogTitle>새 폴더 만들기</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          label="폴더 이름"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onFocus={(event) => event.target.select()}
          error={duplicate}
          helperText={duplicate ? '같은 이름의 폴더가 이미 있어요' : ' '}
          sx={{ mt: 1 }}
          slotProps={{ htmlInput: { maxLength: 60 } }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" disabled={!trimmed || duplicate}>
          만들기
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default NewFolderDialog
