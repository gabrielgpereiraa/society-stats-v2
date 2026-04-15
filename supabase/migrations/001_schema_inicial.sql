-- ============================================================
-- Migration: 001_schema_inicial.sql
-- ============================================================

create table if not exists times (
  id        uuid primary key default gen_random_uuid(),
  nome      text not null,
  slug      text not null unique,
  criado_em timestamptz not null default now()
);

create table if not exists perfis_admin (
  id        uuid primary key references auth.users(id) on delete cascade,
  time_id   uuid not null references times(id),
  nome      text,
  criado_em timestamptz not null default now()
);

create table if not exists jogadores (
  id         uuid primary key default gen_random_uuid(),
  time_id    uuid not null references times(id),
  slug       text not null,
  nome       text not null,
  apelido    text not null,
  numero     integer not null,
  posicao    text not null check (posicao in ('Goleiro','Defensor','Meio-campo','Atacante')),
  avatar_url text,
  ativo      boolean not null default true,
  criado_em  timestamptz not null default now(),
  unique (time_id, slug)
);

create table if not exists partidas (
  id                uuid primary key default gen_random_uuid(),
  time_id           uuid not null references times(id),
  data              timestamptz not null,
  adversario_nome   text not null,
  adversario_sigla  text not null,
  adversario_escudo text,
  placar_nos        integer not null check (placar_nos >= 0),
  placar_adversario integer not null check (placar_adversario >= 0),
  resultado         text not null check (resultado in ('vitoria','derrota','empate')),
  local             text not null,
  descricao         text,
  youtube_video_id  text,
  importado_em      timestamptz not null default now()
);

create table if not exists eventos_partida (
  id             uuid primary key default gen_random_uuid(),
  partida_id     uuid not null references partidas(id) on delete cascade,
  jogador_id     uuid not null references jogadores(id),
  tipo           text not null check (tipo in (
    'gol','assistencia','gol_contra',
    'penalti_convertido','penalti_perdido','penalti_sofrido',
    'cartao_amarelo','cartao_vermelho'
  )),
  minuto_jogo    integer not null check (minuto_jogo >= 0),
  descricao      text not null,
  lance_video_id text,
  lance_inicio   integer check (lance_inicio >= 0),
  lance_fim      integer check (lance_fim >= 0)
);

create table if not exists estatisticas_partida (
  id                    uuid primary key default gen_random_uuid(),
  partida_id            uuid not null references partidas(id) on delete cascade,
  jogador_id            uuid not null references jogadores(id),
  minutos_jogados       integer not null default 0,
  nota                  numeric(3,1) not null check (nota >= 4.5 and nota <= 9.9),
  gols                  integer not null default 0,
  assistencias          integer not null default 0,
  finalizacoes_no_gol   integer not null default 0,
  finalizacoes_total    integer not null default 0,
  gol_contra            integer not null default 0,
  penalti_convertido    integer not null default 0,
  penalti_perdido       integer not null default 0,
  passes_completos      integer not null default 0,
  passes_total          integer not null default 0,
  cruzamentos_completos integer not null default 0,
  cruzamentos_total     integer not null default 0,
  interceptacoes        integer not null default 0,
  cortes                integer not null default 0,
  desarmes              integer not null default 0,
  bloqueios             integer not null default 0,
  defesas_goleiro       integer not null default 0,
  bolas_ganhas          integer not null default 0,
  bolas_perdidas        integer not null default 0,
  dribles_completos     integer not null default 0,
  dribles_totais        integer not null default 0,
  divididas_ganhas      integer not null default 0,
  divididas_perdidas    integer not null default 0,
  cartoes_amarelos      integer not null default 0,
  cartoes_vermelhos     integer not null default 0,
  faltas_cometidas      integer not null default 0,
  faltas_sofridas       integer not null default 0,
  penalti_cometido      integer not null default 0,
  penalti_sofrido       integer not null default 0,
  unique (partida_id, jogador_id)
);

-- ── RLS ──────────────────────────────────────────────────────

alter table times                enable row level security;
alter table perfis_admin         enable row level security;
alter table jogadores            enable row level security;
alter table partidas             enable row level security;
alter table eventos_partida      enable row level security;
alter table estatisticas_partida enable row level security;

create policy "times_leitura_publica"         on times                for select using (true);
create policy "jogadores_leitura_publica"     on jogadores            for select using (true);
create policy "partidas_leitura_publica"      on partidas             for select using (true);
create policy "eventos_leitura_publica"       on eventos_partida      for select using (true);
create policy "estatisticas_leitura_publica"  on estatisticas_partida for select using (true);

create policy "perfil_admin_proprio" on perfis_admin for select using (id = auth.uid());

