import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../api';
import { useAuth } from '../auth';
import type { Category, TxType } from '../types';

export default function Ajustes() {
  const { user, logout } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [kind, setKind] = useState<TxType>('EXPENSE');
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [renaming, setRenaming] = useState<Category | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleting, setDeleting] = useState<Category | null>(null);

  async function load() {
    try {
      setCategories(await api<Category[]>('/categories'));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  /** Ejecuta un cambio, recarga la lista y muestra el error si falla. */
  async function run(action: () => Promise<unknown>, after?: () => void) {
    setBusy(true);
    setError('');
    try {
      await action();
      after?.();
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function add(event: FormEvent) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    run(() => api('/categories', { method: 'POST', body: { name, kind } }), () => setNewName(''));
  }

  function rename(event: FormEvent) {
    event.preventDefault();
    const name = renameValue.trim();
    if (!renaming || !name) return;
    const target = renaming;
    setRenaming(null);
    run(() => api(`/categories/${target.id}`, { method: 'PATCH', body: { name } }));
  }

  function remove() {
    if (!deleting) return;
    const target = deleting;
    setDeleting(null);
    run(() => api(`/categories/${target.id}`, { method: 'DELETE' }));
  }

  const visible = categories.filter((category) => category.kind === kind);

  return (
    <>
      <Typography variant="h1">Ajustes</Typography>

      <Paper sx={{ mt: 2, p: 2, borderRadius: '12px', border: 1, borderColor: 'divider' }}>
        <Typography sx={{ fontWeight: 600 }}>{user?.name}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
          {user?.email}
        </Typography>
        <Button variant="outlined" onClick={logout} sx={{ mt: 1.5 }}>
          Cerrar sesión
        </Button>
      </Paper>

      <Typography variant="h2" sx={{ mt: 3.5, px: 0.5 }}>
        Categorías
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ px: 0.5 }}>
        Son las opciones que aparecen al registrar un movimiento.
      </Typography>

      <Tabs value={kind} onChange={(_event, value: TxType) => setKind(value)} sx={{ mt: 1 }}>
        <Tab value="EXPENSE" label="De egresos" />
        <Tab value="INCOME" label="De ingresos" />
      </Tabs>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mt: 1.5 }}>
          {error}
        </Alert>
      )}

      <Stack component="form" direction="row" spacing={1} onSubmit={add} sx={{ mt: 1.5 }}>
        <TextField
          size="small"
          label="Nueva categoría"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 60 } }}
        />
        <Button type="submit" variant="contained" disabled={busy || !newName.trim()} sx={{ flexShrink: 0 }}>
          Agregar
        </Button>
      </Stack>

      <Paper sx={{ mt: 1.5, borderRadius: '12px', border: 1, borderColor: 'divider' }}>
        {visible.length === 0 && (
          <Typography color="text.secondary" sx={{ p: 2 }}>
            No hay categorías aquí. Agrega la primera arriba.
          </Typography>
        )}
        {visible.map((category, index) => (
          <Box
            key={category.id}
            sx={{
              display: 'flex',
              alignItems: 'center',
              pl: 2,
              pr: 0.5,
              py: 0.5,
              borderTop: index > 0 ? 1 : 0,
              borderColor: 'divider',
            }}
          >
            <Typography sx={{ flex: 1, minWidth: 0 }} noWrap>
              {category.name}
            </Typography>
            <IconButton
              aria-label={`Cambiar nombre de ${category.name}`}
              disabled={busy}
              onClick={() => {
                setRenaming(category);
                setRenameValue(category.name);
              }}
            >
              <EditOutlined />
            </IconButton>
            <IconButton aria-label={`Eliminar ${category.name}`} disabled={busy} onClick={() => setDeleting(category)}>
              <DeleteOutlineRounded />
            </IconButton>
          </Box>
        ))}
      </Paper>

      <Dialog open={Boolean(renaming)} onClose={() => setRenaming(null)} fullWidth maxWidth="xs">
        <Box component="form" onSubmit={rename}>
          <DialogTitle>Cambiar nombre</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              label="Nombre de la categoría"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 60 } }}
              sx={{ mt: 1 }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setRenaming(null)}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={!renameValue.trim()}>
              Guardar nombre
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)} fullWidth maxWidth="xs">
        <DialogTitle>¿Eliminar "{deleting?.name}"?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Solo se puede eliminar si ningún movimiento la usa.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleting(null)}>Conservar</Button>
          <Button variant="contained" color="error" onClick={remove}>
            Eliminar categoría
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
