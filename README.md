# Paw Quest

**An illustrated woodland fantasy RPG inspired by classic Japanese role-playing games.**

Paw Quest is an original, browser-based, 2D fantasy role-playing game following the adventures of Lyra, a young calico cat, and her companions. The game combines exploration, turn-based combat, character progression, environmental puzzles, and character-driven storytelling in an expanding woodland world.

## Play Paw Quest

**[Play Paw Quest](https://iramler.github.io/paw-quest/)**

The game runs directly in modern web browsers without requiring installation. Keyboard, game controller, and mobile touchscreen controls are supported.

- [Development Preview](https://iramler.github.io/paw-quest/preview/)
- [About Paw Quest and Its Development](https://iramler.github.io/paw-quest/about/)

## Game Features

- An original fantasy world with interconnected regions, settlements, forests, and caves.
- Turn-based combat inspired by classic JRPGs.
- Character progression, special abilities, combination attacks, and status effects.
- Interactive NPCs, environmental puzzles, and branching exploration.
- Illustrated character portraits, animated sprites, and scripted cinematics.
- Original game artwork, musical arrangements, and sound effects.
- Multiple difficulty settings.
- In-game journal, regional map, bestiary, and battle history.
- Save-anywhere functionality, multiple save slots, autosaving, and save-file import and export.
- Keyboard, touchscreen, and game controller support.

## Technical Architecture

Paw Quest is powered by a custom-built, modular JavaScript RPG engine developed specifically for the game. It does not rely on an external game engine such as Unity, Unreal Engine, Godot, Phaser, or RPG Maker.

The engine is built directly on standard web technologies, allowing the game to run natively in a browser while maintaining extensive control over its gameplay mechanics, graphical presentation, and technical architecture.

### Technology Stack

| Technology | Application |
|---|---|
| JavaScript (ES Modules) | Core engine, gameplay logic, and game systems |
| HTML5 Canvas 2D | Environmental rendering, sprites, and visual effects |
| HTML5 and CSS | User interface, menus, dialogue, and responsive layouts |
| Browser Audio APIs | Music, sound effects, and audio management |
| Browser Storage APIs | Save files, settings, and persistent game state |
| Node.js | Development utilities, automated testing, and gameplay simulations |
| GitHub Pages | Browser-based game distribution |

The project currently has no declared external runtime package dependencies.

### Engine Subsystems

The Paw Quest engine consists of several interconnected systems:

- **Exploration Engine:** Tile-based movement, collision detection, environmental interactions, regional transitions, and encounter management.
- **Rendering Engine:** Terrain, character sprites, environmental artwork, animation, elevation, and visual effects.
- **Combat Engine:** Turn-based battle resolution, damage calculations, enemy behavior, special abilities, status effects, and combination attacks.
- **Narrative Engine:** Dialogue, scripted events, cinematics, quest progression, and conditional interactions.
- **Audio Engine:** Context-sensitive soundtracks, sound effects, musical transitions, and cinematic audio cues.
- **Progression Engine:** Character statistics, experience, abilities, party management, and difficulty settings.
- **Persistence System:** Save management, battle continuation, settings, and persistent world state.
- **Input System:** Unified keyboard, touchscreen, and game controller support.

The architecture separates game content, gameplay rules, and presentation where practical, supporting incremental improvements and the development of future chapters.

## Artistic Direction

Paw Quest draws inspiration from classic JRPGs while developing its own illustrated woodland fantasy aesthetic.

The game's visual identity emphasizes:

- Expressive animal characters.
- Illustrated environments with a painterly aesthetic.
- Atmospheric woodland settings.
- Distinctive character and monster designs.
- Storytelling through environmental details, animation, and music.

Visual assets are developed using generative AI tools through an iterative process of human creative direction, evaluation, refinement, and approval.

The long-term graphical roadmap includes richer environmental layering, improved depth and lighting, more expressive animations, and increasingly immersive environments.

## Development Philosophy

Paw Quest is an experiment in human-directed, AI-assisted game development.

The project explores how modern generative AI tools can support the creation of a cohesive, original role-playing game through an iterative development process.

Human creative direction guides the game's story, characters, artistic identity, gameplay mechanics, balance, and overall player experience. AI tools assist with software engineering, artwork production, music development, technical documentation, testing, and implementation.

Development emphasizes:

- Iterative design and playtesting.
- Human review and approval of creative assets.
- Modular and maintainable software architecture.
- Automated testing of gameplay systems.
- Version-controlled development and deployment.
- Continuous refinement based on player experience.

Rather than generating a game through a single prompt, Paw Quest is being developed through an ongoing collaborative process involving design, implementation, evaluation, and revision.

## Project Status

**Chapter 1 — Christmas 2026 Release**

Chapter 1 establishes the world of Paw Quest, introduces its central characters, and provides the foundation for future adventures.

Paw Quest is designed as an expanding, multi-chapter RPG. Future development will build upon the existing engine, introducing new regions, characters, enemies, gameplay mechanics, and narrative arcs.

Planned areas of continued development include:

- Next-generation environmental rendering.
- Expanded exploration mechanics.
- Improved character and environmental animation.
- More sophisticated enemy behavior.
- Additional combat abilities and challenges.
- Expanded accessibility and mobile controls.
- Additional story chapters.

## Project Links

- [Official Game](https://iramler.github.io/paw-quest/)
- [Development Preview](https://iramler.github.io/paw-quest/preview/)
- [About and Development Process](https://iramler.github.io/paw-quest/about/)
- [GitHub Repository](https://github.com/iramler/paw-quest)
- [Issue Tracker](https://github.com/iramler/paw-quest/issues)

---

*An ongoing adventure in storytelling, game design, software engineering, and human–AI creative collaboration.*
