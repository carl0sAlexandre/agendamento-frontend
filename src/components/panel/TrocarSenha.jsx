import { useState } from 'react'
import { alterarSenha } from '../../services/recursos.js'
import { mensagemErro } from '../../lib/erros.js'
import { Button } from '../ui/Button.jsx'
import { Card, CardTitle } from '../ui/Card.jsx'
import { Field } from '../ui/Field.jsx'
import { Notice } from '../ui/Notice.jsx'

/** Troca de senha (as outras sessões abertas são encerradas pelo servidor) */
export function TrocarSenha() {
  const [mensagem, setMensagem] = useState({ tom: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)

  async function salvar(event) {
    event.preventDefault()
    const formulario = event.currentTarget
    const form = new FormData(formulario)
    if (form.get('nova_senha') !== form.get('confirmacao')) {
      setMensagem({ tom: 'danger', texto: 'A confirmação não confere com a nova senha.' })
      return
    }
    setEnviando(true)
    try {
      const resposta = await alterarSenha({ senha_atual: form.get('senha_atual'), nova_senha: form.get('nova_senha') })
      setMensagem({ tom: 'success', texto: resposta.message })
      formulario.reset()
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error, 'Não foi possível alterar a senha.') })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Card>
      <CardTitle>Alterar senha</CardTitle>
      <form onSubmit={salvar} className="mt-5 space-y-4">
        <Field label="Senha atual" name="senha_atual" type="password" autoComplete="current-password" required />
        <Field label="Nova senha" name="nova_senha" type="password" autoComplete="new-password" minLength={8} required hint="Mínimo de 8 caracteres" />
        <Field label="Confirme a nova senha" name="confirmacao" type="password" autoComplete="new-password" minLength={8} required />
        {mensagem.texto ? <Notice tone={mensagem.tom}>{mensagem.texto}</Notice> : null}
        <Button type="submit" variant="outline" disabled={enviando}>{enviando ? 'Salvando...' : 'Alterar senha'}</Button>
      </form>
    </Card>
  )
}
