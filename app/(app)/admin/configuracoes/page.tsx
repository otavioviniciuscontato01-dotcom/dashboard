import { requireAdmin } from '@/lib/auth'
export default async function Settings() {
  const { user, profile, supabase } = await requireAdmin()
  const { data: runs } = await supabase.from('job_runs').select('*').order('started_at', { ascending: false }).limit(5)
  return (<><div className="head"><h1>Configurações</h1></div><div className="grid g2e">
    <div className="panel"><h2>Minha conta</h2><p style={{ margin: 0 }}>{profile.full_name}<br /><span className="empty">{user.email} · administrador</span></p></div>
    <div className="panel"><h2>Integração Google Ads</h2><p><span className="pill off">Não conectada</span></p><p className="empty">A tabela <code>campaign_metrics</code> já tem a coluna <code>source</code> (<code>manual</code> ou <code>google_ads_api</code>) e <code>campaigns.external_id</code> guarda o ID da campanha no Google Ads. Veja <code>lib/google-ads.ts</code> para o ponto de entrada da integração. Enquanto não estiver conectada, nenhum dado de campanha é gerado automaticamente.</p></div>
    <div className="panel"><h2>Rotina das 21:00</h2>{runs?.length ? runs.map((r: any) => <p key={r.id} style={{ margin: '0 0 6px' }}>{r.run_date.split('-').reverse().join('/')} · <span className={'pill ' + (r.status === 'ok' ? '' : 'off')}>{r.status === 'ok' ? 'Concluída' : r.status === 'running' ? 'Em execução' : 'Erro'}</span></p>) : <p className="empty">Nenhuma execução ainda. Configure o agendador (supabase/cron.sql) e a variável CRON_SECRET.</p>}</div></div></>)
}
