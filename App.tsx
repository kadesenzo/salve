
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
    setProfile(load('k_v15_profile', INITIAL_PROFILE));
    setTasks(load('k_v15_tasks', []));
    setResults(load('k_v15_results', []));
    setScripts(load('k_v15_scripts', []));
    setIdeas(load('k_v15_ideas', []));
    setLibrary(load('k_v15_library', INITIAL_LIBRARY));
    setCurrentPlan(load('k_v15_plan', null));
    setGeneratedContents(load('k_v15_contents', []));
    setNotifications(load('k_v15_notifs', [{ id: '1', title: 'Sistema Ativo', message: 'Bem-vindo à v15. Use o Hub de Criação para gerar ativos.', timestamp: new Date().toISOString(), isNew: true }]));
    
    const savedTheme = localStorage.getItem('k_v15_theme') as 'dark' | 'light' || 'dark';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('light', savedTheme === 'light');

    setTimeout(() => setShowIntro(false), 3800);
  }, []);

  const saveState = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

  const logActivity = (action: string) => {
    const newHistory = [{ action, timestamp: new Date().toISOString() }, ...profile.activityHistory].slice(0, 15);
    const updated = { ...profile, activityHistory: newHistory };
    setProfile(updated);
    saveState('k_v15_profile', updated);
  };

  const toggleFavorite = (id: string) => {
    const favorites = profile.favorites.includes(id) 
      ? profile.favorites.filter(f => f !== id) 
      : [...profile.favorites, id];
    const updated = { ...profile, favorites };
    setProfile(updated);
    saveState('k_v15_profile', updated);
    logActivity(`${favorites.includes(id) ? 'Favoritou' : 'Removeu'} item ${id}`);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.classList.toggle('light', newTheme === 'light');
    localStorage.setItem('k_v15_theme', newTheme);
  };

  const handleGenMissions = async () => {
    setLoading(true);
    try {
      const newTasksRaw = await getTaskSuggestions(profile);
      const formatted: Task[] = newTasksRaw.map((t: any) => ({
        ...t, id: Math.random().toString(36).substr(2, 9), completed: false, dateAdded: new Date().toISOString()
      }));
      const updated = [...formatted, ...tasks];
      setTasks(updated);
      saveState('k_v15_tasks', updated);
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
        logActivity('Gerou Plano Mentor IA');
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
    saveState('k_v15_tasks', updated);
    const task = updated.find(t => t.id === id);
    if (task?.completed) {
      const updatedProfile = { ...profile, points: profile.points + 100 };
      setProfile(updatedProfile);
      saveState('k_v15_profile', updatedProfile);
      logActivity(`Missão Concluída: ${task.title}`);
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
    saveState('k_v15_profile', final);
    setActiveView(AppView.START_HERE);
  }} />;

  return (
    <div className="min-h-screen bg-[var(--bg-color)] text-[var(--text-color)] flex flex-col font-sans transition-all">
      <header className="h-20 border-b border-[var(--border-color)] bg-[var(--bg-color)]/95 backdrop-blur-3xl sticky top-0 z-50 flex items-center shadow-sm">
        <div className="max-w-7xl mx-auto w-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setActiveView(AppView.DASHBOARD)}>
            <div className="bg-red-600 rounded-2xl w-10 h-10 flex items-center justify-center shadow-lg transform rotate-3 group-hover:rotate-0 transition-transform"><Zap size={20} fill="white" /></div>
            <span className="font-black italic text-xl uppercase tracking-tighter leading-none">KADES</span>
          </div>
          <div className="hidden lg:flex items-center gap-8">
            <DesktopNavBtn label="Dashboard" active={activeView === AppView.DASHBOARD} onClick={() => setActiveView(AppView.DASHBOARD)} />
            <DesktopNavBtn label="Criação" active={activeView === AppView.CREATION} onClick={() => setActiveView(AppView.CREATION)} />
            <DesktopNavBtn label="Mentor IA" active={activeView === AppView.AI_CONSULT} onClick={() => setActiveView(AppView.AI_CONSULT)} />
            <DesktopNavBtn label="Arsenal" active={activeView === AppView.LIBRARY} onClick={() => setActiveView(AppView.LIBRARY)} />
            <DesktopNavBtn label="Bunker" active={activeView === AppView.RESULTS} onClick={() => setActiveView(AppView.RESULTS)} />
          </div>
          <div className="flex items-center gap-4">
             <button onClick={toggleTheme} className="p-2.5 bg-zinc-900/50 rounded-xl text-zinc-400 hover:text-red-500 transition-all">{theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
             <button onClick={() => setIsSidebarOpen(true)} className="p-2.5 bg-zinc-900/50 rounded-xl text-zinc-400 hover:text-white lg:hidden"><Menu size={22} /></button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 animate-in fade-in duration-500 pb-32 lg:pb-16">
        {activeView === AppView.DASHBOARD && <Dashboard profile={profile} tasks={tasks} toggleTask={toggleTask} onGenMissions={handleGenMissions} loading={loading} setView={setActiveView} />}
        {activeView === AppView.CREATION && <CreationHub generated={generatedContents} onCreate={handleCreateContent} loading={loading} />}
        {activeView === AppView.AI_CONSULT && <AIConsultation profile={profile} plan={currentPlan} onGenerate={handleGenPlan} loading={loading} />}
        {activeView === AppView.LIBRARY && <Library profile={profile} items={filteredLibrary} toggleFav={toggleFavorite} search={searchTerm} setSearch={setSearchTerm} />}
        {activeView === AppView.SALES_HUB && <SalesHub />}
        {activeView === AppView.START_HERE && <StartHere setView={setActiveView} />}
        {activeView === AppView.EXECUTION && <Execution tasks={tasks} toggleTask={toggleTask} />}
        {activeView === AppView.RESULTS && <Results profile={profile} results={results} setResults={setResults} />}
        {activeView === AppView.PROFILE && <ProfileView profile={profile} tasks={tasks} />}
        {activeView === AppView.ADMIN && <AdminPanel library={library} setLibrary={(l: any) => { setLibrary(l); saveState('k_v15_library', l); }} tasks={tasks} setTasks={(t: any) => { setTasks(t); saveState('k_v15_tasks', t); }} />}
      </main>

      <button onClick={() => setActiveView(AppView.SALES_HUB)} className="fab-vender w-16 h-16 bg-red-600 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all"><Trophy size={28} /></button>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[var(--bg-color)]/95 backdrop-blur-xl border-t border-[var(--border-color)] grid grid-cols-5 h-20 z-40">
        <NavBtn icon={LayoutDashboard} label="Home" active={activeView === AppView.DASHBOARD} onClick={() => setActiveView(AppView.DASHBOARD)} />
        <NavBtn icon={Layers} label="Criar" active={activeView === AppView.CREATION} onClick={() => setActiveView(AppView.CREATION)} />
        <NavBtn icon={BrainCircuit} label="Mentor" active={activeView === AppView.AI_CONSULT} onClick={() => setActiveView(AppView.AI_CONSULT)} />
        <NavBtn icon={BookOpen} label="Arsenal" active={activeView === AppView.LIBRARY} onClick={() => setActiveView(AppView.LIBRARY)} />
        <NavBtn icon={User} label="Perfil" active={activeView === AppView.PROFILE} onClick={() => setActiveView(AppView.PROFILE)} />
      </nav>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md flex flex-col p-8 animate-in fade-in">
           <button onClick={() => setIsSidebarOpen(false)} className="self-end p-4 bg-zinc-900 rounded-full"><X size={32} /></button>
           <div className="mt-12 space-y-4">
             <SidebarBtn label="Vendas Hub" icon={Trophy} onClick={() => { setActiveView(AppView.SALES_HUB); setIsSidebarOpen(false); }} />
             <SidebarBtn label="Bunker de Resultados" icon={Flame} onClick={() => { setActiveView(AppView.RESULTS); setIsSidebarOpen(false); }} />
             <SidebarBtn label="Guia Comece Aqui" icon={Info} onClick={() => { setActiveView(AppView.START_HERE); setIsSidebarOpen(false); }} />
             <SidebarBtn label="Painel de Controle" icon={Lock} onClick={() => { setActiveView(AppView.ADMIN); setIsSidebarOpen(false); }} />
             <div className="h-px bg-zinc-800 my-6" />
             <SidebarBtn label="Sair" icon={LogOutIcon} className="text-zinc-600" onClick={() => { localStorage.clear(); window.location.reload(); }} />
           </div>
        </div>
      )}
    </div>
  );
}

