// Gera os 7 quadros verticais (1080x1920) da reels-aula "Seja mais ambicioso com a IA".
// A metade de baixo fica livre para o avatar (composto depois com ffmpeg).
// Uso: node slides.js [--preview]   (--preview coloca a foto do avatar para conferência)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const PREVIEW = process.argv.includes('--preview');
const OUT = path.join(DIR, PREVIEW ? 'preview' : 'quadros');
fs.mkdirSync(OUT, { recursive: true });

const slides = [
  { nome: '01-capa', rotulo: 'Para quem dirige a empresa', titulo: 'Seja mais <i>ambicioso</i><br>com a IA',
    sub: 'Os 4 tipos de ambição, segundo Felix Rieseberg, da Anthropic' },
  { nome: '02-velocidade', num: '1', rotulo: 'Tipo 1 de 4', titulo: 'Velocidade', sub: 'O mesmo trabalho, em menos tempo.' },
  { nome: '03-altitude', num: '2', rotulo: 'Tipo 2 de 4', titulo: 'Altitude', sub: 'Delegue o resultado que você quer.',
    exemplo: '“Me diga o que mudou no trimestre, por quê, e quais três decisões são mais urgentes.”' },
  { nome: '04-profundidade', num: '3', rotulo: 'Tipo 3 de 4', titulo: 'Profundidade', sub: 'Trabalhe como o melhor especialista da área.',
    exemplo: '“Achamos que perdemos clientes no onboarding. Confirme com os dados brutos.”' },
  { nome: '05-alcance', num: '4', rotulo: 'Tipo 4 de 4', titulo: 'Alcance', sub: 'Traga outras áreas para o mesmo problema.',
    exemplo: 'Analista, jornalista, editor e alguém para atacar a sua tese.' },
  { nome: '06-autoeficacia', rotulo: 'O olhar da psicologia', titulo: 'Autoeficácia',
    sub: 'Metas específicas e difíceis rendem mais do que “faça o seu melhor”.', fonte: 'Locke e Latham, 35 anos de pesquisa sobre metas' },
  { nome: '07-cta', rotulo: 'Se fez sentido', titulo: '<i>Compartilhe</i>',
    sub: 'com quem também já está entendendo a verdadeira transformação da IA.' },
];

const avatarUri = 'file://' + path.join(DIR, 'avatar_bordo.webp');

const css = `
@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=EB+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500&display=block');
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{background:#0C241E;font-family:'Inter',sans-serif;position:relative}
.quadro{position:absolute;left:40px;top:40px;width:1000px;height:1120px;border-radius:36px;
  background:#F2EBDD;box-shadow:0 30px 80px rgba(0,0,0,.45);padding:80px 80px 70px;display:flex;flex-direction:column}
.topo{display:flex;justify-content:space-between;align-items:center}
.pilula{font-family:'EB Garamond',serif;font-style:italic;font-size:34px;background:#185844;color:#F2EBDD;padding:10px 28px;border-radius:999px}
.marca{font-family:'Oswald';font-weight:500;font-size:24px;letter-spacing:.12em;color:#B08A4F}
.miolo{flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px}
.rotulo{font-family:'Oswald';font-weight:500;font-size:30px;letter-spacing:.28em;text-transform:uppercase;color:#B08A4F}
.linha{display:flex;align-items:baseline;gap:34px}
.num{font-family:'EB Garamond',serif;font-style:italic;font-size:200px;line-height:.8;color:#B08A4F}
.titulo{font-family:'EB Garamond',serif;font-weight:600;font-size:128px;line-height:1.0;color:#0C241E;letter-spacing:-.01em}
.titulo i{color:#185844;font-weight:500}
.capa .titulo{font-size:112px}
.fio{width:120px;height:3px;background:#B08A4F}
.sub{font-family:'EB Garamond',serif;font-style:italic;font-size:54px;line-height:1.18;color:#185844}
.exemplo{font-family:'Inter';font-size:34px;line-height:1.4;color:#0C241E;background:rgba(24,88,68,.08);border-left:6px solid #B08A4F;padding:26px 30px;border-radius:0 18px 18px 0}
.fonte{font-family:'Inter';font-size:24px;color:#5E6E68}
.avatar{position:absolute;left:190px;top:1200px;width:700px;height:680px;border-radius:36px;overflow:hidden;border:4px solid #B08A4F}
.avatar img{width:100%;height:100%;object-fit:cover;object-position:center 20%}
`;

function html(s) {
  const titulo = s.num
    ? `<div class="linha"><div class="num">${s.num}</div><div class="titulo">${s.titulo}</div></div>`
    : `<div class="titulo">${s.titulo}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="quadro ${s.num ? '' : 'capa'}">
  <div class="topo"><div class="pilula">Seja mais ambicioso com a IA</div><div class="marca">@NOVAECONOMIA.CG</div></div>
  <div class="miolo">
    <div class="rotulo">${s.rotulo}</div>${titulo}<div class="fio"></div>
    <div class="sub">${s.sub}</div>
    ${s.exemplo ? `<div class="exemplo">${s.exemplo}</div>` : ''}
    ${s.fonte ? `<div class="fonte">Fonte: ${s.fonte}</div>` : ''}
  </div>
</div>
${PREVIEW ? `<div class="avatar"><img src="${avatarUri}"></div>` : ''}
</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const s of slides) {
    const f = path.join(OUT, s.nome + '.html');
    fs.writeFileSync(f, html(s));
    await page.goto('file://' + f, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, s.nome + '.png') });
    fs.unlinkSync(f);
    console.log('ok', s.nome);
  }
  await browser.close();
})();
