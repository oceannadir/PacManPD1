// =====================================================================
//  TUTORIALS: Visual Studio, MonoGame and the chapters of the PD1 course
//  (structure follows the table of contents of PlatformDevelopment1.pdf)
//  ex: [...] = ids from exercises.js
// =====================================================================
window.TUTORIALS = [
{ group: "Visual Studio", items: [

{ id: "vs-open", title: "Open and run the project", md: `
## First start
1. Double-click **START.exe**, then click **Open in Visual Studio** in the dashboard. (The solution itself is \`.engine_room\\game\\PacManPD1.sln\`.)
2. The first time, VS downloads the MonoGame packages (NuGet). Wait until the "Restoring packages" bar at the bottom disappears.
3. **F5** = Build + Run with the debugger. **Ctrl+F5** = Run without the debugger (starts faster).
4. If the game window appears, everything works.

> If you get the error "The command dotnet tool restore exited with code 1", open **Tools → Command Line → Developer PowerShell**, type \`dotnet tool restore\`, then press F5 again.

## What happens at Build
- **Restore**: downloads the packages (MonoGame.Framework.DesktopGL).
- **Content build**: \`Content.mgcb\` turns the PNGs and the font into \`.xnb\` files (that's what \`Content.Load\` reads).
- **Compile**: all \`.cs\` files become a \`.dll\` / \`.exe\` in \`bin\\Debug\\net8.0\`.
`, ex: [] },

{ id: "vs-explorer", title: "Solution Explorer and new classes", md: `
## Solution Explorer (Ctrl+Alt+L)
The tree on the right: solution → project → folders (\`Sprites\`, \`GameObjects\`, \`Screens\`, \`Content\`).

## Add a new class
1. Right-click the folder (e.g. \`GameObjects\`) → **Add → Class…** (or **Shift+Alt+C**).
2. Type the name: \`Pellet.cs\` → **Add**.
3. VS creates:
\`\`\`cs
namespace PacManPD1.GameObjects
{
    internal class Pellet
    {
    }
}
\`\`\`
4. **Important:** change the namespace to \`PacManPD1\` (like the rest of the project) and \`internal\` to \`public\`. Otherwise the classes can't "see" each other.
5. Add the inheritance: \`public class Pellet : GameObject\`.
6. Put the cursor on the class name, **Ctrl+.** → **Generate constructor** / **Implement abstract class**: VS writes the skeleton for you.

## Rename something everywhere
Cursor on the name → **Ctrl+R, Ctrl+R** → type the new name → Enter. It changes in the whole project (and the dashboard shows you where).
`, ex: [] },

{ id: "vs-errors", title: "Errors and how to read them", md: `
## Error List (Ctrl+\\, E)
Every error has a code. Double-click → it takes you to the line.

| Code | What it means | What you do |
|---|---|---|
| CS1002 | \`; expected\` | a \`;\` is missing at the end of the line above |
| CS0103 | the name doesn't exist in the context | a typo, or the variable is declared in another \`{ }\` block |
| CS0246 | the type could not be found | a \`using\` is missing or the class is in another namespace |
| CS0029 | cannot convert type X to Y | you put a \`float\` into an \`int\` → cast \`(int)\` |
| CS0161 | not all code paths return a value | a \`return\` is missing after the if/else |
| CS0534 | you don't implement the abstract member | add \`public override ...\` for every abstract method |
| CS0115 | no suitable method found to override | the base method isn't \`virtual\`/\`abstract\` or the signature differs |
| CS1612 | cannot modify the return value | \`sprite.TopLeftPosition.X = 5\` doesn't work (Vector2 is a struct) → \`TopLeftPosition = new Vector2(5, y)\` |

> **Compile time** = VS stops you before it runs. **Run time** = the game crashes while running (e.g. \`NullReferenceException\`, \`ArgumentOutOfRangeException\`).
`, ex: [] },

{ id: "vs-debug", title: "Debugging: breakpoints and stepping", md: `
## Breakpoint
Click the grey margin left of the line (or **F9**) → a red dot appears. When the game gets there, it stops.

## Step by step
| Key | What it does |
|---|---|
| **F5** | continue to the next breakpoint |
| **F10** | Step Over – runs the line without going into methods |
| **F11** | Step Into – goes into the method called on the line |
| **Shift+F11** | Step Out – leaves the current method |
| **Shift+F5** | stops debugging |

## See the values
- **Locals**: all local variables and their values.
- **Watch**: type any expression (e.g. \`_player.SpriteIndex\`).
- Hover a variable → you see its value.

## Conditional breakpoint
Right-click the red dot → **Conditions** → \`SpriteIndex == 7\`. It only stops then. Very useful in Update (which runs 60x per second).

> In games, a breakpoint in Update stops everything. For values that change fast, use \`System.Diagnostics.Debug.WriteLine(...)\` and the **Output** window — or the dashboard's **Live game** page.
`, ex: [] },

{ id: "vs-keys", title: "Shortcuts that save you time", md: `
| Key | What it does |
|---|---|
| **Ctrl+.** | Quick Actions: missing using, generate constructor, implement abstract |
| **F12** | Go To Definition (jump to the class/method) |
| **Shift+F12** | Find All References (who uses this?) |
| **Ctrl+T** | search any file / class / method |
| **Ctrl+K, Ctrl+D** | format the document |
| **Ctrl+K, Ctrl+C / Ctrl+K, Ctrl+U** | comment / uncomment |
| **Ctrl+R, Ctrl+R** | rename everywhere |
| **Alt+↑ / Alt+↓** | move the line up / down |
| **Ctrl+D** | duplicate the line |
| \`prop\` + Tab Tab | writes a property |
| \`ctor\` + Tab Tab | writes a constructor |
| \`for\` / \`foreach\` + Tab Tab | writes the loop |
| \`cw\` + Tab Tab | \`Console.WriteLine()\` |
`, ex: [] },

{ id: "vs-content", title: "Content: PNGs, fonts, sounds", md: `
## MGCB Editor
Double-clicking \`Content\\Content.mgcb\` opens the **MGCB Editor**. If it doesn't open: right-click → **Open With…** → **Add** → program \`dotnet\`, arguments \`mgcb-editor-windows\`.

## Add a file
1. Copy the PNG / WAV into the \`Content\` folder.
2. In the MGCB Editor: right-click \`Content\` → **Add → Existing Item** → pick the file.
3. **Save** (Ctrl+S). At the next build it becomes an \`.xnb\`.
4. In code: \`Content.Load<Texture2D>("name")\` – **without** the extension.

| File | Type in code |
|---|---|
| .png | \`Texture2D\` |
| .spritefont | \`SpriteFont\` |
| .wav (short, effect) | \`SoundEffect\` |
| .mp3 / .ogg (music) | \`Song\` |

> Error "Could not find asset": the name in \`Content.Load\` isn't identical to the file, or the file isn't added to Content.mgcb.
`, ex: [] },

{ id: "vs-handin", title: "Handing in versions on LEHO", md: `
## What you hand in
- **V1**: before the week 2 lab → \`1DAExx_PD1Game_V1_name_firstname\`
- **V2**: before the week 3 lab → \`..._V2_...\`
- **FINAL**: by **3 January, 23:59** → \`..._FINAL_...\` (rar/zip)

Always double-check the dates and names on LEHO itself.

## How to make the zip
1. Click **Export for LEHO** (top right of the dashboard).
2. Fill in your first name, last name, class code (like \`1DAE\`) and group, pick the version.
3. The zip appears in your **Downloads** folder, with exactly the right name, without \`bin\`, \`obj\`, \`.vs\` and the dashboard.
4. Upload it on LEHO to the right assignment (the export window has a button that opens it).
`, ex: [] }
]},

{ group: "MonoGame", items: [

{ id: "mg-loop", title: "Game loop: Initialize, LoadContent, Update, Draw", md: `
## The order
1. **Constructor** – settings (window, Content.RootDirectory).
2. **Initialize** – startup logic. \`base.Initialize()\` calls LoadContent.
3. **LoadContent** – load textures, fonts, sounds (only once).
4. **Update(GameTime)** – logic, ~60x per second.
5. **Draw(GameTime)** – drawing, ~60x per second.

> The rule: **Update changes the state, Draw only shows it.** Don't move objects in Draw.

In this project, Game1 delegates everything to \`GameSettings.ActiveScreen\`, and the screens delegate to GameObjects.
`, ex: ["anim-counter"] },

{ id: "mg-coords", title: "Coordinates, Vector2, Rectangle, Point", md: `
## The screen
- (0, 0) = **top left**. X grows to the right, **Y grows downwards**.
- So "up" = negative Y: \`Velocity = new Vector2(0, -150)\`.

## Types
| Type | Holds | Example |
|---|---|---|
| \`Vector2\` | X, Y float | position, velocity, size |
| \`Point\` | X, Y int | coordinates in pixels/grid |
| \`Rectangle\` | X, Y, Width, Height (int) | hitbox, SourceRectangle |

\`\`\`cs
Vector2 pos = new Vector2(100, 50);
pos += new Vector2(5, 0);              // move 5 px to the right
Rectangle r = new Rectangle(10, 10, 32, 32);
bool hit = r.Intersects(other);        // collision
bool inside = r.Contains(mousePoint);  // click on the rectangle
\`\`\`

> \`Vector2\` and \`Rectangle\` are **structs** (value types): \`sprite.TopLeftPosition.X = 5\` gives error CS1612. Assign a new vector instead.
`, ex: ["rect-intersect", "grid-to-pixel"] },

{ id: "mg-draw", title: "SpriteBatch.Draw and DrawString", md: `
\`\`\`cs
spriteBatch.Begin(samplerState: SamplerState.PointClamp);
// simplest: the whole texture at a position
spriteBatch.Draw(texture, new Vector2(10, 10), Color.White);
// a piece of the texture (source) into a rectangle on screen (destination)
spriteBatch.Draw(texture, destinationRect, sourceRect, Color.White);
// full: + rotation, origin, effect, layer
spriteBatch.Draw(texture, dest, source, tint, rotation, origin, SpriteEffects.None, 0f);
spriteBatch.DrawString(font, "Score: " + score, new Vector2(10, 10), Color.Yellow);
spriteBatch.End();
\`\`\`
- **Order matters**: what you draw later appears on top.
- \`Color.White\` = the original colors. \`Color.Red\` = a red tint.
- \`SpriteEffects.FlipHorizontally\` = mirroring (PacMan facing left).
`, ex: [] },

{ id: "mg-time", title: "GameTime: FPS-independent movement", md: `
\`gameTime.ElapsedGameTime.TotalSeconds\` = seconds since the last frame (~0.0167 at 60 FPS).

\`\`\`cs
// WRONG: the speed depends on how many frames you get
position.X += 2;
// RIGHT: 120 pixels per second on any computer
position.X += 120 * (float)gameTime.ElapsedGameTime.TotalSeconds;
\`\`\`
A timer for the HUD:
\`\`\`cs
_elapsed += (float)gameTime.ElapsedGameTime.TotalSeconds;
string text = TimeSpan.FromSeconds(_elapsed).ToString(@"mm\\:ss");
\`\`\`
`, ex: ["seconds-to-clock"] },

{ id: "mg-audio", title: "Audio (mandatory requirement)", md: `
\`\`\`cs
// LoadContent
GameSettings.EatSound = Content.Load<SoundEffect>("eat");     // short effect
GameSettings.Music    = Content.Load<Song>("music");          // music
// start the music
MediaPlayer.IsRepeating = true;
MediaPlayer.Play(GameSettings.Music);
// effect on collision
GameSettings.EatSound.Play();
\`\`\`
You need \`using Microsoft.Xna.Framework.Audio;\` and \`using Microsoft.Xna.Framework.Media;\`.
`, ex: [] }
]},

{ group: "The PD1 course", items: [

{ id: "c-types", title: "1 · Datatypes, values, variables", md: `
## The basic types
| Type | Example | Watch out |
|---|---|---|
| \`string\` | \`"PacMan"\` | **immutable**: every "change" creates another string |
| \`int\` | \`42\` | \`7 / 2 == 3\` (integer division), \`7 % 2 == 1\` (remainder) |
| \`float\` | \`3.5f\` | the **f** is required; rounding errors |
| \`double\` | \`3.5\` | the default for decimals |
| \`decimal\` | \`3.5m\` | money, no rounding errors |
| \`char\` | \`'a'\` | single quotes |
| \`bool\` | \`true\` | |

## Interpolation and conversions
\`\`\`cs
int score = 120;
string hud = $"Score: {score}";      // interpolation
float f = score;                      // implicit: int -> float OK
int i = (int)3.9f;                    // explicit cast: 3 (cuts, doesn't round)
int parsed = int.Parse("42");         // conversion from string
const int TILESIZE = 32;              // constant = no "magic numbers"
\`\`\`

## Tuples
\`\`\`cs
(int min, int max) range = (0, 7);
var (lo, hi) = range;                 // deconstruction
\`\`\`
`, ex: ["int-div", "seconds-to-clock", "tuple-minmax"] },

{ id: "c-methods", title: "2 · Methods", md: `
\`\`\`cs
// header: [access] [static] returnType Name(parameters)
public static int Area(int width, int height = 1)   // optional argument
{
    return width * height;                          // body
}
Area(5, 3);                    // positional
Area(height: 3, width: 5);     // named arguments
\`\`\`
- **Signature** = the name + the parameter types. **Overloading** = same name, different signatures.
- \`void\` = returns nothing.
- You can return several values with a tuple: \`(int row, int col) ToRowCol(int index)\`.
- **Abstraction by parametrization**: instead of 4 methods DrawRedGhost, DrawBlueGhost… you make one with a \`color\` parameter.
`, ex: ["area-overload", "index-to-rowcol"] },

{ id: "c-scope", title: "3 · Variables: scope, lifetime, instance vs local", md: `
- **Local**: declared in a method; it only exists while the method runs (and only in the \`{ }\` block it's declared in).
- **Instance** (field, \`_name\`): part of the object; it exists as long as the object exists.
- **Shadowing**: a local variable with the same name hides the field → use \`this.name\`.
- **Default values**: fields get 0 / false / null; local variables must be initialized.

> How do you choose? If the value must survive between two Update calls (e.g. \`_frameCounter\`), it's a **field**. Otherwise, a **local**.
`, ex: ["anim-counter"] },

{ id: "c-select", title: "4 · Selections: bool, if, switch, ?:", md: `
\`\`\`cs
bool isGhost = index >= 16 && index <= 47;     // && and, || or, ! not
if (lives <= 0)
    GameSettings.ActiveScreen = GameSettings.GameOverScreen;
else if (lives == 1)
    _hudColor = Color.Red;
else
    _hudColor = Color.White;

string label = lives == 1 ? "life" : "lives";  // ternary

switch (direction)
{
    case Direction.Up:   velocity = new Vector2(0, -1); break;
    case Direction.Down: velocity = new Vector2(0, 1);  break;
    default:             velocity = Vector2.Zero;       break;
}
\`\`\`
- **Order matters** in nested ifs: put the most specific case first.
- \`int.TryParse(text, out int value)\` = conversion without an exception.
- **Recursion**: a method that calls itself (e.g. factorial). It needs a stop case.
`, ex: ["is-vowel", "grade", "rect-intersect", "factorial"] },

{ id: "c-iter", title: "5 · Iterations and List", md: `
\`\`\`cs
List<int> scores = new List<int> { 50, 120, 80 };
scores.Add(200);
for (int i = 0; i < scores.Count; i++) { ... }     // when you need the index
foreach (int s in scores) { ... }                  // when you just go through
while (lives > 0) { ... }                          // when you don't know how many times
do { ... } while (cond);                           // at least once
\`\`\`
- \`break\` leaves the loop, \`continue\` skips to the next step.
- **Don't remove from a list inside a foreach!** Loop backwards with a for or use \`list.RemoveAll(p => !p.IsActive)\`.
`, ex: ["sum-to-n", "count-vowels", "fizzbuzz", "remove-inactive"] },

{ id: "c-linq", title: "6 · LINQ", md: `
\`\`\`cs
var top3   = scores.OrderByDescending(s => s).Take(3).ToList();   // ordering + take
var big    = scores.Where(s => s > 100).ToList();                 // filtering
var halves = scores.Select(s => s / 2).ToList();                  // projection
int total  = scores.Sum();
var best   = heroes.MaxBy(h => h.Kills);                          // MinBy / MaxBy
var range  = Enumerable.Range(0, 8).ToList();                     // 0..7
\`\`\`
Perfect for the highscore: sort and keep the top 10.
`, ex: ["linq-top"] },

{ id: "c-tda", title: "7 · Top Down Analysis", md: `
Split a big problem into small methods, from the top down:
1. Describe in words what it has to do (**functional description**).
2. Write the top method with calls to methods that **don't exist yet**.
3. Write them one by one, each with a single role.

Example for PacMan:
\`\`\`
UpdatePlayScreen
 ├─ HandleInput()
 ├─ MoveAll(gameTime)
 ├─ CheckCollisions()
 │   ├─ EatPellets()
 │   └─ HitGhosts()
 └─ CheckLevelComplete()
\`\`\`
`, ex: [] },

{ id: "c-classes", title: "8 · Classes and instances", md: `
\`\`\`cs
public class Fraction
{
    private int _denominator;                          // field (private)
    public int Numerator { get; set; }                 // auto-property
    public int Denominator                             // property with logic
    {
        get => _denominator;
        set
        {
            if (value == 0) throw new ArgumentException("denominator 0");
            _denominator = value;
        }
    }
    public Fraction(int n, int d) { Numerator = n; Denominator = d; }   // constructor
    public double Value => (double)Numerator / Denominator;             // computed
    public override string ToString() => $"{Numerator}/{Denominator}";
}
var half = new Fraction(1, 2);    // instantiation
\`\`\`
- **Encapsulation**: private fields, access through properties.
- **Access modifiers**: \`public\`, \`private\`, \`protected\` (also the children), \`internal\`.
- \`this\` = the current object. \`null\` = no reference. \`a ?? b\` = a, or b if a is null. \`obj?.Method()\` = only calls it if it isn't null.
- **static**: belongs to the class, not the object (\`GameSettings\`, \`UserInput\`).
- **Composition (has-a)**: an object holds another object (GameObject has a SpriteSheet).
`, ex: ["fraction", "counter-class"] },

{ id: "c-inherit", title: "9 · Inheritance and polymorphism", md: `
\`\`\`cs
public abstract class Shape
{
    public abstract double Area();                     // no body: the child MUST
    public virtual string Describe() => $"Area {Area():0.00}";  // the child MAY
}
public class Circle : Shape
{
    public double Radius { get; }
    public Circle(double r) { Radius = r; }
    public override double Area() => Math.PI * Radius * Radius;
}
List<Shape> shapes = new() { new Circle(1), new Square(2) };
foreach (Shape s in shapes) Console.WriteLine(s.Area());   // POLYMORPHISM
\`\`\`
- **is-a**: Circle IS a Shape. The child's constructor calls \`: base(...)\`.
- \`protected\` = visible in the class and in its children.
- \`sealed\` = can no longer be inherited / overridden.
- \`new\` instead of \`override\` = **hiding**, NOT polymorphism (avoid it).
- Type checking: \`if (obj is Pellet p) { ... }\`.
- **Composition vs inheritance**: "is-a" → inheritance, "has-a" → composition.
`, ex: ["shapes", "ghost-behaviour"] },

{ id: "c-ext", title: "10 · Extension methods, generics, enums", md: `
\`\`\`cs
public static class RandomExtensions
{
    // "this Random" = can be called as random.NextFloat(...)
    public static float NextFloat(this Random r, float min, float max)
        => min + (float)r.NextDouble() * (max - min);
}
Dictionary<string, int> highscores = new();
highscores["Pac"] = 1200;
enum Direction { Up, Down, Left, Right }
Direction d = Direction.Left;
\`\`\`
`, ex: ["enum-direction", "dictionary-count"] },

{ id: "c-stack", title: "11 · Stack and heap: value vs reference", md: `
| | Value types | Reference types |
|---|---|---|
| Examples | int, float, bool, **struct**: Vector2, Rectangle, Point, tuple | class: string, List, SpriteSheet, arrays |
| Where | the value is in the variable (stack/inside the object) | the variable holds a **reference** to the heap |
| \`b = a\` | **copy** | **the same** instance |

\`\`\`cs
Vector2 a = new Vector2(1, 1);
Vector2 b = a;  b.X = 99;      // a.X stays 1 (copy)
SpriteSheet s1 = sheet;
SpriteSheet s2 = s1; s2.SpriteIndex = 5;   // s1.SpriteIndex becomes 5 too
\`\`\`
- **call by value** (the default): the method gets a copy of the variable. For reference types the copy is of the **reference** → you can change the object, but you can't change what the caller's variable points to.
- **call by reference**: \`ref\` / \`out\` → the method can change the caller's variable itself.
- \`==\` on classes = the same instance (reference equality); \`.Equals\` can compare values.
`, ex: ["predict-stack", "swap-ref"] },

{ id: "c-arrays", title: "12 · Arrays", md: `
\`\`\`cs
int[] lives = new int[3];                 // 0, 0, 0
string[] parts = "Pac;1200;2026-12-03".Split(';');
int[,] maze = new int[31, 28];            // 2D: maze[row, col]
int rows = maze.GetLength(0), cols = maze.GetLength(1);
int[][] jagged = new int[3][];            // rows of different lengths
static int Sum(params int[] values) { ... }   // Sum(1, 2, 3)
\`\`\`
The PacMan maze is perfect for an \`int[,]\` or \`char[,]\`: every cell = wall, pellet, empty.
`, ex: ["maze-count", "grid-to-pixel"] },

{ id: "c-exc", title: "13 · Namespaces and exceptions", md: `
\`\`\`cs
try
{
    var lines = File.ReadAllLines("highscores.txt");
}
catch (FileNotFoundException)
{
    lines = Array.Empty<string>();     // first run: doesn't exist yet
}
catch (Exception ex) when (ex is IOException)
{
    ...
}
// throwing: validation in a setter / constructor
if (value < 0) throw new ArgumentOutOfRangeException(nameof(value));
\`\`\`
- A **namespace** groups classes. FQN = \`PacManPD1.SpriteSheet\`.
`, ex: ["safe-parse"] },

{ id: "c-file", title: "14 · File IO (highscore!)", md: `
\`\`\`cs
// writing
File.WriteAllLines("highscores.txt", scores.Select(s => $"{s.Name};{s.Score};{s.Date:yyyy-MM-dd}"));
// reading
if (File.Exists("highscores.txt"))
{
    foreach (string line in File.ReadAllLines("highscores.txt"))
    {
        string[] p = line.Split(';');
        scores.Add(new HighScore(p[0], int.Parse(p[1]), DateTime.Parse(p[2])));
    }
}
\`\`\`
> An important guideline from the course: don't read/write files in Update (60x per second!). Read once at startup, write once at GameOver.
`, ex: ["parse-highscore", "top10"] }
]}
];
