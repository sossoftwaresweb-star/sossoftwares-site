'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabase'

function Icon({ name, className = 'h-5 w-5' }) {
    const paths = {
        home: 'M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10.5Z',
        card: 'M3 5h18v14H3zM3 9h18M7 15h3',
        file: 'M14 2H6a2 2 0 0 0-2 2v16h16V8zM14 2v6h6M8 13h8M8 17h5',
        support: 'M4 13a8 8 0 0 1 16 0M4 13v5h4v-6H4M20 13v5h-4v-6h4M8 21h8',
        bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
        external: 'M14 3h7v7M10 14 21 3M21 14v7H3V3h7',
        close: 'M18 6 6 18M6 6l12 12',
        check: 'm5 12 4 4L19 6',
        clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v5l3 2',
        user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10',
    }
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d={paths[name]} /></svg>
}

function Modal({ modal, onClose }) {
    if (!modal) return null
    return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm" onMouseDown={onClose}><div className="w-full max-w-xl rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#101827]" onMouseDown={(e) => e.stopPropagation()}><div className="flex items-start justify-between border-b border-slate-200 p-6 dark:border-white/10"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-600">Portal do cliente</p><h2 className="mt-1 text-xl font-black">{modal.title}</h2><p className="mt-1 text-sm text-slate-500">{modal.description}</p></div><button onClick={onClose} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"><Icon name="close" /></button></div><div className="p-6">{modal.content || <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-7 text-center dark:border-white/15 dark:bg-white/[0.03]"><p className="font-bold">Conteúdo em preparação</p><p className="mt-2 text-sm leading-6 text-slate-500">Esta ação está representada por um modal nesta primeira versão. Depois ela pode ser conectada à página e à função real.</p></div>}</div></div></div>
}

