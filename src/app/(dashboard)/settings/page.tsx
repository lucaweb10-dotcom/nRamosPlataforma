import Card from "../../../components/ui/Card";

export default function SettingsPage() {
  return (
    <section className="space-y-8 animate-in fade-in duration-1000 pb-20">
      <header>
        <h1 className="text-4xl font-black tracking-tighter text-text-primary">Configurações</h1>
        <p className="text-sm font-medium text-text-secondary/40">Gerencie seu perfil e acessos</p>
      </header>

      <Card className="max-w-2xl bg-white/[0.02] border-white/5">
        <h3 className="text-lg font-bold text-white mb-4">Perfil</h3>
        <p className="text-sm text-text-secondary mb-8">Esta seção será integrada à API em breve para alteração de avatar e nome.</p>
        
        <div className="space-y-4 opacity-50 pointer-events-none">
          <div>
             <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary/60 mb-2">Nome Completo</label>
             <input type="text" className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white" value="Usuário" readOnly />
          </div>
          <div>
             <label className="block text-xs font-bold uppercase tracking-widest text-text-secondary/60 mb-2">E-mail</label>
             <input type="text" className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white" value="email@empresa.com" readOnly />
          </div>
        </div>
      </Card>
    </section>
  );
}
