import React from "react";
import { SignalIcon } from "@heroicons/react/24/outline";

export default function UidOverwriteModal({ pendingUid, currentUid, onClose, onConfirm }) {
    if(!pendingUid) return null;

    return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
          <SignalIcon className="w-5 h-5 text-slate-600" />
          <h4 className="text-sm font-bold text-slate-900">¿Reemplazar UID Asignado?</h4>
        </div>
        <p className="text-xs text-slate-600">
          El campo ya tiene una tarjeta asignada (<code className="font-mono font-bold text-slate-800">{currentUid}</code>).
        </p>
        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700">
          Nueva lectura detectada: <strong className="text-indigo-600">{pendingUid}</strong>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            Mantener Actual
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Reemplazar
          </button>
        </div>
      </div>
    </div>
  );
}