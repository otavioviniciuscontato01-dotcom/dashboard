// Ponto de entrada da futura integração com a API do Google Ads.
// Plano: um job agendado (Supabase Edge Function ou rota /api/cron) chama syncCampaignMetrics()
// com o service role, lê o relatório de campanhas por dia e faz upsert em campaign_metrics
// com source='google_ads_api', casando campaigns.external_id com o ID da campanha no Google Ads.
// Credenciais necessárias (variáveis de ambiente, só no servidor): GOOGLE_ADS_DEVELOPER_TOKEN,
// GOOGLE_ADS_CLIENT_ID, GOOGLE_ADS_CLIENT_SECRET, GOOGLE_ADS_REFRESH_TOKEN, GOOGLE_ADS_CUSTOMER_ID.
export type DailyCampaignMetric = { externalCampaignId: string; date: string; spend: number; impressions: number; clicks: number; conversions: number; leads: number }
export async function syncCampaignMetrics(_from: string, _to: string): Promise<DailyCampaignMetric[]> {
  throw new Error('Integração com o Google Ads ainda não implementada.')
}
