import { useState } from 'react'
import { salvarMinhaEscala } from '../../services/recursos.js'
import { mensagemErro } from '../../lib/erros.js'
import { diasParaJornadas, escalaParaDias, validarDias } from '../../lib/negocio.js'
import { JornadaEditor } from './JornadaEditor.jsx'
import { Button } from '../ui/Button.jsx'
import { Card, CardTitle } from '../ui/Card.jsx'
import { Notice } from '../ui/Notice.jsx'

/** Jornada semanal de quem atende (profissional ou dono que também atende), salva em PUT /MinhaEscala */
export function Disponibilidade({ escala, funcionamento }) {
  const padrao = funcionamento ? { inicio: funcionamento.abertura, fim: funcionamento.fechamento } : undefined
  const [salva, setSalva] = useState(escala)
  const [dias, setDias] = useState(() => escalaParaDias(escala, padrao))
  const [editando, setEditando] = useState(false)
  const [mensagem, setMensagem] = useState({ tom: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)

  async function salvar() {
    const erro = validarDias(dias)
    if (erro) {
      setMensagem({ tom: 'danger', texto: erro })
      return
    }
    setEnviando(true)
    try {
      const salva = await salvarMinhaEscala(diasParaJornadas(dias))
      setSalva(salva)
      setDias(escalaParaDias(salva, padrao))
      setEditando(false)
      setMensagem({ tom: 'success', texto: 'Disponibilidade salva. Os novos horários já aparecem para os clientes.' })
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error, 'Não foi possível salvar a disponibilidade.') })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Card className="sm:!px-7 sm:!py-8">
      <CardTitle className="!text-[21px]">Disponibilidade semanal</CardTitle>
      <JornadaEditor dias={dias} onChange={setDias} editando={editando} funcionamento={funcionamento} />
      {mensagem.texto ? <Notice tone={mensagem.tom} className="mt-5">{mensagem.texto}</Notice> : null}
      <div className="mt-8 flex flex-wrap gap-3">
        {editando ? (
          <>
            <Button className="w-full sm:w-[230px]" onClick={salvar} disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar disponibilidade'}</Button>
            <Button variant="outline" className="w-full sm:w-[160px]" onClick={() => { setDias(escalaParaDias(salva, padrao)); setEditando(false); setMensagem({ tom: 'info', texto: '' }) }}>Cancelar</Button>
          </>
        ) : (
          <Button className="w-full sm:w-[283px]" onClick={() => { setEditando(true); setMensagem({ tom: 'info', texto: '' }) }}>Editar disponibilidade</Button>
        )}
      </div>
    </Card>
  )
}
