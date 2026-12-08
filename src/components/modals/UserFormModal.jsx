import React from 'react';
import { appConfig } from '../../config/appConfig';
import { XMarkIcon, SignalIcon, CheckCircleIcon, CheckIcon } from '@heroicons/react/24/outline';

export default function UserFormModal({
    isOpen,
    editingUserId,
    formData,
    handleChange,
    handleClose,
    isConfirmingSave,
    setIsConfirmingSave,
    handleRequestConfirmation,
    handleFinalSubmit,
    catalogos,
    simularCapturaUidEsp32,
    isListeningEsp32,
}) {
    if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        
        {/* PASO 1: FORMULARIO DE CAPTURA */}
        {!isConfirmingSave ? (
          <>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingUserId ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
                </h3>
                <p className="text-xs text-slate-500">
                  {editingUserId ? 'Actualiza los datos o reasigna la tarjeta RFID' : 'Ingresa la información personal y asigna la tarjeta RFID'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRequestConfirmation} noValidate className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre Completo <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="nombre"
                  required
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej. Juan Pérez García"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Matrícula / Identificador <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="matricula"
                    required
                    value={formData.matricula}
                    onChange={handleChange}
                    placeholder="202303450"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rol</label>
                  <select
                    name="rol"
                    value={formData.rol}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  >
                    <option value="">Seleccione un rol...</option>
                    {catalogos.roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Institucional</label>
                  <input
                    type="email"
                    name="correo"
                    value={formData.correo}
                    onChange={handleChange}
                    placeholder="usuario@escuela.edu.mx"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Teléfono</label>
                  <input
                    type="text"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    placeholder="55-1234-5678"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Carrera / Área Académica</label>
                  <select
                    name="area"
                    value={formData.area}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  >
                    <option value="">Sin área/carrera...</option>
                    {catalogos.carreras.map((c) => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Semestre</label>
                  <select
                    name="semestre"
                    value={formData.semestre}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  >
                    <option value="">N/A</option>
                    {catalogos.semestres.map((s) => (
                      <option key={s.id} value={s.id}>{s.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Turno</label>
                  <select
                    name="turno"
                    value={formData.turno}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  >
                    <option value="">N/A</option>
                    {catalogos.turnos.map((t) => (
                      <option key={t.id} value={t.id}>{t.nombre}</option>
                    ))}
                  </select>
                </div>
                {formData.rol === 'Estudiante' && appConfig.academic?.groups?.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Grupo Asignado</label>
                    <select
                      name="grupo"
                      value={formData.grupo || appConfig.academic.groups[0]}
                      onChange={handleChange}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                    >
                      {appConfig.academic.groups.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              {/* Campo UID con botón ESP32 */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-800">
                    Tarjeta RFID Asignada (UID) <span className="text-rose-500">*</span>
                  </label>
                  {isListeningEsp32 && (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] text-emerald-700 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>Modo Escucha Activo</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    name="uidRfid"
                    required
                    value={formData.uidRfid}
                    onChange={handleChange}
                    placeholder="00:00:00:00"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 font-mono tracking-wider font-semibold"
                  />
                  <button
                    type="button"
                    onClick={simularCapturaUidEsp32}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-mono rounded-lg border border-slate-300 transition-colors whitespace-nowrap cursor-pointer font-medium flex items-center gap-1.5"
                    title="Forzar lectura o simular en desarrollo"
                  >
                    <SignalIcon className="w-3.5 h-3.5" />
                    Leer ESP32
                  </button>
                </div>

                {formData.uidRfid ? (
                  <p className="text-[11px] text-emerald-600 font-mono flex items-center gap-1">
                    <CheckCircleIcon className="w-3.5 h-3.5" />
                    Tarjeta vinculada: <strong>{formData.uidRfid}</strong>
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                    Acerca la tarjeta física al sensor ESP32 para autocompletar...
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Continuar a Confirmación
                </button>
              </div>
            </form>
          </>
        ) : (
          /* PASO 2: DOBLE VERIFICACIÓN DE GUARDADO */
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center shrink-0">
                <CheckCircleIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingUserId ? '¿Confirmar Modificación?' : '¿Confirmar Alta de Usuario?'}
                </h3>
                <p className="text-xs text-slate-500">Revisa la información antes de guardar en la base de datos</p>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Nombre:</span>
                <span className="font-semibold text-slate-900">{formData.nombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Matrícula / ID:</span>
                <span className="font-mono font-semibold text-slate-800">{formData.matricula}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Rol:</span>
                <span className="font-medium text-slate-800">{formData.rol}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Área:</span>
                <span className="text-slate-700">{formData.area || 'General'}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200/60">
                <span className="text-slate-500">Tarjeta RFID UID:</span>
                <span className="font-mono font-bold text-indigo-700">{formData.uidRfid}</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 bg-slate-100 border border-slate-200 rounded-lg p-2.5">
               Esta tarjeta RFID quedará habilitada para registrar entradas en el torniquete ESP32 inmediatamente.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsConfirmingSave(false)}
                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Volver y Modificar
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <CheckIcon className="w-3.5 h-3.5" />
                {editingUserId ? 'Sí, Guardar Cambios' : 'Sí, Confirmar y Registrar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}