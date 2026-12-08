import InsightsOutlined from '@mui/icons-material/InsightsOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const TABS = [
  { path: '/', label: 'Movimientos', icon: <ReceiptLongOutlined /> },
  { path: '/reportes', label: 'Reportes', icon: <InsightsOutlined /> },
  { path: '/ajustes', label: 'Ajustes', icon: <TuneOutlined /> },
];

export const NAV_HEIGHT = 60;

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100dvh' }}>
      <Box
        component="main"
        sx={{
          maxWidth: 560,
          mx: 'auto',
          px: 2,
          pt: 'calc(24px + env(safe-area-inset-top))',
          pb: `calc(${NAV_HEIGHT + 96}px + env(safe-area-inset-bottom))`,
        }}
      >
        <Outlet />
      </Box>
      <Paper
        component="nav"
        square
        sx={{
          position: 'fixed',
          insetInline: 0,
          bottom: 0,
          borderTop: 1,
          borderColor: 'divider',
          pb: 'env(safe-area-inset-bottom)',
          zIndex: (theme) => theme.zIndex.appBar,
        }}
      >
        <BottomNavigation
          showLabels
          value={pathname}
          onChange={(_event, path: string) => navigate(path)}
          sx={{ maxWidth: 560, mx: 'auto', height: NAV_HEIGHT }}
        >
          {TABS.map((tab) => (
            <BottomNavigationAction key={tab.path} value={tab.path} label={tab.label} icon={tab.icon} />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
