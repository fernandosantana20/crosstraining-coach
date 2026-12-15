import React, { useState } from 'react';
import {
  Building2,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { GymTenant, OwnerAccount } from '../types';
import { formatCPF, formatPhoneBR } from '../utils/cpf';
import { ResetPasswordModal } from './ResetPasswordModal';

interface DevOwnersManagerProps {
  devUsername: string;
  gymName: string;
  gyms: GymTenant[];
  owners: OwnerAccount[];
  onUpdateDevCredentials: (u: string, p: string) => void;
  onAddOwner: (owner: Omit<OwnerAccount, 'id' | 'createdAtISO'>) => {
    ok: boolean;
    error?: string;
  };
  onUpdateOwner: (
    ownerId: string,
    patch: Partial<
      Pick<
        OwnerAccount,
        'name' | 'username' | 'cpf' | 'phone' | 'email' | 'gymName' | 'gymId' | 'alsoTrainer' | 'specialty' | 'cref'
      >
    >
  ) => { ok: boolean; error?: string };
  onResetOwnerPassword: (ownerId: string, newPass: string, forceChange: boolean) => void;
  onDeleteOwner: (ownerId: string) => void;
}

export const DevOwnersManager: React.FC<DevOwnersManagerProps> = ({
  devUsername,
  gymName,
  gyms,
  owners,
  onUpdateDevCredentials,
  onAddOwner,
  onUpdateOwner,
  onResetOwnerPassword,
  onDeleteOwner,
}) => {
  // Dev master credential editor
  const [devUserEdit, setDevUserEdit] = useState(devUsername);
  const [devNewPass, setDevNewPass] = useState('');
  const [showDevPass, setShowDevPass] = useState(false);
  const [devMsg, setDevMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Create new owner form
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUser, setNewUser] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newForceChange, setNewForceChange] = useState(true);
  const [newCpf, setNewCpf] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newGymName, setNewGymName] = useState(gymName);
  const [newGymId, setNewGymId] = useState(gyms[0]?.id || 'gym-default');
  const [newAlsoTrainer, setNewAlsoTrainer] = useState(false);
  const [newSpecialty, setNewSpecialty] = useState('Gestor & Personal Trainer');
  const [newCref, setNewCref] = useState('');
  const [createErr, setCreateErr] = useState<string | null>(null);

  // Edit owner modal
  const [editingOwner, setEditingOwner] = useState<OwnerAccount | null>(null);
  const [editName, setEditName] = useState('');
  const [editUser, setEditUser] = useState('');
  const [editCpf, setEditCpf] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editGymName, setEditGymName] = useState('');
  const [editAlsoTrainer, setEditAlsoTrainer] = useState(false);
  const [editSpecialty, setEditSpecialty] = useState('');
  const [editCref, setEditCref] = useState('');
  const [editErr, setEditErr] = useState<string | null>(null);

  // Reset owner password modal
  const [resetOwner, setResetOwner] = useState<OwnerAccount | null>(null);

  const openEditOwner = (ow: OwnerAccount) => {
    setEditingOwner(ow);
    setEditName(ow.name);
    setEditUser(ow.username);
    setEditCpf(formatCPF(ow.cpf || ''));
    setEditPhone(formatPhoneBR(ow.phone || ''));
    setEditEmail(ow.email || '');
    setEditGymName(ow.gymName);
    setEditAlsoTrainer(Boolean(ow.alsoTrainer));
    setEditSpecialty(ow.specialty || 'Gestor & Personal Trainer');
    setEditCref(ow.cref || '');
    setEditErr(null);
  };

  const handleSaveDev = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devUserEdit.trim()) {
      setDevMsg({ kind: 'err', text: 'Informe o usuário Dev.' });
      return;
    }
    if (devNewPass.trim().length > 0 && devNewPass.trim().length < 4) {
      setDevMsg({ kind: 'err', text: 'A nova senha deve ter pelo menos 4 caracteres.' });
      return;
    }
    onUpdateDevCredentials(devUserEdit.trim(), devNewPass.trim());
    setDevNewPass('');
    setDevMsg({
      kind: 'ok',
      text: devNewPass.trim()
        ? 'Login e Senha Master Dev salvos na nuvem!'
        : 'Usuário Dev atualizado na nuvem!',
    });
    setTimeout(() => setDevMsg(null), 3000);
  };

  const handleCreateOwner = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddOwner({
      name: newName.trim(),
      username: newUser.trim().toLowerCase(),
      password: newPass.trim(),
      mustChangePassword: newForceChange,
      cpf: newCpf.trim() || undefined,
      phone: newPhone.trim() || undefined,
      email: newEmail.trim() || undefined,
      gymId: newGymId || 'gym-default',
      gymName: newGymName.trim() || gymName,
      alsoTrainer: newAlsoTrainer,
      specialty: newAlsoTrainer ? newSpecialty.trim() || 'Gestor & Personal Trainer' : undefined,
      cref: newAlsoTrainer ? newCref.trim() || undefined : undefined,
    });
    if (!res.ok) {
      setCreateErr(res.error || 'Não foi possível criar o gestor.');
      return;
    }
    setCreateErr(null);
    setNewName('');
    setNewUser('');
    setNewPass('');
    setNewCpf('');
    setNewPhone('');
    setNewEmail('');
    setNewAlsoTrainer(false);
    setNewSpecialty('Gestor & Personal Trainer');
    setNewCref('');
    setNewGymName(gymName);
    setShowCreate(false);
  };

  const handleSaveEditOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOwner) return;
    const res = onUpdateOwner(editingOwner.id, {
      name: editName.trim(),
      username: editUser.trim().toLowerCase(),
      cpf: editCpf.trim() || undefined,
      phone: editPhone.trim() || undefined,
      email: editEmail.trim() || undefined,
      gymName: editGymName.trim() || editingOwner.gymName,
      alsoTrainer: editAlsoTrainer,
      specialty: editAlsoTrainer ? editSpecialty.trim() || 'Gestor & Personal Trainer' : undefined,
      cref: editAlsoTrainer ? editCref.trim() || undefined : undefined,
    });
    if (!res.ok) {
      setEditErr(res.error || 'Erro ao atualizar gestor.');
      return;
    }
    setEditingOwner(null);
  };

  return (
    <div className="space-y-3">
      {/* 1. Dev Master Credentials Card */}
      <form
        onSubmit={handleSaveDev}
        className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Senha Master (Desenvolvedor)
          </span>
          <button
            type="submit"
            className="px-3 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-black text-[10px] font-black"
          >
            Salvar Dev
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            autoCapitalize="none"
            value={devUserEdit}
            onChange={(e) => setDevUserEdit(e.target.value.replace(/\s+/g, '').toLowerCase())}
            placeholder="Usuário Dev"
            className="px-2.5 py-1.5 rounded-lg bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
          />
          <div className="relative">
            <input
              type={showDevPass ? 'text' : 'password'}
              value={devNewPass}
              onChange={(e) => setDevNewPass(e.target.value)}
              placeholder="Nova senha master..."
              className="w-full pl-2.5 pr-8 py-1.5 rounded-lg bg-black border border-neutral-800 text-xs font-mono text-orange-400 focus:outline-none focus:border-orange-500"
            />
            <button
              type="button"
              onClick={() => setShowDevPass((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
              aria-label="Mostrar senha Dev"
            >
              {showDevPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
        {devMsg && (
          <p
            className={`text-[10px] font-bold ${
              devMsg.kind === 'ok' ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {devMsg.text}
          </p>
        )}
      </form>

      {/* 2. Multi-Owner / Gym Managers CRUD Card */}
      <div className="p-3.5 rounded-2xl bg-neutral-950 border border-orange-500/40 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[11px] font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              Gestores / Proprietários ({owners.length})
            </h3>
            <p className="text-[10px] text-neutral-400">
              Crie novos gestores com login e senha próprios ou altere o acesso sem mudar a academia.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowCreate((v) => !v);
              setCreateErr(null);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-[10px] font-black flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            {showCreate ? 'Fechar' : 'Novo Gestor'}
          </button>
        </div>

        {/* Create New Owner Form */}
        {showCreate && (
          <form
            onSubmit={handleCreateOwner}
            className="p-3 rounded-xl bg-black border border-orange-500/30 space-y-2"
          >
            <p className="text-[10px] font-black uppercase text-white">
              Cadastrar Novo Gestor de Academia
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nome completo do gestor *"
                className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
              <input
                type="text"
                required
                value={newGymName}
                onChange={(e) => setNewGymName(e.target.value)}
                placeholder="Nome da academia *"
                className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
              <input
                type="text"
                autoCapitalize="none"
                required
                value={newUser}
                onChange={(e) => setNewUser(e.target.value.replace(/\s+/g, '').toLowerCase())}
                placeholder="Login exclusivo (ex: gestor_alpha) *"
                className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
              />
              <input
                type="text"
                required
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Senha inicial (mín. 4) *"
                className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-mono text-orange-400 focus:outline-none focus:border-orange-500"
              />
              <input
                type="text"
                inputMode="numeric"
                value={newCpf}
                onChange={(e) => setNewCpf(formatCPF(e.target.value))}
                placeholder="CPF (opcional)"
                className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
              <input
                type="tel"
                inputMode="numeric"
                value={newPhone}
                onChange={(e) => setNewPhone(formatPhoneBR(e.target.value))}
                placeholder="WhatsApp (opcional)"
                className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="E-mail (opcional)"
                className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
              {gyms.length > 0 && (
                <select
                  value={newGymId}
                  onChange={(e) => {
                    setNewGymId(e.target.value);
                    const found = gyms.find((g) => g.id === e.target.value);
                    if (found) setNewGymName(found.name);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                >
                  {gyms.map((g) => (
                    <option key={g.id} value={g.id}>
                      Unidade: {g.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="space-y-2 pt-1">
              <label className="inline-flex items-center gap-1.5 text-[11px] text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newForceChange}
                  onChange={(e) => setNewForceChange(e.target.checked)}
                  className="w-3.5 h-3.5 accent-orange-500"
                />
                Exigir troca de senha no 1º acesso
              </label>

              <label className="flex items-center gap-2 p-2 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] font-bold text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={newAlsoTrainer}
                  onChange={(e) => setNewAlsoTrainer(e.target.checked)}
                  className="w-3.5 h-3.5 accent-orange-500"
                />
                Modo Híbrido: este Gestor também atua como Treinador (mesmo login)
              </label>

              {newAlsoTrainer && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newSpecialty}
                    onChange={(e) => setNewSpecialty(e.target.value)}
                    placeholder="Especialidade (ex: Musculação / Cross)"
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="text"
                    value={newCref}
                    onChange={(e) => setNewCref(e.target.value)}
                    placeholder="CREF (opcional)"
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              )}
            </div>
            {createErr && <p className="text-[10px] font-bold text-red-400">{createErr}</p>}
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black"
            >
              Criar Gestor
            </button>
          </form>
        )}

        {/* Owners List */}
        <div className="space-y-1.5">
          {owners.map((ow) => (
            <div
              key={ow.id}
              className="p-2.5 rounded-xl bg-black border border-neutral-800 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-black text-white truncate">{ow.name}</span>
                  {ow.id === 'owner-root' && (
                    <span className="px-1.5 py-0.5 rounded bg-orange-500/15 text-orange-400 text-[9px] font-black">
                      Principal
                    </span>
                  )}
                  {ow.alsoTrainer && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[9px] font-black">
                      Gestor + Treinador
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-neutral-400 truncate">
                  @{ow.username} • {ow.gymName}
                  {ow.cpf ? ` • ${ow.cpf}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditOwner(ow)}
                  className="p-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-orange-400"
                  title="Editar dados e login do gestor"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setResetOwner(ow)}
                  className="p-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-orange-400"
                  title="Alterar senha do gestor"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                </button>
                {owners.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteOwner(ow.id)}
                    className="p-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-500 hover:text-red-400"
                    title="Excluir gestor"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Owner Modal */}
      {editingOwner && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-3">
          <form
            onSubmit={handleSaveEditOwner}
            className="w-full max-w-md max-h-[85dvh] bg-neutral-950 border border-orange-500/50 rounded-3xl flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-orange-500" />
                Editar Gestor
              </h3>
              <button
                type="button"
                onClick={() => setEditingOwner(null)}
                className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-4 space-y-2.5">
              <div>
                <label className="text-[11px] font-bold text-neutral-400">Nome do Gestor</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-0.5 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-neutral-400">
                  Login do Gestor (único)
                </label>
                <input
                  type="text"
                  required
                  autoCapitalize="none"
                  value={editUser}
                  onChange={(e) => setEditUser(e.target.value.replace(/\s+/g, '').toLowerCase())}
                  className="mt-0.5 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-neutral-400">Academia Vinculada</label>
                <input
                  type="text"
                  required
                  value={editGymName}
                  onChange={(e) => setEditGymName(e.target.value)}
                  className="mt-0.5 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-neutral-400">CPF</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={editCpf}
                    onChange={(e) => setEditCpf(formatCPF(e.target.value))}
                    className="mt-0.5 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-neutral-400">WhatsApp</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={editPhone}
                    onChange={(e) => setEditPhone(formatPhoneBR(e.target.value))}
                    className="mt-0.5 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-neutral-400">E-mail</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="mt-0.5 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editAlsoTrainer}
                    onChange={(e) => setEditAlsoTrainer(e.target.checked)}
                    className="w-4 h-4 accent-orange-500"
                  />
                  Também atua como Treinador (mesmo login)
                </label>
                {editAlsoTrainer && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <input
                      type="text"
                      value={editSpecialty}
                      onChange={(e) => setEditSpecialty(e.target.value)}
                      placeholder="Especialidade"
                      className="px-2.5 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                    <input
                      type="text"
                      value={editCref}
                      onChange={(e) => setEditCref(e.target.value)}
                      placeholder="CREF (opcional)"
                      className="px-2.5 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                )}
              </div>
              {editErr && <p className="text-[11px] font-bold text-red-400">{editErr}</p>}
            </div>
            <div className="p-4 border-t border-neutral-800 bg-black flex gap-2">
              <button
                type="button"
                onClick={() => setEditingOwner(null)}
                className="flex-1 py-2.5 rounded-xl bg-neutral-900 text-neutral-300 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-orange-500 text-black text-xs font-black flex items-center justify-center gap-1"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Owner Password Modal */}
      {resetOwner && (
        <ResetPasswordModal
          userName={resetOwner.name}
          username={resetOwner.username}
          roleLabel="Gestor"
          onConfirm={(newP, forceChange) => {
            onResetOwnerPassword(resetOwner.id, newP, forceChange);
            setResetOwner(null);
          }}
          onClose={() => setResetOwner(null)}
        />
      )}
    </div>
  );
};
