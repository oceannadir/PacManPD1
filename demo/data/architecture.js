// =====================================================================
//  The texts of the project map (the architecture window).
//  The structure (classes, arrows, call trees, who sends what) is read
//  from the code; only the hand-written explanations live here.
// =====================================================================
window.ARCH = {

categories: {
  start:   { n: "0", title: "Startup", short: "the program starts here",
    text: "Windows runs `Main()` from `Program.cs`. It makes one `Game1` object and starts the game loop with `Run()`. You never touch this again." },
  core:    { n: "1", title: "Engine", short: "loads everything, runs the loop",
    text: "`Game1` is the conductor. It inherits from MonoGame's `Game`, so MonoGame calls its `Initialize`, `LoadContent`, and then `Update` and `Draw` about 60 times per second.\n\nIt holds **no game logic**. It does three things:\n1. loads the pictures, font and sounds once and puts them in `GameSettings`;\n2. shows the first screen: `ChangeScreen(new StartScreen())`;\n3. every frame: reads the keyboard, then calls `Update`/`Draw` on the **active screen** only." },
  data:    { n: "2", title: "Shared data", short: "what every class can read",
    text: "`GameSettings` is a **static partial** class: it exists once, every class reads it by its name (`GameSettings.Font`), and it is written over three files:\n- `GameSettings.cs`: the window size, `ActiveScreen`, `ChangeScreen`;\n- `GameSettings.Project.cs`: every number of the game (no magic numbers), the textures, font and sounds;\n- `GameSettings.Maze.cs`: the map as text, and `CurrentMaze`.\n\nIt is the box that connects classes without passing objects through every constructor." },
  input:   { n: "3", title: "Input", short: "the keyboard, read once per frame",
    text: "`UserInput` reads the keyboard and mouse **once per frame** (at the start of `Game1.Update`) and keeps the previous state too. So it can answer “was the key *just* pressed?” (`IsKeyPressed`) and “*just* released?” (`IsKeyRelease`). Without the previous state, one ENTER held down would skip two screens." },
  screens: { n: "4", title: "Screens", short: "start, game, game over",
    text: "Every screen inherits from `Screen` (abstract) and **must** have `Initialize`, `Update` and `Draw`.\n\n`Game1` only knows the type `Screen`: `ActiveScreen` can hold any of them and `ActiveScreen.Update(...)` runs the Update of the real one. That is **polymorphism**.\n\nA screen is made only when you go to it: `GameSettings.ChangeScreen(new PlayScreen());`. The data it needs comes through its constructor: `new GameOverScreen(_score, won)`." },
  objects: { n: "5", title: "Game objects", short: "the things that move and collide",
    text: "`GameObject` (abstract) is the base of everything that lives in the game. It has a position, a size, a `HitBox`, `IsActive`, collision, and it **contains** a `SpriteSheet` (`Visualization`) to draw itself. That is **composition**: a GameObject *has* a SpriteSheet, it *is not* one.\n\n`Player`, `Pellet` and `Ghost` inherit from it; the ghosts inherit from `Ghost` and only change `ChooseDirection`." },
  visual:  { n: "6", title: "Sprites", short: "how a piece of the spritesheet is drawn",
    text: "`SpriteSheet` draws **one cell** of an image cut into rows × columns (index → `SourceRectangle`). `SpriteSheetAnimation` inherits all of it and only adds: go to the next index every few frames (override of `Update`)." },
  world:   { n: "7", title: "Maze · high scores", short: "the map, cells ↔ pixels, the top 10",
    text: "`Maze` holds what every cell is (`CellType`) and where objects start. `MazeRenderer` draws it. `Grid` converts pixels ↔ cells. `HighscoreList` (static) reads and writes `highscores.txt`, one `HighscoreEntry` per line." },
  mono:    { n: "M", title: "MonoGame", short: "the library: its code is not in your project",
    text: "The MonoGame classes the project uses: `Game` (the loop), `SpriteBatch` (draws), `Texture2D`/`SpriteFont` (loaded images/fonts), `SoundEffect`, `ContentManager` (loads from Content), `KeyboardState`/`MouseState`." }
},

classes: {
  Program:        { cat: "start", role: "the entry point", text: "Makes the game and starts it. `using var` closes it cleanly at the end." },
  Game1:          { cat: "core", role: "the conductor: resources, first screen, the loop",
                    text: "The constructor sets the window size (from `GameSettings`). `LoadContent` loads the textures, font and sounds into `GameSettings`, loads the high scores and shows the StartScreen. `Update` reads the input and updates the active screen; `Draw` clears the screen, opens a `SpriteBatch` and lets the active screen draw.",
                    basic: "A conductor: it doesn't play itself, it gives the signal every frame and tells the active screen “your turn”." },
  GameSettings:   { cat: "data", role: "the shared box (static partial)",
                    text: "Constants (window, spritesheet, every number of the game), the resources loaded once, the maze, and **`ActiveScreen`**: the screen running right now. `ChangeScreen(screen)` initializes a new screen and makes it active.",
                    basic: "`static` = no `new GameSettings()`: one box, used through the class name. `partial` = one class written in several files." },
  UserInput:      { cat: "input", role: "this frame's keyboard and mouse", text: "Keeps the current and the previous keyboard state. `IsKeyDown` = held; `IsKeyPressed` = just pressed; `IsKeyRelease` = just released." },
  Screen:         { cat: "screens", role: "what a screen must have (abstract)", text: "You can't write `new Screen()`. It only says what every screen **must** have (`Initialize`, `Update`, `Draw`: all `abstract`) and gives them one helper: `DrawCentered`." },
  StartScreen:    { cat: "screens", role: "the start menu", text: "The animated logo and the manual (the keys). ENTER: `ChangeScreen(new PlayScreen())`, a new game from zero." },
  PlayScreen:     { cat: "screens", role: "the game itself", text: "Builds the maze and every object from the map, updates them, runs every event of **build**, draws everything and the HUD. When the game ends it makes a `GameOverScreen` and gives it the score and whether you won." },
  GameOverScreen: { cat: "screens", role: "game over + top 10", text: "Gets the score through its constructor. If it makes the top 10 you type your name; it is saved with `HighscoreList.Add`. ENTER goes back to the StartScreen." },
  GameObject:     { cat: "objects", role: "the base of every game object (abstract)", text: "Position (`TopLeftPosition`), `Size`, `HitBox`, `IsActive`, `IsCollidingWith`. `Update` moves it and updates its sprite; `Draw` draws it through `Visualization`." },
  Player:         { cat: "objects", role: "the player: arrow keys, cell by cell", text: "Reads the arrow keys (`UserInput`), walks from cell to cell only where the `Maze` is walkable, animates its mouth in the direction it goes. Gives `CurrentCell` and `Direction` to the ghosts." },
  Pellet:         { cat: "objects", role: "a pickup", text: "Only a sprite in the middle of a cell. PlayScreen sets `IsActive = false` when it is eaten." },
  Ghost:          { cat: "objects", role: "what every enemy does (abstract)", text: "Waits in the house, walks out through the door, walks cell by cell, runs away when scared. The one thing it doesn't know is where to go at a crossing: `ChooseDirection` is `abstract`, every kind of ghost decides." },
  SpriteSheet:    { cat: "visual", role: "draws one cell of the spritesheet", text: "`SpriteIndex` → `SourceRectangle` (which piece of the image), `TopLeftPosition` + `Size` → where and how big on the screen." },
  SpriteSheetAnimation: { cat: "visual", role: "a SpriteSheet that animates", text: "Inherits everything from `SpriteSheet`. It only **overrides** `Update`: `base.Update`, then the next index between the first and last one every few frames." },
  Maze:           { cat: "world", role: "the cells and the start places", text: "`Maze.FromText` turns the map strings into cells (factory method). `IsWalkable`, `GetCell`, `SpawnCells('P')`, `DoorExit` answer the questions of the player and the ghosts." },
  MazeRenderer:   { cat: "world", role: "draws the maze", text: "One SpriteSheet reused for every cell; the bitmask of the 4 neighbours picks the wall piece." },
  Grid:           { cat: "world", role: "pixels ↔ cells", text: "`PointToGrid` divides by `CELLSIZE`, `GridToPoint` multiplies." },
  HighscoreList:  { cat: "world", role: "the top 10 (static, file I/O)", text: "Reads `highscores.txt` once, sorts with a lambda, writes the file again after every new score." },
  HighscoreEntry: { cat: "world", role: "one line of the top 10", text: "Name, score, date. `ToLine` writes it as `NAME;SCORE;DATE`, `FromLine` reads it back (or gives `null` for a broken line)." },
  Script:         { cat: "world", role: "one running block script (waits)", text: "Runs a script of **build** that has `wait` blocks: every frame it counts the waiting seconds down, then runs the script to the next `yield return`." }
},
mono: {
  Game: "MonoGame's base class: the loop (Run → Update/Draw), `Content`, `GraphicsDevice`.",
  SpriteBatch: "Collects the drawing calls (Begin … Draw … End) and sends them to the graphics card in one batch.",
  Texture2D: "A loaded image (the spritesheet, the walls).",
  SpriteFont: "A font loaded from Font.spritefont.",
  SoundEffect: "A loaded .wav. `Play()` plays it once.",
  ContentManager: "Loads the files from Content (`Content.Load<T>`).",
  GraphicsDeviceManager: "Sets up the window (the back-buffer size).",
  KeyboardState: "A snapshot of the keyboard.", MouseState: "A snapshot of the mouse."
},

flows: {
  data:    { title: "Who sends what", text: "Every arrow is real data going from one class to another, read from the code: what a **constructor gets** (`new GameOverScreen(_score, won)`), what a **method call passes** (`ActiveScreen.Update(gameTime)`), and what is **written to / read from** the shared box `GameSettings`. Click a class to see only its data." },
  all:     { title: "All connections", text: "Every class, grouped by role. Click a class: what it does, what it contains, what it creates, whom it calls. Its arrows light up." },
  boot:    { title: "Startup", text: "What happens **once**, from double-clicking the game to the first frame. Read from `Program.Main`, the `Game1` constructor and `Game1.LoadContent`." },
  update:  { title: "Update · one frame", text: "What runs **every frame** (~60/s). Where you see **any of** it is polymorphism: only the version of the real screen / object runs." },
  draw:    { title: "Draw · what draws what", text: "Right after Update: who draws what, down to `SpriteBatch.Draw` (a piece of an image) and `DrawString` (text)." },
  screens: { title: "Screens", text: "How you go from one screen to the other: every arrow is a `ChangeScreen(new …)` found in the code, with the key that triggers it and the data the new screen gets." }
},

notes: {
  "Program.Main": "makes Game1 and starts the loop",
  "Game1.Game1": "the window size, the Content folder",
  "Game1.LoadContent": "once: resources, high scores, first screen",
  "Game1.Update": "~60 times per second",
  "Game1.Draw": "right after every Update",
  "UserInput.Update": "the current snapshot becomes the previous one; read a new one",
  "GameSettings.ChangeScreen": "Initialize the new screen, make it active",
  "PlayScreen.Initialize": "builds every object from the map (new game)",
  "PlayScreen.EndGame": "the score goes to the GameOverScreen",
  "Ghost.PickDirection": "house → door, scared → away, else ChooseDirection",
  "SpriteSheet.Draw": "draws the current cell",
  "SpriteSheetAnimation.Update": "base.Update + the next index every N frames"
}
};
