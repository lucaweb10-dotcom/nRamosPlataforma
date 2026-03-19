import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Card from "../ui/Card";

export default function DashboardQuickAction() {
  return (
    <Card className="h-full flex flex-col justify-center items-center text-center p-8 bg-gradient-to-br from-brand-primary to-brand-primary/80 border-none shadow-2xl shadow-brand-primary/30 group hover:scale-[1.02] transition-all cursor-pointer">
      <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center text-white mb-6 group-hover:rotate-12 transition-transform">
         <ArrowUpRight size={32} />
      </div>
      <h3 className="text-2xl font-black text-white tracking-tighter mb-2">Novo Negócio?</h3>
      <p className="text-white/60 text-xs mb-8 font-medium">Lançar uma venda agora para subir no ranking de elite.</p>
      <Link href="/sales" className="block w-full py-4 bg-white text-brand-primary rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl hover:bg-white/90 active:scale-95 transition-all">
        Lançar Agora
      </Link>
    </Card>
  );
}
