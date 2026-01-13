
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, Target, Trophy, User, Zap, 
  CheckCircle2, AlertCircle, TrendingUp, Smartphone, Globe, 
  PlusCircle, MessageSquare, ChevronRight, ShieldCheck, Rocket, 
  Flame, Menu, X, History, Lightbulb, BookOpen, Lock, Search, 
  Send, PenTool, Star, Bell, Filter, Users, Eye, BarChart3, Settings,
  LogOut as LogOutIcon, Copy, ExternalLink, Scissors, Play, Sparkles, Loader2, ArrowRight, Clock,
  Calendar, CheckSquare, BrainCircuit, Heart, Moon, Sun, Info, HelpCircle, Save, Trash2, Edit3,
  FileText, ListChecks, Layers, Download, ChevronDown, ChevronUp
} from 'lucide-react';
import { AppView, UserProfile, Task, ResultEntry, SalesScript, QuickIdea, NetworkNotification, LibraryItem, OperationalPlan, GeneratedContent } from './types';
import { getTaskSuggestions, generateOperationalPlan, generateEbook, generateChecklist, generateCourse } from './services/geminiService';

const INITIAL_LIBRARY: LibraryItem[] = [
  { id: 'l1', title: 'Manicure e Pedicure Completo', desc: 'Curso técnico focado em iniciantes.', url: 'https://portalcurso.com.br/curso-de-manicure/', category: 'Cursos Profissionais', type: 'CURSO', active: true },
  { id: 'l2', title: 'Profissional Dondocca’s', desc: 'Aperfeiçoamento e técnicas avançadas.', url: 'https://www.dondoccas.com.br/', category: 'Cursos Profissionais', type: 'CURSO', active: true },
  { id: 'l3', title: 'Marketing Digital Completo', desc: 'Fundamentos das vendas online.', url: 'https://www.udemy.com/course/marketing-digital-completo/', category: 'Marketing & Negócios', type: 'CURSO', active: true },
  { id: 'l4', title: 'Google Grow (Gratuito)', desc: 'Marketing para iniciantes do Google.', url: 'https://www.google.com/landing/marketingplatform/grow/', category: 'Marketing & Negócios', type: 'LINK', active: true },
  { id: 'l5', title: 'CapCut Profissional', desc: 'Pack de aulas e edições avançadas.', url: 'https://drive.google.com/drive/folders/1c9tezGaSmc4NxUUsZlD--m62Tz0aGyo3', category: 'Edição de Vídeo', type: 'PACK', active: true },
  { id: 'l6', title: '500 Vídeos Lifestyle', desc: 'Material bruto para Reels e Stories.', url: 'https://drive.google.com/drive/folders/1BAWWZjADaj7LsIf50EooIjpyjryFTw-i', category: 'Recursos Visuais', type: 'PACK', active: true },
  { id: 'l7', title: '100 Capas de Destaque', desc: 'Templates Canva White prontos.', url: 'https://drive.google.com/drive/folders/1-t_Hl8DTpa_zJYYjZh95SpTXpckAgrxl', category: 'Templates & Capas', type: 'PACK', active: true },
  { id: 'l8', title: 'ChatGPT & Automação', desc: 'IA aplicada a produtividade e vendas.', url: 'https://www.udemy.com/course/curso-chatgpt/', category: 'Inteligência Artificial', type: 'CURSO', active: true },
  { id: 'l9', title: 'Estratégias de Vendas Drive', desc: 'Bônus exclusivo com métodos práticos.', url: 'https://drive.google.com/drive/folders/17-sYJYLR-ayqpdNbBXzwuXMoaU48qMdy', category: 'Bônus Exclusivos', type: 'BÔNUS', active: true },
];

