# Quiz Pop 🎮

Um jogo de quiz interativo sobre cultura pop (animes e games) com sistema de streak e recorde persistente usando LocalStorage.

## 🎯 Funcionalidades

- ✅ Perguntas de múltipla escolha sobre animes e games
- ✅ Sistema de streak (sequência de acertos)
- ✅ Recorde salvo no LocalStorage (persiste entre sessões)
- ✅ Feedback visual imediato (verde para correto, vermelho para errado)
- ✅ Design responsivo (desktop e mobile)
- ✅ Interface moderna e intuitiva

## 🚀 Como Usar

1. Abra o arquivo `index.html` no seu navegador
2. Clique em "Iniciar" para começar o quiz
3. Responda as perguntas clicando nos botões de resposta
4. Tente manter sua streak o mais alta possível!
5. Seu recorde será salvo automaticamente

## 📁 Estrutura do Projeto

```
quiz-pop/
├── index.html      # Estrutura HTML do quiz
├── style.css       # Estilos e layout responsivo
├── script.js       # Lógica do jogo e LocalStorage
└── README.md      # Este arquivo
```

## 🎨 Características Visuais

- **Desktop**: Botões de resposta em grid 2x2
- **Mobile**: Botões empilhados verticalmente
- **Cores**: 
  - Verde (#4caf50) para respostas corretas
  - Vermelho (#f44336) para respostas erradas
  - Azul (#2196f3) para elementos principais

## 💾 LocalStorage

O recorde é salvo automaticamente no LocalStorage do navegador com a chave `quizHighScore`. Mesmo fechando o navegador, seu recorde será mantido!

## 🛠️ Tecnologias

- HTML5
- CSS3 (Grid, Flexbox, Media Queries)
- JavaScript (ES6+)
- LocalStorage API

## 📝 Licença

Este projeto é livre para uso e modificação.
