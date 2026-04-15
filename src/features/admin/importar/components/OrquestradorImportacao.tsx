'use client'

import { useImportacaoPartida } from '../hooks/useImportacaoPartida'
import { FormImportacao } from './FormImportacao'
import { PreviewPartida } from './PreviewPartida'
import { StatusSucesso, StatusErroEnvio } from './StatusImportacao'

export function OrquestradorImportacao() {
  const { json, setJson, estado, validar, voltarParaEdicao, confirmarImportacao } =
    useImportacaoPartida()

  switch (estado.fase) {
    case 'sucesso':
      return <StatusSucesso partidaId={estado.partidaId} onNova={voltarParaEdicao} />

    case 'erro_envio':
      return <StatusErroEnvio mensagem={estado.mensagem} onTentar={voltarParaEdicao} />

    case 'preview':
    case 'enviando':
      return (
        <PreviewPartida
          dados={estado.dados}
          enviando={estado.fase === 'enviando'}
          onConfirmar={confirmarImportacao}
          onVoltar={voltarParaEdicao}
        />
      )

    case 'edicao':
    case 'erro_validacao':
      return (
        <FormImportacao
          json={json}
          erros={estado.fase === 'erro_validacao' ? estado.erros : []}
          onChange={setJson}
          onValidar={validar}
        />
      )
  }
}
