import CloseRounded from '@mui/icons-material/CloseRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../api';
import {
  CURRENCY_LABEL,
  RATES_BY_CURRENCY,
  RATE_LABEL,
  SYMBOL,
  money,
  parseAmount,
  refCurrencyOf,
  todayISO,
} from '../format';
import { figures, tokens } from '../theme';
import type { Category, Currency, RateType, Transaction, TxType } from '../types';

/** Última tasa usada por tipo y moneda de referencia, p. ej. "OFICIAL_USD:USD". */
export type LastRates = Record<string, number>;
export const rateKey = (rateType: RateType, ref: Currency) => `${rateType}:${ref}`;

interface Props {
  open: boolean;
  editing: Transaction | null;
  categories: Category[];
  lastRates: LastRates;
  onClose: () => void;
  onSaved: () => void;
}

const CURRENCIES: Currency[] = ['VES', 'USD', 'EUR'];

export default function TransactionForm({ open, editing, categories, lastRates, onClose, onSaved }: Props) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));

  const [type, setType] = useState<TxType>('EXPENSE');
  const [date, setDate] = useState(todayISO());
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>('VES');
  const [rateType, setRateType] = useState<RateType>('OFICIAL_USD');
  const [rate, setRate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const suggestedRate = (nextRateType: RateType, nextCurrency: Currency) => {
    const known = lastRates[rateKey(nextRateType, refCurrencyOf(nextCurrency, nextRateType))];
    return known ? String(known).replace('.', ',') : '';
  };

  // Al abrir: carga el movimiento a editar o deja el formulario listo para uno nuevo
  useEffect(() => {
    if (!open) return;
    setError('');
    setBusy(false);
    setConfirmDelete(false);
    if (editing) {
      setType(editing.type);
      setDate(editing.date);
      setAmount(String(editing.amount).replace('.', ','));
      setCurrency(editing.currency);
      setRateType(editing.rateType);
      setRate(String(editing.rate).replace('.', ','));
      setCategoryId(editing.category.id);
      setDescription(editing.description);
    } else {
      setType('EXPENSE');
      setDate(todayISO());
      setAmount('');
      setCurrency('VES');
      setRateType('OFICIAL_USD');
      setRate(suggestedRate('OFICIAL_USD', 'VES'));
      setCategoryId('');
      setDescription('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  const ref = refCurrencyOf(currency, rateType);
  const options = categories.filter((category) => category.kind === type);
  const amountValue = parseAmount(amount);
  const rateValue = parseAmount(rate);
  const valid = amountValue > 0 && rateValue > 0 && Boolean(categoryId) && Boolean(date);

  let equivalence = '';
  if (amountValue > 0 && rateValue > 0) {
    equivalence =
      currency === 'VES'
        ? `Equivale a ${money(amountValue / rateValue, ref)}`
        : `Equivale a ${money(amountValue * rateValue, 'VES')}`;
  }

  function changeType(next: TxType | null) {
    if (!next || next === type) return;
    setType(next);
    setCategoryId('');
  }

  function changeCurrency(next: Currency) {
    const nextRateType = RATES_BY_CURRENCY[next].includes(rateType) ? rateType : RATES_BY_CURRENCY[next][0];
    setCurrency(next);
    setRateType(nextRateType);
    setRate(suggestedRate(nextRateType, next));
  }

  function changeRateType(next: RateType) {
    setRateType(next);
    setRate(suggestedRate(next, currency));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError('');
    const body = {
      type,
      date,
      amount: Math.round(amountValue * 100) / 100,
      currency,
      rateType,
      rate: Math.round(rateValue * 10000) / 10000,
      categoryId,
      description: description.trim(),
    };
    try {
      if (editing) await api(`/transactions/${editing.id}`, { method: 'PUT', body });
      else await api('/transactions', { method: 'POST', body });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  async function remove() {
    if (!editing) return;
    setBusy(true);
    setError('');
    try {
      await api(`/transactions/${editing.id}`, { method: 'DELETE' });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullScreen={fullScreen} fullWidth maxWidth="xs">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pl: 2.5, pr: 1, pt: 'calc(12px + env(safe-area-inset-top))' }}>
        <Typography variant="h2" component="h2">
          {editing ? 'Editar movimiento' : 'Registrar movimiento'}
        </Typography>
        <IconButton onClick={onClose} disabled={busy} aria-label="Cerrar">
          <CloseRounded />
        </IconButton>
      </Box>
      <DialogContent sx={{ px: 2.5, pt: 2, pb: 'calc(20px + env(safe-area-inset-bottom))' }}>
        <Stack component="form" spacing={2} onSubmit={submit} noValidate>
          <ToggleButtonGroup
            exclusive
            fullWidth
            value={type}
            onChange={(_event, next) => changeType(next)}
            aria-label="Tipo de movimiento"
          >
            <ToggleButton
              value="EXPENSE"
              sx={{ '&.Mui-selected, &.Mui-selected:hover': { bgcolor: tokens.expense, color: '#fff' } }}
            >
              Egreso
            </ToggleButton>
            <ToggleButton
              value="INCOME"
              sx={{ '&.Mui-selected, &.Mui-selected:hover': { bgcolor: tokens.income, color: '#fff' } }}
            >
              Ingreso
            </ToggleButton>
          </ToggleButtonGroup>

          <TextField
            label="Fecha"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            required
          />

          <Stack direction="row" spacing={1.5}>
            <TextField
              label="Monto"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
              error={amount !== '' && !(amountValue > 0)}
              slotProps={{
                htmlInput: { inputMode: 'decimal' },
                input: { startAdornment: <InputAdornment position="start">{SYMBOL[currency]}</InputAdornment> },
              }}
              sx={{ flex: 3 }}
              required
            />
            <TextField
              select
              label="Moneda"
              value={currency}
              onChange={(e) => changeCurrency(e.target.value as Currency)}
              slotProps={{ select: { renderValue: (value) => SYMBOL[value as Currency] } }}
              sx={{ flex: 2 }}
            >
              {CURRENCIES.map((code) => (
                <MenuItem key={code} value={code}>
                  {CURRENCY_LABEL[code]}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Box sx={{ bgcolor: tokens.rateBg, borderRadius: '12px', p: 1.5 }}>
            <Stack direction="row" spacing={1.5}>
              <TextField
                select
                label="Tasa de cambio"
                value={rateType}
                onChange={(e) => changeRateType(e.target.value as RateType)}
                sx={{ flex: 1 }}
              >
                {RATES_BY_CURRENCY[currency].map((option) => (
                  <MenuItem key={option} value={option}>
                    {RATE_LABEL[option]}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label={`Bs por 1 ${SYMBOL[ref]}`}
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="0,00"
                error={rate !== '' && !(rateValue > 0)}
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                sx={{ flex: 1 }}
                required
              />
            </Stack>
            <Typography
              variant="body2"
              sx={{ ...figures, color: tokens.rateInk, fontWeight: 600, mt: 1, minHeight: '1.4em' }}
              aria-live="polite"
            >
              {equivalence || 'Escribe el monto y la tasa para ver la equivalencia'}
            </Typography>
          </Box>

          <TextField
            select
            label={type === 'EXPENSE' ? 'Tipo de gasto' : 'Tipo de ingreso'}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            helperText={options.length === 0 ? 'No hay categorías. Créalas en Ajustes.' : undefined}
            required
          >
            {options.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={type === 'EXPENSE' ? 'Ej.: mercado de la semana' : 'Ej.: quincena'}
            slotProps={{ htmlInput: { maxLength: 280 } }}
            multiline
            minRows={2}
          />

          {error && <Alert severity="error">{error}</Alert>}

          <Button type="submit" variant="contained" size="large" disabled={!valid || busy}>
            {editing ? 'Guardar cambios' : 'Guardar movimiento'}
          </Button>

          {editing &&
            (confirmDelete ? (
              <Stack direction="row" spacing={1.5}>
                <Button fullWidth variant="outlined" onClick={() => setConfirmDelete(false)} disabled={busy}>
                  Conservar
                </Button>
                <Button fullWidth variant="contained" color="error" onClick={remove} disabled={busy}>
                  Sí, eliminar
                </Button>
              </Stack>
            ) : (
              <Button color="error" onClick={() => setConfirmDelete(true)} disabled={busy}>
                Eliminar movimiento
              </Button>
            ))}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
