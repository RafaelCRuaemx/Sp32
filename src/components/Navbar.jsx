import React, { useState, useEffect } from 'react';
import { appConfig, isSidebarLayout, isBottomNavLayout } from '../config/appConfig';
import {
  UserGroupIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  HomeIcon,
} from '@heroicons/react/24/outline';
import SidebarNav from './navigation/SidebarNav';
import BottomDockNav from './navigation/BottomDockNav';
import TopHeaderNav from './navigation/TopHeaderNav';

/**
 * Navbar - Orquestador adaptable multi-modo:
 * 1. Top Header clásico (horizontal superior)
 * 2. Sidebar Lateral (izquierda o derecha, fixed, hover-expand o auto-hide)
 * 3. Bottom Dock Flotante (estilo macOS / Apps móviles)
 *
 * @param {string} activeTab - Tab activo ('dashboard' | 'bitacora' | 'inasistencias' | 'altas')
 * @param {function} setActiveTab - Función selectora de tab
 * @param {object|null} user - Datos del usuario autenticado
 * @param {function|null} onLogout - Función callback para cerrar sesión
 */
export default function Navbar({ activeTab, setActiveTab, user = null, onLogout = null }) {
  // Reloj en tiempo real compartido
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const horaLocal = currentTime.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const fechaLocal = currentTime.toLocaleDateString('es-MX', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const allNavItems = [
    {
      id: 'dashboard',
      label: appConfig.modules.dashboard?.label || 'Dashboard',
      icon: <HomeIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'bitacora',
      label: appConfig.modules.bitacora?.label || 'Registro de Asistencia',
      icon: <DocumentTextIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'inasistencias',
      label: appConfig.modules.inasistencias?.label || 'Inasistencias',
      icon: <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'altas',
      label: appConfig.modules.altas?.label || 'Usuarios',
      icon: <UserGroupIcon className="w-4 h-4 shrink-0" />,
    },
  ];

  // Reordenar las pestañas según appConfig.layout.menuOrder
  const customOrder = appConfig.layout?.menuOrder || ['dashboard', 'bitacora', 'inasistencias', 'altas'];
  const orderedItems = [
    ...customOrder
      .map((id) => allNavItems.find((item) => item.id === id))
      .filter(Boolean),
    ...allNavItems.filter((item) => !customOrder.includes(item.id)),
  ];

  // Filtrar solo los módulos que estén habilitados en appConfig.modules
  const navItems = orderedItems.filter((item) => appConfig.modules[item.id]?.enabled !== false);

  const sharedProps = {
    navItems,
    activeTab,
    setActiveTab,
    user,
    onLogout,
    horaLocal,
    fechaLocal,
  };

  if (isSidebarLayout()) {
    return <SidebarNav {...sharedProps} />;
  }

  if (isBottomNavLayout()) {
    return <BottomDockNav {...sharedProps} />;
  }

  return <TopHeaderNav {...sharedProps} />;
}
