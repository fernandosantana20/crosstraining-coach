import React, { useMemo, useState } from 'react';
import { ShieldCheck, Download, Trash2, KeyRound, Clock } from 'lucide-react';
import { AuditLogEntry } from '../types';

interface AuditLogPanelProps {
  logs: AuditLogEntry[];
}

const ROLE_PT: Record<string, string> = {
  developer: 'Dev',
  owner: 'Gestor',
  trainer: 'Treinador',
  student: 'Aluno',
};

export const AuditLogPanel: React.FC<AuditLogPanelProps> = ({ logs }) => {
  const [filter, setFilter] = useState<'all' | 'delete' | 'password'>('all');

  const filtered = useMemo(() => {
    if (filter === 'delete') {
      return logs.filter(
        (l) =>
          l.action === 'delete_student' ||
          l.action === 'delete_trainer' ||
          l.action === 'delete_owner'
      );
    }
    if (filter === 'password') {
      return logs.filter((l) => l.action === 'reset_password');
    }
    return logs;
  }, [logs, filter]);

  const deleteCount = logs.filter(
    (l) =>
      l.action === 'delete_student' ||
      l.action === 'delete_trainer' ||
      l.action === 'delete_owner'
  ).length;
  const resetCount = logs.filter((l) => l.action === 'reset_password').length;

  const handleExportCSV = () => {
    const header = ['Data/Hora', 'Ação', 'Responsável', 'Perfil', 'Usuário Afetado', 'Login', 'Motivo'];
    const rows = filtered.map((l) => [
      new Date(l.createdAtISO).toLocaleString('pt-BR'),
      l.actionLabel,
      l.actorName,
      ROLE_PT[l.actorRole] || l.actorRole,
      l.targetName,
      l.targetUsername || '',
      l.reason || '',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-auditoria-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Relatório de Auditoria (Quem Alterou / Apagou)
            </h2>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Registro automático e sincronizado em nuvem de exclusões e redefinições de senha.
            </p>
          </div>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-xl bg-black border border-neutral-800 hover:border-orange-500 text-white text-[11px] font-black flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-orange-500" />
              Exportar CSV
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="p-2.5 rounded-xl bg-black border border-neutral-800">
            <p className="text-[10px] text-neutral-400 font-bold">Total</p>
            <p className="text-base font-black text-white">{logs.length}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-black border border-neutral-800">
            <p className="text-[10px] text-red-400 font-bold">Exclusões</p>
            <p className="text-base font-black text-red-300">{deleteCount}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-black border border-neutral-800">
            <p className="text-[10px] text-orange-400 font-bold">Senhas</p>
            <p className="text-base font-black text-orange-300">{resetCount}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black border border-neutral-800">
          {[
            { id: 'all' as const, label: 'Todos' },
            { id: 'delete' as const, label: 'Exclusões' },
            { id: 'password' as const, label: 'Senhas' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`py-1.5 rounded-lg text-[11px] font-black transition-colors ${
                filter === t.id ? 'bg-orange-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 text-center space-y-1">
          <p className="text-xs font-bold text-neutral-300">Nenhum evento registrado ainda.</p>
          <p className="text-[11px] text-neutral-500">
            Sempre que alguém excluir um usuário (com senha) ou redefinir uma senha, o registro aparecerá aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => {
            const isDelete =
              item.action === 'delete_student' || item.action === 'delete_trainer';
            return (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
                      isDelete
                        ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                        : 'bg-orange-500/15 text-orange-300 border border-orange-500/30'
                    }`}
                  >
                    {isDelete ? (
                      <Trash2 className="w-3 h-3" />
                    ) : (
                      <KeyRound className="w-3 h-3" />
                    )}
                    {item.actionLabel}
                  </span>
                  <span className="text-[10px] text-neutral-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(item.createdAtISO).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-xs text-white font-bold">
                  Alvo: {item.targetName}
                  {item.targetUsername ? (
                    <span className="text-neutral-400 font-normal"> (@{item.targetUsername})</span>
                  ) : null}
                </p>
                <p className="text-[11px] text-neutral-300">
                  Feito por:{' '}
                  <strong className="text-orange-400">
                    {item.actorName} ({ROLE_PT[item.actorRole] || item.actorRole})
                  </strong>
                </p>
                {item.reason && (
                  <p className="text-[11px] text-neutral-400 italic bg-black px-2.5 py-1.5 rounded-lg border border-neutral-800/80">
                    Motivo: "{item.reason}"
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
