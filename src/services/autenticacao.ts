import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, PerfilAdminRow, TimeRow } from '@/types/supabase'

type Cliente = SupabaseClient<Database>

export interface SessaoAdmin {
  perfil: PerfilAdminRow
  time: TimeRow
}

export async function buscarSessaoAdmin(
  cliente: Cliente,
): Promise<SessaoAdmin | null> {
  const {
    data: { user },
  } = await cliente.auth.getUser()

  if (!user) return null

  const { data: perfil, error: erroPerfil } = await cliente
    .from('perfis_admin')
    .select('*')
    .eq('id', user.id)
    .single()

  if (erroPerfil || !perfil) return null

  const { data: time, error: erroTime } = await cliente
    .from('times')
    .select('*')
    .eq('id', perfil.time_id)
    .single()

  if (erroTime || !time) return null

  return { perfil, time }
}
