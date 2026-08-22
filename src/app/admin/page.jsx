'use client'

import { useMemo, useState } from 'react'

const clientesMock = [
    { id: 1, empresa: 'Almeida Advocacia', plano: 'Profissional', valor: 349, vencimento: '25/08/2026', status: 'Em dia' },
    { id: 2, empresa: 'Barbearia Imperial', plano: 'Business', valor: 249, vencimento: '28/08/2026', status: 'Em dia' },
    { id: 3, empresa: 'Distribuidora Nova Era', plano: 'Business', valor: 299, vencimento: '20/08/2026', status: 'Pendente' },
]

const agendaMock = [
    { dia: '24', mes: 'AGO', titulo: 'Renovação • Almeida Advocacia', detalhe: 'Plano Profissional · R$ 349,00', tipo: 'Cobrança' },
    { dia: '26', mes: 'AGO', titulo: 'Implantação • SOS Distribuidoras', detalhe: 'Reunião de configuração inicial · 14:30', tipo: 'Implementação' },
    { dia: '28', mes: 'AGO', titulo: 'Renovação • Barbearia Imperial', detalhe: 'Plano Business · R$ 249,00', tipo: 'Cobrança' },
    { dia: '31', mes: 'AGO', titulo: 'Revisão mensal de contratos', detalhe: 'Conferência de clientes, planos e inadimplência', tipo: 'Operação' },
]

const atividadesMock = [
    ['Pagamento confirmado', 'Almeida Advocacia · R$ 349,00', 'há 18 min'],
    ['Novo cliente cadastrado', 'Clínica Horizonte', 'há 2 h'],
    ['Implantação atualizada', 'SOS Jurídico · etapa de domínio', 'há 4 h'],
    ['Cobrança pendente', 'Distribuidora Nova Era', 'ontem'],
]

function Icon({ name, className = 'h-5 w-5' }) {
    const paths = {
        home: 'M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10.5Z',
        users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
        card: 'M3 5h18v14H3zM3 9h18M7 15h3',
        calendar: 'M6 2v4M18 2v4M3 8h18M5 4h14a2 2 0 0 1 2 2v15H3V6a2 2 0 0 1 2-2Z',
        rocket: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2M9 15l-3-3 5.5-5.5C14.5 3.5 20 3 21.5 3c0 1.5-.5 7-3.5 10L12.5 18.5 9 15Zm6-6h.01',
        chart: 'M4 19V9M10 19V5M16 19v-7M22 19H2',
        settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm0-12v2M12 18.5v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M3.5 12h2M18.5 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
        plus: 'M12 5v14M5 12h14',
        bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
        search: 'm21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
        close: 'M18 6 6 18M6 6l12 12',
        arrow: 'M5 12h14M13 6l6 6-6 6',
    }
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            <path d={paths[name]} />
        </svg>
    )
}

function Modal({ modal, onClose, children }) {
    if (!modal) return null
    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm" onMouseDown={onClose}>
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#101827]" onMouseDown={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-white/10">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-600">SOS Softwares</p>
                        <h2 className="mt-1 text-xl font-bold text-slate-950 dark:text-white">{modal.title}</h2>
                        {modal.description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{modal.description}</p>}
                    </div>
                    <button onClick={onClose} className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-white/10 dark:hover:text-white" aria-label="Fechar modal"><Icon name="close" /></button>
                </div>
                <div className="p-6">{children || modal.content}</div>
            </div>
        </div>
    )
}

