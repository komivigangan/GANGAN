import { useState, useRef, useEffect } from 'react';
import { User, ChatMessage } from '../types';
import { Send, Sparkles, BrainCircuit, User as UserIcon, HelpCircle, Bot, X, ChevronRight } from 'lucide-react';

interface AiAssistantProps {
  currentUser: User;
  onClose: () => void;
}

export default function AiAssistant({ currentUser, onClose }: AiAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'ai_welcome',
      sender: 'ai',
      text: `Yao (Mianon) ! Je suis **EduConnect AI**, l'assistant intelligent du Lycée Hedzranawoe. \n\nQue tu sois élève ou professeur en Enseignement Général ou Technique, je peux t'accompagner. \n\nVoici quelques exemples de sujets sur lesquels je peux t&apos;aider : \n* 📐 Rédiger une fiche de synthèse en mathématiques ou physique.\n* 📊 Expliquer la comptabilité SYSCOHADA (Débit, Crédit, Bilan).\n* ✍️ Trouver des sujets types d'entraînements complémentaires et te coacher pas-à-pas.\n\nQuelle est ta question ?`,
      createdAt: new Date().toISOString()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const presetPrompts = [
    { label: "Synthèse : Limites (Tle D)", prompt: "Rédige une fiche synthèse succincte sur le calcul de limites et le théorème des valeurs intermédiaires pour un élève de Terminale D au Togo." },
    { label: "Le Débit/Crédit (G2)", prompt: "Expliquez-moi de façon simple et didactique avec un exemple concret le fonctionnement de la comptabilité en partie double (Débit/Crédit) selon le SYSCOHADA révisé." },
    { label: "Conseils BAC II Philo", prompt: "Donne-moi 5 règles fondamentales ou canevas types pour réussir l'introduction d'une dissertation philosophique au BAC II togolais." },
    { label: "Générer Exercice Python", prompt: "Propose-moi un exercice d'algorithmique simple en Python (manipulation de listes) avec des indices pas-à-pas pour m'aider à comprendre la programmation." }
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          userRole: currentUser.role,
          userData: currentUser
        })
      });

      if (!response.ok) {
        throw new Error("Impossible de joindre le tuteur intelligent.");
      }

      const data = await response.json();
      setMessages(prev => [...prev, {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: data.text || "Désolé, je n'ai pas pu formuler de réponse. Veuillez réessayer.",
        createdAt: new Date().toISOString()
      }]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: `ai_err_${Date.now()}`,
        sender: 'ai',
        text: `⚠️ Erreur de réseau : ${err.message || 'Impossible de joindre le serveur.'}\n\nNote : Veuillez installer une clé *GEMINI_API_KEY* valide dans les secrets d'AI Studio pour activer le traitement complet en direct. En attendant, je fonctionne en mode démo déconnecté.`,
        createdAt: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Helper formatting to render simple markdown highlights * and newlines
  const formatText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Check for bullet lists
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const content = line.trim().substring(2);
        return (
          <li key={idx} className="ml-4 list-disc text-sm text-slate-100 my-1 leading-relaxed">
            {parseBoldText(content)}
          </li>
        );
      }
      return (
        <p key={idx} className="text-sm leading-relaxed my-1 min-h-[1rem]">
          {parseBoldText(line)}
        </p>
      );
    });
  };

  const parseBoldText = (str: string) => {
    const parts = str.split('**');
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="text-yellow-405 font-bold">{part}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border-l border-slate-800 text-white shadow-2xl">
      {/* Sidebar header */}
      <div className="p-4 bg-slate-900 border-b border-slate-805 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <BrainCircuit className="h-5 w-5 animate-spin" />
          </div>
          <div>
            <h3 className="text-sm font-black tracking-wider text-white">EDUCONNECT AI</h3>
            <p className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Tuteur Intelligent Togo Actif
            </p>
          </div>
        </div>

        <button onClick={onClose} className="text-slate-400 hover:text-white transition">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[calc(100vh-180px)]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-[90%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
          >
            {/* Avatar block */}
            <div className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center ${
              msg.sender === 'user' ? 'bg-blue-900 text-white' : 'bg-emerald-500/25 text-emerald-400'
            }`}>
              {msg.sender === 'user' ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            {/* Message Bubble */}
            <div className={`p-4 rounded-2xl text-xs space-y-1 ${
              msg.sender === 'user' 
                ? 'bg-blue-900/60 text-blue-50 border border-blue-800/60 rounded-tr-none' 
                : 'bg-slate-900 text-slate-100 border border-slate-800 rounded-tl-none'
            }`}>
              <div className="whitespace-pre-wrap leading-relaxed">
                {formatText(msg.text)}
              </div>
              <span className="text-[9px] text-slate-500 font-mono block text-right">
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 items-center text-xs text-slate-450 pl-2">
            <span className="h-4 w-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></span>
            <span>L&apos;IA du Lycée Hedzranawoe formule votre réponse...</span>
          </div>
        )}
        <div ref={bottomRef}></div>
      </div>

      {/* Preset helpers container */}
      {messages.length === 1 && (
        <div className="px-4 py-2 bg-slate-950 space-y-2">
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Sujets d&apos;aide rapide :</p>
          <div className="grid grid-cols-2 gap-2">
            {presetPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(p.prompt)}
                className="text-left p-2.5 bg-slate-900 hover:bg-slate-850 duration-200 rounded-xl border border-slate-800/80 text-[10px] text-slate-300 leading-tight flex justify-between items-center"
              >
                <span>{p.label}</span>
                <ChevronRight className="h-3 w-3 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Inputs tray */}
      <div className="p-4 bg-slate-900 border-t border-slate-805">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputText); }}
          className="flex gap-2 relative"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            placeholder="Posez votre question à l'IA d'EduConnect..."
            className="block w-full rounded-xl bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-500 p-3 pr-10 text-xs focus:outline-none focus:border-emerald-500 border"
          />
          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="absolute right-1 text-emerald-450 hover:text-emerald-350 p-2.5 disabled:opacity-20"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
        <p className="text-[9px] text-zinc-500 text-center mt-2.5 leading-none">
          Les explications s&apos;appuient sur les référentiels scolaires togolais officiels.
        </p>
      </div>
    </div>
  );
}
