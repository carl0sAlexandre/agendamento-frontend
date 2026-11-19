import { useId, useState } from 'react'
import { mensagemErro } from '../../lib/erros.js'
import { TAMANHO_MAXIMO_FOTO, TIPOS_FOTO } from '../../lib/foto.js'
import { Avatar, Capa } from '../ui/Avatar.jsx'
import { Notice } from '../ui/Notice.jsx'

/**
 * Envio e remoção de foto. `enviar(arquivo)` e `remover()` chamam a API e
 * devolvem o registro atualizado, repassado a `onSalvo`.
 * `formato="avatar"` (redonda, pessoa) ou `"capa"` (retangular, estabelecimento).
 */
export function FotoUpload({ foto, nome, enviar, remover, onSalvo, formato = 'avatar', titulo = 'Foto' }) {
  const id = useId()
  const [mensagem, setMensagem] = useState({ tom: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)

  async function executar(acao, sucesso) {
    setEnviando(true)
    setMensagem({ tom: 'info', texto: '' })
    try {
      onSalvo(await acao())
      setMensagem({ tom: 'success', texto: sucesso })
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error, 'Não foi possível salvar a foto.') })
    } finally {
      setEnviando(false)
    }
  }

  function escolher(event) {
    const arquivo = event.target.files?.[0]
    event.target.value = ''
    if (!arquivo) return
    // Conferência rápida no navegador; quem valida de verdade é o servidor
    if (!TIPOS_FOTO.includes(arquivo.type)) {
      setMensagem({ tom: 'danger', texto: 'Formato não aceito. Envie uma foto JPG, PNG ou WebP.' })
      return
    }
    if (arquivo.size > TAMANHO_MAXIMO_FOTO) {
      setMensagem({ tom: 'danger', texto: 'A imagem deve ter no máximo 2 MB.' })
      return
    }
    executar(() => enviar(arquivo), 'Foto atualizada.')
  }

  return (
    <div>
      <p className="mb-2 text-[13.5px] font-semibold">{titulo}</p>
      <div className={formato === 'capa' ? 'space-y-3' : 'flex items-center gap-4'}>
        {formato === 'capa'
          ? <Capa foto={foto} className="h-28 rounded-xl" />
          : <Avatar nome={nome} foto={foto} size="lg" className="!size-[72px] !text-[18px]" />}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label htmlFor={id} className={`inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-line px-4 text-[13.5px] font-semibold text-primary hover:bg-primary-light ${enviando ? 'pointer-events-none opacity-60' : ''}`}>
            {enviando ? 'Enviando...' : foto ? 'Trocar foto' : 'Enviar foto'}
          </label>
          <input id={id} type="file" accept={TIPOS_FOTO.join(',')} onChange={escolher} disabled={enviando} className="sr-only" />
          {foto ? (
            <button type="button" disabled={enviando} onClick={() => executar(remover, 'Foto removida.')} className="cursor-pointer text-[13px] font-bold text-danger hover:underline">
              Remover
            </button>
          ) : null}
        </div>
      </div>
      <p className="mt-2 text-[12px] text-muted">JPG, PNG ou WebP, até 2 MB. Localização e outros dados da foto são descartados.</p>
      {mensagem.texto ? <Notice tone={mensagem.tom} className="mt-3">{mensagem.texto}</Notice> : null}
    </div>
  )
}
