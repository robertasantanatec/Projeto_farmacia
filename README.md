
# LocalizaFarma (PWA simples)

Projeto: PWA puro (HTML/CSS/JS) que consulta farmácias próximas usando OpenStreetMap (Nominatim + Overpass API).

### Como usar localmente
1. Descompacte o projeto e abra o `index.html` em um servidor estático (recomendado). Exemplo usando Python:
   - `python -m http.server 8000`
   - Acesse `http://localhost:8000`
2. Clique em **Perto de mim** para permitir geolocalização ou pesquise uma cidade/rua.

### APIs públicas usadas
- Nominatim (geocoding): https://nominatim.openstreetmap.org
- Overpass API (consulta de POIs): https://overpass-api.de/api/interpreter

### Deploy (GitHub Pages)
1. Crie um repositório no GitHub (ex: `localizafarma`).
2. Suba os arquivos do projeto (commit + push).
3. Vá em Settings → Pages → Source → Branch `main` (ou `gh-pages`) e selecione `/ (root)`.
4. O site ficará disponível em `https://<seu-usuario>.github.io/<repo>/`

### Deploy (Netlify)
1. Crie uma conta no Netlify e clique em "Add new site" → "Deploy manually".
2. Faça upload do conteúdo da pasta `localizafarma_deploy` (ou conecte ao GitHub e selecione o repositório).
3. Pronto — o Netlify fornecerá a URL do site.

### Observações
- A API Overpass tem limites de uso: consultas muito grandes podem falhar. O app limita resultados e usa um raio padrão de 5km.
- Para um fluxo mais robusto/produção, considere adicionar paginação e cache de respostas.
