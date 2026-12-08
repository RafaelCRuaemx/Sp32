import React, { useState } from 'react';
import { UsuariosRfidService } from '../services/api';
import DataTable from '../components/DataTables';
import UserFormModal from '../components/modals/UserFormModal';
import DeleteUserModal from '../components/modals/DeleteUserModal';
import UidOverwriteModal from '../components/modals/UidOverwriteModal';
import { appConfig, getCardRadiusClass, getCardShadowClass, playFeedbackSound } from '../config/appConfig';
import { PlusIcon, TrashIcon, CheckCircleIcon, ExclamationTriangleIcon, PencilSquareIcon, SignalIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

/**
 * AltasRfidView - Pantalla 4: Gestión Integral de Usuarios y Padrón Escolar
 * Integrado con DataTable (TanStack Table) y doble verificación en altas, edición y bajas.
 */
export default function AltasRfidView({ showToast }) {
  const cardRadius = getCardRadiusClass();
  const cardShadow = getCardShadowClass();
  const [usuarios, setUsuarios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [catalogos, setCatalogos] = useState({ roles: [], carreras: [], semestres: [], turnos: [] });

  React.useEffect(() => {
    setIsLoading(true);
    setApiError(null);
    Promise.all([
      UsuariosRfidService.getUsuarios(),
      UsuariosRfidService.getCatalogos()
    ])
      .then(([usuariosData, catalogosData]) => {
        setUsuarios(Array.isArray(usuariosData) ? usuariosData : []);
        setCatalogos(catalogosData || { roles: [], carreras: [], semestres: [], turnos: [] });
      })
      .catch((err) => setApiError(err.message || 'Error de conexión con el servidor'))
      .finally(() => setIsLoading(false));
  }, []);

  // Control de Modal y Edición
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [isListeningEsp32, setIsListeningEsp32] = useState(false);

  // Estados de DOBLE VERIFICACIÓN
  const [isConfirmingSave, setIsConfirmingSave] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [pendingUidOverwrite, setPendingUidOverwrite] = useState(null);

  const initialFormState = {
    nombre: '',
    matricula: '',
    correo: '',
    telefono: '',
    rol: appConfig.userRegistration?.defaultRole || appConfig.academic.roles[0] || 'Estudiante',
    area: appConfig.academic.areas[0] || '',
    uidRfid: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [rolFilter, setRolFilter] = useState('todos');

  const handleOpenCreateModal = () => {
    setEditingUserId(null);
    setFormData(initialFormState);
    setIsConfirmingSave(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (usuario) => {
    setEditingUserId(usuario.id);
    setFormData({
      nombre: usuario.nombre,
      matricula: usuario.matricula,
      correo: usuario.correo || '',
      telefono: usuario.telefono || '',
      rol: usuario.rol || '',
      area: usuario.carrera || '',
      semestre: usuario.semestre || '',
      turno: usuario.turno || '',
      uidRfid: usuario.uidRfid,
    });
    setIsConfirmingSave(false);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUserId(null);
    setIsConfirmingSave(false);
    setFormData(initialFormState);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let finalVal = value;
    if (name === 'nombre' && appConfig.userRegistration?.autoUppercaseName) {
      finalVal = value.toUpperCase();
    }
    setFormData((prev) => ({
      ...prev,
      [name]: finalVal,
    }));
  };

  // LECTURA AUTOMÁTICA EN TIEMPO REAL DESDE EL ESP32
  React.useEffect(() => {
    let intervalId = null;
    if (isModalOpen && !isConfirmingSave) {
      setIsListeningEsp32(true);
      // Limpiar lectura previa para esperar tarjeta fresca
      UsuariosRfidService.getUltimoUidLeido(true).catch(() => {});

      intervalId = setInterval(async () => {
        try {
          const res = await UsuariosRfidService.getUltimoUidLeido(false);
          if (res && res.uid && res.uid !== 'Ninguno') {
            setFormData((prev) => {
              if (prev.uidRfid !== res.uid) {
                playFeedbackSound('success');
                if (showToast) {
                  showToast('Tarjeta Detectada', `Se vinculó automáticamente el UID: ${res.uid}`, 'success');
                }
                return { ...prev, uidRfid: res.uid };
              }
              return prev;
            });
          }
        } catch {
          // Si backend no responde o está en modo mock, no interrumpir
        }
      }, 1000);
    } else {
      setIsListeningEsp32(false);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isModalOpen, isConfirmingSave]);

  // CAPTURA MANUAL / FORZADA DEL ESP32
  const simularCapturaUidEsp32 = async () => {
    try {
      const res = await UsuariosRfidService.getUltimoUidLeido(false);
      let hex = res && res.uid && res.uid !== 'Ninguno' ? res.uid : null;

      if (!hex) {
        // Si aún no se ha pasado ninguna tarjeta física, generar simulado para pruebas locales
        hex = Array.from({ length: 4 }, () =>
          Math.floor(Math.random() * 256)
            .toString(16)
            .toUpperCase()
            .padStart(2, '0')
        ).join(':');
      }

      if (formData.uidRfid && formData.uidRfid.trim() !== '') {
        setPendingUidOverwrite(hex);
        playFeedbackSound('warning');
      } else {
        setFormData((prev) => ({ ...prev, uidRfid: hex }));
        playFeedbackSound('success');
        if (showToast) {
          showToast('Lectura ESP32 Detectada', `Tag RFID capturado: ${hex}`, 'info');
        }
      }
    } catch {
      // Fallback si falla la llamada
      const hex = Array.from({ length: 4 }, () =>
        Math.floor(Math.random() * 256)
          .toString(16)
          .toUpperCase()
          .padStart(2, '0')
      ).join(':');
      setFormData((prev) => ({ ...prev, uidRfid: hex }));
    }
  };

  const handleConfirmOverwriteUid = () => {
    if (pendingUidOverwrite) {
      setFormData((prev) => ({ ...prev, uidRfid: pendingUidOverwrite }));
      if (showToast) {
        showToast('Tarjeta Reemplazada', `Nuevo UID asignado: ${pendingUidOverwrite}`, 'info');
      }
    }
    setPendingUidOverwrite(null);
  };

  // PASO 1 DE GUARDADO: Validación y apertura de confirmación
  const handleRequestSaveConfirmation = (e) => {
    e.preventDefault();
    if (!formData.nombre.trim() || !formData.matricula.trim() || !formData.uidRfid.trim()) {
      if (showToast) {
        showToast('Campos Incompletos', 'Completa el nombre, matrícula y UID de la tarjeta.', 'error');
      }
      return;
    }
    if (appConfig.userRegistration?.requireEmail && !formData.correo.trim()) {
      if (showToast) {
        showToast('Correo Obligatorio', 'El correo institucional es requerido por configuración del plantel.', 'error');
      }
      return;
    }
    if (appConfig.userRegistration?.requirePhone && !formData.telefono.trim()) {
      if (showToast) {
        showToast('Teléfono Obligatorio', 'El teléfono de contacto es requerido por configuración del plantel.', 'error');
      }
      return;
    }
    setIsConfirmingSave(true);
  };

  // PASO 2 DE GUARDADO: Confirmación final
  const handleFinalSubmit = async () => {
    const payload = {
        nombre: formData.nombre.trim(),
        matricula: formData.matricula.trim().toUpperCase(),
        correo: formData.correo?.trim() || '',
        telefono: formData.telefono?.trim() || '',
        rol: formData.rol ? parseInt(formData.rol) : null,
        carrera: formData.area ? parseInt(formData.area) : null,
        semestre: formData.semestre ? parseInt(formData.semestre) : null,
        turno: formData.turno ? parseInt(formData.turno) : null,
        uidRfid: formData.uidRfid.trim().toUpperCase(),
        activo: true,
    };

    if (editingUserId) {
      try {
        const updatedUser = await UsuariosRfidService.actualizarUsuario(editingUserId, payload);
        setUsuarios((prev) => prev.map((u) => (u.id === editingUserId ? updatedUser : u)));
        if (showToast) showToast('Usuario Actualizado', `Los datos de ${payload.nombre} fueron guardados.`, 'success');
      } catch (err) {
        setApiError(err.message || 'Error al actualizar');
        if (showToast) showToast('Error', err.message || 'Error al guardar', 'error');
        setIsConfirmingSave(false);
        return;
      }
    } else {
      try {
        const createdUser = await UsuariosRfidService.registrarUsuario(payload);
        setUsuarios((prev) => [createdUser, ...prev]);
        if (showToast) showToast('Usuario Registrado', `${payload.nombre} ha sido dado de alta exitosamente.`, 'success');
      } catch (err) {
        setApiError(err.message || 'Error al registrar');
        if (showToast) showToast('Error', err.message || 'Error al guardar', 'error');
        setIsConfirmingSave(false);
        return;
      }
    }

    handleCloseModal();
  };

  // DOBLE VERIFICACIÓN EN ELIMINAR USUARIO
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    setUsuarios((prev) => prev.filter((u) => u.id !== userToDelete.id));
    playFeedbackSound('warning');

    try {
      await UsuariosRfidService.eliminarUsuario(userToDelete.id).catch(() => {});
    } catch {
      // Backend offline
    }

    if (showToast) {
      showToast('Usuario Eliminado', `${userToDelete.nombre} y su tarjeta han sido dados de baja.`, 'info');
    }

    setUserToDelete(null);
  };

  const getRolBadge = (rol) => {
    switch (rol) {
      case 'Estudiante':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Docente':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Administrativo':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      default:
        return 'bg-zinc-100 text-zinc-700 border-zinc-200';
    }
  };

  // Enmascarador de teléfono según configuración de privacidad en appConfig.security
  const formatPhoneNumber = (phone) => {
    if (!phone) return 'No especificado';
    if (!appConfig.security?.maskTutorPhone) return phone;
    if (phone.length < 4) return '••-••••-••••';
    const last4 = phone.slice(-4);
    return `••-••••-${last4}`;
  };

  // Filtrado de usuarios por Rol (Todos, Estudiante, Docente, etc.)
  const displayUsuarios =
    rolFilter === 'todos' ? usuarios : usuarios.filter((u) => u.rol_nombre === rolFilter || u.rol === rolFilter);

  // Configuración de visibilidad de columnas (appConfig.tablesDisplay.altas)
  const showPhone = appConfig.tablesDisplay?.altas?.showPhoneColumn !== false;
  const showEmail = appConfig.tablesDisplay?.altas?.showEmailColumn !== false;
  const showDate = appConfig.tablesDisplay?.altas?.showDateColumn !== false;

  // ==============================================================================
  // DEFINICIÓN DE COLUMNAS PARA TANSTACK TABLE (DATATABLES)
  // ==============================================================================
  const columns = [
    {
      accessorKey: 'nombre',
      header: 'Usuario',
      cell: (info) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[11px] font-bold text-slate-700 font-mono shrink-0">
            {info.getValue().substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{info.getValue()}</p>
            <span className="font-mono text-[11px] text-slate-500">ID: {info.row.original.matricula}</span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'rol',
      header: 'Rol y Carrera / Área',
      cell: (info) => {
        const rolTexto = info.row.original.rol_nombre || 'N/A';
        const carreraTexto = info.row.original.carrera_nombre || 'General';
        return (
        <div>
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getRolBadge(rolTexto)}`}>
            {rolTexto}
          </span>
          <p className="text-[11px] text-slate-500 mt-1">{carreraTexto}</p>
        </div>
      )},
    },
    ...((showEmail || showPhone)
      ? [
          {
            accessorKey: 'correo',
            header: 'Contacto',
            cell: (info) => (
              <div className="font-mono text-[11px]">
                {showEmail && <p className="text-slate-700">{info.getValue()}</p>}
                {showPhone && <p className="text-slate-400">{formatPhoneNumber(info.row.original.telefono)}</p>}
              </div>
            ),
          },
        ]
      : []),
    {
      accessorKey: 'uidRfid',
      header: 'Credencial RFID (ESP32)',
      cell: (info) => (
        <div>
          <span className="font-mono text-xs px-2.5 py-1 bg-slate-100 text-indigo-900 border border-slate-200 rounded font-semibold">
            {info.getValue()}
          </span>
          {showDate && (
            <span className="text-[10px] text-slate-400 block font-mono mt-1">Alta: {info.row.original.fechaAlta}</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'activo',
      header: 'Estado',
      cell: (info) => (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          {info.getValue() ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: (info) => {
        const u = info.row.original;
        return (
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => handleOpenEditModal(u)}
              className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium shadow-xs transition-colors cursor-pointer flex items-center gap-1"
            >
              <PencilSquareIcon className="w-3.5 h-3.5" />
              Editar
            </button>
            <button
              onClick={() => setUserToDelete(u)}
              title="Eliminar usuario (con confirmación)"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <TrashIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Gestión de Usuarios</h1>
          <p className="text-sm text-slate-500">
            Padrón escolar institucional: consulta, alta y edición de perfiles con tarjeta RFID
          </p>
        </div>

        {appConfig.layout?.tables?.actionButtonPosition !== 'toolbar' && (
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 theme-btn-primary text-xs font-semibold rounded-lg shadow-xs transition-all cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Crear Usuario
          </button>
        )}
      </div>

      {/* Métricas Rápidas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={`theme-card border ${cardRadius} p-3.5 ${cardShadow}`}>
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Total Usuarios</span>
          <span className="text-2xl font-bold text-slate-900 font-mono mt-0.5 block">{usuarios.length}</span>
        </div>
        <div className={`theme-card border ${cardRadius} p-3.5 ${cardShadow}`}>
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Estudiantes</span>
          <span className="text-2xl font-bold theme-text-primary font-mono mt-0.5 block">
            {usuarios.filter((u) => u.rol_nombre === 'Estudiante' || u.rol === 'Estudiante').length}
          </span>
        </div>
        <div className={`theme-card border ${cardRadius} p-3.5 ${cardShadow}`}>
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Docentes</span>
          <span className="text-2xl font-bold text-purple-600 font-mono mt-0.5 block">
            {usuarios.filter((u) => u.rol_nombre === 'Docente' || u.rol === 'Docente').length}
          </span>
        </div>
        <div className={`theme-card border ${cardRadius} p-3.5 ${cardShadow}`}>
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">RFID Asignadas</span>
          <span className="text-2xl font-bold text-emerald-600 font-mono mt-0.5 block">{usuarios.length}</span>
        </div>
      </div>

      {/* Componente DataTable con TanStack Table */}
      <DataTable
        data={displayUsuarios}
        columns={columns}
        searchPlaceholder="Buscar por nombre, matrícula, correo o UID..."
        exportFileName="padron_usuarios_rfid"
        extraToolbar={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-xs font-medium text-slate-500 mr-1">Filtrar:</span>
              {(appConfig.quickFilters?.altas || ['todos', ...appConfig.academic.roles]).map((rol) => (
                <button
                  key={rol}
                  onClick={() => setRolFilter(rol)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer capitalize whitespace-nowrap ${
                    rolFilter === rol
                      ? 'theme-btn-primary shadow-xs font-semibold'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {rol === 'todos' ? 'Todos los roles' : rol}
                </button>
              ))}
            </div>

            {appConfig.layout?.tables?.actionButtonPosition === 'toolbar' && (
              <button
                onClick={handleOpenCreateModal}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 theme-btn-primary text-xs font-semibold rounded-lg shadow-xs transition-all cursor-pointer"
              >
                <PlusIcon className="w-4 h-4" />
                Crear Usuario
              </button>
            )}
          </div>
        }
      />

      {/* Modal 1: Formulario Crear / Editar */}
      <UserFormModal
        isOpen={isModalOpen}
        editingUserId={editingUserId}
        formData={formData}
        handleChange={handleChange}
        handleClose={handleCloseModal}
        isConfirmingSave={isConfirmingSave}
        setIsConfirmingSave={setIsConfirmingSave}
        handleRequestConfirmation={handleRequestSaveConfirmation}
        handleFinalSubmit={handleFinalSubmit}
        catalogos={catalogos}
        simularCapturaUidEsp32={simularCapturaUidEsp32}
        isListeningEsp32={isListeningEsp32}
      />

      {/* Modal 2: Confirmación de Baja / Eliminación */}
      <DeleteUserModal
        userToDelete={userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Modal 3: Alerta de Sobrescritura de Tarjeta RFID */}
      <UidOverwriteModal
        pendingUid={pendingUidOverwrite}
        currentUid={formData.uidRfid}
        onClose={() => setPendingUidOverwrite(null)}
        onConfirm={handleConfirmOverwriteUid}
      />
    </div>
  );
}