// --- Component Implementations ---

function Dashboard({ profile, tasks, toggleTask, onGenMissions, loading, setView }: any) {
  const activeTask = tasks.find((t: any) => !t.completed);
  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[var(--border-color)] pb-10">
        <div className="space-y-4">
          <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter">Salve, {profile.name}</h2>
          <p className="text-zinc-500 text-sm font-black uppercase tracking-[0.4em]">Foco: Meta de <span className="text-white">R$ {profile.monthlyGoal}</span>/mês</p>
        </div>
        <div className="flex gap-4">
          <MetricCard label="Rank" value={profile.points} icon={Star} color="text-yellow-500" />
          <MetricCard label="Streak" value={profile.consecutiveDays} icon={Flame} color="text-orange-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-12">
          <div className="space-y-6">
            <h4 className="text-xs font-black uppercase text-zinc-500 tracking-[0.4em] px-4">Missão Ativa</h4>
            {activeTask ? (
              <div onClick={() => toggleTask(activeTask.id)} className="premium-card p-10 rounded-[3rem] flex items-center gap-8 cursor-pointer group shadow-xl">
                <div className="w-20 h-20 bg-red-600 text-white rounded-[2rem] flex items-center justify-center group-hover:scale-105 transition-transform"><Rocket size={40} /></div>
                <div className="flex-1 space-y-1">
                  <h3 className="text-2xl font-black italic uppercase tracking-tighter">{activeTask.title}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">{activeTask.description}</p>
                </div>
                <ArrowRight className="text-red-600" />
              </div>
            ) : (
              <div className="p-20 text-center border-2 border-dashed border-zinc-800 rounded-[3rem] bg-zinc-900/10 space-y-6">
                <p className="text-zinc-600 font-black uppercase text-xs tracking-widest">Aguardando novos protocolos.</p>
                <button onClick={onGenMissions} disabled={loading} className="px-10 py-5 bg-white text-black rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl btn-primary">
                  {loading ? 'SINCRONIZANDO...' : 'REQUISITAR MISSÃO'}
                </button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-6">
            <StatusStep label="Estudar" icon={BookOpen} done={tasks.some((t: any) => t.type === 'STUDY' && t.completed)} />
            <StatusStep label="Aplicar" icon={Zap} done={tasks.some((t: any) => t.type === 'APPLY' && t.completed)} />
            <StatusStep label="Lucrar" icon={Trophy} done={profile.points > 500} />
          </div>
        </div>
        <div className="space-y-8">
           <div className="premium-card p-8 rounded-[2.5rem] space-y-6">
              <h4 className="text-xs font-black uppercase tracking-[0.3em] text-red-600">Comandos Recentes</h4>
              <div className="space-y-4">
                 {profile.activityHistory.slice(0, 5).map((h: any, i: number) => (
                   <div key={i} className="text-[10px] text-zinc-600 font-black uppercase border-b border-zinc-900 pb-2 flex justify-between">
                     <span>{h.action}</span>
                     <span>{new Date(h.timestamp).toLocaleTimeString()}</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function CreationHub({ generated, onCreate, loading }: any) {
  const [topic, setTopic] = useState('');
  const [type, setType] = useState<'EBOOK' | 'CHECKLIST' | 'COURSE'>('EBOOK');
  const [expanded, setExpanded] = useState<string | null>(null);

  const handleCreate = () => {
    if (!topic) return;
    onCreate(type, topic);
    setTopic('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-6xl font-black italic uppercase tracking-tighter leading-none">Criação</h2>
        <p className="text-zinc-500 text-sm font-black uppercase tracking-[0.5em]">Gere ativos digitais com IA para vender hoje.</p>
      </div>
      <div className="premium-card p-10 rounded-[3.5rem] space-y-10 border-red-600/10">
        <div className="flex gap-4 justify-center">
          <button onClick={() => setType('EBOOK')} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest ${type === 'EBOOK' ? 'bg-red-600 text-white' : 'bg-black text-zinc-600'}`}>E-Book</button>
          <button onClick={() => setType('CHECKLIST')} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest ${type === 'CHECKLIST' ? 'bg-red-600 text-white' : 'bg-black text-zinc-600'}`}>Checklist</button>
          <button onClick={() => setType('COURSE')} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest ${type === 'COURSE' ? 'bg-red-600 text-white' : 'bg-black text-zinc-600'}`}>Curso</button>
        </div>
        <div className="space-y-6">
          <input 
            placeholder="Tema do conteúdo..." 
            className="w-full bg-black border border-zinc-800 p-8 rounded-[2rem] text-xl font-black italic focus:border-red-600 outline-none"
            value={topic} onChange={e => setTopic(e.target.value)}
          />
          <button onClick={handleCreate} disabled={loading || !topic} className="w-full py-8 bg-white text-black rounded-[2rem] font-black uppercase text-sm tracking-[0.5em] btn-primary">
            {loading ? <Loader2 className="animate-spin mx-auto" /> : 'GERAR AGORA'}
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <h4 className="text-xs font-black uppercase text-zinc-500 tracking-[0.5em] px-4">Sua Biblioteca de Ativos</h4>
        <div className="grid gap-4">
          {generated.map((c: any) => (
            <div key={c.id} className="premium-card rounded-[2.5rem] overflow-hidden">
               <div className="p-6 flex justify-between items-center cursor-pointer" onClick={() => setExpanded(expanded === c.id ? null : c.id)}>
                 <div className="flex gap-4 items-center">
                    <FileText className="text-red-600" />
                    <div>
                       <p className="text-lg font-black italic uppercase tracking-tighter">{c.title}</p>
                       <p className="text-[10px] text-zinc-700 font-black uppercase">{c.type}</p>
                    </div>
                 </div>
                 {expanded === c.id ? <ChevronUp /> : <ChevronDown />}
               </div>
               {expanded === c.id && (
                 <div className="p-8 border-t border-zinc-900 bg-black/40 text-sm text-zinc-400 space-y-6">
                    <pre className="whitespace-pre-wrap font-sans leading-relaxed">{JSON.stringify(c.data, null, 2)}</pre>
                 </div>
               )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AIConsultation({ profile, plan, onGenerate, loading }: any) {
  return (
    <div className="max-w-4xl mx-auto space-y-16">
      <div className="text-center space-y-6">
        <BrainCircuit size={100} className="mx-auto text-red-600" />
        <h2 className="text-6xl font-black italic uppercase tracking-tighter leading-none">Mentor IA</h2>
        <p className="text-zinc-500 text-sm font-black uppercase tracking-[0.6em] max-w-xl mx-auto">Seu plano mestre para faturar R$ {profile.monthlyGoal} por mês.</p>
      </div>

      {!plan ? (
        <div className="premium-card p-16 rounded-[4rem] text-center space-y-10">
           <button onClick={onGenerate} disabled={loading} className="w-full py-10 bg-red-600 text-white rounded-[2.5rem] font-black uppercase text-sm tracking-[0.8em] btn-primary flex items-center justify-center gap-4">
             {loading ? <Loader2 className="animate-spin" /> : 'GERAR PLANO OPERACIONAL'}
           </button>
        </div>
      ) : (
        <div className="space-y-10 animate-in fade-in duration-700">
           <div className="premium-card p-12 rounded-[3.5rem] border-red-600/30 space-y-8">
              <div className="flex justify-between items-start">
                 <div>
                    <span className="text-red-500 text-[10px] font-black uppercase tracking-[0.4em]">Produto Recomendado</span>
                    <h3 className="text-4xl font-black italic uppercase tracking-tighter leading-none">{plan.product.name}</h3>
                 </div>
                 <div className="bg-red-600 text-white font-black px-6 py-3 rounded-2xl text-lg">{plan.product.price}</div>
              </div>
              <div className="grid grid-cols-2 gap-8 pt-4">
                 <div>
                    <p className="text-[10px] font-black uppercase text-zinc-500">Canal de Venda</p>
                    <p className="text-xl font-black italic uppercase tracking-tight">{plan.platform.name}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-black uppercase text-zinc-500">Nível de Dificuldade</p>
                    <p className="text-xl font-black italic uppercase tracking-tight">{plan.product.difficulty}</p>
                 </div>
              </div>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="premium-card p-8 rounded-[3rem] space-y-4">
                 <h4 className="text-xs font-black uppercase text-zinc-400">Mensagem WhatsApp</h4>
                 <p className="text-sm text-zinc-500 italic leading-relaxed">"{plan.sales.whatsappMessage}"</p>
              </div>
              <div className="premium-card p-8 rounded-[3rem] space-y-4">
                 <h4 className="text-xs font-black uppercase text-zinc-400">Bio do Instagram</h4>
                 <p className="text-sm text-zinc-500 italic leading-relaxed">"{plan.sales.instagramBio}"</p>
              </div>
           </div>
           <button onClick={onGenerate} className="w-full py-8 border-2 border-dashed border-zinc-800 rounded-[2rem] text-zinc-700 font-black uppercase text-xs tracking-widest hover:text-red-600 transition-all">Regerar Estratégia</button>
        </div>
      )}
    </div>
  );
}

function Library({ profile, items, toggleFav, search, setSearch }: any) {
  const filtered = items.filter((i: any) => 
    i.active && (i.title.toLowerCase().includes(search.toLowerCase()) || i.category.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <div className="max-w-7xl mx-auto space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 border-b border-[var(--border-color)] pb-12">
        <h2 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter leading-none">Arsenal</h2>
        <div className="relative group w-full md:w-[450px]">
           <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-zinc-700" size={24} />
           <input 
             placeholder="Buscar ferramenta..." 
             className="w-full bg-zinc-900/50 border border-zinc-800 p-8 pl-16 rounded-[2.5rem] text-sm focus:border-red-600 outline-none" 
             value={search} onChange={e => setSearch(e.target.value)}
           />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((item: any) => (
          <div key={item.id} className="premium-card p-10 rounded-[3.5rem] space-y-8 flex flex-col justify-between group">
             <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <span className="bg-red-600/10 text-red-600 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border border-red-600/20">{item.type}</span>
                  <button onClick={() => toggleFav(item.id)} className={`transition-all ${profile.favorites.includes(item.id) ? 'text-red-600' : 'text-zinc-800'}`}><Heart size={20} fill={profile.favorites.includes(item.id) ? 'currentColor' : 'none'} /></button>
                </div>
                <h4 className="font-black text-3xl italic uppercase tracking-tighter leading-tight">{item.title}</h4>
                <p className="text-sm text-zinc-500 font-medium line-clamp-3 leading-relaxed">{item.desc}</p>
             </div>
             <button onClick={() => window.open(item.url, '_blank')} className="w-full py-6 bg-black border border-zinc-800 hover:border-red-600 rounded-[2rem] font-black uppercase text-[10px] tracking-widest transition-all">ABRIR MATERIAL</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function StartHere({ setView }: any) {
  return (
    <div className="max-w-4xl mx-auto space-y-12 text-center py-10">
      <h2 className="text-6xl font-black italic uppercase tracking-tighter">Comece Aqui</h2>
      <div className="grid gap-6">
        <div onClick={() => setView(AppView.AI_CONSULT)} className="p-10 rounded-[3rem] border border-zinc-800 bg-zinc-900/20 flex items-center gap-8 cursor-pointer hover:border-red-600">
          <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center text-2xl font-black shrink-0">1</div>
          <p className="text-xl font-black italic uppercase text-left">Gere sua estratégia com o Mentor IA</p>
        </div>
        <div onClick={() => setView(AppView.CREATION)} className="p-10 rounded-[3rem] border border-zinc-800 bg-zinc-900/20 flex items-center gap-8 cursor-pointer hover:border-red-600">
          <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center text-2xl font-black shrink-0">2</div>
          <p className="text-xl font-black italic uppercase text-left">Crie seu primeiro Ativo Digital</p>
        </div>
      </div>
    </div>
  );
}

function Execution({ tasks, toggleTask }: any) {
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <h2 className="text-6xl font-black italic uppercase tracking-tighter">Missões</h2>
      <div className="space-y-4">
        {tasks.map((t: any) => (
          <div key={t.id} onClick={() => toggleTask(t.id)} className={`p-8 rounded-[2.5rem] border flex items-center gap-6 cursor-pointer ${t.completed ? 'opacity-40 grayscale' : 'border-red-600/20'}`}>
            <div className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center ${t.completed ? 'bg-green-600 border-green-600' : 'border-zinc-800'}`}>{t.completed && <CheckCircle2 size={24} />}</div>
            <div>
               <p className={`font-black italic uppercase tracking-tighter ${t.completed ? 'line-through' : ''}`}>{t.title}</p>
               <p className="text-xs text-zinc-600">{t.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Results({ profile, results, setResults }: any) {
  const [attempted, setAttempted] = useState('');
  const addResult = () => {
    if(!attempted) return;
    const res: ResultEntry = { id: Math.random().toString(36).substr(2, 9), memberName: profile.name, attempted, worked: '', failed: '', timestamp: new Date() };
    const updated = [res, ...results];
    setResults(updated);
    setAttempted('');
    localStorage.setItem('k_v15_results', JSON.stringify(updated));
  };
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <h2 className="text-6xl font-black italic uppercase tracking-tighter text-center">Bunker</h2>
      <div className="premium-card p-10 rounded-[3rem] space-y-6">
        <input placeholder="O que você tentou hoje?" className="w-full bg-black border border-zinc-800 p-8 rounded-[2rem] text-xl font-black italic outline-none" value={attempted} onChange={e => setAttempted(e.target.value)} />
        <button onClick={addResult} className="w-full py-8 bg-white text-black rounded-[2rem] font-black uppercase text-sm tracking-[0.5em] btn-primary">Reportar Performance</button>
      </div>
      <div className="space-y-4">
        {results.map((r: any) => (
          <div key={r.id} className="premium-card p-8 rounded-[2.5rem] flex justify-between items-center">
             <div>
                <p className="text-xl font-black italic uppercase tracking-tighter">{r.attempted}</p>
                <p className="text-[10px] text-zinc-700 font-black uppercase">{new Date(r.timestamp).toLocaleString()}</p>
             </div>
             <span className="text-red-600 font-black uppercase text-xs tracking-widest">{r.memberName}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SalesHub() {
  return (
    <div className="max-w-4xl mx-auto space-y-12 text-center py-20">
      <h2 className="text-6xl font-black italic uppercase tracking-tighter">Vendas Hub</h2>
      <p className="text-zinc-500 font-black uppercase tracking-widest opacity-40">Módulo de Scripts em Sincronização.</p>
    </div>
  );
}

function ProfileView({ profile, tasks }: any) {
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

function AdminPanel({ library, setLibrary, tasks, setTasks }: any) {
  const [newAsset, setNewAsset] = useState<Partial<LibraryItem>>({ title: '', desc: '', url: '', category: 'Cursos Profissionais', type: 'CURSO', active: true });
  const addAsset = () => {
    if(!newAsset.title) return;
    const item: LibraryItem = { ...newAsset as LibraryItem, id: Date.now().toString() };
    setLibrary([item, ...library]);
    setNewAsset({ title: '', desc: '', url: '', category: 'Cursos Profissionais', type: 'CURSO', active: true });
    alert('Material implantado!');
  };
  return (
    <div className="max-w-4xl mx-auto space-y-16">
       <h2 className="text-7xl font-black italic uppercase tracking-tighter">Comando</h2>
       <div className="premium-card p-12 rounded-[4rem] space-y-8">
          <h4 className="text-xs font-black uppercase tracking-[0.5em] text-red-600">Add Arsenal Asset</h4>
          <div className="space-y-4">
             <input placeholder="Título" className="w-full bg-black border border-zinc-800 p-6 rounded-3xl outline-none font-bold" value={newAsset.title} onChange={e=>setNewAsset({...newAsset, title: e.target.value})} />
             <input placeholder="URL" className="w-full bg-black border border-zinc-800 p-6 rounded-3xl outline-none" value={newAsset.url} onChange={e=>setNewAsset({...newAsset, url: e.target.value})} />
             <button onClick={addAsset} className="w-full py-8 bg-white text-black font-black uppercase text-sm tracking-[0.4em] rounded-[2rem]">Adicionar ao Arsenal</button>
          </div>
       </div>
    </div>
  );
}

// --- Atomic UI Helper Components ---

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
    <div className="bg-zinc-900/50 p-6 rounded-[2rem] border border-[var(--border-color)] flex items-center gap-6 shadow-xl premium-card min-w-[160px] group transition-all">
       <div className={`p-3.5 bg-black rounded-2xl border border-zinc-800 shadow-inner group-hover:scale-110 transition-transform ${color}`}><Icon size={26} strokeWidth={2.5} /></div>
       <div>
          <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest italic">{label}</p>
          <p className={`text-2xl font-black italic tracking-tighter leading-none tabular-nums ${color}`}>{value}</p>
       </div>
    </div>
  );
}

function StatusStep({ label, icon: Icon, done }: any) {
  return (
    <div className={`p-8 rounded-[2rem] border transition-all flex flex-col items-center gap-4 ${done ? 'bg-green-600/5 border-green-600/20 text-green-500' : 'bg-black border-zinc-800 text-zinc-700'}`}>
       <div className={`p-4 rounded-2xl ${done ? 'bg-green-600 text-white shadow-lg' : 'bg-zinc-900'}`}><Icon size={24} /></div>
       <span className="text-[10px] font-black uppercase tracking-widest leading-none">{label}</span>
       <div className={`text-[8px] font-black uppercase px-4 py-1.5 rounded-full ${done ? 'bg-green-600/10' : 'bg-zinc-900'}`}>{done ? 'OK' : '...' }</div>
    </div>
  );
}

function IntroAnimation() {
  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center overflow-hidden">
      <div className="relative flex flex-col items-center animate-in zoom-in duration-1000">
        <div className="text-[200px] md:text-[320px] font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-zinc-100 via-zinc-400 to-zinc-100 intro-logo" style={{ filter: 'drop-shadow(0 0 100px rgba(220,38,38,0.5))' }}>K</div>
        <div className="absolute inset-0 flex items-center justify-center scale-150 blur-[130px] opacity-30 bg-red-600 rounded-full animate-pulse" />
      </div>
      <div className="mt-12 text-center space-y-4 opacity-0 animate-[fade-in_1s_ease-in_2.2s_forwards]">
        <h1 className="text-4xl md:text-6xl font-black tracking-[1em] uppercase text-zinc-200 italic">KADES</h1>
        <p className="text-red-600 text-[12px] md:text-sm font-black tracking-[1.5em] uppercase">SISTEMA ATIVO</p>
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
