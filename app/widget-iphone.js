// Widget Daniel Rafael Films, para o app Scriptable.
// Este código tem a sua chave do widget: não mande para ninguém.
// O desenho vem do seu site e se atualiza sozinho; sem internet, usa a última cópia.
const CHAVE = "CHAVE_DO_APP"
const arq = FileManager.local()
const copia = arq.joinPath(arq.libraryDirectory(), "drfilms-widget.js")
let codigo = ""
try {
  const p = new Request("https://danielrafaelfotos.github.io/app/widget-desenho.js")
  p.timeoutInterval = 10
  const t = await p.loadString()
  if (!t.startsWith("// Calendário DR Films")) throw new Error("arquivo inesperado")
  codigo = t
  arq.writeString(copia, t)
} catch (e) {
  if (arq.fileExists(copia)) codigo = arq.readString(copia)
}
if (codigo) {
  const Tarefa = Object.getPrototypeOf(async function () {}).constructor
  await new Tarefa("CHAVE", codigo)(CHAVE)
} else {
  const v = new ListWidget()
  v.addText("DR Films: sem internet")
  Script.setWidget(v)
  Script.complete()
}