const INITIAL_PROFILE: UserProfile = {
  name: '', monthlyGoal: '', dailyTime: '', skills: [],
  level: 'BEGINNER', isProfileComplete: false, points: 0,
  currentStep: 0, consecutiveDays: 1, joinDate: new Date().toISOString(),
  favorites: [], activityHistory: [], status: 'ACTIVE'
};

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [results, setResults] = useState<ResultEntry[]>([]);
  const [scripts, setScripts] = useState<SalesScript[]>([]);
  const [ideas, setIdeas] = useState<QuickIdea[]>([]);
  const [library, setLibrary] = useState<LibraryItem[]>(INITIAL_LIBRARY);
  const [generatedContents, setGeneratedContents] = useState<GeneratedContent[]>([]);
  const [notifications, setNotifications] = useState<NetworkNotification[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<OperationalPlan | null>(null);

  useEffect(() => {
    const load = (key: string, def: any) => {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : def;
    };
    setProfile(load('k_v14_profile', INITIAL_PROFILE));
    setTasks(load('k_v14_tasks', []));
    setResults(load('k_v14_results', []));
    setScripts(load('k_v14_scripts', []));
    setIdeas(load('k_v14_ideas', []));
    setLibrary(load('k_v14_library', INITIAL_LIBRARY));
    setCurrentPlan(load('k_v14_plan', null));
    setGeneratedContents(load('k_v14_contents', []));
    setNotifications(load('k_v14_notifs', [{ id: '1', title: 'Sistema Operacional', message: 'Use o Hub de Criação para transformar ideias em ativos.', timestamp: new Date().toISOString(), isNew: true }]));
    
    const savedTheme = localStorage.getItem('k_v14_theme') as 'dark' | 'light' || 'dark';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('light', savedTheme === 'light');

    setTimeout(() => setShowIntro(false), 3800);
  }, []);

  const saveState = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

  const logActivity = (action: string) => {
    const newHistory = [{ action, timestamp: new Date().toISOString() }, ...profile.activityHistory].slice(0, 15);
    const updated = { ...profile, activityHistory: newHistory };
    setProfile(updated);
    saveState('k_v14_profile', updated);
  };

  const toggleFavorite = (id: string) => {
    const favorites = profile.favorites.includes(id) 
      ? profile.favorites.filter(f => f !== id) 
      : [...profile.favorites, id];
    const updated = { ...profile, favorites };
    setProfile(updated);
    saveState('k_v14_profile', updated);
    logActivity(`${favorites.includes(id) ? 'Favoritou' : 'Removeu'} item ${id}`);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.classList.toggle('light', newTheme === 'light');
    localStorage.setItem('k_v14_theme', newTheme);
  };

  const handleGenMissions = async () => {
    setLoading(true);
    try {
      const newTasksRaw = await getTaskSuggestions(profile);
      const formatted: Task[] = newTasksRaw.map((t: any) => ({
        ...t, id: Math.random().toString(36).substr(2, 9), completed: false, dateAdded: new Date().toISOString()
      }));
      setTasks([...formatted, ...tasks]);
      saveState('k_v14_tasks', [...formatted, ...tasks]);
      setActiveView(AppView.EXECUTION);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleGenPlan = async () => {
    setLoading(true);
    try {
      const plan = await generateOperationalPlan(profile);
      if (plan) {
        setCurrentPlan(plan);
        saveState('k_v14_plan', plan);
        logActivity('Gerou Novo Plano IA');
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleCreateContent = async (type: 'EBOOK' | 'CHECKLIST' | 'COURSE', topic: string) => {
    if (!topic) return;
    setLoading(true);
    try {
      let result;
      if (type === 'EBOOK') result = await generateEbook(topic);
      else if (type === 'CHECKLIST') result = await generateChecklist(topic);
      else result = await generateCourse(topic);

      const newContent: GeneratedContent = {
        id: Math.random().toString(36).substr(2, 9),
        type,
        title: result.title || topic,
        data: result,
        timestamp: new Date().toISOString()
      };
      const updated = [newContent, ...generatedContents];
      setGeneratedContents(updated);
      saveState('k_v14_contents', updated);
      logActivity(`Criou Ativo: ${type} - ${topic}`);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const toggleTask = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
    saveState('k_v14_tasks', updated);
    const task = updated.find(t => t.id === id);
    if (task?.completed) {
      const updatedProfile = { ...profile, points: profile.points + 50 };
      setProfile(updatedProfile);
      saveState('k_v14_profile', updatedProfile);
      logActivity(`Concluiu tarefa: ${task.title}`);
    }
  };

  const filteredLibrary = useMemo(() => {
    return library.filter(item => 
      item.active && (
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, library]);

  if (showIntro) return <IntroAnimation />;
  if (!profile.isProfileComplete) return <Onboarding onComplete={(p) => { 
    const final = { ...p, isProfileComplete: true };
    setProfile(final);
    saveState('k_v14_profile', final);
    setActiveView(AppView.START_HERE);
  }} />;

  return (
    <div className="min-h-screen bg-[var(--bg-color)] text-[var(--text-color)] flex flex-col font-sans transition-all selection:bg-red-600/30">
      <header className="h-20 border-b border-[var(--border-color)] bg-[var(--bg-color)]/95 backdrop-blur-3xl sticky top-0 z-50 flex items-center shadow-sm">
        <div className="max-w-7xl mx-auto w-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setActiveView(AppView.DASHBOARD)}>
            <div className="bg-red-600 rounded-2xl w-10 h-10 flex items-center justify-center shadow-lg transform rotate-3 group-hover:rotate-0 transition-transform">
              <Zap size={20} fill="white" />
            </div>
            <span className="font-black italic text-xl uppercase tracking-tighter leading-none">KADES</span>
          </div>

          <div className="hidden lg:flex items-center gap-8">
            <DesktopNavBtn label="Home" active={activeView === AppView.DASHBOARD} onClick={() => setActiveView(AppView.DASHBOARD)} />
            <DesktopNavBtn label="Criação" active={activeView === AppView.CREATION} onClick={() => setActiveView(AppView.CREATION)} />
            <DesktopNavBtn label="Mentor IA" active={activeView === AppView.AI_CONSULT} onClick={() => setActiveView(AppView.AI_CONSULT)} />
            <DesktopNavBtn label="Arsenal" active={activeView === AppView.LIBRARY} onClick={() => setActiveView(AppView.LIBRARY)} />
            <DesktopNavBtn label="Vendas" active={activeView === AppView.SALES_HUB} onClick={() => setActiveView(AppView.SALES_HUB)} />
          </div>

          <div className="flex items-center gap-4">
             <button onClick={toggleTheme} className="p-2.5 bg-zinc-900/50 rounded-xl text-zinc-400 hover:text-red-500 transition-all shadow-sm">
               {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
             </button>
             <button onClick={() => setIsSidebarOpen(true)} className="p-2.5 bg-zinc-900/50 rounded-xl text-zinc-400 hover:text-white lg:hidden border border-zinc-800"><Menu size={22} /></button>
             <div className="hidden sm:flex items-center gap-2 bg-zinc-900/50 px-4 py-2 rounded-2xl border border-[var(--border-color)]">
                <Star size={14} className="text-yellow-500" fill="currentColor" />
                <span className="text-sm font-black tabular-nums">{profile.points}</span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 animate-in fade-in duration-500 pb-32 lg:pb-16">
        {activeView === AppView.DASHBOARD && <Dashboard profile={profile} tasks={tasks} notifications={notifications} onGenMissions={handleGenMissions} loading={loading} setView={setActiveView} />}
        {activeView === AppView.START_HERE && <StartHere setView={setActiveView} />}
        {activeView === AppView.AI_CONSULT && <AIConsultation profile={profile} plan={currentPlan} onGenerate={handleGenPlan} loading={loading} />}
        {activeView === AppView.CREATION && <CreationHub generated={generatedContents} onCreate={handleCreateContent} loading={loading} />}
        {activeView === AppView.EXECUTION && <Execution tasks={tasks} toggleTask={toggleTask} />}
        {activeView === AppView.SALES_HUB && <SalesHub profile={profile} toggleFav={toggleFavorite} scripts={scripts} setScripts={setScripts} ideas={ideas} />}
        {activeView === AppView.LIBRARY && <Library profile={profile} items={filteredLibrary} toggleFav={toggleFavorite} search={searchTerm} setSearch={setSearchTerm} />}
        {activeView === AppView.PROFILE && <Profile profile={profile} tasks={tasks} />}
        {activeView === AppView.RESULTS && <Results profile={profile} results={results} setResults={setResults} />}
        {activeView === AppView.ADMIN && (
            <AdminPanel 
              results={results} 
              tasks={tasks} setTasks={(t: Task[]) => { setTasks(t); saveState('k_v14_tasks', t); }} 
              library={library} setLibrary={(l: LibraryItem[]) => { setLibrary(l); saveState('k_v14_library', l); }}
              logActivity={logActivity} 
            />
        )}
      </main>

      <button onClick={() => setActiveView(AppView.SALES_HUB)} className="fab-vender w-16 h-16 bg-red-600 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all md:w-20 md:h-20"><Trophy size={28} /></button>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[var(--bg-color)]/95 backdrop-blur-xl border-t border-[var(--border-color)] grid grid-cols-5 h-20 z-40">
        <NavBtn icon={LayoutDashboard} label="Home" active={activeView === AppView.DASHBOARD} onClick={() => setActiveView(AppView.DASHBOARD)} />
        <NavBtn icon={Layers} label="Criar" active={activeView === AppView.CREATION} onClick={() => setActiveView(AppView.CREATION)} />
        <NavBtn icon={Target} label="Missão" active={activeView === AppView.EXECUTION} onClick={() => setActiveView(AppView.EXECUTION)} />
        <NavBtn icon={BookOpen} label="Arsenal" active={activeView === AppView.LIBRARY} onClick={() => setActiveView(AppView.LIBRARY)} />
        <NavBtn icon={User} label="Perfil" active={activeView === AppView.PROFILE} onClick={() => setActiveView(AppView.PROFILE)} />
      </nav>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md flex flex-col p-8 animate-in fade-in duration-300">
           <button onClick={() => setIsSidebarOpen(false)} className="self-end p-4 bg-zinc-900 rounded-full border border-zinc-800"><X size={32} /></button>
           <div className="mt-12 space-y-4">
             <SidebarBtn label="Vendas Hub" icon={Trophy} onClick={() => { setActiveView(AppView.SALES_HUB); setIsSidebarOpen(false); }} />
             <SidebarBtn label="Bunker de Resultados" icon={Flame} onClick={() => { setActiveView(AppView.RESULTS); setIsSidebarOpen(false); }} />
             <SidebarBtn label="Mentor IA" icon={BrainCircuit} onClick={() => { setActiveView(AppView.AI_CONSULT); setIsSidebarOpen(false); }} />
             <SidebarBtn label="Painel de Controle" icon={Lock} onClick={() => { setActiveView(AppView.ADMIN); setIsSidebarOpen(false); }} />
             <div className="h-px bg-zinc-800 my-6" />
             <SidebarBtn label="Feedback" icon={HelpCircle} onClick={() => { alert('Feedback enviado para o time de desenvolvimento.'); setIsSidebarOpen(false); }} />
           </div>
        </div>
      )}
    </div>
  );
}

// --- Views ---

function Dashboard({ profile, tasks, notifications, onGenMissions, loading, setView }: any) {
  const activeTask = tasks.find((t: any) => !t.completed);
  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-5 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[var(--border-color)] pb-10">
        <div className="space-y-4">
          <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-tight">Olá, {profile.name}</h2>
          <p className="text-zinc-500 text-sm font-black uppercase tracking-[0.4em] max-w-lg leading-relaxed">Status atual: <span className="text-white underline decoration-red-600">{profile.points > 1000 ? 'Operador Elite' : 'Membro Ativo'}</span></p>
        </div>
        <div className="flex gap-4">
          <MetricCard label="Streak" value={profile.consecutiveDays} icon={Flame} color="text-orange-500" />
          <MetricCard label="Rank" value={profile.points} icon={Star} color="text-yellow-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-12">
          <div className="space-y-6">
            <h4 className="text-xs font-black uppercase text-zinc-500 tracking-[0.4em] px-4">Próxima Missão</h4>
            {activeTask ? (
              <div onClick={() => setView(AppView.EXECUTION)} className="premium-card p-12 rounded-[3.5rem] flex flex-col md:flex-row items-center gap-10 cursor-pointer group shadow-xl">
                <div className="w-20 h-20 bg-red-600 text-white rounded-[2.5rem] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform shrink-0"><Rocket size={40} /></div>
                <div className="flex-1 space-y-2">
                  <h3 className="text-2xl font-black italic uppercase tracking-tighter">{activeTask.title}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed line-clamp-2">{activeTask.description}</p>
                </div>
                <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800 text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all"><ChevronRight size={28} /></div>
              </div>
            ) : (
              <div className="p-16 text-center border-2 border-dashed border-zinc-800 rounded-[3.5rem] bg-zinc-900/10 space-y-8">
                <p className="text-zinc-600 font-black uppercase text-xs tracking-widest">Protocolo diário concluído.</p>
                <button onClick={onGenMissions} disabled={loading} className="px-10 py-5 bg-white text-black rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl btn-primary">
                  {loading ? 'GERANDO...' : 'REQUISITAR MISSÃO'}
                </button>
              </div>
            )}
          </div>

          <div className="bg-zinc-900/20 p-10 rounded-[3.5rem] border border-[var(--border-color)] premium-card">
             <h4 className="text-xs font-black uppercase text-zinc-500 tracking-[0.4em] mb-10">Fluxo de Performance</h4>
             <div className="grid grid-cols-3 gap-6">
                <StatusStep label="Estudo" icon={BookOpen} done={tasks.some((t: any) => t.type === 'STUDY' && t.completed)} />
                <StatusStep label="Ação" icon={Zap} done={tasks.some((t: any) => t.type === 'APPLY' && t.completed)} />
                <StatusStep label="Ganhos" icon={Trophy} done={profile.points > 500} />
             </div>
          </div>
        </div>

        <div className="space-y-8">
           <div className="premium-card p-10 rounded-[3rem] space-y-10 shadow-xl border-zinc-800/50">
              <div className="flex items-center gap-3">
                <Bell size={18} className="text-red-600" />
                <h4 className="text-xs font-black uppercase tracking-[0.3em]">Notificações</h4>
              </div>
              <div className="space-y-4">
                 {notifications.map((n: any) => (
                   <div key={n.id} className="p-6 bg-black/50 border border-zinc-800 rounded-2xl space-y-2 relative group hover:border-zinc-700 transition-all">
                      <p className="font-black text-sm italic uppercase tracking-tighter leading-none">{n.title}</p>
                      <p className="text-[11px] text-zinc-500 leading-relaxed font-medium">{n.message}</p>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

// --- NEW: Creation Hub ---
function CreationHub({ generated, onCreate, loading }: { generated: GeneratedContent[], onCreate: any, loading: boolean }) {
  const [topic, setTopic] = useState('');
  const [type, setType] = useState<'EBOOK' | 'CHECKLIST' | 'COURSE'>('EBOOK');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleCreate = () => {
    if (!topic) return;
    onCreate(type, topic);
    setTopic('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-16 py-10">
      <div className="text-center space-y-6">
        <h2 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter leading-none">Criação</h2>
        <p className="text-zinc-500 text-sm font-black uppercase tracking-[0.5em] max-w-xl mx-auto">Transforme uma ideia em um ativo digital pronto para venda.</p>
      </div>

      <div className="premium-card p-12 rounded-[4rem] border-red-600/20 space-y-10 shadow-2xl">
        <div className="flex flex-wrap gap-4 justify-center">
          <CreateTabBtn label="E-Book" icon={FileText} active={type === 'EBOOK'} onClick={() => setType('EBOOK')} />
          <CreateTabBtn label="Checklist" icon={ListChecks} active={type === 'CHECKLIST'} onClick={() => setType('CHECKLIST')} />
          <CreateTabBtn label="Estrutura Curso" icon={Layers} active={type === 'COURSE'} onClick={() => setType('COURSE')} />
        </div>

        <div className="space-y-6">
           <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-6">SOBRE QUAL TEMA VAMOS CRIAR?</label>
           <input 
             placeholder="Ex: Como vender no Instagram, 10 Receitas de Detox, Guia de Manicure..." 
             className="w-full bg-black border border-zinc-800 p-8 rounded-[2.5rem] text-xl font-black italic focus:border-red-600 outline-none transition-all shadow-inner"
             value={topic} onChange={e => setTopic(e.target.value)}
           />
           <button 
             onClick={handleCreate} 
             disabled={loading || !topic}
             className="w-full py-10 bg-white text-black rounded-[3rem] font-black uppercase text-sm tracking-[0.6em] shadow-2xl hover:bg-zinc-200 transition-all btn-primary flex items-center justify-center gap-4"
           >
             {loading ? <Loader2 className="animate-spin" size={24} /> : <Zap size={24} fill="currentColor" />}
             {loading ? 'PROCESSANDO ATIVO...' : 'GERAR CONTEÚDO AGORA'}
           </button>
        </div>
      </div>

      <div className="space-y-8">
        <h4 className="text-xs font-black uppercase tracking-[0.5em] text-zinc-500 px-6">Ativos Gerados</h4>
        <div className="grid gap-6">
          {generated.map(c => (
            <div key={c.id} className="premium-card rounded-[3rem] border-zinc-800 overflow-hidden">
               <div className="p-8 flex items-center justify-between cursor-pointer hover:bg-zinc-900/40 transition-all" onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}>
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-red-600/10 text-red-600 rounded-2xl flex items-center justify-center"><Sparkles size={24} /></div>
                    <div>
                      <p className="text-xl font-black italic uppercase tracking-tighter">{c.title}</p>
                      <p className="text-[10px] text-zinc-700 font-black uppercase">{c.type} • {new Date(c.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  {expandedId === c.id ? <ChevronUp size={24} className="text-zinc-700" /> : <ChevronDown size={24} className="text-zinc-700" />}
               </div>
               
               {expandedId === c.id && (
                 <div className="p-10 border-t border-zinc-800 bg-black/40 space-y-8 animate-in slide-in-from-top-4 duration-300">
                    <div className="flex justify-between items-center bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
                       <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Conteúdo do Ativo</span>
                       <button onClick={() => { navigator.clipboard.writeText(JSON.stringify(c.data, null, 2)); alert('Copiado para a área de transferência.'); }} className="text-red-500 font-black text-[10px] flex items-center gap-2 hover:scale-105 transition-all"><Download size={14} /> COPIAR TUDO</button>
                    </div>
                    
                    {c.type === 'EBOOK' && (
                      <div className="space-y-6">
                        <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Sugestão de Capa: <span className="text-zinc-300 italic">"{c.data.coverSuggestion}"</span></p>
                        <div className="space-y-8">
                          {c.data.chapters.map((chap: any, idx: number) => (
                            <div key={idx} className="space-y-2">
                               <h5 className="font-black italic uppercase tracking-tight text-red-600">Capítulo {idx+1}: {chap.title}</h5>
                               <p className="text-sm text-zinc-400 leading-relaxed font-medium">{chap.content}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {c.type === 'CHECKLIST' && (
                      <div className="space-y-4">
                        {c.data.steps.map((step: any, idx: number) => (
                          <div key={idx} className="flex gap-4 p-4 bg-zinc-950 rounded-2xl border border-zinc-900">
                             <div className="w-8 h-8 rounded-full border border-zinc-800 flex items-center justify-center font-black text-xs text-zinc-700 shrink-0">{idx+1}</div>
                             <div className="space-y-1">
                                <p className="font-black italic uppercase tracking-tighter text-zinc-200">{step.label}</p>
                                <p className="text-[11px] text-zinc-600">{step.details}</p>
                             </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {c.type === 'COURSE' && (
                       <div className="space-y-8">
                          <p className="text-sm text-zinc-500 italic leading-relaxed font-medium">"{c.data.description}"</p>
                          <div className="space-y-4">
                            {c.data.modules.map((mod: any, idx: number) => (
                              <div key={idx} className="p-6 bg-zinc-950 rounded-3xl border border-zinc-900 space-y-4">
                                 <h5 className="font-black italic uppercase tracking-tighter text-zinc-200">Módulo {idx+1}: {mod.name}</h5>
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {mod.lessons.map((lesson: string, lIdx: number) => (
                                      <div key={lIdx} className="p-3 bg-black border border-zinc-900 rounded-xl text-[10px] font-bold text-zinc-600 uppercase flex items-center gap-2">
                                         <Play size={10} className="text-red-600" /> {lesson}
                                      </div>
                                    ))}
                                 </div>
                              </div>
                            ))}
                          </div>
                       </div>
                    )}
                 </div>
               )}
            </div>
          ))}
          {generated.length === 0 && <p className="text-center py-20 text-zinc-800 font-black uppercase text-xs tracking-widest">Nenhum ativo criado na biblioteca.</p>}
        </div>
      </div>
    </div>
  );
}

// --- Helper UI Components ---

function CreateTabBtn({ label, icon: Icon, active, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={`px-8 py-4 rounded-2xl flex items-center gap-3 font-black uppercase text-[10px] tracking-widest transition-all ${active ? 'bg-red-600 text-white shadow-lg scale-105' : 'bg-black border border-zinc-800 text-zinc-600 hover:text-white hover:border-zinc-700'}`}
    >
      <Icon size={16} /> {label}
    </button>
  );
}

function NavBtn({ icon: Icon, label, active, onClick }: any) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center transition-all ${active ? 'text-red-600 scale-110' : 'text-zinc-600 opacity-60'}`}>
      <div className={`p-2.5 rounded-xl ${active ? 'bg-red-600/10' : ''}`}><Icon size={22} strokeWidth={active ? 3 : 2} /></div>
      <span className="text-[8px] font-black uppercase mt-1 tracking-tighter">{label}</span>
    </button>
  );
}

function DesktopNavBtn({ label, active, onClick }: any) {
  return (
    <button onClick={onClick} className={`relative py-3 px-1 text-[11px] font-black uppercase tracking-[0.2em] transition-all hover:text-red-500 italic ${active ? 'text-red-500' : 'text-zinc-500'}`}>
      {label}
      {active && <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red-600 rounded-full shadow-[0_0_10px_rgba(220,38,38,0.5)]" />}
    </button>
  );
}

function SidebarBtn({ label, icon: Icon, onClick, className = "" }: any) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-6 p-7 bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800 font-black text-left active:scale-95 transition-all uppercase tracking-[0.2em] group shadow-xl ${className}`}>
      <div className="p-3 bg-black rounded-xl group-hover:bg-red-600 group-hover:text-white transition-all border border-zinc-800"><Icon size={22} /></div>
      {label}
    </button>
  );
}

function MetricCard({ label, value, icon: Icon, color = "text-zinc-200" }: any) {
  return (
    <div className="bg-zinc-900/50 p-6 rounded-[2.5rem] border border-[var(--border-color)] flex items-center gap-6 shadow-xl premium-card min-w-[170px] group transition-all">
       <div className={`p-3.5 bg-black rounded-2xl border border-zinc-800 shadow-inner group-hover:scale-110 transition-transform ${color}`}><Icon size={26} strokeWidth={2.5} /></div>
       <div>
          <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest italic">{label}</p>
          <p className={`text-3xl font-black italic tracking-tighter leading-none tabular-nums ${color}`}>{value}</p>
       </div>
    </div>
  );
}

function StatusStep({ label, icon: Icon, done }: any) {
  return (
    <div className={`p-8 rounded-[2.5rem] border transition-all flex flex-col items-center gap-4 ${done ? 'bg-green-600/5 border-green-600/20 text-green-500' : 'bg-black border-zinc-800 text-zinc-700'}`}>
       <div className={`p-4 rounded-2xl ${done ? 'bg-green-600 text-white shadow-lg' : 'bg-zinc-900'}`}><Icon size={24} /></div>
       <span className="text-[10px] font-black uppercase tracking-widest leading-none">{label}</span>
       <div className={`text-[8px] font-black uppercase px-4 py-1.5 rounded-full ${done ? 'bg-green-600/10' : 'bg-zinc-900'}`}>{done ? 'OK' : '...' }</div>
    </div>
  );
}

// --- Rest of components (Implementation remains mostly similar but wrapped in updated Layout) ---

function IntroAnimation() {
  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center overflow-hidden">
      <div className="relative flex flex-col items-center animate-in zoom-in duration-1000">
        <div className="text-[200px] md:text-[320px] font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-zinc-100 via-zinc-400 to-zinc-100 intro-logo" style={{ filter: 'drop-shadow(0 0 100px rgba(220,38,38,0.5))' }}>K</div>
        <div className="absolute inset-0 flex items-center justify-center scale-150 blur-[130px] opacity-30 bg-red-600 rounded-full animate-pulse" />
      </div>
      <div className="mt-12 text-center space-y-4 opacity-0 animate-[fade-in_1s_ease-in_2.2s_forwards]">
        <h1 className="text-4xl md:text-6xl font-black tracking-[1em] uppercase text-zinc-200 italic">KADES</h1>
        <p className="text-red-600 text-[12px] md:text-sm font-black tracking-[1.5em] uppercase">PROTOCOLO ELITE ATIVO</p>
      </div>
      <style>{`
        .intro-logo { animation: logo-spin 3.2s cubic-bezier(0.23, 1, 0.32, 1) forwards; transform-style: preserve-3d; }
        @keyframes logo-spin { 0% { transform: rotateY(120deg) scale(0.3); opacity: 0; filter: brightness(3) blur(20px); } 50% { transform: rotateY(0deg) scale(1.1); opacity: 1; filter: brightness(1) blur(0); } 100% { transform: scale(1); color: #dc2626; } }
        @keyframes fade-in { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

function Onboarding({ onComplete }: { onComplete: (profile: UserProfile) => void }) {
  const [p, setP] = useState<UserProfile>(INITIAL_PROFILE);
  const [step, setStep] = useState(1);
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-red-900/15 via-black to-black">
      <div className="max-w-2xl w-full bg-zinc-900/80 backdrop-blur-3xl p-16 md:p-24 rounded-[5rem] border border-zinc-800 space-y-16 shadow-2xl animate-in zoom-in-95 duration-1000 text-center">
         <div className="space-y-6">
            <div className="bg-red-600 rounded-[2rem] w-20 h-20 flex items-center justify-center shadow-lg mx-auto"><Zap size={40} fill="white" /></div>
            <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-none">KADES</h1>
            <p className="text-zinc-600 text-xs font-black uppercase tracking-[1em] italic">RECRUTAMENTO ATIVO</p>
         </div>
         {step === 1 && (
           <div className="space-y-12 animate-in fade-in slide-in-from-bottom-10">
             <div className="space-y-4">
               <label className="text-xs font-black uppercase text-zinc-500 tracking-[0.5em] italic">QUAL SEU CODINOME?</label>
               <input placeholder="Ex: Felipe K." className="w-full bg-zinc-950 border border-zinc-800 p-10 rounded-[3.5rem] text-3xl focus:border-red-600 outline-none font-black italic text-center transition-all shadow-inner" value={p.name} onChange={e=>setP({...p, name: e.target.value})} />
             </div>
             <button onClick={()=>setStep(2)} disabled={!p.name} className="w-full py-10 bg-red-600 text-white rounded-[4rem] font-black uppercase text-sm tracking-[0.8em] shadow-2xl active:scale-95 btn-primary">PRÓXIMO</button>
           </div>
         )}
         {step === 2 && (
           <div className="space-y-12 animate-in fade-in slide-in-from-bottom-10">
              <div className="space-y-6">
                 <div className="space-y-4">
                    <label className="text-xs font-black uppercase text-zinc-500 tracking-[0.5em] italic">META MENSAL (R$)</label>
                    <input placeholder="Ex: 20.000" className="w-full bg-black border border-zinc-800 p-10 rounded-[3rem] text-5xl font-black italic outline-none focus:border-red-600 text-center shadow-inner tabular-nums" value={p.monthlyGoal} onChange={e=>setP({...p, monthlyGoal: e.target.value})} />
                 </div>
                 <div className="space-y-4">
                    <label className="text-xs font-black uppercase text-zinc-500 tracking-[0.5em] italic">FOCO DIÁRIO (HORAS)</label>
                    <input placeholder="Ex: 4" className="w-full bg-black border border-zinc-800 p-10 rounded-[3rem] text-5xl font-black italic outline-none focus:border-red-600 text-center shadow-inner tabular-nums" value={p.dailyTime} onChange={e=>setP({...p, dailyTime: e.target.value})} />
                 </div>
              </div>
              <button onClick={()=>onComplete(p)} className="w-full py-10 bg-red-600 rounded-[4rem] font-black uppercase text-sm tracking-[0.8em] shadow-2xl active:scale-95 btn-primary">FINALIZAR ALISTAMENTO</button>
           </div>
         )}
      </div>
    </div>
  );
}

function AIConsultation({ profile, plan, onGenerate, loading }: any) {
  return (
    <div className="max-w-4xl mx-auto space-y-16 py-10">
      <div className="text-center space-y-6">
        <BrainCircuit size={100} className="mx-auto text-red-600" strokeWidth={1.5} />
        <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-tight">Mentor IA</h2>
        <p className="text-zinc-500 text-sm font-black uppercase tracking-[0.6em] max-w-2xl mx-auto leading-relaxed">Gere uma estrutura de lucro personalizada para bater sua meta de R$ {profile.monthlyGoal}.</p>
      </div>

      {!plan ? (
        <div className="premium-card p-16 rounded-[4rem] text-center space-y-10 shadow-2xl">
           <button onClick={onGenerate} disabled={loading} className="w-full py-10 bg-red-600 text-white rounded-[2.5rem] font-black uppercase text-sm tracking-[0.8em] shadow-2xl btn-primary flex items-center justify-center gap-4">
             {loading ? <Loader2 className="animate-spin" size={24} /> : <Zap size={24} fill="currentColor" />}
             {loading ? 'CALCULANDO ROTA...' : 'GERAR PROTOCOLO IA'}
           </button>
        </div>
      ) : (
        <div className="space-y-12 animate-in fade-in duration-700">
           <div className="premium-card p-12 rounded-[4rem] border-red-600/30 shadow-2xl space-y-8">
              <div className="flex justify-between items-start">
                 <div className="space-y-2">
                    <span className="text-red-500 text-[10px] font-black uppercase tracking-[0.4em] italic">Oportunidade</span>
                    <h3 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter leading-none">{plan.product.name}</h3>
                 </div>
                 <div className="bg-red-600 text-white font-black px-6 py-3 rounded-2xl text-lg shadow-xl">{plan.product.price}</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase text-zinc-400 tracking-[0.4em]">Canal</h4>
                    <p className="text-xl font-black italic uppercase tracking-tight text-zinc-100">{plan.platform.name}</p>
                 </div>
                 <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase text-zinc-400 tracking-[0.4em]">Dificuldade</h4>
                    <p className="text-xl font-black italic uppercase tracking-tight text-zinc-100">{plan.product.difficulty}</p>
                 </div>
              </div>
           </div>
           {/* Additional plan details could go here */}
        </div>
      )}
    </div>
  );
}

function StartHere({ setView }: { setView: (view: AppView) => void }) {
  return (
    <div className="max-w-4xl mx-auto space-y-12 py-10">
      <div className="space-y-4 text-center">
        <h2 className="text-5xl font-black italic uppercase tracking-tighter">Guia de Início</h2>
        <p className="text-zinc-500 font-bold uppercase tracking-widest">Siga os passos para começar a lucrar.</p>
      </div>
      <div className="grid gap-6">
        {[
          { step: 1, title: 'Gerar Plano IA', desc: 'Vá ao Mentor IA e gere sua primeira estratégia.', view: AppView.AI_CONSULT },
          { step: 2, title: 'Criar Ativos', desc: 'Use o Hub de Criação para fabricar e-books ou checklists.', view: AppView.CREATION },
          { step: 3, title: 'Executar Missões', desc: 'Siga o checklist gerado para montar sua estrutura.', view: AppView.EXECUTION },
          { step: 4, title: 'Utilizar o Arsenal', desc: 'Pegue os materiais prontos para acelerar o processo.', view: AppView.LIBRARY },
        ].map(s => (
          <div key={s.step} onClick={() => setView(s.view)} className="p-10 rounded-[3rem] border border-zinc-800 bg-zinc-900/20 flex items-center gap-8 cursor-pointer hover:border-red-600 transition-all">
            <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center text-2xl font-black italic shadow-xl shrink-0">{s.step}</div>
            <div>
              <h4 className="text-xl font-black uppercase italic tracking-tighter">{s.title}</h4>
              <p className="text-zinc-500 text-sm font-medium">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Execution({ tasks, toggleTask }: { tasks: Task[], toggleTask: (id: string) => void }) {
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <h2 className="text-6xl font-black italic uppercase tracking-tighter">Missões</h2>
      <div className="space-y-4">
        {tasks.map((t: Task) => (
          <div key={t.id} className={`p-8 rounded-[2.5rem] border flex items-center justify-between transition-all ${t.completed ? 'bg-zinc-900/20 border-zinc-800 opacity-50' : 'bg-zinc-900/50 border-red-600/20'}`}>
            <div className="flex items-center gap-6">
              <button onClick={() => toggleTask(t.id)} className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all ${t.completed ? 'bg-green-600 border-green-600 text-white' : 'border-zinc-800 hover:border-red-600'}`}>
                {t.completed && <CheckCircle2 size={24} />}
              </button>
              <div>
                <p className={`font-black italic uppercase tracking-tighter ${t.completed ? 'line-through' : ''}`}>{t.title}</p>
                <p className="text-xs text-zinc-500 font-medium">{t.description}</p>
              </div>
            </div>
          </div>
        ))}
        {tasks.length === 0 && <p className="text-center py-20 text-zinc-600 uppercase font-black tracking-widest">Nenhuma missão ativa.</p>}
      </div>
    </div>
  );
}

function SalesHub({ profile, toggleFav, scripts, setScripts, ideas }: any) {
  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <h2 className="text-6xl font-black italic uppercase tracking-tighter">Sales Hub</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <CopyCard label="Convite WhatsApp" text="Olá, vi que você se interessou pelo material. Como posso te ajudar a começar hoje?" />
        <CopyCard label="Story Antecipação" text="Algo novo está chegando. Reage com 🔥 se quiser o acesso VIP." />
      </div>
    </div>
  );
}

function Library({ profile, items, toggleFav, search, setSearch }: any) {
  const categories = ["Cursos Profissionais", "Marketing & Negócios", "Edição de Vídeo", "Templates & Capas", "Recursos Visuais", "Inteligência Artificial", "BÔNUS"];
  const [activeCat, setActiveCat] = useState('TODOS');
  const filtered = items.filter((item: LibraryItem) => activeCat === 'TODOS' || item.category.includes(activeCat));

  return (
    <div className="max-w-7xl mx-auto space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 border-b border-[var(--border-color)] pb-12">
        <h2 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter leading-none">Arsenal</h2>
        <div className="relative group w-full md:w-[450px]">
           <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-zinc-700" size={24} />
           <input 
             placeholder="Buscar ferramenta..." 
             className="w-full bg-zinc-900/50 border border-zinc-800 p-8 pl-16 rounded-[2.5rem] text-sm focus:border-red-600 outline-none transition-all shadow-xl font-medium" 
             value={search} onChange={e => setSearch(e.target.value)}
           />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 overflow-x-auto pb-4 scrollbar-hide">
         {['TODOS', ...categories].map(c => (
           <button key={c} onClick={() => setActiveCat(c)} className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 border ${activeCat === c ? 'bg-red-600 border-red-600 text-white shadow-xl' : 'bg-zinc-900/40 border-zinc-800 text-zinc-500 hover:text-white'}`}>{c}</button>
         ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((item: LibraryItem) => (
          <div key={item.id} className="premium-card p-10 rounded-[3.5rem] space-y-8 flex flex-col justify-between group shadow-xl">
             <div className="space-y-4">
                <span className="bg-red-600/10 text-red-600 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border border-red-600/20">{item.type}</span>
                <h4 className="font-black text-3xl italic uppercase tracking-tighter leading-tight">{item.title}</h4>
                <p className="text-sm text-zinc-500 font-medium line-clamp-3 leading-relaxed">{item.desc}</p>
             </div>
             <button onClick={() => window.open(item.url, '_blank')} className="w-full py-6 bg-black border border-zinc-800 hover:border-red-600 rounded-[2rem] font-black uppercase text-[10px] tracking-widest transition-all">ABRIR AGORA</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Profile({ profile, tasks }: any) {
  return (
    <div className="max-w-4xl mx-auto space-y-12 py-10">
       <div className="p-12 bg-zinc-900/50 rounded-[4rem] border border-zinc-800 flex items-center gap-10 shadow-2xl">
          <div className="w-32 h-32 bg-red-600 text-white rounded-[3rem] flex items-center justify-center text-6xl font-black italic">{profile.name[0] || '?'}</div>
          <div>
            <h2 className="text-5xl font-black italic uppercase tracking-tighter">{profile.name}</h2>
            <p className="text-zinc-600 font-bold uppercase tracking-widest text-xs mt-2">{profile.level} • {profile.points} XP</p>
          </div>
       </div>
    </div>
  );
}

function Results({ profile, results, setResults }: any) {
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <h2 className="text-6xl font-black italic uppercase tracking-tighter text-center">Bunker</h2>
      <p className="text-center text-zinc-600 uppercase font-black tracking-widest opacity-40">Módulo de reporte de performance ativo.</p>
    </div>
  );
}

function AdminPanel({ tasks, setTasks, library, setLibrary, logActivity }: any) {
  return (
    <div className="max-w-4xl mx-auto space-y-16">
       <h2 className="text-7xl font-black italic uppercase tracking-tighter">Comando</h2>
       <p className="text-zinc-700 font-bold uppercase tracking-widest">Acesso administrativo restrito.</p>
    </div>
  );
}

function CopyCard({ label, text }: { label: string, text: string }) {
  const copy = () => {
    navigator.clipboard.writeText(text);
    alert('Copiado!');
  };
  return (
    <div className="p-8 bg-zinc-950 border border-zinc-900 rounded-[3rem] space-y-5 relative group hover:border-red-600/30 transition-all shadow-xl">
       <div className="flex justify-between items-center">
          <h5 className="text-[10px] font-black uppercase text-zinc-600 tracking-[0.3em] italic">{label}</h5>
          <button onClick={copy} className="p-3 bg-zinc-900 rounded-xl text-zinc-700 group-hover:text-red-500 transition-colors shadow-inner"><Copy size={16} /></button>
       </div>
       <p className="text-sm text-zinc-500 font-medium leading-relaxed line-clamp-4 italic">"{text}"</p>
    </div>
  );
}
