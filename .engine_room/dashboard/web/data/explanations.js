// What every hand-written (course) file does, part by part. Generated files explain themselves (see gen.js).
window.EXPLANATIONS = {
 "Program.cs": {
  "summary": "The application's starting point. It creates the game (Game1) and starts it.",
  "sections": [
   {
    "anchor": "public static void Main()",
    "title": "Main – this is where everything starts",
    "text": "`new Game1()` builds the game, `game.Run()` starts the endless loop Update → Draw → Update → Draw… (~60 times per second). `using var` closes the game cleanly when you quit.",
    "how": [
     "You almost never touch this."
    ]
   }
  ]
 },
 "UserInput.cs": {
  "summary": "A static class for the keyboard and the mouse. It remembers the state of the current frame AND of the previous one, so it knows when a key was just pressed or released.",
  "sections": [
   {
    "anchor": "public static void Update()",
    "title": "Update – save the old state, read the new state",
    "text": "Called once per frame from Game1, BEFORE the active screen.",
    "how": []
   },
   {
    "anchor": "public static bool IsKeyDown",
    "title": "IsKeyDown – key held down",
    "text": "True every frame while you hold the key. Good for continuous movement.",
    "how": []
   },
   {
    "anchor": "public static bool IsKeyPressed",
    "title": "IsKeyPressed – just pressed",
    "diagram": {
     "type": "timeline",
     "frames": 8,
     "rows": [
      [
       "key down?",
       [
        0,
        0,
        1,
        1,
        1,
        1,
        0,
        0
       ]
      ],
      [
       "IsKeyDown",
       [
        0,
        0,
        1,
        1,
        1,
        1,
        0,
        0
       ]
      ],
      [
       "IsKeyPressed",
       [
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        0
       ]
      ],
      [
       "IsKeyRelease",
       [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        0
       ]
      ]
     ]
    },
    "text": "True ONLY in the frame where the key goes down (it's down now, it was up before).",
    "how": []
   },
   {
    "anchor": "public static bool IsKeyRelease",
    "title": "IsKeyRelease – just released",
    "diagram": {
     "type": "timeline",
     "frames": 8,
     "rows": [
      [
       "key down?",
       [
        0,
        1,
        1,
        1,
        0,
        0,
        0,
        0
       ]
      ],
      [
       "IsKeyRelease",
       [
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0
       ]
      ]
     ],
     "note": "true in a SINGLE frame"
    },
    "text": "True ONLY in the frame where you lift your finger. Used for menus (ENTER), so one press doesn't skip 2 screens.",
    "how": []
   },
   {
    "anchor": "public static bool IsLeftClick",
    "title": "Mouse click",
    "text": "The same principle: the button is up now, it was down before.",
    "how": []
   }
  ]
 },
 "Sprites/SpriteSheet.cs": {
  "summary": "Shows ONE sprite from a texture organised as a grid (rows × columns). PDF requirement 15.2.2. Inherits from System.Object.",
  "concepts": [
   "Computed properties (=> ...)",
   "Validation in a setter (ArgumentOutOfRangeException)",
   "Constructor chaining (: this(...))",
   "virtual = children may override"
  ],
  "sections": [
   {
    "anchor": "public class SpriteSheet",
    "title": "The class",
    "basic": "A **class** is a blueprint. From the `SpriteSheet` blueprint you create as many objects as you want with `new` (player, ghosts, star), each with its own position and sprite. `public` = any other class can use it. See the lesson **C# from zero → 6 · Classes and objects**.",
    "text": "It has no `: OtherClass`, so it implicitly inherits from System.Object – exactly what the PDF asks for.",
    "how": []
   },
   {
    "anchor": "public Texture2D Texture { get; }",
    "title": "Texture, Rows, Columns",
    "basic": "`{ get; }` without `set` = **anyone can read**, but the value is written **only in the constructor**. Once the sprite sheet is created, the texture and the number of rows can't change anymore, not even from other methods of the class. That way nobody can break them by accident. Lesson **8 · Properties**.",
    "text": "Only `get;` = set once, in the constructor, and never changes after that.",
    "how": []
   },
   {
    "anchor": "public Vector2 TopLeftPosition",
    "title": "Position and size on screen",
    "basic": "`{ get; set; }` = anyone can read **and** change it. The position has to change often (when the object moves), from other classes, so it has full access.",
    "diagram": {
     "type": "sprite",
     "min": 0,
     "max": 0,
     "delay": 8,
     "scales": [
      1,
      2,
      4
     ],
     "note": "the same sprite, different Size (32, 64, 128)"
    },
    "text": "`TopLeftPosition` = the top-left corner on screen. `Size` = how big it's drawn. If Size ≠ the sprite's size, it gets scaled.",
    "how": [
     "To move something: change TopLeftPosition (usually through GameObject.Velocity).",
     "Twice as big: `Size = new Vector2(64, 64)` for a 32×32 sprite."
    ]
   },
   {
    "anchor": "private int _spriteIndex;",
    "title": "SpriteIndex – which sprite is shown",
    "basic": "Here there's a **private field** (`_spriteIndex`, the memory) and a **property** (`SpriteIndex`, the door with a guard).\n- `get => _spriteIndex;` means `get { return _spriteIndex; }`.\n- In `set`, `value` is the number someone is trying to write. If it's below 0 or too big, `throw` stops the game with a clear message. Otherwise it stores it.\n\nThe index is counted **from 0**: the first sprite is 0, the last is `SpriteCount - 1` (63).",
    "diagram": {
     "type": "sheet",
     "highlight": [
      10
     ],
     "note": "index 10 → row 10/8 = 1, column 10%8 = 2"
    },
    "text": "Counts from 0 (top-left) to the right, then the next row. The setter checks that it's between 0 and SpriteCount-1, otherwise it throws an exception (you find bugs fast).",
    "how": [
     "Another sprite: `sprite.SpriteIndex = 60;` (the coin)."
    ]
   },
   {
    "anchor": "public Point SpriteSize =>",
    "title": "SpriteSize – calculated",
    "basic": "`=>` here means **\"is\"**: SpriteSize **is** the texture width / columns. It's recalculated on every read, not stored. The long form: `public Point SpriteSize { get { return new Point(...); } }`. Lesson **9 · What => means**.",
    "text": "Texture width / columns, height / rows. `=>` = recalculated every time you read it.",
    "how": []
   },
   {
    "anchor": "public Rectangle SourceRectangle =>",
    "title": "SourceRectangle – the piece of the texture",
    "basic": "We count **from 0**. Index 10, with 8 columns:\n- `10 / 8 = 1`: int division cuts the decimals, so row **1**, the second row for a human.\n- `10 % 8 = 2`: the remainder, so column **2**, the third column for a human.\n\nMultiplied by 32 px: x = 64, y = 32. Lesson **2 · Operators and counting from 0**.",
    "diagram": {
     "type": "formula",
     "lines": [
      "column = SpriteIndex % Columns",
      "row    = SpriteIndex / Columns",
      "x = column × SpriteSize.X",
      "y = row × SpriteSize.Y"
     ],
     "example": "SpriteIndex 10 → column 2, row 1 → Rectangle(64, 32, 32, 32)"
    },
    "text": "Column = `index % Columns`, row = `index / Columns` (integer division). Multiplied by the size of one sprite = the corner of the piece to cut. E.g. index 10 with 8 columns → column 2, row 1 → (64, 32).",
    "how": []
   },
   {
    "anchor": "public Rectangle DestinationRectangle =>",
    "title": "DestinationRectangle – where on screen",
    "text": "Calculated from TopLeftPosition + Size (PDF requirement). GameObject uses it as the default hitbox.",
    "how": []
   },
   {
    "anchor": "public float Rotation { get; set; }",
    "title": "Rotation, rotation speed, Tint",
    "diagram": {
     "type": "sprite",
     "min": 62,
     "max": 62,
     "delay": 8,
     "rotate": true,
     "note": "the star (62) with RotationSpeed = π/2"
    },
    "text": "Rotation is in radians (π = 180°). RotationSpeed = radians per second. Tint = colors the sprite (White = original colors).",
    "how": [
     "Blinking ghost: `Tint = Color.White * 0.5f` (50% transparency).",
     "`MathHelper.ToRadians(90)` if you want degrees."
    ]
   },
   {
    "anchor": "public SpriteSheet(Texture2D texture, int rows, int columns, int spriteIndex,",
    "title": "The full constructor",
    "basic": "The constructor runs **exactly once, at `new`**. It first checks that the data is good (`throw` if not), then puts it into the object. It's the only place where you're allowed to write to `Texture`, `Rows` and `Columns`, because they only have `{ get; }`. Lesson **10 · Constructors**.",
    "text": "Checks the arguments (texture null, rows/columns ≤ 0) and sets everything. `SpriteIndex = spriteIndex` goes through the setter, so it's validated.",
    "how": []
   },
   {
    "anchor": "int spriteIndex, Vector2 topLeftPosition)",
    "title": "The short constructor",
    "basic": "`: this(...)` = **\"first run my other constructor, with these values\"**. The order:\n1. The full constructor runs, with `size = Vector2.Zero`. It validates and sets everything.\n2. Then the body here sets `Size` to the sprite's real size (32×32).\n\nThat way the validation lives in a single place.",
    "text": "`: this(...)` calls the full constructor, then sets Size = the sprite's original size.",
    "how": []
   },
   {
    "anchor": "public virtual void Update(GameTime gameTime)",
    "title": "Update – the rotation",
    "basic": "`virtual` = child classes (SpriteSheetAnimation) **are allowed** to change this method with `override`. `gameTime.ElapsedGameTime.TotalSeconds` = how long since the last frame (~0.016 s), so the rotation has the same speed on any computer.",
    "text": "`ElapsedGameTime.TotalSeconds` = how many seconds passed since the last frame (~0.016). Multiplying by it makes the speed independent of the FPS. `virtual` → SpriteSheetAnimation overrides it.",
    "how": []
   },
   {
    "anchor": "public virtual void Draw(SpriteBatch spriteBatch)",
    "title": "Draw – rotating around the center",
    "text": "To rotate around the CENTER: `origin` = the sprite's center in the texture, and the destination rectangle is shifted by half its size. Otherwise it would rotate around the top-left corner.",
    "how": [
     "Mirroring (PacMan walking left): replace `SpriteEffects.None` with `SpriteEffects.FlipHorizontally` (you can make a property for it)."
    ]
   }
  ]
 },
 "Sprites/SpriteSheetAnimation.cs": {
  "summary": "A special SpriteSheet that moves from one sprite to the next by itself = animation. It INHERITS from SpriteSheet (PDF requirement 15.2.3). It only overrides Update; the base Draw is enough.",
  "concepts": [
   "Inheritance: `: SpriteSheet`",
   "base(...) in the constructor",
   "override + base.Update(...)"
  ],
  "sections": [
   {
    "anchor": "public class SpriteSheetAnimation : SpriteSheet",
    "title": "Inheritance",
    "basic": "`: SpriteSheet` = **inherits from** SpriteSheet. An animation **is a** sprite sheet that changes by itself. It automatically gets everything the parent has (Texture, SpriteIndex, Draw...) without rewriting it. Lesson **12 · Inheritance**.",
    "diagram": {
     "type": "tree",
     "root": "SpriteSheet",
     "children": [
      "SpriteSheetAnimation"
     ],
     "note": "is-a: an animation IS a special sprite sheet"
    },
    "text": "It gets everything from SpriteSheet for FREE (Texture, SpriteIndex, Draw, ...). It only adds what's about animation.",
    "how": []
   },
   {
    "anchor": "public int MinSpriteIndex",
    "title": "Min / Max / Idle",
    "basic": "`{ get; private set; }` = **anyone reads**, but **only code in this class writes**, i.e. `SetAnimation`, which first checks the values are good. The difference from `{ get; }`: here any method of the class can write, not just the constructor.",
    "diagram": {
     "type": "sprite",
     "min": 16,
     "max": 23,
     "delay": 8,
     "controls": true,
     "note": "red ghost: Min 16, Max 23. Change the values:"
    },
    "text": "The animation goes from Min to Max (inclusive), then starts over. Idle = the sprite shown when the animation is stopped. `private set` = only changes through SetAnimation.",
    "how": []
   },
   {
    "anchor": "private int _animationDelayInFrames;",
    "title": "AnimationDelayInFrames – the speed",
    "diagram": {
     "type": "sprite",
     "min": 0,
     "max": 7,
     "delay": 8,
     "controls": true,
     "note": "player 0..7 – try another delay"
    },
    "text": "How many frames each sprite stays on screen. At 60 FPS: 6 = 10 sprites per second, 12 = 5 per second. Bigger = slower.",
    "how": [
     "Faster animation: a smaller number (minimum 1)."
    ]
   },
   {
    "anchor": "private bool _isAnimationStopped;",
    "title": "IsAnimationStopped",
    "text": "When you set it to true, the setter immediately moves SpriteIndex to Idle (PDF requirement). E.g. PacMan stands still → the animation stops.",
    "how": [
     "In Player: `animation.IsAnimationStopped = Velocity == Vector2.Zero;`"
    ]
   },
   {
    "anchor": "public SpriteSheetAnimation(Texture2D texture, int rows, int columns,",
    "title": "The full constructor",
    "basic": "`: base(...)` = **\"first build the parent part (SpriteSheet) with these values\"**. The parent runs FIRST, then the body here adds the animation part. Compare with `: this(...)`, which calls a constructor of the **same** class.",
    "text": "`: base(...)` calls SpriteSheet's constructor (starts on MinSpriteIndex), then sets the animation data through SetAnimation (which also validates it).",
    "how": []
   },
   {
    "anchor": "int columns, Vector2 topLeftPosition,",
    "title": "The short constructor",
    "text": "`: this(...)` calls the full constructor with size 0, then sets the sprite's original size. Idle = the first sprite.",
    "how": []
   },
   {
    "anchor": "public void SetAnimation(",
    "title": "SetAnimation – change the animation",
    "text": "An extra on top of the PDF (\"surprise me\"): you change the sprite range without creating another object. Useful when a ghost turns around or gets scared.",
    "how": [
     "Scared ghost: `anim.SetAnimation(48, 51, 48);`",
     "Back to normal (e.g. red ghost, row 2): `anim.SetAnimation(16, 23, 16);`"
    ]
   },
   {
    "anchor": "public override void Update(GameTime gameTime)",
    "title": "Update – the animation engine",
    "basic": "`override` = **\"I change the parent's virtual method\"**. `base.Update(gameTime)` = first do what the parent did (the rotation), then my part. If you forget `base.Update`, the rotation stops working.",
    "diagram": {
     "type": "flow",
     "steps": [
      "base.Update (rotation)",
      "IsAnimationStopped? → return",
      "_frameCounter++",
      "counter ≥ delay? → SpriteIndex + 1 (or Min)"
     ]
    },
    "text": "1) `base.Update` = what the parent did (the rotation). 2) if it's stopped, done. 3) count the frames; at AnimationDelayInFrames go to the next sprite or back to Min.",
    "how": []
   }
  ]
 },
 "GameObjects/GameObject.cs": {
  "summary": "The ABSTRACT base class for everything that has logic and appears on screen (Player, ghosts, pickups...). Mandatory requirement: the game must inherit from an abstract GameObject.",
  "concepts": [
   "abstract: you can't do `new GameObject(...)`",
   "Composition: a GameObject HAS a SpriteSheet (it doesn't BE one)",
   "Polymorphism: Visualization can be a SpriteSheet or a SpriteSheetAnimation",
   "virtual: children change the behaviour"
  ],
  "sections": [
   {
    "anchor": "public abstract class GameObject",
    "title": "Why abstract and why composition",
    "basic": "`abstract` = **you can't do `new GameObject(...)`**, only from the child classes (Player, Ghost). It's a general blueprint.\n\n**Composition (has-a):** a ghost **has** an image, it **is not** an image. That's why GameObject holds a SpriteSheet as a property instead of inheriting from it. Lesson **14 · Composition**.",
    "diagram": {
     "type": "tree",
     "root": "GameObject (abstract)",
     "children": [
      "Player",
      "Ghost",
      "Pellet"
     ],
     "has": "SpriteSheet Visualization",
     "note": "is-a downwards, has-a to the right"
    },
    "text": "A ghost IS not a sprite – the sprite is just how it looks. That's why GameObject HOLDS a SpriteSheet instead of inheriting from it (PDF 15.3.1).",
    "how": []
   },
   {
    "anchor": "public SpriteSheet Visualization",
    "title": "Visualization",
    "basic": "`protected set` = **anyone reads**, but **only GameObject and its children write** (Player, Ghost...). PlayScreen can't change a ghost's image.",
    "text": "The type is SpriteSheet, but you can also put a SpriteSheetAnimation in it (because it inherits from it). `protected set` = only this class and its children can change it.",
    "how": []
   },
   {
    "anchor": "public Vector2 TopLeftPosition",
    "title": "Wrappers: TopLeftPosition, Size, DestinationRectangle",
    "text": "They just forward to Visualization. That way you write `ghost.TopLeftPosition` instead of `ghost.Visualization.TopLeftPosition`.",
    "how": []
   },
   {
    "anchor": "public virtual Rectangle HitBox",
    "title": "HitBox – for collisions",
    "text": "By default = DestinationRectangle. Since it's virtual, you can make it smaller in a child class.",
    "how": [
     "A smaller hitbox in Player:\n`public override Rectangle HitBox { get { Rectangle r = DestinationRectangle; r.Inflate(-6, -6); return r; } }`"
    ]
   },
   {
    "anchor": "public bool IsActive",
    "title": "IsActive",
    "text": "False = the object is no longer updated, drawn, or collided with. E.g. an eaten pellet.",
    "how": [
     "Eaten pellet: `pellet.IsActive = false;`"
    ]
   },
   {
    "anchor": "public Vector2 Velocity",
    "title": "Velocity – the speed",
    "diagram": {
     "type": "vector",
     "vx": 120,
     "vy": 0,
     "note": "TopLeftPosition += Velocity × seconds"
    },
    "text": "In pixels per SECOND (X, Y). (100, 0) = 100 px/s to the right. MoveGameObject adds it to the position.",
    "how": [
     "Up: (0, -speed) · down: (0, speed) · left: (-speed, 0)."
    ]
   },
   {
    "anchor": "public virtual bool IsOutOfBounds",
    "title": "IsOutOfBounds",
    "text": "True if the whole hitbox is outside the window. Update uses it to deactivate the object.",
    "how": [
     "PacMan has a tunnel (exit right, enter left): override it in Player, return false, and move the position in MoveGameObject."
    ]
   },
   {
    "anchor": "public float InitialRotation",
    "title": "InitialRotation + Forward",
    "text": "If in the texture the sprite \"looks\" up instead of right, InitialRotation corrects that. Forward = the vector of length 1 in the direction the object is facing.",
    "how": []
   },
   {
    "anchor": "protected GameObject(SpriteSheet visualization)",
    "title": "Protected constructor",
    "basic": "A `protected` constructor can only be called by child classes, through `: base(visualization)`. That way you guarantee every GameObject has a visualization right from creation.",
    "text": "Protected = only children can call it, through `: base(visualization)`.",
    "how": []
   },
   {
    "anchor": "public virtual void Update(GameTime gameTime)",
    "title": "Update – the order matters",
    "diagram": {
     "type": "flow",
     "steps": [
      "IsActive? otherwise return",
      "MoveGameObject(gameTime)",
      "IsOutOfBounds → IsActive = false",
      "Visualization.Update(gameTime)"
     ]
    },
    "text": "Inactive → nothing. Otherwise: move, check whether it left the screen (AFTER moving), update the visualization (otherwise the animation would freeze).",
    "how": []
   },
   {
    "anchor": "public virtual void MoveGameObject(GameTime gameTime)",
    "title": "MoveGameObject",
    "diagram": {
     "type": "vector",
     "vx": 80,
     "vy": -60,
     "note": "Velocity (80, -60): right + up"
    },
    "text": "Position += velocity × time. Virtual: a ghost with AI can override it to pick its own direction.",
    "how": []
   },
   {
    "anchor": "public virtual void Draw(SpriteBatch spriteBatch)",
    "title": "Draw",
    "text": "Inactive → don't draw. Otherwise draw the visualization.",
    "how": []
   },
   {
    "anchor": "public bool IsCollidingWith(GameObject other)",
    "title": "Collision",
    "diagram": {
     "type": "collision",
     "note": "drag the yellow square over the grey one"
    },
    "text": "Two active objects collide if their hitboxes intersect (`Rectangle.Intersects`).",
    "how": [
     "In PlayScreen: `if (player.IsCollidingWith(ghost)) { ... }`"
    ]
   }
  ]
 },
 "Screens/Screen.cs": {
  "summary": "The ABSTRACT base class of every screen. It says what every screen must have (Initialize, Update, Draw: all abstract) and gives all of them one shared helper, DrawCentered.",
  "sections": [
   {
    "anchor": "public abstract class Screen",
    "title": "Abstract methods",
    "diagram": {
     "type": "tree",
     "root": "Screen (abstract)",
     "children": [
      "StartScreen",
      "PlayScreen",
      "GameOverScreen"
     ],
     "note": "each one MUST implement Initialize, LoadContent, Update, Draw"
    },
    "text": "`abstract` = no body, the child MUST write `public override void ...`. That way Game1 can call `ActiveScreen.Update(...)` without knowing which screen it is.",
    "how": [
     "New screen: see the recipe \"Add a new screen\"."
    ]
   },
   {
    "anchor": "protected static void DrawCentered(",
    "title": "DrawCentered: shared by every screen",
    "text": "A normal (not abstract) method inside an abstract class: it has a body, and every child gets it. `protected` = only the screens can use it. `MeasureString` tells how wide the text is, so it can be put at (window width − text width) / 2.",
    "how": []
   }
  ]
 },
 "GameSettings.cs": {
  "summary": "The general part of GameSettings (a `static partial` class, split over three files): the window size and the active screen.",
  "concepts": [
   "static: one for the whole game",
   "partial: one class written in several files"
  ],
  "sections": [
   {
    "anchor": "public const int TARGETWINDOWWIDTH",
    "title": "The window size",
    "text": "`TARGETWINDOWWIDTH = MAZEWIDTH * CELLSIZE + HUDWIDTH`: exactly the map plus the HUD column. A `const` may use other constants, even from another file of the same partial class. Used by Game1 (the window), the screens (centering) and GameObject.IsOutOfBounds.",
    "how": []
   },
   {
    "anchor": "public static Screen ActiveScreen",
    "title": "ActiveScreen: the screen that runs now",
    "text": "Its type is `Screen` (the base class), so it can hold ANY screen. Game1 only ever calls `ActiveScreen.Update` and `ActiveScreen.Draw`: polymorphism.",
    "how": []
   },
   {
    "anchor": "public static void ChangeScreen(Screen screen)",
    "title": "ChangeScreen: switch screens",
    "text": "Gets a NEW screen, calls its `Initialize` and makes it active: `GameSettings.ChangeScreen(new PlayScreen());`. Every screen is made only when it is needed; the old one is held by nobody anymore and the garbage collector cleans it up.",
    "how": [
     "New game = `new PlayScreen()` = everything from zero. Nothing has to be reset by hand."
    ]
   }
  ]
 },
 "Screens/GameOverScreen.cs": {
  "summary": "The last screen. It gets the score and whether you won. If the score makes the top 10, you type your name and it is saved in highscores.txt. Then it shows the top 10 (name, score, date, sorted).",
  "concepts": [
   "A constructor with parameters: the data comes from the screen before",
   "Two modes in one screen (bool _enteringName)",
   "string.Format with alignment"
  ],
  "sections": [
   {
    "anchor": "public GameOverScreen(int score, bool won)",
    "title": "The constructor: what it gets",
    "text": "PlayScreen writes `new GameOverScreen(_score, true/false)`, so the score arrives here without a global variable. `readonly`: set in the constructor, never changed after.",
    "how": []
   },
   {
    "anchor": "public override void Initialize()",
    "title": "Initialize: type a name?",
    "text": "`HighscoreList.IsHighscore(_score)`: if the score makes the top 10, the screen starts in “type your name” mode.",
    "how": []
   },
   {
    "anchor": "public override void Update(GameTime gameTime)",
    "title": "Update: two modes",
    "text": "While you type the name, only `UpdateNameInput` runs (then `return`). Otherwise ENTER goes back to the StartScreen.",
    "how": []
   },
   {
    "anchor": "private void UpdateNameInput()",
    "title": "Typing the name",
    "text": "`for (Keys key = Keys.A; key <= Keys.Z; key++)`: in the Keys enum the letters A–Z have consecutive numbers, so a for loop can walk over them like numbers. A letter that was just pressed is added to `_name`. Backspace removes the last letter (`Substring`). ENTER saves it with `HighscoreList.Add`, using `DEFAULTPLAYERNAME` if you typed nothing.",
    "how": [
     "Digits in names: another loop over `Keys.D0`–`Keys.D9`."
    ]
   },
   {
    "anchor": "public override void Draw(SpriteBatch spriteBatch)",
    "title": "Draw: the table",
    "text": "`string.Format(\"{0,2}. {1,-8} {2,6}  {3:yyyy-MM-dd}\", ...)`: `,2` = 2 characters wide, aligned right; `,-8` = 8 wide, aligned left; `:yyyy-MM-dd` = the date format. The font is Consolas (every letter equally wide), so the columns line up.",
    "how": []
   }
  ]
 },
 "Grid.cs": {
  "summary": "Converts between pixels and cells. That is all: the map lives in Maze, the window size in GameSettings.",
  "sections": [
   {
    "anchor": "public static Point PointToGrid(Vector2 coordonates)",
    "title": "PointToGrid: pixels to a cell",
    "text": "Divide by CELLSIZE (dividing ints rounds down). Pixel (70, 40) with 32-pixel cells is cell (2, 1). Two versions (overloads): one for Vector2, one for Point.",
    "how": []
   },
   {
    "anchor": "public static Vector2 GridToPoint(Point cell)",
    "title": "GridToPoint: a cell to pixels",
    "text": "Multiply by CELLSIZE: cell (2, 1) is pixel (64, 32), the top-left corner of the cell. Used by every object (where to go) and by MazeRenderer (where to draw).",
    "how": []
   }
  ]
 },
 "Maze/CellType.cs": {
  "summary": "What a cell can be: Wall, Path, House (inside the ghost house), Door.",
  "sections": [
   {
    "anchor": "public enum CellType",
    "title": "enum",
    "text": "An `enum` is a fixed list of names. Safer than using 0/1/2/3: a typo is a compile error.",
    "how": [
     "Objects (pellets, ghosts) are not cell types: they are GameObjects standing on Path cells."
    ]
   }
  ]
 },
 "Maze/MazeRenderer.cs": {
  "summary": "Draws a Maze with the tiles of maze_chase_walls.png. One SpriteSheet is reused for every cell: only its SpriteIndex and position change.",
  "sections": [
   {
    "anchor": "private const int WALLSHEETROWS = 3;",
    "title": "The wall sheet",
    "text": "256 × 96 pixels = 8 columns × 3 rows of 32 pixels. Tile 21 is the floor, 16 and 18 the door (horizontal, vertical).",
    "how": []
   },
   {
    "anchor": "public void Draw(SpriteBatch spriteBatch)",
    "title": "Draw: floor first, then the wall",
    "text": "For every cell: first the floor (the wall tiles have transparent parts), then the wall or the door on top.",
    "how": []
   },
   {
    "anchor": "private int WallTile(Point cell)",
    "title": "The bitmask: which wall piece",
    "text": "Every solid neighbour adds one number: up = 1, right = 2, down = 4, left = 8. Because they are powers of 2, every combination gives a different sum (0–15), and that sum is exactly the tile's index in the sheet. Up + down = 5 = the vertical piece; all four = 15 = a filled block.",
    "how": []
   },
   {
    "anchor": "private bool IsSolid(Point cell)",
    "title": "IsSolid",
    "text": "Walls and the door count as solid (so the house wall connects to the door). Outside the map counts as not solid, so the border looks like a border.",
    "how": []
   },
   {
    "anchor": "private int DoorTile(Point cell)",
    "title": "The door",
    "text": "If the house is above or below the door, the door is horizontal (tile 16), otherwise vertical (tile 18).",
    "how": []
   }
  ]
 },
 "Highscores/HighscoreEntry.cs": {
  "summary": "One line of the top: name, score, date. It can turn itself into a line of the file (ToLine) and back (FromLine).",
  "sections": [
   {
    "anchor": "public string ToLine()",
    "title": "ToLine: into the file",
    "text": "For example `OCEAN;2440;2026-12-14`. The `;` separates the fields. The date is always written the same way (`InvariantCulture`), whatever language Windows is in.",
    "how": []
   },
   {
    "anchor": "public static HighscoreEntry FromLine(string line)",
    "title": "FromLine: out of the file",
    "text": "A factory method (like `Maze.FromText`): `Split(';')` cuts the line into 3 parts. `int.TryParse` and `DateTime.TryParseExact` do NOT crash on wrong text: they return `false`. Then the method returns `null` and the broken line is skipped, so a badly hand-edited highscores.txt never breaks the game.",
    "how": []
   }
  ]
 },
 "Highscores/HighscoreList.cs": {
  "summary": "The top 10, saved in highscores.txt (next to the .exe, in bin/Debug/net8.0). A static class: one list for the whole game, loaded once in Game1.LoadContent and saved after every new score.",
  "concepts": [
   "File I/O: File.ReadAllLines / WriteAllLines",
   "List.Sort with a comparison (lambda)",
   "static class"
  ],
  "sections": [
   {
    "anchor": "public static int Best",
    "title": "Best",
    "text": "The list is always sorted, so the first entry is the best score. An empty list gives 0. The HUD uses it.",
    "how": []
   },
   {
    "anchor": "public static void Load()",
    "title": "Load: reading",
    "text": "If the file does not exist (the first time), the list stays empty. Otherwise every line goes through `HighscoreEntry.FromLine`; the `null` ones (broken lines) are skipped.",
    "how": []
   },
   {
    "anchor": "public static bool IsHighscore(int score)",
    "title": "IsHighscore",
    "text": "0 never counts. With fewer than 10 scores, every score gets in. Otherwise it must beat the last one.",
    "how": []
   },
   {
    "anchor": "private static void SortAndTrim()",
    "title": "Sort and cut",
    "text": "`Entries.Sort((a, b) => b.Score.CompareTo(a.Score))`: Sort gets a rule to compare two entries. `(a, b) => ...` is a lambda, a small function without a name. Comparing `b` with `a` (reversed) sorts from high to low. Then `RemoveRange` cuts everything after place 10.",
    "how": [
     "Low to high would be `a.Score.CompareTo(b.Score)`."
    ]
   },
   {
    "anchor": "private static void Save()",
    "title": "Save: writing",
    "text": "Every entry becomes a line with `ToLine()`, and `File.WriteAllLines` writes the whole file again.",
    "how": [
     "Reset the top: delete highscores.txt in bin/Debug/net8.0."
    ]
   }
  ]
 }
};

window.REQUIREMENTS = [
 [
  "MonoGame C#",
  true
 ],
 [
  "At least 5 classes of your own (not the ones from the PDF)",
  true
 ],
 [
  "Inheritance from an abstract class GameObject",
  true
 ],
 [
  "StartScreen with the keys explained (user manual)",
  true
 ],
 [
  "A playable PlayScreen",
  true
 ],
 [
  "GameOverScreen with a high score list (top 10: name, score, date, sorted; add your name)",
  true
 ],
 [
  "1 Player",
  true
 ],
 [
  "At least 3 kinds of enemies / pickups with different behaviour",
  true
 ],
 [
  "A List or another collection",
  true
 ],
 [
  "HUD with timer, score and high score",
  true
 ],
 [
  "Audio",
  true
 ],
 [
  "File I/O: the high scores in a .txt file",
  true
 ],
 [
  "Player class description (LEHO assignment, week 2 lab)",
  true
 ],
 [
  "V1 handed in",
  true
 ],
 [
  "V2 handed in",
  true
 ],
 [
  "FINAL handed in before January 3rd, 23:59",
  false
 ]
];
