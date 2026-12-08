import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import { money, monthBounds, toISO, todayISO } from '../format';
import { figures, tokens } from '../theme';
import type { CategoryTotals, Summary } from '../types';

type Preset = 'month' | 'lastMonth' | 'year' | 'custom';

const PRESETS: { id: Exclude<Preset, 'custom'>; label: string }[] = [
  { id: 'month', label: 'Este mes' },
  { id: 'lastMonth', label: 'Mes pasado' },
  { id: 'year', label: 'Este año' },
];

function rangeOf(preset: Exclude<Preset, 'custom'>) {
  const now = new Date();
  if (preset === 'month') return { from: monthBounds(now).from, to: todayISO() };
  if (preset === 'lastMonth') {
    const { from, to } = monthBounds(now, -1);
    return { from, to };
  }
  return { from: toISO(new Date(now.getFullYear(), 0, 1)), to: todayISO() };
}

export default function Reportes() {
  const [preset, setPreset] = useState<Preset>('month');
  const [range, setRange] = useState(() => rangeOf('month'));
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const invalidRange = Boolean(range.from && range.to && range.from > range.to);

  const load = useCallback(async () => {
    if (!range.from || !range.to || range.from > range.to) return;
    setLoading(true);
    setError('');
    try {
      setSummary(await api<Summary>('/reports/summary', { query: range }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  function choosePreset(id: Exclude<Preset, 'custom'>) {
    setPreset(id);
    setRange(rangeOf(id));
  }

  function changeDate(field: 'from' | 'to', value: string) {
    setPreset('custom');
    setRange((current) => ({ ...current, [field]: value }));
  }

  const empty = summary && summary.income.count === 0 && summary.expense.count === 0;

  return (
    <>
      <Typography variant="h1">Reportes</Typography>

      <Stack direction="row" spacing={1} sx={{ mt: 2, overflowX: 'auto', pb: 0.5 }}>
        {PRESETS.map((option) => (
          <Chip
            key={option.id}
            label={option.label}
            onClick={() => choosePreset(option.id)}
            color={preset === option.id ? 'primary' : 'default'}
            variant={preset === option.id ? 'filled' : 'outlined'}
            sx={{ fontSize: '0.9375rem', height: 36, bgcolor: preset === option.id ? undefined : 'background.paper' }}
          />
        ))}
      </Stack>

      <Stack direction="row" spacing={1.5} sx={{ mt: 1.5 }}>
        <TextField
          label="Desde"
          type="date"
          size="small"
          value={range.from}
          onChange={(e) => changeDate('from', e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          label="Hasta"
          type="date"
          size="small"
          value={range.to}
          onChange={(e) => changeDate('to', e.target.value)}
          error={invalidRange}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Stack>
      {invalidRange && (
        <Typography variant="body2" color="error" sx={{ mt: 0.5 }}>
          La fecha "Desde" debe ser anterior a "Hasta".
        </Typography>
      )}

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

      {summary && !error && (
        <>
          <Paper sx={{ mt: 1, borderRadius: '16px', border: 1, borderColor: 'divider', overflow: 'hidden' }}>
            <TotalRow label="Total de ingresos" color={tokens.income} {...summary.income} />
            <TotalRow label="Total de egresos" color={tokens.expense} divider {...summary.expense} />
            <TotalRow label="Saldo" divider strong {...summary.balance} />
          </Paper>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, px: 0.5 }}>
            Los equivalentes en $ y € se calculan con la tasa que registraste en cada movimiento.
          </Typography>

          {empty ? (
            <Box sx={{ textAlign: 'center', py: 5, px: 2 }}>
              <Typography variant="h2" component="p">
                Sin movimientos en estas fechas
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Cambia el rango o registra movimientos para ver el reporte.
              </Typography>
            </Box>
          ) : (
            <>
              <Breakdown
                title="Egresos por motivo"
                rows={summary.expensesByCategory}
                total={summary.expense.ves}
                color={tokens.expense}
                emptyText="No hay egresos en estas fechas."
              />
              <Breakdown
                title="Ingresos por tipo"
                rows={summary.incomeByCategory}
                total={summary.income.ves}
                color={tokens.income}
                emptyText="No hay ingresos en estas fechas."
              />
            </>
          )}
        </>
      )}
    </>
  );
}

/** Equivalentes en divisas; solo se muestran las monedas que tienen movimientos. */
function Equivalents({ usd, eur }: { usd: number; eur: number }) {
  if (!usd && !eur) return null;
  return (
    <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
      {usd !== 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {money(usd, 'USD')}
        </Typography>
      )}
      {eur !== 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {money(eur, 'EUR')}
        </Typography>
      )}
    </Box>
  );
}

function TotalRow(props: {
  label: string;
  ves: number;
  usd: number;
  eur: number;
  color?: string;
  divider?: boolean;
  strong?: boolean;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        gap: 2,
        px: 2,
        py: 1.5,
        borderTop: props.divider ? 1 : 0,
        borderColor: 'divider',
        bgcolor: props.strong ? '#F6F9F8' : undefined,
      }}
    >
      <Typography sx={{ fontWeight: props.strong ? 700 : 500 }}>{props.label}</Typography>
      <Box sx={{ textAlign: 'right' }}>
        <Typography
          sx={{
            ...figures,
            fontWeight: 700,
            fontSize: props.strong ? '1.375rem' : '1.125rem',
            color: props.color,
            overflowWrap: 'anywhere',
          }}
        >
          {money(props.ves, 'VES')}
        </Typography>
        <Equivalents usd={props.usd} eur={props.eur} />
      </Box>
    </Box>
  );
}

function Breakdown(props: {
  title: string;
  rows: CategoryTotals[];
  total: number;
  color: string;
  emptyText: string;
}) {
  return (
    <Box component="section" sx={{ mt: 3.5 }}>
      <Typography variant="h2" sx={{ mb: 1, px: 0.5 }}>
        {props.title}
      </Typography>
      {props.rows.length === 0 ? (
        <Typography color="text.secondary" sx={{ px: 0.5 }}>
          {props.emptyText}
        </Typography>
      ) : (
        <Paper sx={{ borderRadius: '12px', border: 1, borderColor: 'divider', px: 2 }}>
          {props.rows.map((row, index) => {
            const share = props.total > 0 ? (row.ves / props.total) * 100 : 0;
            return (
              <Box key={row.categoryId} sx={{ py: 1.5, borderTop: index > 0 ? 1 : 0, borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2 }}>
                  <Typography sx={{ fontWeight: 600, minWidth: 0 }} noWrap>
                    {row.name}
                  </Typography>
                  <Typography sx={{ ...figures, fontWeight: 700, flexShrink: 0 }}>{money(row.ves, 'VES')}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {share.toFixed(0)} % en {row.count} {row.count === 1 ? 'movimiento' : 'movimientos'}
                  </Typography>
                  <Equivalents usd={row.usd} eur={row.eur} />
                </Box>
                <Box
                  role="presentation"
                  sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: tokens.paper, overflow: 'hidden' }}
                >
                  <Box sx={{ width: `${Math.max(share, 1.5)}%`, height: '100%', borderRadius: 3, bgcolor: props.color }} />
                </Box>
              </Box>
            );
          })}
        </Paper>
      )}
    </Box>
  );
}
