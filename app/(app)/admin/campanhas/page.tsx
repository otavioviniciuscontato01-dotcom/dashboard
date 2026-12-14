import { requireAdmin } from '@/lib/auth'
import { Form, Submit } from '@/components/Form'
import { Filters, Empty } from '@/components/ui'
import { addCampaign, addMetric } from '@/lib/actions'
import { fromDate, period, sum, brl, num, pct, today } from '@/lib/metrics'

export const dynamic = 'force-dynamic'

export default async function Campaigns({ searchParams }: { searchParams: { c?: string; p?: string } }) {
  const { supabase } = await requireAdmin(); const p = period(searchParams.p), c = searchParams.c, from = fromDate(p)
  const f = (q: any) => (c ? q.eq('client_id', c) : q)
  const [{ data: clients }, { data: camps }, { data: m }] = await Promise.all([supabase.from('clients').select('id, company').order('company'),
    f(supabase.from('campaigns').select('*, clients(company)').order('created_at', { ascending: false })), f(supabase.from('campaign_metrics').select('*').gte('date', from))])
  return (<><div className="head"><h1>Campanhas</h1><span className="pill off">Google Ads: não conectado. Métricas lançadas manualmente.</span></div>
    <Filters clients={clients ?? []} c={c} p={p} />
    <div className="panel scroll"><table className="tbl"><thead><tr><th>Campanha</th><th>Cliente</th><th className="n">Investimento</th><th className="n">Impressões</th><th className="n">Cliques</th><th className="n">CPC</th><th className="n">CTR</th><th className="n">Conv.</th><th className="n">Custo/conv.</th><th className="n">Leads</th></tr></thead><tbody>
      {(camps ?? []).map((k: any) => { const x = (m ?? []).filter((y) => y.campaign_id === k.id); const s = sum(x, 'spend'), cl = sum(x, 'clicks'), im = sum(x, 'impressions'), cv = sum(x, 'conversions')
        return (<tr key={k.id}><td><b>{k.name}</b> <span className="pill">{k.status}</span></td><td>{k.clients?.company}</td><td className="n">{x.length ? brl(s) : 'Sem dados'}</td><td className="n">{num(im)}</td><td className="n">{num(cl)}</td>
          <td className="n">{cl ? brl(s / cl) : 'Sem dados'}</td><td className="n">{im ? pct((cl / im) * 100) : 'Sem dados'}</td><td className="n">{num(cv)}</td><td className="n">{cv ? brl(s / cv) : 'Sem dados'}</td><td className="n">{num(sum(x, 'leads'))}</td></tr>) })}</tbody></table>
      {!camps?.length && <Empty>Nenhuma campanha cadastrada.</Empty>}</div>
    <div className="grid g2e" style={{ marginTop: 14 }}>
      <div className="panel"><h2>Nova campanha</h2><Form action={addCampaign}><div className="fg"><label>Cliente<select name="client_id" required>{(clients ?? []).map((x) => <option key={x.id} value={x.id}>{x.company}</option>)}</select></label><label>Nome<input name="name" required /></label></div><Submit>Criar campanha</Submit></Form></div>
      <div className="panel"><h2>Lançar métricas do dia</h2><Form action={addMetric}><div className="fg"><label className="wide">Campanha<select name="campaign_id" required>{(camps ?? []).map((k: any) => <option key={k.id} value={k.id}>{k.clients?.company} · {k.name}</option>)}</select></label>
        <label>Data<input type="date" name="date" defaultValue={today()} max={today()} /></label><label>Investimento (R$)<input name="spend" inputMode="decimal" /></label><label>Impressões<input name="impressions" type="number" min="0" /></label><label>Cliques<input name="clicks" type="number" min="0" /></label><label>Conversões<input name="conversions" type="number" min="0" /></label><label>Leads<input name="leads" type="number" min="0" /></label></div><Submit>Salvar métricas</Submit></Form></div></div></>)
}
