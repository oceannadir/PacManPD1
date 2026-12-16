// =====================================================================
//  C# FROM ZERO — everything from the beginning, using the project's examples.
//  Special syntax in the texts:
//    [[code]]           = inline code
//    ~~~ ... ~~~        = code block
//    :::basic ... :::   = extra explanation, only shown in "Beginner mode"
//    :::best ... :::    = best practice
//    :::warn ... :::    = pitfall / watch out
//  ex: [...] = ids from exercises.js
// =====================================================================
window.TUTORIALS_BASICS = { group: "C# from zero", items: [

// ---------------------------------------------------------------------
{ id: "b-program", title: "0 · What a program is", md: `
## The computer runs instructions, one after another
A C# program is a text made of **instructions**. The compiler (dotnet) turns it into something the computer can run. If the text has a typo, the compiler refuses: that's a **compile error**.

~~~
// a comment: the compiler ignores it
int lives = 3;                         // an instruction ends with ;
Console.WriteLine("Lives: " + lives);  // prints to the console
~~~

:::basic
Think of a cooking recipe. Every line is a step, and the steps happen **in order, top to bottom**. [[;]] is the full stop at the end of a sentence: it tells the compiler "this step ends here". Comments ([[//]]) are notes for humans, and the computer skips them.
:::

## Braces { } group things
~~~
if (lives == 0)
{
    // everything between { and } belongs to the if
    Console.WriteLine("Game over");
}
~~~

:::basic
Braces are like brackets in a sentence: everything between [[{]] and [[}]] is a **block** that goes together. Every [[{]] needs a matching [[}]]. Visual Studio colors and aligns them so you can see the pairs.
:::

## Where the program starts: Main
Every program has a [[Main]] method: execution starts there. In our project it's in [[Program.cs]] and does one thing: it starts the game.
~~~
public static void Main()
{
    using var game = new Game1();
    game.Run();
}
~~~

## What MonoGame is
MonoGame is a **library**: code written by others that we use. The types [[Texture2D]], [[Vector2]], [[Rectangle]], [[SpriteBatch]], [[GameTime]] and [[Keyboard]] **were not written by us**. They come from MonoGame, through the [[using Microsoft.Xna.Framework...]] lines at the top. We **use** them in our classes.

:::basic
In the dashboard you see **only** the files of your project (the "Code explained" page). Tutorials, recipes and exercises contain example code that is **not** in the project. MonoGame's classes never show up as files: they're "hidden" in the package Visual Studio downloads automatically.
:::
`, ex: ["sandbox"] },

// ---------------------------------------------------------------------
{ id: "b-vars", title: "1 · Variables and types", md: `
## A variable is a box with a name and a type
~~~
int lives = 3;              // type  name  =  value
float speed = 150.5f;
string playerName = "Pac";
bool isAlive = true;
char key = 'W';
~~~

:::basic
A **variable** is a labeled box you put a value in. The label is the **name** ([[lives]]). The **type** ([[int]]) says what kind of thing fits in the box: an [[int]] box only holds whole numbers. The [[=]] sign does **not** mean "equals" like in maths. It means "put into the box". [[lives = lives - 1;]] means "take what's in the box, subtract 1 and put the result back".
:::

| Type | Holds | Example |
|---|---|---|
| [[int]] | whole number | [[3]], [[-10]], [[1200]] |
| [[float]] | decimal number (with **f** at the end) | [[150.5f]] |
| [[double]] | decimal number, more precise | [[3.14]] |
| [[bool]] | true / false | [[true]], [[false]] |
| [[string]] | text | [[\"PacMan\"]] |
| [[char]] | a single character | [[\'W\']] |

## Declare, assign, use
~~~
int score;          // declaration: you create the (empty) box
score = 0;          // assignment: you put something in it
score = score + 10; // use + assignment
score += 10;        // shorthand for the line above
score++;            // +1
~~~

## Constants: values that never change
~~~
const int TILESIZE = 32;
~~~

:::best
Write [[GameSettings.TILESIZE]] instead of [[32]] in 20 places. A number written straight in code (a "magic number") doesn't say what it means. And when you want to change it, you have to hunt it down everywhere.
:::

## Converting between types
~~~
float f = 10;            // int -> float: happens automatically (nothing is lost)
int i = (int)3.9f;       // float -> int: must be asked for explicitly (cast) -> 3, CUTS the decimals
int n = int.Parse("42"); // text -> number
string t = 42.ToString();
~~~

:::warn
[[int / int]] still gives an int: [[3 / 4]] is [[0]], not 0.75. If you want decimals, turn one of them into a float: [[(float)3 / 4]] → 0.75.
:::
`, ex: ["int-div", "seconds-to-clock", "predict-intdiv", "predict-string"] },

// ---------------------------------------------------------------------
{ id: "b-zero", title: "2 · Operators and counting from 0", md: `
## The basic operators
| Operator | What it does | Example |
|---|---|---|
| [[+ - * /]] | add, subtract, multiply, divide | [[10 / 4]] → 2 (with int!) |
| [[%]] | the **remainder** of a division | [[10 % 4]] → 2 |
| [[==]] [[!=]] | equal / not equal (compares) | [[lives == 0]] |
| [[< > <= >=]] | less / greater | [[score >= 100]] |
| [[&&]] | AND: both true | [[a && b]] |
| [[!]] | NOT: flips it | [[!isAlive]] |

There's also [[a || b]], **OR**: at least one is true.

## In programming you count from 0
The first element has index **0**, not 1. If you have 8 columns, they are [[0, 1, 2, 3, 4, 5, 6, 7]].

~~~
            col 0  col 1  col 2  col 3  col 4  col 5  col 6  col 7
row 0:        0      1      2      3      4      5      6      7
row 1:        8      9     10     11     12     13     14     15
row 2:       16     17     18     19     20     21     22     23
row 3:       24     25     26     27     28     29     30     31
~~~

The formulas:
~~~
index  = row * columns + column
row    = index / columns     // integer division
column = index % columns     // the remainder
~~~

:::basic
**Example with index 10, in 8 columns:**
- [[10 / 8]] = 1.25. With int the decimals are cut, so row **1**. That's the **second** row if you count like a human.
- [[10 % 8]] = 2, because 10 = 8×1 + **2**. So column **2**: the **third** column if you count like a human.

**The trap:** "the 3rd row, the 5th column" (human counting) means indexes **row 2, column 4**. That gives 2×8 + 4 = **20**. And "row 3, column 5" (indexes) gives 3×8 + 5 = **29**. If you added +1 at the end, you mixed the two ways of counting.
:::

:::best
When you work with indexes, **always think from 0**. The last element in a list of [[n]] elements has index [[n - 1]], hence [[SpriteCount - 1]] in SpriteSheet.
:::
`, ex: ["int-div", "index-to-rowcol", "q-index"] },

// ---------------------------------------------------------------------
{ id: "b-methods", title: "3 · Methods (functions)", md: `
## A method is a named "machine"
It receives something (**parameters**), does something and can give something back (**return**).
~~~
//  return type    name     parameters
public int        Area(    int width, int height)
{
    return width * height;     // what it gives back
}

int a = Area(3, 5);            // call: a becomes 15
~~~

:::basic
Like a coffee machine: you put money in and pick a drink (the parameters), press the button (the call), and get the coffee (the return value). [[void]] means the method **gives nothing back**. It just does something, for example draws: [[public void Draw(SpriteBatch spriteBatch)]].
:::

## The parts of a method
| Part | Example | What it is |
|---|---|---|
| access modifier | [[public]] | who may call it |
| return type | [[int]], [[void]], [[bool]] | what it gives back |
| name | [[Area]] | a verb, PascalCase |
| parameters | [[(int width, int height)]] | what it receives |
| body | [[{ ... }]] | what it does |

## Overloading: same name, different parameters
~~~
public int Area(int side) { return side * side; }
public int Area(int width, int height) { return width * height; }
~~~
C# picks the right version on its own, based on what you pass in.

:::best
- A method does **one thing**, and its name says what: [[MoveGameObject]], [[IsCollidingWith]].
- Methods that return a bool start with Is, Has or Can: [[IsActive]], [[IsOutOfBounds]].
- If a method is longer than one screen, split it into smaller methods (Top Down Analysis).
:::
`, ex: ["area-overload", "index-to-rowcol"] },

// ---------------------------------------------------------------------
{ id: "b-if", title: "4 · Decisions: if, else, switch", md: `
~~~
if (lives <= 0)
{
    GameSettings.ActiveScreen = GameSettings.GameOverScreen;
}
else if (lives == 1)
{
    _hudColor = Color.Red;
}
else
{
    _hudColor = Color.White;
}
~~~

:::basic
[[if]] = "if". Between the brackets you put a yes/no question (a [[bool]]). If it's true, the block runs. If not, it moves on to [[else if]] ("otherwise, if…") and finally to [[else]] ("otherwise"). **Only one block runs**: the first one whose condition is true.
:::

## switch: several cases for one value
~~~
switch (direction)
{
    case Direction.Up:   velocity = new Vector2(0, -1); break;
    case Direction.Down: velocity = new Vector2(0, 1);  break;
    default:             velocity = Vector2.Zero;       break;
}
~~~

## The ?: operator (an if on one line)
~~~
string text = lives == 1 ? "life" : "lives";   // condition ? if yes : if no
~~~

:::warn
[[=]] stores a value, [[==]] compares. [[if (lives = 0)]] is a mistake: the compiler catches it for an int, but be careful.
:::

:::best
Put the **most specific** cases first: [[>= 90]] before [[>= 50]]. Otherwise the first if catches everything.
:::
`, ex: ["is-vowel", "grade", "rect-intersect"] },

// ---------------------------------------------------------------------
{ id: "b-loops", title: "5 · Loops, lists, arrays", md: `
## The for loop: repeat a known number of times
~~~
for (int i = 0; i < 8; i++)   // start; while; step
{
    Console.WriteLine(i);     // 0 1 2 3 4 5 6 7
}
~~~

:::basic
[[for]] has 3 parts separated by [[;]]:
1. [[int i = 0]]: where you start.
2. [[i < 8]]: how long you keep going.
3. [[i++]]: what you do after each round.

It stops at 7, because at 8 the condition [[8 < 8]] is false. That's why it fits perfectly with indexes starting at 0.
:::

## List: a list that grows
~~~
List<SpriteSheet> sprites = new List<SpriteSheet>();
sprites.Add(player);            // add
SpriteSheet first = sprites[0]; // read by index
int count = sprites.Count;      // how many there are
foreach (SpriteSheet s in sprites)   // for each one
    s.Draw(spriteBatch);
~~~

:::basic
[[List<SpriteSheet>]] reads as "a list of SpriteSheets". Between [[< >]] you say what type it holds. [[foreach]] = "for each element in the list, do this". It's simpler than a for when you don't need the index.
:::

## while: repeat as long as something is true
~~~
while (lives > 0) { ... }
~~~

## Array: a list with a fixed size
~~~
int[] scores = new int[10];     // 10 slots, all 0
char[,] maze = new char[31, 28]; // 2D: [row, column]
~~~

:::warn
**Don't remove elements from a list while you go through it with foreach.** The program crashes. Loop backwards with a for, or use [[list.RemoveAll(x => !x.IsActive)]].
:::
`, ex: ["sum-to-n", "count-vowels", "fizzbuzz", "remove-inactive", "maze-count"] },

// ---------------------------------------------------------------------
{ id: "b-class", title: "6 · Classes and objects", md: `
## The class is the blueprint. The object is the thing built from it.
~~~
public class Ghost          // the BLUEPRINT: what a ghost has and knows
{
    public int Speed;       // what it HAS (data)
    public void Move() { }  // what it KNOWS HOW TO DO (behaviour)
}

Ghost red = new Ghost();    // an OBJECT built from the blueprint
Ghost pink = new Ghost();   // another object, with ITS OWN data
red.Speed = 100;
pink.Speed = 60;            // red.Speed stays 100
~~~

:::basic
The **class** is like the blueprint of a house, and the **object** is the built house. From the same blueprint you can build 50 houses, each with its own color. [[new]] means "build a new house from this blueprint". The dot ([[red.Speed]]) means "from the object red, take Speed".
:::

## Members of a class
| Member | What it is | Example from our code |
|---|---|---|
| **field** | a variable that lives in the object | [[private int _frameCounter;]] |
| **property** | a controlled "door" to the data | [[public int SpriteIndex { get; set; }]] |
| **constructor** | runs at [[new]], prepares the object | [[public SpriteSheet(...)]] |
| **method** | what it knows how to do | [[public void Draw(...)]] |

## this = the object I'm in right now
~~~
public void SetSpeed(int speed)
{
    this.speed = speed;   // the object's field = the parameter
}
~~~

:::basic
When the parameter and the field have **the same name**, [[this.]] says "mine, not the parameter". We don't need it, because our fields start with [[_]] ([[_spriteIndex]]), so they never get mixed up with parameters.
:::
`, ex: ["fraction"] },

// ---------------------------------------------------------------------
{ id: "b-access", title: "7 · Access modifiers: who is allowed", md: `
Every member has an "access level": **who** can see or use it.

| Modifier | Who is allowed |
|---|---|
| [[public]] | **anyone**, from any class |
| [[private]] | **only code in the same class** |
| [[protected]] | the same class **+ child classes** (that inherit) |
| [[internal]] | any class in the same project |

If you write nothing, members of a class are [[private]].

:::basic
Imagine a restaurant:
- **public** is the menu: anyone can see it.
- **private** is the chef's secret recipe: only the kitchen knows it.
- **protected** is the recipe the chef passes on to his apprentices (the child classes), but not to the customers.
:::

## Encapsulation: hide the data, give controlled access
~~~
public class Player
{
    private int _lives = 3;             // nobody outside can break it

    public int Lives => _lives;         // everyone can READ

    public void LoseLife()              // the only way to DECREASE
    {
        if (_lives > 0) _lives--;
    }
}
~~~

From outside you can't write [[player._lives = -50]]. The only way is [[LoseLife()]], which won't let you go below 0. The object **protects itself** from wrong values.

:::best
- **Fields are always private.** Access from outside goes through properties and methods.
- Give **as little access as possible**: start with private and open up only as much as needed.
- Names: private field [[_camelCase]], property and method [[PascalCase]], parameter and local variable [[camelCase]].
:::
`, ex: ["q-private-set", "q-protected", "health"] },

// ---------------------------------------------------------------------
{ id: "b-props", title: "8 · Properties: get and set", md: `
## The problem
You want the outside world to be able to read and write [[SpriteIndex]], but **never** with a wrong value (below 0 or above the number of sprites).

## The solution: a property = private field + a door with a guard
~~~
private int _spriteIndex;            // field: the actual memory

public int SpriteIndex               // property: the door
{
    get                              // someone READS:   int x = sprite.SpriteIndex;
    {
        return _spriteIndex;
    }
    set                              // someone WRITES:  sprite.SpriteIndex = 5;
    {
        if (value < 0 || value >= SpriteCount)
            throw new ArgumentOutOfRangeException(nameof(SpriteIndex));
        _spriteIndex = value;        // value = what was written (here 5)
    }
}
~~~

:::basic
**get** is the code that runs when you **read** the property, **set** is the code that runs when you **write** to it.

[[value]] is a special word that only exists inside [[set]]: it's the value on the right of the [[=]]. In [[sprite.SpriteIndex = 5;]], [[value]] is 5.

**Why not a public field?** Because a public field has no guard: anyone can put 999 in and the game draws garbage, and you don't know why. With [[set]], at 999 the game stops immediately with a clear message, right on the wrong line.
:::

## Auto-property: when you don't need a guard
~~~
public Vector2 TopLeftPosition { get; set; }
~~~
C# makes the hidden field by itself. It's equivalent to the long form with [[get { return _x; } set { _x = value; }]].

## All the forms: who READS, who WRITES
| How it's written | Reads | Writes | In our code |
|---|---|---|---|
| [[{ get; set; }]] | anyone | anyone | [[TopLeftPosition]] |
| [[{ get; private set; }]] | anyone | **only code in the class** (any of its methods) | [[MinSpriteIndex]] |
| [[{ get; protected set; }]] | anyone | the class + its **children** | [[Visualization]] |
| [[{ get; }]] | anyone | **only in the constructor** | [[Texture]], [[Rows]] |
| [[=> calculation]] | anyone | nobody (it's calculated) | [[SpriteCount]] |
| get + set with logic | anyone | anyone, **but validated** | [[SpriteIndex]] |

:::warn
**The subtle difference:**
- [[{ get; private set; }]] can be written from **any** method of the class. [[SetAnimation]] does it.
- [[{ get; }]] can be written **only in the constructor** (or at initialization). Not even another method of the same class can. It's for values that must stay fixed for the whole life of the object.
:::

:::best
- Use [[{ get; }]] for things that must not change after creation. That way it can't be broken.
- Use [[private set]] when the value changes, but **only through the class's methods**, which check it.
- Put the validation **in the setter**, not in the code that uses the class. Then the object can never end up in a wrong state.
:::
`, ex: ["q-private-set", "q-getonly", "health"] },

// ---------------------------------------------------------------------
{ id: "b-arrow", title: "9 · What => means", md: `
[[=>]] is a **shorthand**. In C# it shows up in 3 places.

## 1. Computed property
~~~
public int SpriteCount => Rows * Columns;
~~~
It's **exactly** the same as:
~~~
public int SpriteCount
{
    get
    {
        return Rows * Columns;
    }
}
~~~

:::basic
Read [[=>]] as "**is**" or "**gives**": "SpriteCount **is** Rows × Columns". It isn't stored anywhere. It's **recalculated** every time you read it, so it's always correct, even if Rows were to change.
:::

## 2. One-line method or get
~~~
get => _spriteIndex;                                   // = get { return _spriteIndex; }
public bool IsKeyDown(Keys key) => _current.IsKeyDown(key);
// = public bool IsKeyDown(Keys key) { return _current.IsKeyDown(key); }
~~~
**The rule:** [[=> X]] means [[{ return X; }]]. It only works when the body is **a single expression**.

## 3. Lambda: a small function without a name
~~~
scores.Where(s => s > 100)            // "for each s: keep it if s > 100"
sprites.RemoveAll(x => !x.IsActive)   // "remove every x that isn't active"
~~~

:::basic
In a lambda, the left side of [[=>]] is the parameter ([[s]]) and the right side is what it returns. It reads: "**s goes to** s > 100". You use them with LINQ (chapter 6 of the course).
:::

:::warn
**Don't confuse [[=>]] with [[=]]:**
~~~
public Color Tint { get; set; } = Color.White;   // =  : START value, only once
public int SpriteCount => Rows * Columns;        // => : recalculated on EVERY read
~~~
:::

:::best
Use [[=>]] for **short and obvious** things. If you need ifs or several lines, write the long form with [[{ }]]. Code is read more often than it's written.
:::
`, ex: ["q-arrow"] },

// ---------------------------------------------------------------------
{ id: "b-ctor", title: "10 · Constructors, : this and : base", md: `
## What a constructor is
A special method that runs **exactly once, at the moment of [[new]]**. It has **the class's name** and **no return type**. Its job is to put the object in a **valid** state from the start.
~~~
public class SpriteSheet
{
    public Texture2D Texture { get; }
    public int Rows { get; }

    public SpriteSheet(Texture2D texture, int rows)     // the constructor
    {
        if (texture == null) throw new ArgumentNullException(nameof(texture));
        if (rows <= 0) throw new ArgumentOutOfRangeException(nameof(rows));
        Texture = texture;        // here you're allowed to write to { get; }
        Rows = rows;
    }
}

var sheet = new SpriteSheet(myTexture, 8);   // the constructor runs here
~~~

:::basic
The constructor is the factory's **assembly line**. When you order a car ([[new]]), the factory assembles it completely: wheels, engine, checks. Only then does it hand it over. You can't get a car without wheels. In the same way, you can't get a SpriteSheet without a texture.
:::

## Several constructors (overloading)
A class can have several constructors, with **different parameters**. SpriteSheet has two:
1. **full**: you also get [[size]];
2. **short**: without [[size]], and the sprite is drawn at its original size.

## : this(...) calls ANOTHER constructor of the same class
~~~
// full
public SpriteSheet(Texture2D texture, int rows, int columns, int spriteIndex,
                   Vector2 topLeftPosition, Vector2 size)
{
    // ... validates and sets EVERYTHING ...
}

// short
public SpriteSheet(Texture2D texture, int rows, int columns, int spriteIndex, Vector2 topLeftPosition)
    : this(texture, rows, columns, spriteIndex, topLeftPosition, Vector2.Zero)   // ← 1. THIS first
{
    Size = SpriteSize.ToVector2();                                               // ← 2. THEN this
}
~~~

What happens at [[new SpriteSheet(tex, 8, 8, 0, pos)]]:
1. The **full** constructor runs, with [[size = Vector2.Zero]]. It validates and sets everything.
2. Only then does the body of the **short** one run: [[Size]] becomes 32×32.

:::basic
[[: this(...)]] reads as "**first do what my other constructor does, with these values**". It's like saying: "build the standard car, then just swap the rims". You don't rewrite the whole assembly line.
:::

## : base(...) calls the PARENT's constructor
~~~
public class SpriteSheetAnimation : SpriteSheet          // child of SpriteSheet
{
    public SpriteSheetAnimation(Texture2D texture, int rows, int columns,
                                Vector2 topLeftPosition, Vector2 size,
                                int minSpriteIndex, int maxSpriteIndex,
                                int idleSpriteIndex, int animationDelayInFrames)
        : base(texture, rows, columns, minSpriteIndex, topLeftPosition, size)   // ← 1. the parent
    {
        SetAnimation(minSpriteIndex, maxSpriteIndex, idleSpriteIndex);         // ← 2. my part
        AnimationDelayInFrames = animationDelayInFrames;
    }
}
~~~

| You write | It calls | When |
|---|---|---|
| [[: this(...)]] | another constructor **of the same class** | so you don't repeat code |
| [[: base(...)]] | a constructor **of the parent class** | with inheritance, so the parent prepares its part |

**The called constructor always runs FIRST.** Your body runs after it.

## Default constructor
If you write **no** constructor at all, C# gives you an empty one with no parameters. If you write one with parameters, the empty one **disappears**. Then [[new SpriteSheet()]] no longer works, and that's good, because a sprite without a texture makes no sense.

## Object initializer: set properties right after new
~~~
var h = new HighScore { Name = "Pac", Score = 1200 };
// = var h = new HighScore(); h.Name = "Pac"; h.Score = 1200;
~~~

:::best
- **Validate in the constructor.** A created object must always be valid.
- **One constructor does the heavy lifting**, and the others call it with [[: this(...)]] (DRY: Don't Repeat Yourself).
- The constructor **does no game logic**: it doesn't draw, doesn't move. It only prepares the object.
:::
`, ex: ["q-ctor-order", "q-base-order", "health", "fraction"] },

// ---------------------------------------------------------------------
{ id: "b-static", title: "11 · static: belongs to the class, not the object", md: `
~~~
public static class GameSettings
{
    public const int WINDOWWIDTH = 1200;
    public static Screen ActiveScreen { get; set; }
}

GameSettings.ActiveScreen = GameSettings.PlayScreen;  // you use the class name directly
~~~

:::basic
A normal member belongs to **each object**: every ghost has its own [[Speed]]. A [[static]] member belongs to **the class**: it exists **only once** for the whole game. [[GameSettings]] is a shared settings panel; you don't have 5 game windows. That's why you don't write [[new GameSettings()]], but use [[GameSettings.something]] directly.
:::

| | Normal member | Static member |
|---|---|---|
| How many copies | one per object | **one** in total |
| How you use it | [[object.Member]] | [[Class.Member]] |
| Examples in our code | [[sprite.SpriteIndex]] | [[GameSettings.Font]], [[UserInput.IsKeyDown(...)]] |

:::best
Use [[static]] only for things that are truly **global**: settings, input, textures loaded once. A character's data isn't global.
:::
`, ex: [] },

// ---------------------------------------------------------------------
{ id: "b-inherit", title: "12 · Inheritance: virtual, override, abstract", md: `
## is-a: the child IS a kind of parent
~~~
public class SpriteSheetAnimation : SpriteSheet   // ":" = inherits from
~~~
SpriteSheetAnimation gets everything SpriteSheet has **for free** ([[Texture]], [[SpriteIndex]], [[Draw]]...) and adds what's specific to animation.

:::basic
Think of animals: a **dog is an animal**. Everything every animal has (breathes, eats), the dog has too. The dog adds things of its own (barks). In the same way, an animation **is** a sprite sheet, plus something extra (it changes by itself).
:::

## virtual and override: the child changes a behaviour
~~~
// in SpriteSheet (parent)
public virtual void Update(GameTime gameTime)    // virtual = "children may change this"
{
    Rotation += RotationSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;
}

// in SpriteSheetAnimation (child)
public override void Update(GameTime gameTime)   // override = "I change it"
{
    base.Update(gameTime);    // first what the parent did (the rotation)
    // ... then my part (the animation)
}
~~~

:::basic
- [[virtual]] = the parent says "you **may** do this differently".
- [[override]] = the child says "I **do** it differently".
- [[base.Update(...)]] = "also do what the parent did". If you forget it, the star stops rotating.
:::

## abstract: "the child MUST implement it"
~~~
public abstract class Screen
{
    public abstract void Update(GameTime gameTime);   // no body!
}
public class StartScreen : Screen
{
    public override void Update(GameTime gameTime) { ... }   // required
}
~~~
- An **abstract class** can't be created directly: [[new Screen()]] is an error. It's just a general blueprint.
- An **abstract method** has no body. Every child **must** write it.

## protected: visible to children
~~~
public SpriteSheet Visualization { get; protected set; }   // Player can set it, PlayScreen can't
~~~

| | virtual | abstract |
|---|---|---|
| Has a body in the parent? | yes | **no** |
| Must the child override? | **may** | **must** |

:::best
- Only use inheritance if the sentence "X **is a** Y" is true.
- Don't forget [[base.Method()]] in an override if you want to keep the parent's behaviour too.
- Make base classes [[abstract]] when they make no sense on their own (GameObject, Screen).
:::
`, ex: ["shapes", "ghost-behaviour", "predict-virtual", "q-base-order"] },

// ---------------------------------------------------------------------
{ id: "b-poly", title: "13 · Polymorphism", md: `
**The same line of code** does different things depending on the **real object** behind it.
~~~
Screen screen = new StartScreen();
screen.Update(gameTime);          // runs StartScreen.Update

screen = new PlayScreen();
screen.Update(gameTime);          // THE SAME line → runs PlayScreen.Update
~~~

That's exactly what Game1 does: [[GameSettings.ActiveScreen.Update(gameTime);]]. Game1 doesn't know which screen it is, and doesn't need to.

:::basic
It's like the "play" button on a remote: the same button starts a movie, a song or a podcast, depending on what's in the player. The button (the [[Screen]] variable) is the same, and the device (the real object) decides what happens.
:::

~~~
List<SpriteSheet> sprites = new List<SpriteSheet>();
sprites.Add(new SpriteSheet(...));            // static
sprites.Add(new SpriteSheetAnimation(...));   // animated
foreach (SpriteSheet s in sprites)
    s.Update(gameTime);   // each one runs ITS OWN Update
~~~

:::best
When you have "several kinds of X" (ghosts, pickups, screens), make a base class and keep them all in a list of the base type. Don't write ifs like [[if (type == "red") ... else if (type == "pink")]].
:::
`, ex: ["predict-virtual", "shapes", "ghost-behaviour"] },

// ---------------------------------------------------------------------
{ id: "b-comp", title: "14 · Composition: has-a vs is-a", md: `
| Relationship | The question | In C# | In our code |
|---|---|---|---|
| **is-a** (inheritance) | Is X **a** Y? | [[class X : Y]] | SpriteSheetAnimation **is a** SpriteSheet |
| **has-a** (composition) | Does X **have a** Y? | a property of type Y | GameObject **has a** SpriteSheet ([[Visualization]]) |

:::basic
A ghost **is not** an image. The ghost has a speed, a position and behaviour, and the image is just **how it looks**. So the ghost **has** an image (composition). It **isn't** an image (inheritance). The teacher explains exactly this in the PDF, at 15.3.1.
:::

~~~
public abstract class GameObject
{
    public SpriteSheet Visualization { get; protected set; }   // HAS-A
    public void Draw(SpriteBatch sb) => Visualization.Draw(sb);  // delegates the drawing
}
~~~

:::best
When you're not sure, pick **composition**: it's more flexible. You can swap the "part" ([[Visualization]]) at any time, while inheritance is fixed.
:::
`, ex: [] },

// ---------------------------------------------------------------------
{ id: "b-ref", title: "15 · Value types vs reference types", md: `
| | Value types | Reference types |
|---|---|---|
| Examples | [[int]], [[float]], [[bool]], **struct**: [[Vector2]], [[Rectangle]], [[Point]] | **class**: [[SpriteSheet]], [[List]], [[string]] |
| [[b = a]] does | a **copy** | one more **arrow** to THE SAME object |

~~~
Vector2 a = new Vector2(1, 1);
Vector2 b = a;
b.X = 99;                       // a.X stays 1 (b is a copy)

SpriteSheet s1 = sheet;
SpriteSheet s2 = s1;
s2.SpriteIndex = 5;             // s1.SpriteIndex is 5 too (same object!)
~~~

:::basic
A **value type** is like a sheet of paper: if you photocopy it, you have two separate sheets. If you write on one, the other stays unchanged.

A **reference type** is like a home address: if you give someone the address, you both have the address of **the same house**. If they paint the house, you see it painted too.
:::

:::warn
**The MonoGame trap (error CS1612):**
~~~
sprite.TopLeftPosition.X = 50;   // ERROR: you change a COPY that gets thrown away
sprite.TopLeftPosition = new Vector2(50, sprite.TopLeftPosition.Y);   // CORRECT
~~~
:::

## null = "no arrow"
~~~
SpriteSheet s = null;
s.Draw(spriteBatch);      // NullReferenceException: there is no object
s?.Draw(spriteBatch);     // ?. = call ONLY if it isn't null
~~~
`, ex: ["predict-stack", "swap-ref"] },

// ---------------------------------------------------------------------
{ id: "b-exc", title: "16 · Exceptions and validation", md: `
~~~
if (rows <= 0)
    throw new ArgumentOutOfRangeException(nameof(rows), "rows must be > 0");
~~~

:::basic
[[throw]] = "**stop everything**, something is wrong". It's like a fire alarm: better that it rings immediately, at the source, than finding out an hour later that the kitchen burned down. [[nameof(rows)]] gives the text [[\"rows\"]]. If you rename the variable, it updates by itself.
:::

| Exception | When you throw it |
|---|---|
| [[ArgumentNullException]] | you got [[null]] where it's not allowed (e.g. texture) |
| [[ArgumentOutOfRangeException]] | a number outside the range (e.g. SpriteIndex 999) |
| [[ArgumentException]] | some other wrong argument |

## try / catch: catch an expected error
~~~
try
{
    lines = File.ReadAllLines("highscores.txt");
}
catch (FileNotFoundException)
{
    lines = new string[0];   // first run: the file doesn't exist yet, that's not a problem
}
~~~

:::best
- **Validate at the entrance**, meaning in the constructor and in the setter. That way errors show up where they happen, not 300 lines further down.
- Only [[catch]] the errors you know how to fix. Don't write an empty [[catch { }]], which hides bugs.
- For text from the user, use [[int.TryParse]] instead of try/catch.
:::
`, ex: ["grade", "safe-parse"] },

// ---------------------------------------------------------------------
{ id: "b-best", title: "17 · Best practices and clean code (all of it)", md: `
## Names (the .NET conventions, from the course)
| What | Style | Example |
|---|---|---|
| class, method, property | **PascalCase** | [[SpriteSheet]], [[MoveGameObject]], [[SpriteIndex]] |
| private field | **_camelCase** | [[_spriteIndex]], [[_frameCounter]] |
| parameter, local variable | **camelCase** | [[spriteIndex]], [[gameTime]] |
| constant | **UPPERCASE** or PascalCase | [[WINDOWWIDTH]], [[TILESIZE]] |
| interface | I + PascalCase | [[IComparable]] |
| bool | starts with Is, Has or Can | [[IsActive]], [[IsOutOfBounds]] |

Names say **what something is**, not how it's made: [[lives]], not [[x]]. Exception: short loop counters ([[i]], [[j]]).

## Classes
1. **One class, one role** (Single Responsibility): SpriteSheet draws, GameObject holds the logic, Screen holds a screen.
2. **Fields are private**, access goes through properties and methods (encapsulation).
3. **Give as little access as possible**: [[{ get; }]] > [[private set]] > [[set]].
4. **Validate in the constructor and the setter**: the object is always valid.
5. **What can be calculated is calculated** ([[=>]]), not stored. Then it can't go "stale".
6. **is-a → inheritance, has-a → composition.**
7. Base classes that make no sense on their own are [[abstract]].
8. One file, one class, and the file name is the class name.

## Methods
1. **Do one thing**, and the name (a verb) says what.
2. **Short.** If it doesn't fit on one screen, split it (Top Down Analysis).
3. **Few parameters.** More than 4–5 parameters is a sign a class is missing.
4. **No duplicate code (DRY).** If you copy-pasted, make a method, or use [[: this(...)]] for constructors.
5. **Early return**, to avoid deeply nested ifs:
~~~
public override void Update(GameTime gameTime)
{
    if (!IsActive) return;      // leave early
    MoveGameObject(gameTime);
    ...
}
~~~

## Game (MonoGame)
1. **Update changes the state, Draw only draws.**
2. **Load content once**, in LoadContent. Don't call [[Content.Load]] in Update.
3. **Multiply movement by time** ([[ElapsedGameTime.TotalSeconds]]), so the speed doesn't depend on the FPS.
4. **Files** (highscore): read once at startup, write once at GameOver, **never** in Update.
5. **No magic numbers**: [[GameSettings.TILESIZE]], not [[32]].
6. **Don't remove from a list inside a foreach.**

## Comments
- [[/// <summary>]] above classes, methods and properties. Visual Studio shows it when you hover.
- Comment **why**, not **what**. The code already shows what it does.
- Commented-out (dead) code gets deleted, not kept.

## AI (from the "AI contemplation" part of the course)
- **Allowed**: asking it to explain an error, a concept or an example.
- **Not ok**: handing in code you don't understand. At the exam you must **change** the project **yourself**, and the lab feedback gets checked.
- The simple test: can you explain every line you handed in?

:::best
When you finish a class, check:
1. Are all fields private?
2. Does any property have more access than it needs?
3. Is everything that comes in validated?
4. Does every method do one thing?
5. Is there any magic number left?
:::
`, ex: ["health"] },

// ---------------------------------------------------------------------
{ id: "b-walk", title: "18 · SpriteSheet.cs read line by line", md: `
Apply everything you learned to a real file. Open **Code explained → SpriteSheet.cs** next to this.

~~~
using Microsoft.Xna.Framework;            // brings Vector2, Rectangle, Point, GameTime from MonoGame
using Microsoft.Xna.Framework.Graphics;   // brings Texture2D, SpriteBatch

namespace PacManPD1                       // the "logical folder" of all our classes
{
    public class SpriteSheet              // public = anyone can use it; no ":" = inherits from object
    {
        public Texture2D Texture { get; } // read by anyone, set ONLY in the constructor
        public int Rows { get; }          // same
        public int Columns { get; }

        public Vector2 TopLeftPosition { get; set; }   // anyone can read and change it
        public Vector2 Size { get; set; }

        private int _spriteIndex;                       // the hidden memory
        public int SpriteIndex                          // the door with a guard
        {
            get => _spriteIndex;                        // = get { return _spriteIndex; }
            set
            {
                if (value < 0 || value >= SpriteCount)  // the guard
                    throw new ArgumentOutOfRangeException(nameof(SpriteIndex));
                _spriteIndex = value;
            }
        }

        public int SpriteCount => Rows * Columns;                     // calculated: 8 * 8 = 64
        public Point SpriteSize => new Point(Texture.Width / Columns, // 256 / 8 = 32
                                             Texture.Height / Rows);  // 256 / 8 = 32

        public Rectangle SourceRectangle => new Rectangle(
            (SpriteIndex % Columns) * SpriteSize.X,   // column * 32
            (SpriteIndex / Columns) * SpriteSize.Y,   // row    * 32
            SpriteSize.X, SpriteSize.Y);              // 32 x 32

        public float Rotation { get; set; }            // radians
        public float RotationSpeed { get; set; }       // radians / second
        public Color Tint { get; set; } = Color.White; // START value (=, not =>)

        // full constructor: validates and sets everything
        public SpriteSheet(Texture2D texture, int rows, int columns, int spriteIndex,
                           Vector2 topLeftPosition, Vector2 size)
        { ... }

        // short constructor: calls the full constructor, then fixes Size
        public SpriteSheet(Texture2D texture, int rows, int columns, int spriteIndex, Vector2 topLeftPosition)
            : this(texture, rows, columns, spriteIndex, topLeftPosition, Vector2.Zero)
        {
            Size = SpriteSize.ToVector2();
        }

        public virtual void Update(GameTime gameTime) { ... }   // virtual: the child (animation) may change it
        public virtual void Draw(SpriteBatch spriteBatch) { ... }
    }
}
~~~

:::basic
Take every line and ask yourself 3 questions:
1. **What is it?** Field, property, constructor or method?
2. **Who is allowed to use it?** public, private or protected; get, set or private set?
3. **When does it run?** At [[new]] (constructor), every frame (Update/Draw) or when it's read ([[=>]])?

If you can answer all three for every line, you understand the class.
:::
`, ex: ["q-index", "q-getonly", "q-ctor-order", "counter-class"] }
]};
