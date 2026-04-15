export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      times: {
        Row: {
          id: string
          nome: string
          slug: string
          criado_em: string
        }
        Insert: {
          id?: string
          nome: string
          slug: string
          criado_em?: string
        }
        Update: {
          id?: string
          nome?: string
          slug?: string
          criado_em?: string
        }
      }
      perfis_admin: {
        Row: {
          id: string
          time_id: string
          nome: string | null
          criado_em: string
        }
        Insert: {
          id: string
          time_id: string
          nome?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          time_id?: string
          nome?: string | null
          criado_em?: string
        }
      }
      jogadores: {
        Row: {
          id: string
          time_id: string
          slug: string
          nome: string
          apelido: string
          numero: number
          posicao: 'Goleiro' | 'Defensor' | 'Meio-campo' | 'Atacante'
          avatar_url: string | null
          ativo: boolean
          criado_em: string
        }
        Insert: {
          id?: string
          time_id: string
          slug: string
          nome: string
          apelido: string
          numero: number
          posicao: 'Goleiro' | 'Defensor' | 'Meio-campo' | 'Atacante'
          avatar_url?: string | null
          ativo?: boolean
          criado_em?: string
        }
        Update: {
          id?: string
          time_id?: string
          slug?: string
          nome?: string
          apelido?: string
          numero?: number
          posicao?: 'Goleiro' | 'Defensor' | 'Meio-campo' | 'Atacante'
          avatar_url?: string | null
          ativo?: boolean
          criado_em?: string
        }
      }
      partidas: {
        Row: {
          id: string
          time_id: string
          data: string
          adversario_nome: string
          adversario_sigla: string
          adversario_escudo: string | null
          placar_nos: number
          placar_adversario: number
          resultado: 'vitoria' | 'derrota' | 'empate'
          local: string
          descricao: string | null
          youtube_video_id: string | null
          importado_em: string
        }
        Insert: {
          id?: string
          time_id: string
          data: string
          adversario_nome: string
          adversario_sigla: string
          adversario_escudo?: string | null
          placar_nos: number
          placar_adversario: number
          resultado: 'vitoria' | 'derrota' | 'empate'
          local: string
          descricao?: string | null
          youtube_video_id?: string | null
          importado_em?: string
        }
        Update: {
          id?: string
          time_id?: string
          data?: string
          adversario_nome?: string
          adversario_sigla?: string
          adversario_escudo?: string | null
          placar_nos?: number
          placar_adversario?: number
          resultado?: 'vitoria' | 'derrota' | 'empate'
          local?: string
          descricao?: string | null
          youtube_video_id?: string | null
          importado_em?: string
        }
      }
      eventos_partida: {
        Row: {
          id: string
          partida_id: string
          jogador_id: string
          tipo: string
          minuto_jogo: number
          descricao: string
          lance_video_id: string | null
          lance_inicio: number | null
          lance_fim: number | null
        }
        Insert: {
          id?: string
          partida_id: string
          jogador_id: string
          tipo: string
          minuto_jogo: number
          descricao: string
          lance_video_id?: string | null
          lance_inicio?: number | null
          lance_fim?: number | null
        }
        Update: {
          id?: string
          partida_id?: string
          jogador_id?: string
          tipo?: string
          minuto_jogo?: number
          descricao?: string
          lance_video_id?: string | null
          lance_inicio?: number | null
          lance_fim?: number | null
        }
      }
      estatisticas_partida: {
        Row: {
          id: string
          partida_id: string
          jogador_id: string
          minutos_jogados: number
          nota: number
          gols: number
          assistencias: number
          finalizacoes_no_gol: number
          finalizacoes_total: number
          gol_contra: number
          penalti_convertido: number
          penalti_perdido: number
          passes_completos: number
          passes_total: number
          cruzamentos_completos: number
          cruzamentos_total: number
          interceptacoes: number
          cortes: number
          desarmes: number
          bloqueios: number
          defesas_goleiro: number
          bolas_ganhas: number
          bolas_perdidas: number
          dribles_completos: number
          dribles_totais: number
          divididas_ganhas: number
          divididas_perdidas: number
          cartoes_amarelos: number
          cartoes_vermelhos: number
          faltas_cometidas: number
          faltas_sofridas: number
          penalti_cometido: number
          penalti_sofrido: number
        }
        Insert: {
          id?: string
          partida_id: string
          jogador_id: string
          minutos_jogados?: number
          nota: number
          gols?: number
          assistencias?: number
          finalizacoes_no_gol?: number
          finalizacoes_total?: number
          gol_contra?: number
          penalti_convertido?: number
          penalti_perdido?: number
          passes_completos?: number
          passes_total?: number
          cruzamentos_completos?: number
          cruzamentos_total?: number
          interceptacoes?: number
          cortes?: number
          desarmes?: number
          bloqueios?: number
          defesas_goleiro?: number
          bolas_ganhas?: number
          bolas_perdidas?: number
          dribles_completos?: number
          dribles_totais?: number
          divididas_ganhas?: number
          divididas_perdidas?: number
          cartoes_amarelos?: number
          cartoes_vermelhos?: number
          faltas_cometidas?: number
          faltas_sofridas?: number
          penalti_cometido?: number
          penalti_sofrido?: number
        }
        Update: Partial<Database['public']['Tables']['estatisticas_partida']['Insert']>
      }
    }
  }
}

export type TimeRow             = Database['public']['Tables']['times']['Row']
export type PerfilAdminRow      = Database['public']['Tables']['perfis_admin']['Row']
export type JogadorRow          = Database['public']['Tables']['jogadores']['Row']
export type PartidaRow          = Database['public']['Tables']['partidas']['Row']
export type EventoPartidaRow    = Database['public']['Tables']['eventos_partida']['Row']
export type EstatisticaPartidaRow = Database['public']['Tables']['estatisticas_partida']['Row']
