'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Shirt, Loader2 } from 'lucide-react'
import { criarClienteSupabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

interface CampoFormulario {
  email: string
  senha: string
}

const ESTADO_INICIAL: CampoFormulario = { email: '', senha: '' }

export default function PaginaLogin() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const redirect     = searchParams.get('redirect') ?? '/admin'

  const [campos,     setCampos]     = useState<CampoFormulario>(ESTADO_INICIAL)
  const [erro,       setErro]       = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)

  function atualizarCampo(campo: keyof CampoFormulario, valor: string) {
    setCampos((anterior) => ({ ...anterior, [campo]: valor }))
    setErro(null)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setCarregando(true)
    setErro(null)

    const supabase = criarClienteSupabase()
    const { error } = await supabase.auth.signInWithPassword({
      email:    campos.email,
      password: campos.senha,
    })

    if (error) {
      setErro('E-mail ou senha incorretos. Tente novamente.')
      setCarregando(false)
      return
    }

    router.push(redirect)
    router.refresh()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-campo-950 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-acento-gradient">
            <Shirt className="h-6 w-6 text-campo-950" />
          </div>
          <div className="text-center">
            <p className="font-display text-xl font-black uppercase tracking-widest text-slate-100">
              Society Stats
            </p>
            <p className="text-sm text-acento">Área administrativa</p>
          </div>
        </div>

        <div className="rounded-2xl border border-campo-600/50 bg-campo-800 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={campos.email}
                onChange={(e) => atualizarCampo('email', e.target.value)}
                className="w-full rounded-lg border border-campo-600 bg-campo-900 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 outline-none transition-colors focus:border-acento focus:ring-1 focus:ring-acento"
                placeholder="seu@email.com"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="senha" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Senha
              </label>
              <input
                id="senha"
                type="password"
                autoComplete="current-password"
                required
                value={campos.senha}
                onChange={(e) => atualizarCampo('senha', e.target.value)}
                className="w-full rounded-lg border border-campo-600 bg-campo-900 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 outline-none transition-colors focus:border-acento focus:ring-1 focus:ring-acento"
                placeholder="••••••••"
              />
            </div>

            {erro && (
              <div className="rounded-lg border border-alerta/30 bg-alerta-muted px-3 py-2.5">
                <p className="text-xs text-alerta">{erro}</p>
              </div>
            )}

            <Button type="submit" disabled={carregando} className="w-full gap-2">
              {carregando && <Loader2 className="h-4 w-4 animate-spin" />}
              {carregando ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-600">
          Acesso restrito a administradores do time
        </p>
      </div>
    </div>
  )
}