export default function AdminPage() {
    const [modal, setModal] = useState(null)
    const [form, setForm] = useState({ nome: '', email: '', senha: '', telefone: '', empresa: '' })
    const [enviando, setEnviando] = useState(false)
    const [mensagem, setMensagem] = useState('')

    const metricas = useMemo(() => [
        { label: 'Receita mensal', value: 'R$ 12.840', detail: '+8,4% no mês', icon: 'chart' },
        { label: 'Clientes ativos', value: '47', detail: '3 novas contas', icon: 'users' },
        { label: 'A receber', value: 'R$ 1.297', detail: '4 cobranças abertas', icon: 'card' },
        { label: 'Implantações', value: '6', detail: '2 nesta semana', icon: 'rocket' },
    ], [])

    async function criarCliente(e) {
        e.preventDefault()
        setEnviando(true)
        setMensagem('')
        try {
            const response = await fetch('/api/admin/criar-cliente', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            })
            const data = await response.json()
            if (!response.ok || !data.success) throw new Error(data?.message || 'Não foi possível criar o cliente.')
            setMensagem('Cliente criado com sucesso.')
            setForm({ nome: '', email: '', senha: '', telefone: '', empresa: '' })
        } catch (error) {
            setMensagem(error.message)
        } finally {
            setEnviando(false)
        }
    }

    const abrirSimulacao = (title, description) => setModal({
        title,
        description,
        content: (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-white/15 dark:bg-white/[0.03]">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Prévia funcional da futura página</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">Neste momento a navegação está simulada em modal. Depois este conteúdo pode virar uma rota independente sem alterar a organização visual da dashboard.</p>
            </div>
        ),
    })

    return (
        <main className="min-h-screen bg-[#f4f7fb] text-slate-900 dark:bg-[#090f1c] dark:text-white">
            <div className="mx-auto flex min-h-screen max-w-[1600px]">
                <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white px-5 py-7 dark:border-white/10 dark:bg-[#0d1423] lg:flex lg:flex-col">
                    <div className="flex items-center gap-3 px-2">
                        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-950 font-black text-white dark:bg-white dark:text-slate-950">SOS</div>
                        <div><p className="font-black tracking-tight">SOS Softwares</p><p className="text-xs text-slate-500">Central administrativa</p></div>
                    </div>
                    <nav className="mt-10 space-y-1">
                        {[
                            ['Visão geral', 'home'], ['Clientes', 'users'], ['Financeiro', 'card'], ['Agenda', 'calendar'], ['Implantações', 'rocket'], ['Relatórios', 'chart'],
                        ].map(([label, icon], index) => (
                            <button key={label} onClick={() => index === 0 ? null : abrirSimulacao(label, `Gestão de ${label.toLowerCase()}`)} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${index === 0 ? 'bg-slate-950 text-white shadow-lg shadow-slate-950/10 dark:bg-white dark:text-slate-950' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'}`}>
                                <Icon name={icon} className="h-[18px] w-[18px]" />{label}
                            </button>
                        ))}
                    </nav>
                    <div className="mt-auto rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Operação</p>
                        <p className="mt-2 text-sm font-semibold">Tudo sob controle</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">4 cobranças e 2 implantações merecem atenção nos próximos dias.</p>
                    </div>
                    <button onClick={() => abrirSimulacao('Configurações', 'Preferências administrativas e da empresa')} className="mt-3 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"><Icon name="settings" />Configurações</button>
                </aside>

                <section className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 xl:p-10">
                    <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div><p className="text-sm font-semibold text-sky-600">Painel administrativo</p><h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Visão geral da operação</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Financeiro, clientes, agenda e implantações em um único lugar.</p></div>
                        <div className="flex items-center gap-2">
                            <button className="grid h-11 w-11 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300"><Icon name="bell" /></button>
                            <button onClick={() => setModal({ title: 'Novo cliente', description: 'Cadastre o acesso inicial do cliente.' })} className="flex h-11 items-center gap-2 rounded-2xl bg-slate-950 px-4 text-sm font-bold text-white shadow-lg shadow-slate-950/15 transition hover:-translate-y-0.5 dark:bg-white dark:text-slate-950"><Icon name="plus" className="h-4 w-4" />Novo cliente</button>
                        </div>
                    </header>

                    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {metricas.map((item) => <div key={item.label} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1728]"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{item.label}</p><p className="mt-3 text-3xl font-black tracking-tight">{item.value}</p></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200"><Icon name={item.icon} /></span></div><p className="mt-4 text-xs font-semibold text-emerald-600">{item.detail}</p></div>)}
                    </div>

                    <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_.85fr]">
                        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]">
                            <div className="flex items-center justify-between"><div><h2 className="text-lg font-black">Agenda operacional</h2><p className="mt-1 text-sm text-slate-500">Renovações, implantações e compromissos importantes.</p></div><button onClick={() => abrirSimulacao('Agenda completa', 'Calendário da operação')} className="text-sm font-bold text-sky-600">Ver agenda</button></div>
                            <div className="mt-5 space-y-3">
                                {agendaMock.map((item) => <button key={item.titulo} onClick={() => setModal({ title: item.titulo, description: item.tipo, content: <div className="space-y-4"><div className="rounded-2xl bg-slate-50 p-5 dark:bg-white/5"><p className="text-sm text-slate-500">Detalhes do compromisso</p><p className="mt-2 font-semibold">{item.detalhe}</p></div><button className="w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Editar compromisso</button></div> })} className="flex w-full items-center gap-4 rounded-2xl border border-slate-100 p-3 text-left transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/5 dark:hover:border-white/15 dark:hover:bg-white/[0.03]"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-slate-950 text-center text-white dark:bg-white dark:text-slate-950"><span><b className="block text-lg leading-4">{item.dia}</b><small className="text-[10px] font-bold">{item.mes}</small></span></div><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="truncate text-sm font-bold">{item.titulo}</p><span className="hidden rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500 sm:inline dark:bg-white/10">{item.tipo}</span></div><p className="mt-1 truncate text-xs text-slate-500">{item.detalhe}</p></div><Icon name="arrow" className="h-4 w-4 text-slate-400" /></button>)}
                            </div>
                        </section>

                        <section className="rounded-[1.75rem] bg-slate-950 p-6 text-white shadow-xl dark:bg-[#162033]">
                            <p className="text-xs font-bold uppercase tracking-[.2em] text-sky-300">Previsão mensal</p><p className="mt-3 text-4xl font-black">R$ 14.137</p><p className="mt-2 text-sm text-slate-400">Receita recorrente prevista para o fechamento de agosto.</p>
                            <div className="mt-8 space-y-4 border-t border-white/10 pt-5"><div className="flex justify-between text-sm"><span className="text-slate-400">Recebido</span><b>R$ 12.840</b></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[91%] rounded-full bg-white" /></div><div className="flex justify-between text-sm"><span className="text-slate-400">Pendente</span><b>R$ 1.297</b></div></div>
                            <button onClick={() => abrirSimulacao('Financeiro', 'Cobranças, recebimentos e recorrência')} className="mt-8 w-full rounded-2xl bg-white px-4 py-3 text-sm font-black text-slate-950">Abrir financeiro</button>
                        </section>
                    </div>

                    <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_1fr]">
                        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-black">Clientes e cobranças</h2><p className="mt-1 text-sm text-slate-500">Acompanhe vencimentos e situação financeira.</p></div><div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-slate-500 dark:bg-white/5"><Icon name="search" className="h-4 w-4" /><span className="text-xs">Buscar cliente</span></div></div>
                            <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="text-xs uppercase tracking-wider text-slate-400"><tr><th className="pb-3 font-semibold">Cliente</th><th className="pb-3 font-semibold">Plano</th><th className="pb-3 font-semibold">Mensalidade</th><th className="pb-3 font-semibold">Vencimento</th><th className="pb-3 font-semibold">Status</th></tr></thead><tbody>{clientesMock.map((c) => <tr key={c.id} onClick={() => abrirSimulacao(c.empresa, 'Ficha completa do cliente')} className="cursor-pointer border-t border-slate-100 transition hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/[0.03]"><td className="py-4 font-bold">{c.empresa}</td><td className="py-4 text-slate-500">{c.plano}</td><td className="py-4">R$ {c.valor.toFixed(2).replace('.', ',')}</td><td className="py-4 text-slate-500">{c.vencimento}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${c.status === 'Em dia' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'}`}>{c.status}</span></td></tr>)}</tbody></table></div>
                        </section>

                        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]"><h2 className="text-lg font-black">Atividade recente</h2><p className="mt-1 text-sm text-slate-500">Últimos eventos da operação.</p><div className="mt-5 space-y-5">{atividadesMock.map(([titulo, detalhe, tempo]) => <div key={titulo + detalhe} className="flex gap-3"><span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" /><div className="min-w-0 flex-1"><p className="text-sm font-bold">{titulo}</p><p className="mt-1 text-xs text-slate-500">{detalhe}</p></div><span className="text-[11px] text-slate-400">{tempo}</span></div>)}</div></section>
                    </div>
                </section>
            </div>

            <Modal modal={modal} onClose={() => { setModal(null); setMensagem('') }}>
                {modal?.title === 'Novo cliente' ? (
                    <form onSubmit={criarCliente} className="grid gap-4 sm:grid-cols-2">
                        {[['nome', 'Nome'], ['empresa', 'Empresa'], ['email', 'E-mail'], ['telefone', 'Telefone']].map(([key, label]) => <label key={key} className="space-y-2"><span className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</span><input required={key !== 'telefone'} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-500 dark:border-white/10 dark:bg-white/5" placeholder={label} /></label>)}
                        <label className="space-y-2 sm:col-span-2"><span className="text-xs font-bold uppercase tracking-wider text-slate-500">Senha inicial</span><input required type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-sky-500 dark:border-white/10 dark:bg-white/5" placeholder="Senha temporária" /></label>
                        {mensagem && <p className="sm:col-span-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold dark:bg-white/5">{mensagem}</p>}
                        <div className="flex justify-end gap-3 sm:col-span-2"><button type="button" onClick={() => setModal(null)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold dark:border-white/10">Cancelar</button><button disabled={enviando} type="submit" className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-60 dark:bg-white dark:text-slate-950">{enviando ? 'Criando...' : 'Criar cliente'}</button></div>
                    </form>
                ) : modal?.content}
            </Modal>
        </main>
    )
}