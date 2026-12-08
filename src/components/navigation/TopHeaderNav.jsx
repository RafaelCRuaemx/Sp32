import React from 'react';
import { appConfig } from '../../config/appConfig';
import { ClockIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

const alignmentClasses = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
};

/**
 * TopHeaderNav - Barra de navegación superior fija tradicional.
 */
export default function TopHeaderNav({
  navItems,
  activeTab,
  setActiveTab,
  user = null,
  onLogout = null,
  horaLocal,
  fechaLocal,
}) {
  const showClock = appConfig.layout?.navbar?.showLiveClock !== false;
  const showHardware = appConfig.layout?.navbar?.showHardwareBadge !== false;
  const alignment = appConfig.layout?.navbar?.tabsAlignment || 'center';

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Identificador Configurable */}
          <div className="flex items-center gap-3">
            {appConfig.institution.logoUrl && (
              <img src={appConfig.institution.logoUrl} alt="Logo" className="w-8 h-8 object-contain rounded shrink-0" />
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold theme-accent-light border">
                  {appConfig.institution.shortName}
                </span>
                <span className="font-bold text-slate-900 text-sm hidden sm:inline">
                  {appConfig.institution.name}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                {appConfig.institution.subtitle}
              </p>
            </div>
          </div>

          {/* Navigation Tabs Horizontales con Alineación Configurable */}
          <div className={`flex-1 flex ${alignmentClasses[alignment] || 'justify-center'} px-4`}>
            <nav className="flex items-center space-x-1 sm:space-x-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'theme-btn-primary relative z-10 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                    style={isActive ? { boxShadow: '0 0 14px 2px var(--color-accent)' } : undefined}
                  >
                    {item.icon}
                    <span className="hidden md:inline">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Widgets Derechos: Reloj y Badge ESP32 */}
          <div className="flex items-center gap-3">
            {showClock && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-slate-100/90 border border-slate-200/90 rounded-lg text-xs font-mono text-slate-800 shadow-xs">
                <ClockIcon className="w-3.5 h-3.5 theme-text-primary animate-pulse" />
                <span className="font-semibold text-slate-900">{horaLocal}</span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-500 capitalize">{fechaLocal}</span>
              </div>
            )}

            {showHardware && (
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-mono text-emerald-800">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>{appConfig.hardware.label}: {appConfig.hardware.ip}</span>
              </div>
            )}

            {user && onLogout && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="hidden xl:flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[130px]">
                    {user.name || 'Admin'}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-medium flex items-center justify-end gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> 2FA Activo
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Cerrar sesión"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-all cursor-pointer"
                >
                  <ArrowRightOnRectangleIcon className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

