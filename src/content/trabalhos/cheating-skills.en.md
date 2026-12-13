---
cover: ./covers/cheating-skills-en.webp
summary: Nine skills that turn an AI agent into a competent Cheat Engine reverse engineer.
coverAlt: A diagram of the skill tree, with ce-modding at the top and the specialist skills connected below.
linkLabel: See it on GitHub
---

A set of skills for AI agents that drive the Cheat Engine MCP bridge, with around 180 tools. Every conversation enters through **ce-modding**, which sets up the session, holds the shared references and routes to the right specialist.

## The tree

- **ce-game-engines** identifies the engine early and takes the native route for Unity or Unreal.
- **ce-value-scanner** finds where a value lives in memory.
- **ce-code-analyzer** finds the instruction that reads or writes that address.
- **ce-structure-analyst** maps C++ objects, vtables, RTTI and entity lists.
- **ce-function-hunter** finds and calls the game's own functions.
- **ce-pointer-resolver** makes an address survive a restart.
- **ce-code-injector** handles Auto Assembler, code caves and AOB signatures.
- **ce-trainer-builder** packages everything into a cheat table or a trainer.

## The principles

1. **Verified signatures.** Every tool call was checked against the bridge's source. Where its own documentation had drifted, the reference records the real signature.
2. **The deliverable is offsets, not addresses.** A dynamic address dies on the next launch. Pointer chains, AOB signatures and struct offsets survive.
3. **Verification is part of the task.** `success: true` means the call worked, not that the cheat works. Every skill ends with a test inside the game.
4. **Resource discipline.** There are four hardware breakpoints and one scan session. Whatever leaks breaks the next session.
5. **Shared code until proven otherwise.** The most common broken cheat is the one that makes every enemy invincible too.

Made for single-player games, offline modes, private servers and authorised security work.
