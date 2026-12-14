# Tráfego Desk

CRM único (Next.js 14 + Supabase): área do **Administrador** e área do **Cliente**, com o mesmo login. Projeto limpo: **nenhum dado de demonstração**. Tudo começa vazio e mostra "Sem dados" até haver registros reais.

## Passo a passo
1. **Supabase:** crie um projeto. No SQL Editor rode, em ordem, `supabase/schema.sql` e `supabase/002_notifications_updates.sql`.
2. **Primeiro admin:** em Authentication → Users crie seu usuário e rode:
   `insert into profiles(id,role,full_name) values ('UUID-DO-USUARIO','admin','Seu nome');`
3. **Variáveis:** `cp .env.example .env.local` e preencha (as chaves de API ficam em Project Settings → API).
4. **Chaves de push:** `npx web-push generate-vapid-keys` → preencha `NEXT_PUBLIC_VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY`.
5. **Deploy** (Vercel recomendado) com as mesmas variáveis. Push exige HTTPS (a Vercel já fornece).
6. **Agendador (obrigatório para lembretes e rotina das 21:00):** edite `supabase/cron.sql` (domínio e `CRON_SECRET`) e rode no SQL Editor. Ele chama `/api/cron/tick` a cada minuto. Alternativa: um serviço de cron externo (ex.: cron-job.org) chamando a mesma URL com o cabeçalho `Authorization: Bearer SEU_CRON_SECRET`.
7. Em **Clientes**, cadastre a JM Climatização (e-mail = login + senha provisória). Em **Lembretes**, crie os horários (há um botão com os 5 sugeridos).

## O que roda no servidor
- `/api/cron/tick` (protegida por `CRON_SECRET`), fuso America/Recife, idempotente:
  - dispara cada lembrete ativo uma vez por dia (tolerância de 30 min após o horário);
  - às 21:00 executa a atualização diária **uma vez por dia**: confere o que foi registrado no dia, notifica os clientes com dados e envia o resumo ao admin. Só então grava a "Última atualização" exibida no topo. Se falhar, grava erro (visível em Configurações) e **não** mostra como concluída.
- Os indicadores são calculados na hora a partir dos registros; a rotina das 21:00 não cria nem altera números.

## Notificações
- Central em `/notificacoes` (lidas/não lidas, categoria, data, link, marcar como lida). Admin e cliente têm caixas separadas (RLS: cada usuário só lê as próprias).
- Push real via Web Push (Service Worker `public/sw.js` + VAPID). Tocar na notificação abre `/ir/<id>`, que marca como lida e leva ao conteúdo.
- **iPhone:** exige iOS 16.4+ e o app instalado na Tela de Início (Safari → Compartilhar → Adicionar à Tela de Início); depois abrir pelo ícone e ativar em Notificações. A tela já orienta o usuário.

## Segurança
RLS no Postgres (ver SQL). Cliente só acessa os próprios resultados, atualizações marcadas como visíveis, atividades marcadas como visíveis, notificações próprias e cliques/impressões (nunca investimento, observações internas ou outros clientes). Páginas, ações e CSV também validam o perfil no servidor. Sem cadastro público.

## Google Ads
Não conectado; nada é simulado. Métricas de campanha são lançadas manualmente. Estrutura pronta em `lib/google-ads.ts`, `campaigns.external_id` e `campaign_metrics.source`.
