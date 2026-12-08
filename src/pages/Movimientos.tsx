import AddRounded from '@mui/icons-material/AddRounded';
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Fab from '@mui/material/Fab';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, errorMessage } from '../api';
import { NAV_HEIGHT } from '../components/Layout';
import TransactionForm, { rateKey, type LastRates } from '../components/TransactionForm';
import { RATE_LABEL, SYMBOL, dayLabel, money, monthBounds, monthLabel, rateText } from '../format';
import { figures, tokens } from '../theme';
import type { Category, Transaction } from '../types';

export default function Movimientos() {
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  // Se conserva entre meses para sugerir la última tasa usada
  const [lastRates, setLastRates] = useState<LastRates>({});

  const month = useMemo(() => monthBounds(new Date(), offset), [offset]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await api<Transaction[]>('/transactions', { query: { from: month.from, to: month.to } });
      setItems(rows);
      setLastRates((previous) => {
        const next = { ...previous };
        // Vienen de la más reciente a la más antigua: gana la primera de cada tipo
        const seen = new Set<string>();
        for (const row of rows) {
          const key = rateKey(row.rateType, row.refCurrency);
          if (!seen.has(key)) {
            seen.add(key);
            next[key] = row.rate;
          }
        }
        return next;
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [month.from, month.to]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api<Category[]>('/categories')
      .then(setCategories)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const item of items) {
      if (item.type === 'INCOME') income += item.amountVes;
      else expense += item.amountVes;
    }
    return { income, expense, balance: income - expense };
  }, [items]);

  const days = useMemo(() => {
    const groups = new Map<string, Transaction[]>();
    for (const item of items) {
      const group = groups.get(item.date);
      if (group) group.push(item);
      else groups.set(item.date, [item]);
    }
    return [...groups.entries()];
  }, [items]);

  function openForm(transaction: Transaction | null) {
    setEditing(transaction);
    setFormOpen(true);
  }

  return (
    <>
      <Typography variant="h1">Movimientos</Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1.5, mx: -1 }}>
        <IconButton onClick={() => setOffset(offset - 1)} aria-label="Mes anterior">
          <ChevronLeftRounded />
        </IconButton>
        <Typography sx={{ fontWeight: 600 }} aria-live="polite">
          {monthLabel(month.first)}
        </Typography>
        <IconButton onClick={() => setOffset(offset + 1)} disabled={offset >= 0} aria-label="Mes siguiente">
          <ChevronRightRounded />
        </IconButton>
      </Box>

      <Paper sx={{ mt: 1, p: 2, borderRadius: '16px', border: 1, borderColor: 'divider' }}>
        <Typography variant="body2" color="text.secondary">
          Saldo del mes
        </Typography>
        <Typography
          sx={{ ...figures, fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.2, overflowWrap: 'anywhere' }}
        >
          {money(totals.balance, 'VES')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 3, mt: 1.5, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Ingresos
            </Typography>
            <Typography sx={{ ...figures, fontWeight: 600, color: tokens.income }}>
              {money(totals.income, 'VES')}
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Egresos
            </Typography>
            <Typography sx={{ ...figures, fontWeight: 600, color: tokens.expense }}>
              {money(totals.expense, 'VES')}
            </Typography>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ height: 4, mt: 2 }}>{loading && <LinearProgress />}</Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mt: 1 }}
          action={
            <Button color="inherit" size="small" onClick={load}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && !error && items.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
          <Typography variant="h2" component="p">
            Sin movimientos en este mes
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Toca Registrar para anotar un ingreso o un egreso.
          </Typography>
        </Box>
      )}

      {days.map(([date, rows]) => (
        <Box key={date} component="section" sx={{ mt: 2.5 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', mb: 0.75, px: 0.5 }}>
            {dayLabel(date)}
          </Typography>
          <Paper sx={{ borderRadius: '12px', overflow: 'hidden', border: 1, borderColor: 'divider' }}>
            {rows.map((item, index) => (
              <Row key={item.id} item={item} divider={index > 0} onClick={() => openForm(item)} />
            ))}
          </Paper>
        </Box>
      ))}

      <Fab
        variant="extended"
        color="primary"
        onClick={() => openForm(null)}
        sx={{
          position: 'fixed',
          right: 'max(16px, calc(50vw - 264px))',
          bottom: `calc(${NAV_HEIGHT + 16}px + env(safe-area-inset-bottom))`,
          boxShadow: '0 6px 16px rgba(11, 107, 99, 0.28)',
        }}
      >
        <AddRounded sx={{ mr: 0.5 }} />
        Registrar
      </Fab>

      <TransactionForm
        open={formOpen}
        editing={editing}
        categories={categories}
        lastRates={lastRates}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          setFormOpen(false);
          load();
        }}
      />
    </>
  );
}

function Row({ item, divider, onClick }: { item: Transaction; divider: boolean; onClick: () => void }) {
  const income = item.type === 'INCOME';
  // Debajo del monto original se muestra su contraparte: Bs si se pagó en divisa, divisa si se pagó en Bs
  const counterpart =
    item.currency === 'VES' ? money(item.amountRef, item.refCurrency) : money(item.amountVes, 'VES');

  return (
    <ButtonBase
      onClick={onClick}
      aria-label={`Editar ${item.category.name}, ${money(item.amount, item.currency)}`}
      sx={{
        display: 'flex',
        width: '100%',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 1.5,
        textAlign: 'left',
        px: 1.75,
        py: 1.5,
        borderTop: divider ? 1 : 0,
        borderColor: 'divider',
        '&:focus-visible': { outline: `2px solid ${tokens.primary}`, outlineOffset: -2 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600 }} noWrap>
          {item.category.name}
        </Typography>
        {item.description && (
          <Typography variant="body2" color="text.secondary" noWrap>
            {item.description}
          </Typography>
        )}
        <Box
          component="span"
          sx={{
            display: 'inline-block',
            mt: 0.75,
            px: 0.75,
            py: 0.25,
            borderRadius: '6px',
            bgcolor: tokens.rateBg,
            color: tokens.rateInk,
            fontSize: '0.75rem',
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {RATE_LABEL[item.rateType]}: {rateText(item.rate)} Bs/{SYMBOL[item.refCurrency]}
        </Box>
      </Box>
      <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
        <Typography sx={{ ...figures, fontWeight: 700, color: income ? tokens.income : tokens.expense }}>
          {income ? '+' : '−'} {money(item.amount, item.currency)}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {counterpart}
        </Typography>
      </Box>
    </ButtonBase>
  );
}
