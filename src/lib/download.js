export function baixarArquivo(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }))
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  link.click()
  URL.revokeObjectURL(url)
}

export function baixarCsv(nome, linhas) {
  baixarArquivo(nome, '﻿' + linhas.map((colunas) => colunas.join(';')).join('\n'), 'text/csv;charset=utf-8')
}
