import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, MessageCircle, Smartphone, QrCode } from 'lucide-react';
import { Student } from '../types';
import { buildStudentShareUrl, buildWhatsAppShareLink } from '../utils/shareWorkout';
import { isPasswordHashed } from '../utils/security';

interface ShareStudentModalProps {
  student: Student;
  gymName: string;
  trainerName: string;
  onClose: () => void;
}

export const ShareStudentModal: React.FC<ShareStudentModalProps> = ({
  student,
  gymName,
  trainerName,
  onClose,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const shareUrl = buildStudentShareUrl(student, gymName, trainerName);
  const passwordDisplay = isPasswordHashed(student.password)
    ? 'Definida pelo aluno'
    : student.password;
  const waLink = buildWhatsAppShareLink(
    student.name,
    student.username,
    isPasswordHashed(student.password)
      ? '(use sua senha pessoal ou peça ao gestor para redefinir)'
      : student.password,
    shareUrl
  );

  useEffect(() => {
    QRCode.toDataURL(shareUrl, {
      width: 260,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [shareUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-3">
      <div className="w-full max-w-sm bg-neutral-950 border border-orange-500/50 rounded-3xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-black text-white">Enviar para Celular do Aluno</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-center">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-orange-500 text-black">
              {student.name}
            </span>
            <p className="text-xs font-bold text-white mt-1.5">{student.customWorkoutTitle}</p>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {student.enabledExercises.length} exercício(s) personalizados
            </p>
          </div>

          {/* Crisp Scannable QR Code */}
          <div className="inline-block p-3 rounded-2xl bg-white border-4 border-orange-500 shadow-lg">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code do treino de ${student.name}`}
                className="w-52 h-52 block"
              />
            ) : (
              <div className="w-52 h-52 flex items-center justify-center text-xs text-black font-bold">
                Gerando QR Code...
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-left p-2.5 rounded-xl bg-black border border-neutral-800">
            <div>
              <p className="text-[10px] text-neutral-500 font-bold uppercase">Login do Aluno</p>
              <p className="text-xs font-mono font-black text-white">{student.username}</p>
            </div>
            <div>
              <p className="text-[10px] text-neutral-500 font-bold uppercase">Senha</p>
              <p className="text-xs font-mono font-black text-orange-400 truncate">
                {passwordDisplay}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 text-left p-2.5 rounded-xl bg-black border border-neutral-800">
            <Smartphone className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
            <p className="text-[11px] text-neutral-300 leading-relaxed">
              O aluno só precisa apontar a câmera para este QR Code (ou abrir o link no WhatsApp) para carregar exatamente os exercícios que você habilitou em <strong>Modo Aluno</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-orange-500" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar Link
                </>
              )}
            </button>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
