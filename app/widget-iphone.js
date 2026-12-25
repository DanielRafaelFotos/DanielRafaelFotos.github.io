// Calendário Daniel Rafael Films, para o app Scriptable.
// Mostra os eventos do Calendário do iPhone.
// Para escolher agendas: segure o widget, Editar Widget e, em Parameter, escreva os nomes separados por vírgula.
const SITE = "https://danielrafaelfotos.github.io/app/"
const COR = { fundo: new Color("#0a0a0a"), creme: new Color("#efe7bf"), texto: new Color("#f5f3ea"), fraco: new Color("#8f8a7a"), evento: new Color("#454028") }
const tam = config.widgetFamily || "large"
const grande = tam === "large" || tam === "extraLarge"
const cel = grande ? 40 : 19, alt = grande ? 23 : 17, letra = grande ? 13 : 10

const hoje = new Date()
const ano = hoje.getFullYear(), mes = hoje.getMonth()
const inicio = new Date(ano, mes, 1), fim = new Date(ano, mes + 1, 1)
const dia0 = new Date(ano, mes, hoje.getDate())
const daqui60 = new Date(ano, mes, hoje.getDate() + 60)

let agendas = await Calendar.forEvents()
const nomes = (args.widgetParameter || "").split(",").map(n => n.trim().toLowerCase()).filter(n => n)
if (nomes.length) {
  const so = agendas.filter(a => nomes.includes(a.title.toLowerCase()))
  if (so.length) agendas = so
}
const doMes = await CalendarEvent.between(inicio, fim, agendas)
const proximos = (await CalendarEvent.between(dia0, daqui60, agendas))
  .filter(e => e.isAllDay || e.endDate >= hoje)
  .sort((a, b) => a.startDate - b.startDate)

const cheios = new Set()
for (const e of doMes) {
  const d = new Date(Math.max(e.startDate, inicio))
  d.setHours(0, 0, 0, 0)
  while (d < fim && (d < e.endDate || d.getTime() === new Date(e.startDate).setHours(0, 0, 0, 0))) {
    cheios.add(d.getDate())
    d.setDate(d.getDate() + 1)
  }
}

const w = new ListWidget()
w.backgroundColor = COR.fundo
w.url = SITE
w.setPadding(12, 12, 12, 12)

function texto(onde, t, fonte, cor, linhas) {
  const x = onde.addText(t)
  x.font = fonte
  x.textColor = cor
  x.lineLimit = linhas || 1
  return x
}

function calendario(onde) {
  const c = onde.addStack()
  c.layoutVertically()
  const nome = inicio.toLocaleDateString("pt-BR", { month: "long" })
  texto(c, nome[0].toUpperCase() + nome.slice(1), new Font("Georgia-Bold", grande ? 20 : 13), COR.creme)
  c.addSpacer(grande ? 6 : 3)
  const linha = () => { const l = c.addStack(); l.layoutHorizontally(); return l }
  const celula = (l, t, cor, fundo, forte) => {
    const s = l.addStack()
    s.size = new Size(cel, alt)
    s.centerAlignContent()
    s.cornerRadius = 5
    if (fundo) s.backgroundColor = fundo
    texto(s, t, forte ? Font.boldSystemFont(letra) : Font.systemFont(letra), cor).minimumScaleFactor = 0.7
  }
  const cab = linha()
  for (const d of ["D", "S", "T", "Q", "Q", "S", "S"]) celula(cab, d, COR.fraco)
  const total = new Date(ano, mes + 1, 0).getDate()
  let l = linha()
  for (let i = 0; i < inicio.getDay(); i++) celula(l, " ", COR.fraco)
  for (let d = 1; d <= total; d++) {
    if (d > 1 && new Date(ano, mes, d).getDay() === 0) l = linha()
    const eHoje = d === hoje.getDate(), tem = cheios.has(d)
    celula(l, String(d), eHoje ? COR.fundo : tem ? COR.creme : COR.texto, eHoje ? COR.creme : tem ? COR.evento : null, eHoje || tem)
  }
}

function lista(onde, quantos) {
  const c = onde.addStack()
  c.layoutVertically()
  texto(c, "Próximos", new Font("Georgia-Bold", grande ? 16 : 13), COR.creme)
  c.addSpacer(4)
  if (!proximos.length) texto(c, "Nada marcado.", Font.systemFont(12), COR.fraco)
  for (const e of proximos.slice(0, quantos)) {
    const dt = e.startDate.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
    const hr = e.isAllDay ? "" : " · " + e.startDate.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    texto(c, e.title, Font.semiboldSystemFont(12), COR.texto)
    texto(c, dt + hr, Font.systemFont(11), COR.fraco)
    c.addSpacer(4)
  }
}

if (tam === "small") calendario(w)
else if (grande) { calendario(w); w.addSpacer(10); lista(w, 4); w.addSpacer() }
else {
  const l = w.addStack()
  l.layoutHorizontally()
  calendario(l)
  l.addSpacer(14)
  lista(l, 3)
  l.addSpacer()
}

w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000)
if (config.runsInWidget) Script.setWidget(w)
else await w.presentLarge()
Script.complete()
