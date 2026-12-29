// Pergunta ao GitHub qual é a versão mais nova. Assim o site nunca precisa ser editado:
// basta publicar uma release com o arquivo OutlawSurvivors.exe.
const REPO = 'brunnomnm/outlaw-survivors-site';
const ARQUIVO = 'OutlawSurvivors.exe';

const botao = document.getElementById('baixar');
const versao = document.getElementById('versao');
const novidades = document.getElementById('novidades');
const semNotas = document.getElementById('sem-notas');

const dataLonga = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

// O texto vem da release: entra sempre como texto puro, nunca como HTML
function montarNota(release) {
  const nota = document.createElement('article');
  nota.className = 'nota';
  const titulo = document.createElement('h3');
  titulo.textContent = 'Versão ' + release.tag_name.replace(/^v/, '');
  const data = document.createElement('time');
  data.dateTime = release.published_at;
  data.textContent = dataLonga(release.published_at);
  nota.append(titulo, data);

  const lista = document.createElement('ul');
  for (const linha of (release.body || '').split('\n')) {
    const texto = linha.replace(/\*\*/g, '').replace(/^\s*[-*]\s+/, '').trim();
    if (!texto || texto.startsWith('#')) continue;
    const item = document.createElement('li');
    item.textContent = texto;
    lista.append(item);
  }
  if (lista.children.length) nota.append(lista);
  return nota;
}

async function carregar() {
  try {
    const resposta = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=10`);
    if (!resposta.ok) throw new Error(resposta.status);
    const releases = (await resposta.json()).filter((r) => !r.draft && !r.prerelease);
    const arquivo = releases[0]?.assets.find((a) => a.name === ARQUIVO);

    if (!arquivo) {
      botao.setAttribute('aria-disabled', 'true');
      botao.removeAttribute('href');
      botao.textContent = 'Em breve';
      versao.textContent = 'A primeira versão está sendo preparada.';
      semNotas.textContent = 'As novidades aparecem aqui quando sair a primeira versão.';
      return;
    }
    botao.href = arquivo.browser_download_url;
    versao.textContent = `Versão ${releases[0].tag_name.replace(/^v/, '')}, ${Math.round(arquivo.size / 1048576)} MB, grátis para Windows 10 e 11`;
    semNotas.remove();
    novidades.append(...releases.slice(0, 4).map(montarNota));
  } catch {
    // Sem resposta do GitHub: o botão continua funcionando pelo endereço fixo
    semNotas.textContent = 'Não deu para carregar as novidades agora. ';
    const link = document.createElement('a');
    link.href = `https://github.com/${REPO}/releases`;
    link.textContent = 'Veja no GitHub';
    semNotas.append(link);
  }
}

carregar();
