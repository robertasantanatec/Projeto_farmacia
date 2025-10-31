#!/bin/bash
echo "🚀 Iniciando deploy do projeto LocalizaFarma..."

# Verifica se o Git está instalado
if ! command -v git &> /dev/null
then
    echo "❌ Git não encontrado. Instale o Git e tente novamente."
    exit
fi

# Pergunta o link do repositório
read -p "👉 Informe o link do seu repositório GitHub (ex: https://github.com/usuario/localizafarma.git): " repo

# Inicializa o repositório
git init
git branch -M main
git add .
git commit -m "Initial commit - LocalizaFarma PWA"

# Conecta ao GitHub
git remote add origin "$repo"

# Faz o push inicial
git push -u origin main

echo "✅ Projeto LocalizaFarma enviado com sucesso para o GitHub!"
echo "Agora, acesse seu repositório → Settings → Pages → selecione 'Deploy from branch' → main / (root)"
echo "🌐 Após alguns minutos, seu site estará disponível no GitHub Pages!"
