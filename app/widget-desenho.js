// Calendário DR Films: o desenho do widget. O Scriptable busca este arquivo sozinho; a chave vem de lá.
const BANCO = "https://fjrjkukfpwlawftscgil.supabase.co/rest/v1/rpc/widget_eventos"
const PUBLICA = "sb_publishable_AykST1YsiXlZomHPE-PrQA_Ugl--2pP"
// Endereço que o toque abre. O arquivo widget-link.json do site pode trocar sem mexer neste código.
let SITE = "shortcuts://run-shortcut?name=DR%20Films"
try {
  const q = new Request("https://danielrafaelfotos.github.io/app/widget-link.json")
  q.timeoutInterval = 6
  const u = (await q.loadJSON()).abrir
  if (/^(webapp|https):\/\/danielrafaelfotos\.github\.io\//.test(u) || /^shortcuts:\/\/run-shortcut\?name=/.test(u)) SITE = u
} catch (e) {}
const LOGO = "https://danielrafaelfotos.github.io/favicon-daniel.png"
const C = { fundo: new Color("#0a0a0a"), creme: new Color("#efe7bf"), texto: new Color("#f5f3ea"), fraco: new Color("#8f8a7a"), apagado: new Color("#4b483f"), faixa: new Color("#29271e") }
const TIPO = { trab: new Color("#efe7bf"), comp: new Color("#83c5d6"), entr: new Color("#f0b45c"), ret: new Color("#b9a6ec") }

const fm = FileManager.local()
const guardado = fm.joinPath(fm.libraryDirectory(), "drfilms-eventos.json")
const imagem = fm.joinPath(fm.libraryDirectory(), "drfilms-logo.png")

let eventos = []
try {
  const r = new Request(BANCO)
  r.method = "POST"
  r.timeoutInterval = 12
  r.headers = { "Content-Type": "application/json", "apikey": PUBLICA }
  r.body = JSON.stringify({ p_chave: CHAVE })
  const lido = await r.loadJSON()
  if (!Array.isArray(lido)) throw new Error("resposta inesperada")
  eventos = lido
  fm.writeString(guardado, JSON.stringify(eventos))
} catch (e) {
  if (fm.fileExists(guardado)) eventos = JSON.parse(fm.readString(guardado))
}
let logo = null
try {
  if (!fm.fileExists(imagem)) fm.writeImage(imagem, await new Request(LOGO).loadImage())
  const x = new DrawContext()
  x.size = new Size(120, 120)
  x.opaque = false
  x.respectScreenScale = true
  x.drawImageInRect(fm.readImage(imagem), new Rect(-28, -28, 176, 176))
  logo = x.getImage()
} catch (e) {}

const doisD = n => String(n).padStart(2, "0")
const iso = d => d.getFullYear() + "-" + doisD(d.getMonth() + 1) + "-" + doisD(d.getDate())
const agora = new Date()
const hoje = iso(agora), amanha = iso(new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1))
const MESES = ["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"]
const SEMANA = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"]
const cheios = new Set(eventos.map(e => e.d))

const modo = typeof MODO === "string" ? MODO : ""
const tam = config.widgetFamily || (modo ? "accessoryRectangular" : "medium")
const grande = tam === "large" || tam === "extraLarge"
const w = new ListWidget()
const bloqueio = tam.startsWith("accessory")
w.url = SITE
if (!bloqueio) {
  w.backgroundColor = C.fundo
  w.setPadding(12, 14, 12, 14)
}

function texto(onde, t, fonte, cor) {
  const x = onde.addText(t)
  x.font = fonte
  x.textColor = cor
  x.lineLimit = 1
  return x
}

function calendario(onde) {
  const primeiro = new Date(agora.getFullYear(), agora.getMonth(), 1)
  const total = new Date(agora.getFullYear(), agora.getMonth() + 1, 0).getDate()
  const semanas = Math.ceil((primeiro.getDay() + total) / 7)
  const larg = grande ? 42 : tam === "small" ? 18 : 21, alt = grande ? 24 : semanas > 5 ? 16 : 18, letra = grande ? 14 : 10
  const c = onde.addStack()
  c.layoutVertically()
  const topo = c.addStack()
  topo.centerAlignContent()
  if (logo) {
    const im = topo.addImage(logo)
    im.imageSize = grande ? new Size(34, 34) : new Size(20, 20)
    topo.addSpacer(6)
  }
  texto(topo, MESES[agora.getMonth()], Font.semiboldSystemFont(grande ? 18 : 12), C.creme).minimumScaleFactor = 0.7
  c.addSpacer(grande ? 6 : 2)
  const celula = (l, t, cor, forte, fundo) => {
    const s = l.addStack()
    s.size = new Size(larg, alt)
    s.centerAlignContent()
    const b = s.addStack()
    b.size = new Size(alt, alt)
    b.centerAlignContent()
    b.cornerRadius = alt / 2
    if (fundo) b.backgroundColor = fundo
    texto(b, t, forte ? Font.boldSystemFont(letra) : Font.mediumSystemFont(letra), cor).minimumScaleFactor = 0.6
  }
  const cab = c.addStack()
  for (const d of ["D", "S", "T", "Q", "Q", "S", "S"]) celula(cab, d, C.fraco)
  for (let s = 0; s < semanas; s++) {
    const l = c.addStack()
    for (let i = 0; i < 7; i++) {
      const d = new Date(agora.getFullYear(), agora.getMonth(), s * 7 + i + 1 - primeiro.getDay())
      const k = iso(d), fora = d.getMonth() !== agora.getMonth(), tem = cheios.has(k)
      if (k === hoje) celula(l, String(d.getDate()), C.fundo, true, C.creme)
      else celula(l, String(d.getDate()), fora ? C.apagado : tem ? C.creme : C.texto, tem && !fora, tem && !fora ? C.faixa : null)
    }
  }
}

