'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Loader2 } from 'lucide-react'
import { criarClienteSupabase } from '@/lib/supabase/client'

export function BotaoSair() {
  const router  = useRouter()
  const [saindo, setSaindo] = useState(false)

  async function handleSair() {
    setSaindo(true)
    const supabase = criarClienteSupabase()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleSair}
      disabled={saindo}
      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-campo-700/50 hover:text-slate-300 disabled:opacity-50"
    >
      {saindo
        ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
        : <LogOut className="h-3.5 w-3.5" />
      }
      {saindo ? 'Saindo...' : 'Sair'}
    </button>
  )
}
