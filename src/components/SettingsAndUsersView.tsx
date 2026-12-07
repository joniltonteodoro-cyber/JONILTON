import React, { useEffect, useState } from 'react';
import {
  Building2,
  Database,
  Download,
  Edit3,
  Plus,
  Save,
  Shield,
  Star,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiDownload, apiJson } from '../lib/api';
import {
  DEFAULT_CERTIFICATE_UNIT_SUFFIX,
  PMMT_RANKS,
  type AuthUser,
  type SystemSettings,
  type UnitProfile,
  type UserRole,
} from '../types/pmmt';

interface SettingsAndUsersViewProps {
  settings: SystemSettings;
  units: UnitProfile[];
  currentUser: AuthUser;
  onSettingsUpdated: (next: SystemSettings) => void;
  onUserUpdated: (next: AuthUser) => void;
  onDataChanged: () => void;
}

export function SettingsAndUsersView({
  settings,
  units,
  currentUser,
  onSettingsUpdated,
  onUserUpdated,
  onDataChanged,
}: SettingsAndUsersViewProps) {
  const isAdmin = currentUser.role === 'administrador';
  const canEditUnits = currentUser.role === 'administrador' || currentUser.role === 'operador';

  const [profileFullName, setProfileFullName] = useState(currentUser.fullName);
  const [profileRank, setProfileRank] = useState(currentUser.rank);
  const [profileRgPm, setProfileRgPm] = useState(currentUser.rgPm || '');
  const [profileTitle, setProfileTitle] = useState(currentUser.functionalTitle || '');
  const [profileUnitId, setProfileUnitId] = useState(currentUser.unitId || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Unit Profile CRUD state
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [showUnitForm, setShowUnitForm] = useState(false);
  const [unitForm, setUnitForm] = useState({
    name: '',
    institutionHeaderLine1: settings.institutionHeaderLine1,
    institutionHeaderLine2: settings.institutionHeaderLine2,
    institutionHeaderLine3: '',
    institutionHeaderLine4: settings.institutionHeaderLine4 || 'DIVISÃO ADMINISTRATIVA',
    vacationHeaderLinesText: [
      settings.institutionHeaderLine2 || '6° COMANDO REGIONAL',
      settings.institutionHeaderLine3 || '',
    ]
      .filter(Boolean)
      .join('\n'),
    divisionLabel: settings.institutionHeaderLine4 || 'DIVISÃO ADMINISTRATIVA',
    certificateUnitSuffix: DEFAULT_CERTIFICATE_UNIT_SUFFIX,
    drafterUnitTag: '',
    unitLocation: settings.unitLocation,
    commanderName: '',
    commanderRank: '2º Ten PM',
    commanderRgPm: '',
    commanderTitle: '',
    isDefault: false,
  });
  const [savingUnit, setSavingUnit] = useState(false);

  const [form, setForm] = useState<SystemSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  const [users, setUsers] = useState<AuthUser[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRank, setNewRank] = useState<string>('Sd PM');
  const [newRgPm, setNewRgPm] = useState('');
  const [newFunctionalTitle, setNewFunctionalTitle] = useState('');
  const [newUnitId, setNewUnitId] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('operador');
  const [newPassword, setNewPassword] = useState('');

  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadUsers = async () => {
    if (!isAdmin) return;
    try {
      const data = await apiJson<{ users: AuthUser[] }>('/api/users');
      setUsers(data.users);
    } catch {
      // handled
    }
  };

  useEffect(() => {
    setForm(settings);
    loadUsers();
  }, [settings, isAdmin]);

  useEffect(() => {
    setProfileFullName(currentUser.fullName);
    setProfileRank(currentUser.rank);
    setProfileRgPm(currentUser.rgPm || '');
    setProfileTitle(currentUser.functionalTitle || '');
    setProfileUnitId(currentUser.unitId || '');
  }, [currentUser]);

  const openNewUnitForm = () => {
    setEditingUnitId(null);
    setUnitForm({
      name: '',
      institutionHeaderLine1: settings.institutionHeaderLine1,
      institutionHeaderLine2: settings.institutionHeaderLine2,
      institutionHeaderLine3: '',
      institutionHeaderLine4: settings.institutionHeaderLine4 || 'DIVISÃO ADMINISTRATIVA',
      vacationHeaderLinesText: [
        settings.institutionHeaderLine2 || '6° COMANDO REGIONAL',
        settings.institutionHeaderLine3 || '',
      ]
        .filter(Boolean)
        .join('\n'),
      divisionLabel: settings.institutionHeaderLine4 || 'DIVISÃO ADMINISTRATIVA',
      certificateUnitSuffix: DEFAULT_CERTIFICATE_UNIT_SUFFIX,
      drafterUnitTag: '',
      unitLocation: settings.unitLocation,
      commanderName: '',
      commanderRank: '2º Ten PM',
      commanderRgPm: '',
      commanderTitle: '',
      isDefault: false,
    });
    setShowUnitForm(true);
  };

  const openEditUnitForm = (u: UnitProfile) => {
    setEditingUnitId(u.id);
    setUnitForm({
      name: u.name,
      institutionHeaderLine1: u.institutionHeaderLine1,
      institutionHeaderLine2: u.institutionHeaderLine2,
      institutionHeaderLine3: u.institutionHeaderLine3,
      institutionHeaderLine4: u.institutionHeaderLine4,
      vacationHeaderLinesText: (u.vacationHeaderLines || []).join('\n'),
      divisionLabel: u.divisionLabel,
      certificateUnitSuffix: u.certificateUnitSuffix,
      drafterUnitTag: u.drafterUnitTag,
      unitLocation: u.unitLocation,
      commanderName: u.commanderName,
      commanderRank: u.commanderRank,
      commanderRgPm: u.commanderRgPm,
      commanderTitle: u.commanderTitle,
      isDefault: u.isDefault,
    });
    setShowUnitForm(true);
  };

  const handleSaveUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditUnits) return;
    setSavingUnit(true);
    setError('');
    setFeedback('');
    try {
      const vacLines = unitForm.vacationHeaderLinesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const payload = {
        name: unitForm.name,
        institutionHeaderLine1: unitForm.institutionHeaderLine1,
        institutionHeaderLine2: unitForm.institutionHeaderLine2,
        institutionHeaderLine3: unitForm.institutionHeaderLine3,
        institutionHeaderLine4: unitForm.institutionHeaderLine4,
        vacationHeaderLines: vacLines,
        divisionLabel: unitForm.divisionLabel,
        certificateUnitSuffix: unitForm.certificateUnitSuffix,
        drafterUnitTag: unitForm.drafterUnitTag,
        unitLocation: unitForm.unitLocation,
        commanderName: unitForm.commanderName,
        commanderRank: unitForm.commanderRank,
        commanderRgPm: unitForm.commanderRgPm,
        commanderTitle: unitForm.commanderTitle,
        isDefault: unitForm.isDefault,
      };
      if (editingUnitId) {
        await apiJson(`/api/units/${editingUnitId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setFeedback(`Unidade "${unitForm.name}" atualizada com sucesso.`);
      } else {
        await apiJson('/api/units', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback(`Unidade "${unitForm.name}" cadastrada com sucesso.`);
      }
      setShowUnitForm(false);
      setEditingUnitId(null);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar unidade.');
    } finally {
      setSavingUnit(false);
    }
  };

  const handleSetDefaultUnit = async (u: UnitProfile) => {
    setError('');
    setFeedback('');
    try {
      await apiJson(`/api/units/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isDefault: true }),
      });
      setFeedback(`Unidade "${u.name}" definida como padrão do sistema.`);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao definir unidade padrão.');
    }
  };

  const handleDeleteUnit = async (u: UnitProfile) => {
    setError('');
    setFeedback('');
    try {
      await apiJson(`/api/units/${u.id}`, { method: 'DELETE' });
      setFeedback(`Unidade "${u.name}" removida.`);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover unidade.');
    }
  };

  const handleSaveOwnProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setFeedback('');
    try {
      const res = await apiJson<{ user: AuthUser }>('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: profileFullName,
          rank: profileRank,
          rgPm: profileRgPm,
          functionalTitle: profileTitle,
          unitId: profileUnitId || null,
        }),
      });
      onUserUpdated(res.user);
      setFeedback('Seus dados de responsável pela confecção de documentos foram atualizados.');
      if (isAdmin) await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar perfil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSavingSettings(true);
    setError('');
    setFeedback('');
    try {
      const res = await apiJson<{ settings: SystemSettings }>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });
      onSettingsUpdated(res.settings);
      setFeedback('Parâmetros institucionais e dados do comandante atualizados.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar configurações.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      await apiJson('/api/users', {
        method: 'POST',
        body: JSON.stringify({
          username: newUsername,
          fullName: newFullName,
          rank: newRank,
          rgPm: newRgPm,
          functionalTitle: newFunctionalTitle,
          unitId: newUnitId || null,
          role: newRole,
          password: newPassword,
        }),
      });
      setNewUsername('');
      setNewFullName('');
      setNewRgPm('');
      setNewFunctionalTitle('');
      setNewUnitId('');
      setNewPassword('');
      setFeedback('Usuário cadastrado com sucesso.');
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar usuário.');
    }
  };

  const handleToggleUserActive = async (u: AuthUser) => {
    setError('');
    try {
      await apiJson(`/api/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !u.active }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar usuário.');
    }
  };

  const handleChangeRole = async (u: AuthUser, role: UserRole) => {
    setError('');
    try {
      await apiJson(`/api/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar perfil.');
    }
  };

  const handleChangeUserUnit = async (u: AuthUser, unitId: string) => {
    setError('');
    try {
      await apiJson(`/api/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ unitId: unitId || null }),
      });
      await loadUsers();
      if (u.id === currentUser.id) {
        onUserUpdated({ ...currentUser, unitId: unitId || null });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao vincular unidade do usuário.');
    }
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setFeedback('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await apiJson('/api/backup/restore', {
        method: 'POST',
        body: JSON.stringify(parsed),
      });
      setFeedback('Backup restaurado com sucesso no banco de dados.');
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao restaurar backup.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-[#0F1F18]">
          Configurações Institucionais, Perfis e Backup
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Configure os dados do Comandante, o cabeçalho oficial dos Extratos, o controle de usuários (RBAC) e a cópia de segurança.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
          {error}
        </div>
      )}
      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
          {feedback}
        </div>
      )}

      {/* Meu Perfil Funcional (Responsável pela Confecção) */}
      <form
        onSubmit={handleSaveOwnProfile}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <div>
          <h2 className="text-base font-semibold text-[#0F1F18] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0F291E]" />
            Meu Perfil Funcional (Responsável pela Confecção dos Extratos)
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Estes dados identificam automaticamente você (usuário conectado @{currentUser.username}) no texto de encerramento dos Extratos que confeccionar, mantendo a assinatura final do Comandante.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Posto / Graduação</label>
            <select
              value={profileRank}
              onChange={(e) => setProfileRank(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
            >
              {PMMT_RANKS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nome Completo</label>
            <input
              type="text"
              required
              value={profileFullName}
              onChange={(e) => setProfileFullName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">RG PM (opcional)</label>
            <input
              type="text"
              value={profileRgPm}
              onChange={(e) => setProfileRgPm(e.target.value)}
              placeholder="Ex: 885.898"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Função / Setor (opcional)</label>
            <input
              type="text"
              value={profileTitle}
              onChange={(e) => setProfileTitle(e.target.value)}
              placeholder="Auxiliar da Divisão Administrativa/NPM de Salto do Céu"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block font-semibold text-slate-700 mb-1">
              Minha Unidade de Lotação (preenche automaticamente cabeçalho e comandante ao emitir extratos)
            </label>
            <select
              value={profileUnitId}
              onChange={(e) => setProfileUnitId(e.target.value)}
              className="w-full sm:max-w-md px-3 py-2 border border-slate-300 rounded-lg bg-white"
            >
              <option value="">Usar unidade padrão do sistema</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.commanderRank} {u.commanderName})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="px-4 py-2 rounded-lg bg-[#0F291E] hover:bg-[#16422F] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#D4AF37]" />
            {savingProfile ? 'Salvando...' : 'Salvar Meu Perfil'}
          </button>
        </div>
      </form>

      {/* Unidades Cadastradas (Cabeçalho e Comandante por Unidade) */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0F1F18] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0F291E]" />
              Unidades Cadastradas (Cabeçalho e Comandante por Unidade)
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Cadastre cada Batalhão, Companhia, Pelotão ou NPM com seu próprio cabeçalho oficial, localidade, sigla de certidão e comandante. Na hora de emitir extratos, basta escolher a unidade.
            </p>
          </div>
          {canEditUnits && (
            <button
              type="button"
              onClick={openNewUnitForm}
              className="px-3.5 py-2 rounded-lg bg-[#0F291E] hover:bg-[#16422F] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#D4AF37]" /> Nova Unidade
            </button>
          )}
        </div>

        {showUnitForm && canEditUnits && (
          <form
            onSubmit={handleSaveUnit}
            className="p-4 rounded-lg border border-emerald-200 bg-[#F8FAF9] space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#0F1F18] text-sm">
                {editingUnitId ? 'Editar Unidade' : 'Cadastrar Nova Unidade'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowUnitForm(false);
                  setEditingUnitId(null);
                }}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Nome Identificador da Unidade *
                </label>
                <input
                  type="text"
                  required
                  value={unitForm.name}
                  onChange={(e) => setUnitForm({ ...unitForm, name: e.target.value })}
                  placeholder="Ex: NPM de Salto do Céu · 2º Pelotão Rio Branco · 17º BPM Sede"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Localidade do Quartel
                </label>
                <input
                  type="text"
                  value={unitForm.unitLocation}
                  onChange={(e) => setUnitForm({ ...unitForm, unitLocation: e.target.value })}
                  placeholder="Ex: Quartel em Salto do Céu - MT"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Cabeçalho Linha 1 (Extrato de Alterações)
                </label>
                <input
                  type="text"
                  value={unitForm.institutionHeaderLine1}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, institutionHeaderLine1: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Cabeçalho Linha 2
                </label>
                <input
                  type="text"
                  value={unitForm.institutionHeaderLine2}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, institutionHeaderLine2: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Cabeçalho Linha 3
                </label>
                <input
                  type="text"
                  value={unitForm.institutionHeaderLine3}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, institutionHeaderLine3: e.target.value })
                  }
                  placeholder="Ex: 17° BATALHÃO DE MIRASSOL D’OESTE"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Cabeçalho Linha 4
                </label>
                <input
                  type="text"
                  value={unitForm.institutionHeaderLine4}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, institutionHeaderLine4: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Sigla da Certidão (Férias/LP)
                </label>
                <input
                  type="text"
                  value={unitForm.certificateUnitSuffix}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, certificateUnitSuffix: e.target.value })
                  }
                  placeholder="Ex: DA/NPM/2°PEL/17°BPM"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Sigla da Unidade no Rodapé (Férias/LP)
                </label>
                <input
                  type="text"
                  value={unitForm.drafterUnitTag}
                  onChange={(e) => setUnitForm({ ...unitForm, drafterUnitTag: e.target.value })}
                  placeholder="Ex: NPMSDC/17°BPM/PMMT"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Cabeçalho para Extrato de Férias e LP (1 linha por item)
                </label>
                <textarea
                  rows={3}
                  value={unitForm.vacationHeaderLinesText}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, vacationHeaderLinesText: e.target.value })
                  }
                  placeholder={'6° COMANDO REGIONAL\n17°BPM MIRASSOL D’OESTE\n2º PELOTÃO DE RIO BRANCO\nNPM DE SALTO DO CÉU'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Divisão / Seção (Férias/LP)
                </label>
                <input
                  type="text"
                  value={unitForm.divisionLabel}
                  onChange={(e) => setUnitForm({ ...unitForm, divisionLabel: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Posto / Grad. do Comandante
                </label>
                <input
                  type="text"
                  value={unitForm.commanderRank}
                  onChange={(e) => setUnitForm({ ...unitForm, commanderRank: e.target.value })}
                  placeholder="Ex: 2º Ten PM / Cap PM / Maj PM"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nome Completo do Comandante
                </label>
                <input
                  type="text"
                  value={unitForm.commanderName}
                  onChange={(e) => setUnitForm({ ...unitForm, commanderName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  RG PM do Comandante
                </label>
                <input
                  type="text"
                  value={unitForm.commanderRgPm}
                  onChange={(e) => setUnitForm({ ...unitForm, commanderRgPm: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Cargo / Função do Comandante
                </label>
                <input
                  type="text"
                  value={unitForm.commanderTitle}
                  onChange={(e) => setUnitForm({ ...unitForm, commanderTitle: e.target.value })}
                  placeholder="Ex: Comandante do 2º Pelotão de Rio Branco"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={unitForm.isDefault}
                    onChange={(e) => setUnitForm({ ...unitForm, isDefault: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  Definir como unidade padrão do sistema
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="submit"
                disabled={savingUnit}
                className="px-4 py-2 rounded-lg bg-[#0F291E] hover:bg-[#16422F] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-[#D4AF37]" />
                {savingUnit ? 'Salvando...' : editingUnitId ? 'Atualizar Unidade' : 'Cadastrar Unidade'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {units.map((u) => (
            <div
              key={u.id}
              className={`p-4 rounded-lg border flex flex-col justify-between gap-3 ${
                u.isDefault
                  ? 'border-emerald-300 bg-[#F4F9F6]'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-[#0F1F18]">{u.name}</h3>
                  {u.isDefault && (
                    <span className="px-2 py-0.5 rounded bg-[#0F291E] text-[#D4AF37] text-[10px] font-bold inline-flex items-center gap-1">
                      <Star className="w-3 h-3" /> PADRÃO
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {[
                    u.institutionHeaderLine1,
                    u.institutionHeaderLine2,
                    u.institutionHeaderLine3,
                    u.institutionHeaderLine4,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className="text-slate-700">
                  <span className="font-semibold">Comandante:</span> {u.commanderRank} {u.commanderName}
                  {u.commanderRgPm ? ` (RG ${u.commanderRgPm})` : ''}
                  {u.commanderTitle ? ` — ${u.commanderTitle}` : ''}
                </p>
                <p className="text-[11px] text-slate-500">
                  {u.unitLocation} · Certidão: <span className="font-mono">{u.certificateUnitSuffix}</span>
                </p>
              </div>

              {canEditUnits && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => openEditUnitForm(u)}
                    className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Editar
                  </button>
                  {!u.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefaultUnit(u)}
                      className="px-2.5 py-1 rounded border border-emerald-300 bg-white hover:bg-emerald-50 font-semibold text-[#0F291E] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Star className="w-3 h-3" /> Tornar Padrão
                    </button>
                  )}
                  {isAdmin && units.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteUnit(u)}
                      className="px-2.5 py-1 rounded border border-red-200 bg-white hover:bg-red-50 font-semibold text-red-700 inline-flex items-center gap-1 cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3 h-3" /> Excluir
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Parâmetros Institucionais */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <h2 className="text-base font-semibold text-[#0F1F18] flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#0F291E]" />
          Cabeçalho Oficial e Dados do Comandante
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Cabeçalho Linha 1</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.institutionHeaderLine1}
              onChange={(e) => setForm({ ...form, institutionHeaderLine1: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Cabeçalho Linha 2</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.institutionHeaderLine2}
              onChange={(e) => setForm({ ...form, institutionHeaderLine2: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Cabeçalho Linha 3</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.institutionHeaderLine3}
              onChange={(e) => setForm({ ...form, institutionHeaderLine3: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Cabeçalho Linha 4</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.institutionHeaderLine4}
              onChange={(e) => setForm({ ...form, institutionHeaderLine4: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Localidade do Quartel
            </label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.unitLocation}
              onChange={(e) => setForm({ ...form, unitLocation: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Nome Completo do Comandante
            </label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.commanderName}
              onChange={(e) => setForm({ ...form, commanderName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Posto / Graduação do Comandante
            </label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.commanderRank}
              onChange={(e) => setForm({ ...form, commanderRank: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              RG PM do Comandante
            </label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.commanderRgPm}
              onChange={(e) => setForm({ ...form, commanderRgPm: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono disabled:bg-slate-50"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Cargo / Função do Comandante
            </label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.commanderTitle}
              onChange={(e) => setForm({ ...form, commanderTitle: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Texto de Encerramento (responsável: [POSTO_RESPONSAVEL], [NOME_RESPONSAVEL], [RG_RESPONSAVEL], [CARGO_RESPONSAVEL] · comandante: [POSTO_COMANDANTE], [NOME_COMANDANTE], [RG_COMANDANTE], [CARGO_COMANDANTE])
            </label>
            <textarea
              rows={3}
              disabled={!isAdmin}
              value={form.closingTemplate}
              onChange={(e) => setForm({ ...form, closingTemplate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            />
          </div>
        </div>

        {isAdmin && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-4 py-2 rounded-lg bg-[#0F291E] hover:bg-[#16422F] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#D4AF37]" />
              {savingSettings ? 'Salvando...' : 'Salvar Parâmetros'}
            </button>
          </div>
        )}
      </form>

      {/* Usuários e Permissões (Somente Administrador) */}
      {isAdmin && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#0F1F18] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0F291E]" />
            Controle de Usuários e Perfis de Acesso
          </h2>

          <form
            onSubmit={handleCreateUser}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 bg-[#F8FAF9] border border-slate-200 rounded-lg text-xs items-end"
          >
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usuário</label>
              <input
                type="text"
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="operador.npm"
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nome Completo</label>
              <input
                type="text"
                required
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                placeholder="Nome do militar"
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Posto/Grad.</label>
              <select
                value={newRank}
                onChange={(e) => setNewRank(e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {PMMT_RANKS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">RG PM (opcional)</label>
              <input
                type="text"
                value={newRgPm}
                onChange={(e) => setNewRgPm(e.target.value)}
                placeholder="Ex: 885.898"
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Função / Setor (opcional)</label>
              <input
                type="text"
                value={newFunctionalTitle}
                onChange={(e) => setNewFunctionalTitle(e.target.value)}
                placeholder="Ex: Auxiliar da Divisão Administrativa"
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Unidade de Lotação</label>
              <select
                value={newUnitId}
                onChange={(e) => setNewUnitId(e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="">Unidade padrão</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Perfil</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="administrador">Administrador</option>
                <option value="operador">Operador</option>
                <option value="consulta">Consulta</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Senha Inicial</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mín. 6"
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg bg-[#0F291E] text-white font-semibold shrink-0 inline-flex items-center gap-1 cursor-pointer"
                  title="Cadastrar usuário"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4 font-semibold">Usuário</th>
                  <th className="py-2 pr-4 font-semibold">Nome / Posto / Função</th>
                  <th className="py-2 pr-4 font-semibold">Unidade</th>
                  <th className="py-2 pr-4 font-semibold">Perfil</th>
                  <th className="py-2 pr-4 font-semibold">Situação</th>
                  <th className="py-2 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-4 font-mono">{u.username}</td>
                    <td className="py-2.5 pr-4 font-medium text-[#0F1F18]">
                      <div>
                        {u.rank} {u.fullName}
                        {u.rgPm ? <span className="text-slate-500 font-mono ml-2">RG {u.rgPm}</span> : null}
                      </div>
                      {u.functionalTitle ? (
                        <div className="text-[11px] font-normal text-slate-500">{u.functionalTitle}</div>
                      ) : null}
                    </td>
                    <td className="py-2.5 pr-4">
                      <select
                        value={u.unitId || ''}
                        onChange={(e) => handleChangeUserUnit(u, e.target.value)}
                        className="px-2 py-1 border border-slate-300 rounded bg-white max-w-[180px]"
                      >
                        <option value="">Padrão</option>
                        {units.map((unit) => (
                          <option key={unit.id} value={unit.id}>
                            {unit.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 pr-4">
                      <select
                        value={u.role}
                        disabled={u.id === currentUser.id}
                        onChange={(e) => handleChangeRole(u, e.target.value as UserRole)}
                        className="px-2 py-1 border border-slate-300 rounded bg-white disabled:bg-slate-50"
                      >
                        <option value="administrador">Administrador</option>
                        <option value="operador">Operador</option>
                        <option value="consulta">Consulta</option>
                      </select>
                    </td>
                    <td className="py-2.5 pr-4">
                      {u.active ? 'Ativo' : 'Inativo'}
                    </td>
                    <td className="py-2.5 text-right">
                      {u.id !== currentUser.id && (
                        <button
                          onClick={() => handleToggleUserActive(u)}
                          className="px-2.5 py-1 rounded border border-slate-300 hover:bg-slate-50 font-medium cursor-pointer"
                        >
                          {u.active ? 'Desativar' : 'Reativar'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Backup e Recuperação (Somente Administrador) */}
      {isAdmin && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#0F1F18] flex items-center gap-2">
            <Database className="w-4 h-4 text-[#0F291E]" />
            Backup e Recuperação do Banco de Dados
          </h2>
          <p className="text-xs text-slate-600">
            Exporte uma cópia integral de todos os cadastros, pastas, registros, documentos e histórico de auditoria ou restaure um backup anterior.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() =>
                apiDownload(
                  '/api/backup/export',
                  `backup_pmmt_${new Date().toISOString().slice(0, 10)}.json`
                )
              }
              className="px-4 py-2 rounded-lg bg-[#0F291E] hover:bg-[#16422F] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" /> Exportar Backup Completo (JSON)
            </button>

            <label className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-2 cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Restaurar Backup (JSON)
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleRestoreBackup}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
