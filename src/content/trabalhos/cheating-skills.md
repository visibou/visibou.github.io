---
title: Cheat Engine Agent Skills
kind: ia
year: 2026
summary: Nove skills que transformam um agente de IA num engenheiro reverso competente no Cheat Engine.
color: "#22B455"
cover: ./covers/cheating-skills.webp
coverAlt: Diagrama da árvore de skills, com ce-modding no topo e as skills especialistas ligadas abaixo.
size: pequena
order: 5
featured: true
link: https://github.com/visibou/cheating-skills
linkLabel: Ver no GitHub
repo: https://github.com/visibou/cheating-skills
madeWith: [Agent Skills, MCP, Cheat Engine]
---

Um conjunto de skills para agentes de IA que usam a ponte MCP do Cheat Engine, com cerca de 180 ferramentas. Toda conversa entra pela **ce-modding**, que prepara a sessão, guarda as referências compartilhadas e encaminha para a especialista certa.

## A árvore

- **ce-game-engines** identifica a engine cedo e pega o caminho nativo quando é Unity ou Unreal.
- **ce-value-scanner** acha onde um valor mora na memória.
- **ce-code-analyzer** acha a instrução que lê ou escreve aquele endereço.
- **ce-structure-analyst** mapeia objetos C++, vtables, RTTI e listas de entidades.
- **ce-function-hunter** encontra e chama as funções do próprio jogo.
- **ce-pointer-resolver** faz um endereço sobreviver a um reinício.
- **ce-code-injector** cuida de Auto Assembler, code caves e assinaturas AOB.
- **ce-trainer-builder** empacota tudo numa cheat table ou num trainer.

## Os princípios

1. **Assinaturas verificadas.** Cada chamada de ferramenta foi conferida contra o código da ponte. Onde a documentação dela estava desatualizada, a referência registra a assinatura real.
2. **O entregável são offsets, não endereços.** Um endereço dinâmico morre no próximo boot. Cadeias de ponteiros, assinaturas AOB e offsets de struct sobrevivem.
3. **Verificar faz parte da tarefa.** `success: true` quer dizer que a chamada funcionou, não que o cheat funciona. Toda skill termina com um teste dentro do jogo.
4. **Disciplina de recursos.** Existem quatro breakpoints de hardware e uma sessão de scan. O que vaza quebra a próxima sessão.
5. **Código compartilhado até prova em contrário.** O cheat quebrado mais comum é o que deixa todo inimigo invencível também.

Feito para jogos single-player, modos offline, servidores privados e trabalho de segurança autorizado.