function lista(onde, espaco) {
  const c = onde.addStack()
  c.layoutVertically()
  const futuros = eventos.filter(e => e.d >= hoje)
  if (!futuros.length) texto(c, "Nada marcado", Font.mediumSystemFont(13), C.fraco)
  let dia = "", usado = 0
  for (const e of futuros) {
    const custo = 28 + (e.d !== dia ? 15 : 0)
    if (usado + custo > espaco) break
    usado += custo
    if (e.d !== dia) {
      dia = e.d
      const p = e.d.split("-").map(Number), x = new Date(p[0], p[1] - 1, p[2])
      const nome = e.d === hoje ? "HOJE" : e.d === amanha ? "AMANHÃ" : SEMANA[x.getDay()] + ", " + p[2] + " " + MESES[p[1] - 1].slice(0, 3)
      const r = c.addStack()
      r.setPadding(0, 8, 0, 0)
      texto(r, nome, Font.semiboldSystemFont(10), C.fraco)
      c.addSpacer(3)
    }
    const f = c.addStack()
    f.centerAlignContent()
    f.backgroundColor = C.faixa
    f.cornerRadius = 12
    f.setPadding(4, 5, 4, 8)
    const bola = f.addStack()
    bola.size = new Size(16, 16)
    bola.cornerRadius = 8
    bola.backgroundColor = TIPO[e.k] || C.creme
    bola.centerAlignContent()
    texto(bola, "✓", Font.boldSystemFont(9), C.fundo)
    f.addSpacer(6)
    texto(f, e.t, Font.semiboldSystemFont(12), C.texto)
    f.addSpacer()
    if (e.h) texto(f, e.h, Font.mediumSystemFont(10), C.fraco)
    c.addSpacer(4)
  }
}

// Tela de bloqueio: a marca e o próximo evento, em branco, porque o iPhone aplica a cor dele.
// Em Parameter, "marca" mostra só a marca.
async function telaBloqueio() {
  const branco = new Color("#ffffff"), hora = doisD(agora.getHours()) + ":" + doisD(agora.getMinutes())
  const a = eventos.find(e => e.d > hoje || (e.d === hoje && (!e.h || e.h >= hora)))
  const soLogo = modo === "bloqueio-logo"
  const soMarca = soLogo || modo === "bloqueio-marca" || String(args.widgetParameter || "").trim().toLowerCase() === "marca"
  const p = a ? a.d.split("-").map(Number) : null
  const sem = a ? SEMANA[new Date(p[0], p[1] - 1, p[2]).getDay()] : ""
  const dia = !a ? "" : a.d === hoje ? "HOJE" : a.d === amanha ? "AMANHÃ" : sem + ", " + p[2] + " " + MESES[p[1] - 1].slice(0, 3)
  let marca = null
  try {
    const f = fm.joinPath(fm.libraryDirectory(), "drfilms-marca-branca.png")
    if (!fm.fileExists(f)) fm.writeImage(f, await new Request("https://danielrafaelfotos.github.io/app/marca-branca.png").loadImage())
    marca = fm.readImage(f)
  } catch (e) {}
  if (tam === "accessoryInline") {
    w.addText(soMarca ? "Daniel Rafael Films" : a ? dia + (a.h ? " " + a.h : "") + " · " + a.t : "Daniel Rafael Films")
    return
  }
  if (tam === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true
    if (marca) {
      const im = w.addImage(marca)
      im.imageSize = soMarca || !a ? new Size(46, 46) : new Size(32, 32)
      im.centerAlignImage()
    }
    if (a && !soMarca) texto(w, a.d === hoje ? "HOJE" : sem + " " + p[2], Font.boldSystemFont(11), branco).centerAlignText()
    return
  }
  if (soLogo && marca) {
    const im = w.addImage(marca)
    im.imageSize = new Size(68, 68)
    im.centerAlignImage()
    return
  }
  const l = w.addStack()
  l.centerAlignContent()
  if (marca) {
    const im = l.addImage(marca)
    im.imageSize = new Size(50, 50)
    l.addSpacer(8)
  }
  const c = l.addStack()
  c.layoutVertically()
  if (soMarca || !a) {
    texto(c, "Daniel Rafael", new Font("Georgia-Bold", 15), branco).minimumScaleFactor = 0.7
    texto(c, soMarca ? "FILMS" : "Agenda livre", Font.semiboldSystemFont(12), branco).textOpacity = 0.8
  } else {
    texto(c, dia + (a.h ? " · " + a.h : ""), Font.semiboldSystemFont(11), branco).textOpacity = 0.8
    c.addSpacer(1)
    const t = texto(c, a.t, Font.boldSystemFont(14), branco)
    t.lineLimit = 2
    t.minimumScaleFactor = 0.75
  }
  l.addSpacer()
}

if (bloqueio) await telaBloqueio()
else if (tam === "small") calendario(w)
else if (grande) {
  calendario(w)
  w.addSpacer(10)
  lista(w, 120)
  w.addSpacer()
} else {
  const l = w.addStack()
  l.topAlignContent()
  calendario(l)
  l.addSpacer(14)
  lista(l, 132)
}

w.refreshAfterDate = new Date(Date.now() + 20 * 60 * 1000)
if (config.runsInWidget) Script.setWidget(w)
else if (bloqueio) await w.presentAccessoryRectangular()
else await w.presentMedium()
Script.complete()
