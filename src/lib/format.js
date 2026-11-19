const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function parseData(data) {
  const [ano, mes, dia] = data.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

export function dataCurta(data) {
  const d = parseData(data)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function dataNumerica(data) {
  return `${dataCurta(data)}/${parseData(data).getFullYear()}`
}

export function dataExtenso(data) {
  const d = parseData(data)
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`
}

export function dataComDiaSemana(data) {
  const d = parseData(data)
  return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`
}

export function diaMes(data) {
  const d = parseData(data)
  return { dia: String(d.getDate()).padStart(2, '0'), mes: MESES[d.getMonth()].slice(0, 3).toUpperCase() }
}

export function moeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function moedaCurta(valor) {
  return Number.isInteger(valor) ? `R$ ${valor}` : moeda(valor)
}

/** Data local de hoje no formato da API (AAAA-MM-DD) */
export function hoje() {
  return paraIso(new Date())
}

export function paraIso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function somarDias(data, dias) {
  const d = parseData(data)
  d.setDate(d.getDate() + dias)
  return paraIso(d)
}

/** Timestamp da API → "18/10 • 11:30" */
export function dataHoraCurta(iso) {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} • ${d.toTimeString().slice(0, 5)}`
}

export function duracaoCurta(minutos) {
  if (minutos < 60) return `${minutos} min`
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}

export function duracaoExtenso(minutos) {
  if (minutos < 60) return `${minutos} minutos`
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  const horas = h === 1 ? '1 hora' : `${h} horas`
  return m ? `${horas} e ${m} minutos` : horas
}

export function somarMinutos(horario, minutos) {
  const [h, m] = horario.split(':').map(Number)
  const total = h * 60 + m + minutos
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export function iniciais(nome) {
  const partes = nome.trim().split(/\s+/)
  return (partes[0][0] + (partes.length > 1 ? partes.at(-1)[0] : '')).toUpperCase()
}
