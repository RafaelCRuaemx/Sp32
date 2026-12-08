import React from 'react';
import { TrashIcon } from '@heroicons/react/24/outline';

export default function DeleteUserModal({ userToDelete, onClose, onConfirm}) {
    if (!userToDelete) return null;

     return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center shrink-0">
            <TrashIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">¿Dar de baja a este usuario?</h3>
            <p className="text-xs text-slate-500">Confirmación de eliminación irreversible</p>
          </div>
        </div>
        <div className="bg-rose-50/60 border border-rose-200/80 rounded-xl p-3.5 text-xs text-rose-900 space-y-1">
          <p>Estás a punto de eliminar a: <strong>{userToDelete.nombre}</strong></p>
          <p className="font-mono text-[11px]">Matrícula: {userToDelete.matricula} • Rol: {userToDelete.rol}</p>
          <p className="font-mono text-[11px]">Tarjeta RFID vinculada: {userToDelete.uidRfid}</p>
        </div>
        <p className="text-xs text-slate-600">
          Al confirmar, el usuario será retirado del registro y su tarjeta RFID dejará de tener acceso autorizado. Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            Sí, Eliminar Usuario
          </button>
        </div>
      </div>
    </div>
  );
}