export default function Portal() {
    const router = useRouter()
    const [cliente, setCliente] = useState(null)
    const [pagamentos, setPagamentos] = useState([])
    const [loading, setLoading] = useState(true)
    const [erro, setErro] = useState('')
    const [modal, setModal] = useState(null)

    const carregarDados = useCallback(async () => {
        setLoading(true)
        setErro('')
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) { router.replace('/login'); return }

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { router.replace('/login'); return }

        const { data: clienteData, error: clienteError } = await supabase.from('perfis').select('*').eq('id', user.id).single()
        if (clienteError) { console.error(clienteError); setErro('Não foi possível carregar seus dados.'); setLoading(false); return }
        setCliente(clienteData)

        const { data: pagamentosData, error: pagamentosError } = await supabase.from('pagamentos').select('*').eq('cliente_id', clienteData.id)
        if (pagamentosError) { console.error(pagamentosError); setErro('Não foi possível carregar os pagamentos.'); setLoading(false); return }
        setPagamentos(pagamentosData ?? [])
        setLoading(false)
    }, [router])

    useEffect(() => { void carregarDados() }, [carregarDados])

    const pagamentoAtual = useMemo(() => pagamentos.find((p) => String(p.status).toLowerCase() !== 'pago') || pagamentos[0], [pagamentos])
    const primeiroNome = cliente?.nome?.split(' ')?.[0] || 'cliente'

    const abrir = (title, description, content) => setModal({ title, description, content })

    if (loading) return <main className="grid min-h-screen place-items-center bg-[#f4f7fb] dark:bg-[#090f1c]"><div className="text-center"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-950 dark:border-white/10 dark:border-t-white" /><p className="mt-4 text-sm font-semibold text-slate-500">Carregando seu portal...</p></div></main>

    return (
        <main className="min-h-screen bg-[#f4f7fb] text-slate-900 dark:bg-[#090f1c] dark:text-white">
            <header className="border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#0d1423]/90"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-xs font-black text-white dark:bg-white dark:text-slate-950">SOS</div><div><p className="font-black">SOS Softwares</p><p className="text-[11px] text-slate-500">Portal do cliente</p></div></div><div className="flex items-center gap-2"><button onClick={() => abrir('Notificações', 'Atualizações da sua conta')} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 dark:border-white/10"><Icon name="bell" className="h-4 w-4" /></button><button onClick={() => abrir('Minha conta', 'Dados cadastrais e preferências')} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold dark:border-white/10"><Icon name="user" className="h-4 w-4" /><span className="hidden sm:inline">{primeiroNome}</span></button></div></div></header>

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                {erro && <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">{erro}</div>}
                <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-7 text-white shadow-2xl shadow-slate-950/10 sm:p-9 lg:p-10 dark:bg-[#111c30]"><div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" /><div className="relative grid gap-8 lg:grid-cols-[1.45fr_.7fr] lg:items-end"><div><p className="text-sm font-semibold text-sky-300">Olá, {primeiroNome}.</p><h1 className="mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Sua operação com a SOS Softwares, em um só lugar.</h1><p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">Acompanhe seu plano, pagamentos, documentos, solicitações e informações importantes sobre a sua solução.</p></div><div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur"><p className="text-xs font-bold uppercase tracking-[.18em] text-slate-400">Status do serviço</p><div className="mt-3 flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /><p className="font-bold">Ativo e operacional</p></div><p className="mt-2 text-xs text-slate-400">Sua conta está funcionando normalmente.</p></div></div></section>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1728]"><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/10"><Icon name="card" /></span><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Conta ativa</span></div><p className="mt-5 text-sm text-slate-500">Plano atual</p><p className="mt-1 text-xl font-black">{cliente?.plano || 'Plano SOS Softwares'}</p></div>
                    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1728]"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10"><Icon name="clock" /></span><p className="mt-5 text-sm text-slate-500">Próximo vencimento</p><p className="mt-1 text-xl font-black">{pagamentoAtual?.vencimento || pagamentoAtual?.data_vencimento || 'A definir'}</p></div>
                    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1728]"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"><Icon name="support" /></span><p className="mt-5 text-sm text-slate-500">Atendimento</p><p className="mt-1 text-xl font-black">Suporte SOS</p><button onClick={() => abrir('Abrir atendimento', 'Fale com a equipe da SOS Softwares')} className="mt-2 text-xs font-bold text-sky-600">Criar solicitação →</button></div>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
                    <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]"><div className="flex items-center justify-between"><div><h2 className="text-lg font-black">Pagamentos</h2><p className="mt-1 text-sm text-slate-500">Histórico e situação das suas cobranças.</p></div><button onClick={() => abrir('Financeiro completo', 'Todos os pagamentos, faturas e comprovantes')} className="text-sm font-bold text-sky-600">Ver todos</button></div><div className="mt-5 space-y-3">{pagamentos.length === 0 ? <div className="rounded-2xl bg-slate-50 p-6 text-center dark:bg-white/[0.03]"><p className="text-sm font-bold">Nenhum pagamento encontrado.</p><p className="mt-1 text-xs text-slate-500">Quando houver cobranças, elas aparecerão aqui.</p></div> : pagamentos.slice(0, 4).map((p) => { const pago = String(p.status).toLowerCase() === 'pago'; return <button key={p.id} onClick={() => abrir(p.descricao || 'Detalhes do pagamento', 'Visualização simulada da cobrança', <div className="space-y-4"><div className="rounded-2xl bg-slate-50 p-5 dark:bg-white/5"><p className="text-sm text-slate-500">Valor</p><p className="mt-1 text-2xl font-black">R$ {p.valor}</p><p className="mt-3 text-sm"><b>Status:</b> {p.status}</p></div><button className="w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Visualizar cobrança</button></div>)} className="flex w-full items-center gap-4 rounded-2xl border border-slate-100 p-4 text-left transition hover:border-slate-300 dark:border-white/5 dark:hover:border-white/15"><span className={`grid h-10 w-10 place-items-center rounded-xl ${pago ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' : 'bg-amber-50 text-amber-600 dark:bg-amber-500/10'}`}><Icon name={pago ? 'check' : 'clock'} /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{p.descricao}</p><p className="mt-1 text-xs text-slate-500">R$ {p.valor}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${pago ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'}`}>{p.status}</span></button> })}</div></section>

                    <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]"><h2 className="text-lg font-black">Acessos rápidos</h2><p className="mt-1 text-sm text-slate-500">Tudo que você pode precisar.</p><div className="mt-5 space-y-3">{[['Documentos e contratos', 'file', 'Notas, contratos e documentos da conta'], ['Central de suporte', 'support', 'Chamados, dúvidas e solicitações'], ['Minha solução', 'home', 'Informações e acessos do seu sistema'], ['Dados da empresa', 'user', 'Cadastro e responsáveis pela conta']].map(([title, icon, desc]) => <button key={title} onClick={() => abrir(title, desc)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 p-4 text-left transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/5 dark:hover:border-white/15 dark:hover:bg-white/[0.03]"><span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"><Icon name={icon} /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{title}</p><p className="mt-1 truncate text-xs text-slate-500">{desc}</p></div><Icon name="external" className="h-4 w-4 text-slate-400" /></button>)}</div></section>
                </div>

                <section className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#0f1728]"><div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-sky-600">Precisa de alguma coisa?</p><h2 className="mt-2 text-xl font-black">Nossa equipe está disponível para ajudar.</h2><p className="mt-2 text-sm text-slate-500">Abra uma solicitação para suporte, alteração contratual, financeiro ou evolução da sua solução.</p></div><button onClick={() => abrir('Nova solicitação', 'Escolha o assunto e descreva o que precisa')} className="shrink-0 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Falar com a SOS</button></div></section>
            </div>
            <Modal modal={modal} onClose={() => setModal(null)} />
        </main>
    )
}