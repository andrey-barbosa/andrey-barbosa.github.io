# Portfólio · Andrey Barbosa

O visual fica em `index.html`, `artigo.html` e `assets/`. Você só edita os arquivos da pasta `data/` e `artigos/`.

## Editar o perfil

Abra `data/perfil.json` e altere os textos. Para colocar foto, envie a imagem para `assets/img/` e escreva o caminho em `"foto"`, por exemplo `"assets/img/foto.jpg"`.

## Adicionar uma solução

Em `data/solucoes.json`, copie um bloco entre `{ }` e preencha:

```json
{
  "titulo": "Nome da solução",
  "tipo": "Dashboard",
  "descricao": "Uma ou duas frases sobre o problema que resolve.",
  "tags": ["Power BI", "Excel"],
  "link": "solucoes/nome-da-pasta/"
}
```

- `tipo`: Dashboard, App, Automação ou o que quiser.
- `link`: vazio (`""`) mostra "Em breve". Pode ser uma pasta do próprio site ou um endereço externo.
- Remova a linha `"exemplo": true` nos itens reais.
- Cuidado com a vírgula entre os blocos `{ }`, exceto depois do último.

## Adicionar um artigo

1. Crie o arquivo `artigos/nome-do-artigo.md` (letras minúsculas, números e hífens, sem acento). Escreva o texto em Markdown. Não repita o título no texto, ele vem do JSON.
2. Em `data/artigos.json`, copie um bloco e preencha:

```json
{
  "id": "nome-do-artigo",
  "titulo": "Título do artigo",
  "data": "2026-12-05",
  "resumo": "Uma frase que aparece na lista.",
  "tags": ["Power Automate"],
  "minutos": 5
}
```

O `id` precisa ser igual ao nome do arquivo `.md`. A ordem na página é pela `data`, do mais recente ao mais antigo.

## Hashtags

Escreva em `"tags"` como quiser, por exemplo `"Power BI"`. A página mostra `#PowerBI` e cria sozinha o botão de filtro. Use sempre a mesma grafia para a mesma ferramenta.

## Editar pelo navegador (sem instalar nada)

No GitHub, abra o arquivo, clique no lápis, edite e clique em **Commit changes**. Para criar um artigo, use **Add file → Create new file** e digite `artigos/nome-do-artigo.md`. O site atualiza em um a dois minutos.

## Ver no computador antes de publicar

O navegador bloqueia a leitura dos arquivos `data/` quando você abre o `index.html` com duplo clique. Use um servidor local. Na pasta do site, rode `python -m http.server 8000` e abra `http://localhost:8000`.

## Atenção

O repositório é público. Não publique dados pessoais, de clientes ou confidenciais do seu trabalho; use dados fictícios ou agregados.
