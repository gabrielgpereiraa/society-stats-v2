'use client'

import { useState } from 'react'
import { validarPartidaImportacao } from '@/schemas/importacao'
import type { PartidaImportacao } from '@/schemas/importacao'

type EstadoEdicao = { fase: 'edicao' }
type EstadoErroValidacao = { fase: 'erro_validacao'; erros: string[] }
type EstadoPreview = { fase: 'preview'; dados: PartidaImportacao }
type EstadoEnviando = { fase: 'enviando'; dados: PartidaImportacao }
type EstadoSucesso = { fase: 'sucesso'; partidaId: string }
type EstadoErroEnvio = { fase: 'erro_envio'; mensagem: string }

export type EstadoImportacao =
  | EstadoEdicao
  | EstadoErroValidacao
  | EstadoPreview
  | EstadoEnviando
  | EstadoSucesso
  | EstadoErroEnvio

export function useImportacaoPartida() {
  const [json, setJson] = useState('')
  const [estado, setEstado] = useState<EstadoImportacao>({ fase: 'edicao' })

  function validar() {
    const resultado = validarPartidaImportacao(json)
    if (!resultado.sucesso) {
      setEstado({ fase: 'erro_validacao', erros: resultado.erros })
      return
    }
    setEstado({ fase: 'preview', dados: resultado.dados })
  }

  function voltarParaEdicao() {
    setEstado({ fase: 'edicao' })
  }

  async function confirmarImportacao() {
    if (estado.fase !== 'preview') return

    const dadosParaEnviar = estado.dados
    setEstado({ fase: 'enviando', dados: dadosParaEnviar })

    try {
      const resposta = await fetch('/api/admin/partidas/importar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosParaEnviar),
      })

      const corpo = await resposta.json()

      if (!resposta.ok) {
        const mensagem = corpo.erro ?? corpo.erros?.join('\n') ?? 'Erro desconhecido'
        setEstado({ fase: 'erro_envio', mensagem })
        return
      }

      setEstado({ fase: 'sucesso', partidaId: corpo.partidaId })
      setJson('')
    } catch {
      setEstado({ fase: 'erro_envio', mensagem: 'Falha na conexão. Verifique sua internet e tente novamente.' })
    }
  }

  return { json, setJson, estado, validar, voltarParaEdicao, confirmarImportacao }
}
