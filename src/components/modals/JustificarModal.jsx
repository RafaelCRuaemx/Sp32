import React from "react";
import { appConfig, getCardRadiusClass, getCardShadowClass } from "../../config/appConfig";
import { XMarkIcon, ExclamationTriangleIcon, CheckIcon } from "@heroicons/react/24/outline";

export default function JustificarModal({
    selectedItem, 
    onClose,
    motivo,
    setMotivo,
    folio,
    setFolio,
    observaciones,
    setObservaciones,
    isConfirming,
    setIsConfirming,
    onRequestConfirmation,
    onFinalSubmit,
}){
    if(!selectedItem) return null;

    const cardRadius = getCardRadiusClass();
    const cardShadow = getCardShadowClass();

    return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className={`bg-white border border-slate-200 ${cardRadius} w-full max-w-md p-6 ${cardShadow} space-y-4`}>
        
        {/* VISTA 1: FORMULARIO INICIAL */}
        {!isConfirming ? (
          <>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Justificar Inasistencia</h3>
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80 text-xs space-y-1">
              <p className="text-slate-900 font-bold">{selectedItem.nombre}</p>
              <p className="text-slate-500 font-mono">Matrícula: {selectedItem.matricula}</p>
              <p className="text-slate-500">Fecha de falta: {selectedItem.fecha}</p>
            </div>
            <form onSubmit={onRequestConfirmation} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Motivo de Justificación
                </label>
                <select
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                >
                  {appConfig.justifications.map((just) => (
                    <option key={just} value={just}>{just}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Folio o Documento de Referencia
                </label>
                <input
                  type="text"
                  placeholder="Ej. IMSS-99201"
                  value={folio}
                  onChange={(e) => setFolio(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Observaciones
                </label>
                <textarea
                  rows="2"
                  placeholder="Comentarios adicionales para el expediente..."
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                ></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 theme-btn-primary text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Continuar a Confirmación
                </button>
              </div>
            </form>
          </>
        ) : (
          /* VISTA 2: PASO DE DOBLE VERIFICACIÓN */
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                <ExclamationTriangleIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">¿Confirmar Justificación?</h3>
                <p className="text-xs text-slate-500">Por favor revisa los datos antes de asentar en el expediente</p>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Usuario:</span>
                <span className="font-semibold text-slate-900">{selectedItem.nombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Motivo:</span>
                <span className="font-semibold text-slate-900">{motivo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Folio:</span>
                <span className="font-mono text-slate-800">{folio || 'Sin folio registrado'}</span>
              </div>
              {observaciones && (
                <div className="pt-1 border-t border-slate-200/60">
                  <span className="text-slate-500 block mb-0.5">Observación:</span>
                  <p className="text-slate-700 italic">{observaciones}</p>
                </div>
              )}
            </div>
            <div className="flex gap-2 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
              <p>Esta acción marcará la falta como justificada de forma definitiva en la base de datos de asistencia.</p>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsConfirming(false)}
                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Volver y Modificar
              </button>
              <button
                type="button"
                onClick={onFinalSubmit}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <CheckIcon className="w-3.5 h-3.5" />
                Sí, Confirmar y Guardar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}