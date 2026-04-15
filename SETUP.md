# Setup — Society Stats Hub

## 1. Instalar dependências

```bash
npm install
```

## 2. Configurar variáveis de ambiente

```bash
cp .env.local.example .env.local
```

Preencha com os valores do seu projeto Supabase:
- `NEXT_PUBLIC_SUPABASE_URL` → Settings → API → Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Settings → API → anon/public key

## 3. Executar a migration

No Supabase, vá em **SQL Editor** e execute o conteúdo de:

```
supabase/migrations/001_schema_inicial.sql
```

Isso cria todas as tabelas, RLS, a função `importar_partida` e o seed com o time e elenco.

## 4. Criar o usuário admin

No Supabase: **Authentication → Users → Add user**.

Após criar, execute no SQL Editor:

```sql
insert into perfis_admin (id, time_id, nome)
values (
  '12afc329-2009-40bf-aab3-d929b408c285',
  '00000000-0000-0000-0000-000000000001',
  'Gabriel Pereira'
);
```

## 5. Rodar localmente

```bash
npm run dev
```

Acesse:
- Hub público: http://localhost:3000
- Admin: http://localhost:3000/admin (redireciona para login)

## 6. Fluxo de importação

1. Acesse `/admin/importar`
2. Cole o JSON no campo de texto (use `exemplos/partida-001-importacao.json` como referência)
3. Clique em **Validar e visualizar preview**
4. Revise os dados
5. Clique em **Confirmar importação**

O `jogadorId` nos eventos/estatísticas usa o **slug** do jogador.
Os slugs disponíveis estão em `/admin/elenco`.

## Slugs do elenco atual

```
lando, marrom, ferran, murilo, pelacini, alonso,
chris, sandro, jamal, campos, paqueta, goes,
magalhaes, tourinho, samuel, alemao, macario
```
