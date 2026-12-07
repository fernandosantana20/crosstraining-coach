import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, PlusSquare, Smartphone, X, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallPwaButtonProps {
  appName?: string;
}

export const InstallPwaButton: React.FC<InstallPwaButtonProps> = ({
  appName = 'CrossTraining Coach',
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const isIOS =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as unknown as { MSStream?: unknown }).MSStream;

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      Boolean((navigator as unknown as { standalone?: boolean }).standalone);
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (deferredPrompt && !isIOS) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setDeferredPrompt(null);
        }
        return;
      } catch {
        // Fallback to guide modal
      }
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="px-2 py-1 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-[10px] font-black flex items-center gap-1 shadow-md shadow-orange-500/20 transition-colors shrink-0"
        title="Instalar aplicativo no celular"
      >
        <Download className="w-3 h-3 stroke-[2.5]" />
        Instalar
      </button>

      {showGuide &&
        createPortal(
          <div className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm max-h-[88vh] overflow-y-auto rounded-3xl bg-neutral-950 border border-orange-500/50 shadow-2xl">
            <div className="px-4 py-3.5 border-b border-neutral-800 bg-black flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-orange-500" />
                <h3 className="text-sm font-black text-white">Instalar {appName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {/* Android Card */}
              <div className="p-3.5 rounded-2xl bg-black border border-neutral-800 space-y-2">
                <p className="text-xs font-black text-orange-400 flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" />
                  No Android (Google Chrome)
                </p>
                {deferredPrompt ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await deferredPrompt.prompt();
                      setShowGuide(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Instalar Aplicativo Agora
                  </button>
                ) : (
                  <ol className="text-[11px] text-neutral-300 space-y-1 list-decimal list-inside leading-relaxed">
                    <li>
                      Toque no menu <strong className="text-white">⋮</strong> no canto superior direito do Chrome
                    </li>
                    <li>
                      Toque em <strong className="text-white">Instalar aplicativo</strong> ou{' '}
                      <strong className="text-white">Adicionar à tela inicial</strong>
                    </li>
                    <li>
                      Confirme em <strong className="text-white">Instalar</strong>
                    </li>
                  </ol>
                )}
              </div>

              {/* iPhone Card */}
              <div className="p-3.5 rounded-2xl bg-black border border-orange-500/30 space-y-2">
                <p className="text-xs font-black text-white flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5 text-orange-500" />
                  No iPhone (Safari)
                </p>
                <ol className="text-[11px] text-neutral-300 space-y-1.5 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-orange-500 text-black text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Toque no botão <strong className="text-white">Compartilhar</strong>{' '}
                      (<Share className="w-3 h-3 inline text-orange-400" />) na barra inferior do Safari
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-orange-500 text-black text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Role para baixo e toque em{' '}
                      <strong className="text-white">Adicionar à Tela de Início</strong>{' '}
                      (<PlusSquare className="w-3 h-3 inline text-orange-400" />)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-orange-500 text-black text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Toque em <strong className="text-white">Adicionar</strong> no canto superior direito
                    </span>
                  </li>
                </ol>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-black flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-orange-500" />
                Entendi
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};
