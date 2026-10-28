'use client';

import { useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  Link,
  ListItemIcon,
  Menu,
  MenuItem,
  Skeleton,
  Toolbar,
  Typography,
} from '@mui/material';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import MenuOutlined from '@mui/icons-material/MenuOutlined';
import { useUIStore } from '@/stores/ui-store';
import { useSession } from '@/hooks/use-session';
import { BusquedaGlobal } from './busqueda-global';
import { SelectorTema } from './selector-tema';
import { NAV_ID } from './sidebar';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function Header() {
  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const { user, isAuthenticated, isLoading } = useSession();
  const [menuUsuario, setMenuUsuario] = useState<HTMLElement | null>(null);
  const nombre = user?.name ?? user?.username ?? '';

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: 'var(--pm-superficie)',
        color: 'var(--pm-texto)',
        borderBottom: '1px solid var(--pm-borde)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar
        sx={{
          minHeight: 'var(--pm-alto-header) !important',
          gap: { xs: 0.5, sm: 2 },
          px: { xs: 1, sm: 2 },
        }}
      >
        <IconButton
          aria-label="Abrir menú de navegación"
          aria-controls={NAV_ID}
          aria-expanded={isSidebarOpen}
          onClick={toggleSidebar}
          sx={{ display: { md: 'none' } }}
        >
          <MenuOutlined />
        </IconButton>
        <Link
          href="/"
          underline="none"
          sx={{
            fontFamily: 'var(--pm-font-lectura)',
            fontWeight: 600,
            fontSize: 'var(--pm-text-xl)',
            color: 'var(--pm-texto)',
            whiteSpace: 'nowrap',
            width: { md: 'calc(var(--pm-ancho-nav) - 32px)' },
            flexShrink: 0,
          }}
        >
          PenalMind
        </Link>

        <BusquedaGlobal />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: { sm: 'auto' } }}>
          <SelectorTema />
          {isLoading ? (
            <Skeleton variant="circular" width={32} height={32} aria-label="Cargando sesión…" />
          ) : isAuthenticated ? (
            <>
              <Button
                onClick={(e) => setMenuUsuario(e.currentTarget)}
                aria-haspopup="menu"
                aria-expanded={Boolean(menuUsuario)}
                aria-label={`Cuenta de ${nombre}`}
                sx={{ color: 'var(--pm-texto)', gap: 1, px: 1, minWidth: 'var(--pm-tactil-min)' }}
              >
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    fontSize: 'var(--pm-text-sm)',
                    fontWeight: 600,
                    bgcolor: 'var(--pm-tinta-sutil)',
                    color: 'var(--pm-tinta)',
                  }}
                >
                  {iniciales(nombre)}
                </Avatar>
                <Box component="span" sx={{ display: { xs: 'none', lg: 'inline' }, fontWeight: 500 }}>
                  {nombre}
                </Box>
              </Button>
              <Menu
                anchorEl={menuUsuario}
                open={Boolean(menuUsuario)}
                onClose={() => setMenuUsuario(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography sx={{ fontWeight: 600 }}>{nombre}</Typography>
                  {user?.email && (
                    <Typography variant="body2" color="text.secondary">
                      {user.email}
                    </Typography>
                  )}
                </Box>
                <Divider />
                <MenuItem component="a" href={`${API_URL}/auth/logout`}>
                  <ListItemIcon>
                    <LogoutOutlined fontSize="small" />
                  </ListItemIcon>
                  Cerrar sesión
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button variant="contained" component="a" href={`${API_URL}/auth/login`}>
              Iniciar sesión
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
