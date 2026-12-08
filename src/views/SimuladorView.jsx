import React, { useState } from 'react';
import { BitacoraService } from '../services/api';

export default function SimuladorView() {
  const [loading, setLoading] = useState(false);
  const [ultimoEstado, setUltimoEstado] = useState(null);

  const enviarSimulacion = async (uid, nombre, forzarEstado = null) => {
    setLoading(true);
    try {
      const payload = { uid, puerta: 'Torniquete 01' };
      if (forzarEstado) payload.forzar_estado = forzarEstado;

      const res = await BitacoraService.simularLectura(payload);
      setUltimoEstado({
        ok: true,
        nombre: res.nombre || nombre,
        uid: res.uid,
        estado: res.estado,
        hora: res.hora || new Date().toLocaleTimeString('es-MX'),
      });
    } catch (err) {
      setUltimoEstado({
        ok: false,
        error: 'Error al enviar al backend. Verifica que el servidor esté activo.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 selection:bg-indigo-500">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-center space-y-6">
        
        {/* Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-mono font-semibold">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            CONTROL REMOTO RFID
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white pt-2">Simulador de Torniquete</h1>
          <p className="text-xs text-slate-400">
            Toca un botón para simular una tarjeta en el sistema y en el ESP32.
          </p>
        </div>

        {/* Botones de Acción Táctiles */}
        <div className="space-y-3 pt-2">
          <button
            onClick={() => enviarSimulacion('8B:59:D6:75', 'Rafael Martínez García', 'a_tiempo')}
            disabled={loading}
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold rounded-2xl shadow-lg shadow-emerald-900/30 transition-all flex items-center justify-between cursor-pointer disabled:opacity-50"
          >
            <div className="text-left">
              <span className="block text-sm">🟢 Tarjeta Alumno (A Tiempo)</span>
              <span className="text-[11px] font-mono text-emerald-200">Rafael Martínez García</span>
            </div>
            <span className="text-xs font-mono bg-emerald-700/60 px-2 py-1 rounded-lg">8B:59:D6:75</span>
          </button>

          <button
            onClick={() => enviarSimulacion('8B:59:D6:75', 'Rafael Martínez García', 'retardo')}
            disabled={loading}
            className="w-full py-3.5 px-4 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-bold rounded-2xl shadow-lg shadow-amber-900/30 transition-all flex items-center justify-between cursor-pointer disabled:opacity-50"
          >
            <div className="text-left">
              <span className="block text-sm">🟡 Tarjeta Alumno (Retardo)</span>
              <span className="text-[11px] font-mono text-amber-200">Rafael Martínez García</span>
            </div>
            <span className="text-xs font-mono bg-amber-700/60 px-2 py-1 rounded-lg">8B:59:D6:75</span>
          </button>

          <button
            onClick={() => enviarSimulacion('A9:37:82:E6', 'Tarjeta Desconocida', 'denegado')}
            disabled={loading}
            className="w-full py-3.5 px-4 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-bold rounded-2xl shadow-lg shadow-rose-900/30 transition-all flex items-center justify-between cursor-pointer disabled:opacity-50"
          >
            <div className="text-left">
              <span className="block text-sm">🔴 Tarjeta Desconocida</span>
              <span className="text-[11px] font-mono text-rose-200">Acceso No Autorizado</span>
            </div>
            <span className="text-xs font-mono bg-rose-700/60 px-2 py-1 rounded-lg">A9:37:82:E6</span>
          </button>
        </div>

        {/* Feedback en vivo */}
        {ultimoEstado && (
          <div className={`p-4 rounded-xl border text-xs text-left transition-all ${
            ultimoEstado.ok
              ? ultimoEstado.estado === 'denegado'
                ? 'bg-rose-950/40 border-rose-800/60 text-rose-200'
                : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
              : 'bg-amber-950/40 border-amber-800/60 text-amber-200'
          }`}>
            {ultimoEstado.ok ? (
              <div className="space-y-1 font-mono">
                <div className="font-bold flex items-center justify-between">
                  <span>DISPARO EXITOSO</span>
                  <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-black/40">
                    {ultimoEstado.estado}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">Usuario: {ultimoEstado.nombre}</p>
                <p className="text-[10px] text-slate-400">Hora: {ultimoEstado.hora}</p>
                <p className="text-[10px] text-indigo-300 pt-1">
                  ✓ El ESP32 encendió su LED y el Dashboard se actualizó.
                </p>
              </div>
            ) : (
              <p>{ultimoEstado.error}</p>
            )}
          </div>
        )}

        <div className="text-[11px] text-slate-500 font-mono pt-2 border-t border-slate-800/60">
          Enlace privado de simulación • Torniquete 01
        </div>

      </div>
    </div>
  );
}