create policy "jogadores_escrita_admin" on jogadores for insert
  with check (time_id = (select time_id from perfis_admin where id = auth.uid()));

create policy "partidas_escrita_admin" on partidas for insert
  with check (time_id = (select time_id from perfis_admin where id = auth.uid()));

create policy "eventos_escrita_admin" on eventos_partida for insert
  with check (
    partida_id in (
      select p.id from partidas p
      join perfis_admin pa on pa.time_id = p.time_id
      where pa.id = auth.uid()
    )
  );

create policy "estatisticas_escrita_admin" on estatisticas_partida for insert
  with check (
    partida_id in (
      select p.id from partidas p
      join perfis_admin pa on pa.time_id = p.time_id
      where pa.id = auth.uid()
    )
  );

-- ── Função de importação atômica ─────────────────────────────

create or replace function importar_partida(
  p_time_id             uuid,
  p_data                timestamptz,
  p_adversario_nome     text,
  p_adversario_sigla    text,
  p_adversario_escudo   text,
  p_placar_nos          integer,
  p_placar_adversario   integer,
  p_resultado           text,
  p_local               text,
  p_descricao           text,
  p_youtube_video_id    text,
  p_eventos             jsonb,
  p_estatisticas        jsonb
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_partida_id uuid;
  v_evento     jsonb;
  v_stat       jsonb;
  v_jogador_id uuid;
begin
  if not exists (
    select 1 from perfis_admin where id = auth.uid() and time_id = p_time_id
  ) then
    raise exception 'Acesso negado: usuário não é admin deste time';
  end if;

  insert into partidas (
    time_id, data, adversario_nome, adversario_sigla, adversario_escudo,
    placar_nos, placar_adversario, resultado, local, descricao, youtube_video_id
  ) values (
    p_time_id, p_data, p_adversario_nome, p_adversario_sigla, p_adversario_escudo,
    p_placar_nos, p_placar_adversario, p_resultado, p_local, p_descricao, p_youtube_video_id
  ) returning id into v_partida_id;

  for v_evento in select * from jsonb_array_elements(p_eventos) loop
    select id into v_jogador_id
    from jogadores
    where time_id = p_time_id and slug = (v_evento->>'jogadorId');

    if v_jogador_id is null then
      raise exception 'Jogador não encontrado: %', (v_evento->>'jogadorId');
    end if;

    insert into eventos_partida (
      partida_id, jogador_id, tipo, minuto_jogo, descricao,
      lance_video_id, lance_inicio, lance_fim
    ) values (
      v_partida_id, v_jogador_id,
      (v_evento->>'tipo'),
      (v_evento->>'minutoJogo')::integer,
      (v_evento->>'descricao'),
      (v_evento->'lance'->>'videoId'),
      (v_evento->'lance'->>'startSeconds')::integer,
      (v_evento->'lance'->>'endSeconds')::integer
    );
  end loop;

  for v_stat in select * from jsonb_array_elements(p_estatisticas) loop
    select id into v_jogador_id
    from jogadores
    where time_id = p_time_id and slug = (v_stat->>'jogadorId');

    if v_jogador_id is null then
      raise exception 'Jogador não encontrado nas estatísticas: %', (v_stat->>'jogadorId');
    end if;

    insert into estatisticas_partida (
      partida_id, jogador_id, minutos_jogados, nota,
      gols, assistencias, finalizacoes_no_gol, finalizacoes_total, gol_contra, penalti_convertido, penalti_perdido,
      passes_completos, passes_total, cruzamentos_completos, cruzamentos_total,
      interceptacoes, cortes, desarmes, bloqueios, defesas_goleiro,
      bolas_ganhas, bolas_perdidas, dribles_completos, dribles_totais, divididas_ganhas, divididas_perdidas,
      cartoes_amarelos, cartoes_vermelhos, faltas_cometidas, faltas_sofridas, penalti_cometido, penalti_sofrido
    ) values (
      v_partida_id, v_jogador_id,
      (v_stat->>'minutosJogados')::integer,
      (v_stat->>'nota')::numeric,
      coalesce((v_stat->'ataque'->>'gols')::integer, 0),
      coalesce((v_stat->'ataque'->>'assistencias')::integer, 0),
      coalesce((v_stat->'ataque'->>'finalizacoesNoGol')::integer, 0),
      coalesce((v_stat->'ataque'->>'finalizacoesTotal')::integer, 0),
      coalesce((v_stat->'ataque'->>'golContra')::integer, 0),
      coalesce((v_stat->'ataque'->>'penaltiConvertido')::integer, 0),
      coalesce((v_stat->'ataque'->>'penaltiPerdido')::integer, 0),
      coalesce((v_stat->'passagem'->>'passesCompletos')::integer, 0),
      coalesce((v_stat->'passagem'->>'passesTotal')::integer, 0),
      coalesce((v_stat->'passagem'->>'cruzamentosCompletos')::integer, 0),
      coalesce((v_stat->'passagem'->>'cruzamentosTotal')::integer, 0),
      coalesce((v_stat->'defesa'->>'interceptacoes')::integer, 0),
      coalesce((v_stat->'defesa'->>'cortes')::integer, 0),
      coalesce((v_stat->'defesa'->>'desarmes')::integer, 0),
      coalesce((v_stat->'defesa'->>'bloqueios')::integer, 0),
      coalesce((v_stat->'defesa'->>'defesasGoleiro')::integer, 0),
      coalesce((v_stat->'posse'->>'bolasGanhas')::integer, 0),
      coalesce((v_stat->'posse'->>'bolasPerdidas')::integer, 0),
      coalesce((v_stat->'posse'->>'driblesCompletos')::integer, 0),
      coalesce((v_stat->'posse'->>'driblesTotais')::integer, 0),
      coalesce((v_stat->'posse'->>'dividasGanhas')::integer, 0),
      coalesce((v_stat->'posse'->>'dividasPerdidas')::integer, 0),
      coalesce((v_stat->'disciplina'->>'cartoesAmarelos')::integer, 0),
      coalesce((v_stat->'disciplina'->>'cartoesVermelhos')::integer, 0),
      coalesce((v_stat->'disciplina'->>'faltasCometidas')::integer, 0),
      coalesce((v_stat->'disciplina'->>'faltasSofridas')::integer, 0),
      coalesce((v_stat->'disciplina'->>'penaltiCometido')::integer, 0),
      coalesce((v_stat->'disciplina'->>'penaltiSofrido')::integer, 0)
    );
  end loop;

  return v_partida_id;
end;
$$;

-- ── Seed inicial ──────────────────────────────────────────────

insert into times (id, nome, slug)
values ('00000000-0000-0000-0000-000000000001', 'CR Vasco da Gama', 'vasco-da-gama')
on conflict (slug) do nothing;

insert into jogadores (time_id, slug, nome, apelido, numero, posicao) values
  ('00000000-0000-0000-0000-000000000001', 'lando',     'Lando Ferreira',    'Lando',     1,  'Goleiro'),
  ('00000000-0000-0000-0000-000000000001', 'marrom',    'Carlos Marrom',     'Marrom',    2,  'Defensor'),
  ('00000000-0000-0000-0000-000000000001', 'ferran',    'Ferran Costa',      'Ferran',    4,  'Defensor'),
  ('00000000-0000-0000-0000-000000000001', 'murilo',    'Murilo Santos',     'Murilo',    5,  'Defensor'),
  ('00000000-0000-0000-0000-000000000001', 'pelacini',  'Rafael Pelacini',   'Pelacini',  56, 'Defensor'),
  ('00000000-0000-0000-0000-000000000001', 'alonso',    'Diego Alonso',      'Alonso',    87, 'Defensor'),
  ('00000000-0000-0000-0000-000000000001', 'chris',     'Christian Oliveira','Chris',     10, 'Meio-campo'),
  ('00000000-0000-0000-0000-000000000001', 'sandro',    'Sandro Lima',       'Sandro',    17, 'Meio-campo'),
  ('00000000-0000-0000-0000-000000000001', 'jamal',     'Jamal Pereira',     'Jaba',      8,  'Meio-campo'),
  ('00000000-0000-0000-0000-000000000001', 'campos',    'André Campos',      'Campos',    23, 'Meio-campo'),
  ('00000000-0000-0000-0000-000000000001', 'paqueta',   'Lucas Paquetá',     'Paquetá',   33, 'Meio-campo'),
  ('00000000-0000-0000-0000-000000000001', 'goes',      'Thiago Góes',       'Góes',      16, 'Meio-campo'),
  ('00000000-0000-0000-0000-000000000001', 'magalhaes', 'Bruno Magalhães',   'Magalhães', 6,  'Atacante'),
  ('00000000-0000-0000-0000-000000000001', 'tourinho',  'Pedro Tourinho',    'Tourinho',  9,  'Atacante'),
  ('00000000-0000-0000-0000-000000000001', 'samuel',    'Samuel Ramos',      'Samuel',    29, 'Atacante'),
  ('00000000-0000-0000-0000-000000000001', 'alemao',    'Roberto Alemão',    'Alemão',    11, 'Atacante'),
  ('00000000-0000-0000-0000-000000000001', 'macario',   'Felipe Macário',    'Macário',   7,  'Atacante')
on conflict (time_id, slug) do nothing;
