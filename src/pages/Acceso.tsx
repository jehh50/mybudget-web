import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { errorMessage } from '../api';
import { useAuth } from '../auth';
import { tokens } from '../theme';

function Shell(props: { title: string; intro: string; children: ReactNode }) {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', px: 2.5, py: 4, pt: 'calc(32px + env(safe-area-inset-top))' }}>
      <Box sx={{ width: '100%', maxWidth: 400, mx: 'auto' }}>
        <Typography sx={{ fontWeight: 700, color: tokens.primary, mb: 3 }}>Mis Cuentas</Typography>
        <Typography variant="h1" sx={{ mb: 1 }}>
          {props.title}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {props.intro}
        </Typography>
        {props.children}
      </Box>
    </Box>
  );
}

export function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Shell title="Inicia sesión" intro="Lleva tus ingresos y egresos en bolívares, dólares o euros, con la tasa de cada día.">
      <Stack component="form" spacing={2} onSubmit={submit} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="Correo"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" variant="contained" size="large" disabled={busy || !email || !password}>
          {busy ? 'Entrando…' : 'Iniciar sesión'}
        </Button>
        <Typography variant="body2" color="text.secondary">
          ¿No tienes cuenta?{' '}
          <Link component={RouterLink} to="/registro" sx={{ fontWeight: 600 }}>
            Crear usuario
          </Link>
        </Typography>
      </Stack>
    </Shell>
  );
}

export function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const passwordTooShort = password.length > 0 && password.length < 8;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(name, email, password);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Shell title="Crear usuario" intro="Tus movimientos son privados: solo tú puedes verlos con tu correo y contraseña.">
      <Stack component="form" spacing={2} onSubmit={submit} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Nombre" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        <TextField
          label="Correo"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={passwordTooShort}
          helperText="Mínimo 8 caracteres"
          required
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={busy || name.trim().length < 2 || !email || password.length < 8}
        >
          {busy ? 'Creando usuario…' : 'Crear usuario'}
        </Button>
        <Typography variant="body2" color="text.secondary">
          ¿Ya tienes cuenta?{' '}
          <Link component={RouterLink} to="/login" sx={{ fontWeight: 600 }}>
            Iniciar sesión
          </Link>
        </Typography>
      </Stack>
    </Shell>
  );
}
