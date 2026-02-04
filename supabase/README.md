# Supabase (TripCheck)

O banco de dados é gerenciado pela **Supabase CLI** com migrations versionadas em `supabase/migrations/`.

## Pré-requisito

- [Supabase CLI](https://supabase.com/docs/guides/cli) instalada (`npm i -g supabase` ou via npx).

## Vincular o projeto

Na raiz do repositório, vincule ao projeto remoto (uma vez):

```bash
supabase link --project-ref ftlulfpacatwzldycojd
```

Será pedida a senha do banco (Database password) do projeto no dashboard Supabase.

## Aplicar migrations (push)

Depois de vincular, aplique todas as migrations pendentes no banco remoto:

```bash
supabase db push
```

## Criar uma nova migration

Para adicionar uma nova alteração de schema ou seed:

```bash
supabase migration new nome-da-migration
```

Isso cria um arquivo em `supabase/migrations/` no formato `YYYYMMDDHHmmss_nome-da-migration.sql`. Edite o arquivo, depois rode `supabase db push` para aplicar.

## Ordem das migrations atuais

1. `20260204100000_schema.sql` – tabelas e RLS
2. `20260204100001_create_trip_from_template.sql` – RPC criar viagem a partir de template
3. `20260204100002_seed_templates.sql` – template "General Travel"
4. `20260204100003_get_my_trips.sql` – RPC listar viagens com progresso
5. `20260204100004_profiles_and_invite.sql` – perfis e convite por email
6. `20260204100005_seed_usa_trip.sql` – template "Viagem para os EUA"

## Realtime

Para checklist em tempo real, ative a replicação da tabela `checklist_items` no Dashboard: **Database → Replication** e habilite para `checklist_items`.
