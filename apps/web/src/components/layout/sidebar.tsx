'use client';

import { usePathname } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
} from '@mui/material';
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import GavelOutlined from '@mui/icons-material/GavelOutlined';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined';
import { useUIStore } from '@/stores/ui-store';
import { useSession } from '@/hooks/use-session';

const NAV_PRINCIPAL = [
  { href: '/', label: 'Inicio', Icono: HomeOutlined },
  { href: '/expedientes', label: 'Expedientes', Icono: FolderOutlined },
  { href: '/clientes', label: 'Clientes', Icono: PersonOutlineOutlined },
  { href: '/documentos', label: 'Documentos', Icono: DescriptionOutlined },
  { href: '/jurisprudencia', label: 'Jurisprudencia', Icono: GavelOutlined },
  { href: '/ia', label: 'Chat IA', Icono: ForumOutlined },
  { href: '/reportes', label: 'Reportes', Icono: AssessmentOutlined },
];

const NAV_ADMIN = [
  { href: '/personas', label: 'Personas', Icono: BadgeOutlined },
  { href: '/usuarios', label: 'Usuarios', Icono: ManageAccountsOutlined },
];

export const NAV_ID = 'navegacion-principal';

function esActivo(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

function ContenidoNav({ onNavegar }: { onNavegar?: () => void }) {
  const pathname = usePathname();
  const { roles } = useSession();

  const item = ({ href, label, Icono }: (typeof NAV_PRINCIPAL)[number]) => {
    const activo = esActivo(pathname, href);
    return (
      <ListItem key={href} disablePadding>
      <ListItemButton
        href={href}
        onClick={onNavegar}
        selected={activo}
        aria-current={activo ? 'page' : undefined}
        sx={{
          borderRadius: 'var(--pm-radius-md)',
          minHeight: 'var(--pm-tactil-min)',
          mb: 0.25,
          color: 'var(--pm-texto-secundario)',
          '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 36 },
          '&:hover': { bgcolor: 'var(--pm-hover)', color: 'var(--pm-texto)' },
          '&.Mui-selected, &.Mui-selected:hover': {
            bgcolor: 'var(--pm-tinta-sutil)',
            color: 'var(--pm-tinta)',
            fontWeight: 600,
          },
        }}
      >
        <ListItemIcon>
          <Icono fontSize="small" aria-hidden />
        </ListItemIcon>
        <ListItemText
          primary={label}
          slotProps={{ primary: { sx: { fontSize: 'var(--pm-text-md)', fontWeight: activo ? 600 : 500 } } }}
        />
      </ListItemButton>
      </ListItem>
    );
  };

  return (
    <Box component="nav" aria-label="Navegación principal" sx={{ p: 1.5 }}>
      <List disablePadding>{NAV_PRINCIPAL.map(item)}</List>
      {roles.includes('admin') && (
        <List
          disablePadding
          subheader={
            <ListSubheader
              disableSticky
              sx={{
                bgcolor: 'transparent',
                fontSize: 'var(--pm-text-xs)',
                fontWeight: 600,
                lineHeight: 1,
                color: 'var(--pm-texto-secundario)',
                px: 1.5,
                pt: 2.5,
                pb: 1,
              }}
            >
              Administración
            </ListSubheader>
          }
        >
          {NAV_ADMIN.map(item)}
        </List>
      )}
    </Box>
  );
}

/**
 * Navegacion: panel deslizable bajo 900px (cerrado por defecto, se cierra al
 * navegar o tocando fuera) y columna fija en escritorio.
 */
export function Sidebar() {
  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);
  const cerrar = () => setSidebarOpen(false);

  const paper = {
    width: 'var(--pm-ancho-nav)',
    boxSizing: 'border-box',
    borderRight: '1px solid var(--pm-borde)',
  } as const;

  return (
    <>
      <Drawer
        id={NAV_ID}
        variant="temporary"
        open={isSidebarOpen}
        onClose={cerrar}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' } }}
        slotProps={{ paper: { sx: { ...paper, overscrollBehavior: 'contain' } } }}
      >
        <ContenidoNav onNavegar={cerrar} />
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{ display: { xs: 'none', md: 'block' }, width: 'var(--pm-ancho-nav)', flexShrink: 0 }}
        slotProps={{
          paper: { sx: { ...paper, top: 'var(--pm-alto-header)', height: 'calc(100% - var(--pm-alto-header))' } },
        }}
      >
        <ContenidoNav />
      </Drawer>
    </>
  );
}
