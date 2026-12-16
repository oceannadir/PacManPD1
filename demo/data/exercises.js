// =====================================================================
//  INTERACTIVE EXERCISES
//  kind "code": you write the code, press Run, the server compiles it with
//               dotnet and runs the tests.  tests: [ [name, C# statement], ... ]
//               In the statements you have: Eq(name, expected, actual),
//               EqSeq(name, expectedList, actualList), Check(name, bool)
//  kind "quiz": you guess what the code prints.
//  kind "play": free code in Main (sandbox).
// =====================================================================
window.EXERCISES = [

// ------------------------------------------------------------ sandbox
{ id: "sandbox", chapter: "Sandbox", title: "Sandbox: write anything in Main", kind: "play", level: 1,
  task: "Free code. Everything you write here runs in `Main`. Use `Console.WriteLine(...)` to see results.",
  starter: `int lives = 3;
string name = "Pac";
Console.WriteLine($"{name} has {lives} lives");

for (int i = 0; i < 8; i++)
    Console.Write(i + " ");
` },

// ------------------------------------------------------------ 1 datatypes
{ id: "int-div", chapter: "1 · Datatypes", title: "Integer division and remainder", kind: "code", level: 1,
  task: "A sprite sheet has `columns` columns. Write `Row(index, columns)` and `Column(index, columns)` using `/` and `%` on int.",
  starter: `public static class Solution
{
    public static int Row(int index, int columns)
    {
        return 0; // TODO
    }

    public static int Column(int index, int columns)
    {
        return 0; // TODO
    }
}`,
  tests: [["Row(10, 8) == 1", `Eq("Row(10,8)", 1, Solution.Row(10, 8));`],
          ["Column(10, 8) == 2", `Eq("Column(10,8)", 2, Solution.Column(10, 8));`],
          ["Row(63, 8) == 7", `Eq("Row(63,8)", 7, Solution.Row(63, 8));`],
          ["Column(0, 8) == 0", `Eq("Column(0,8)", 0, Solution.Column(0, 8));`]],
  hint: "7 / 2 = 3 with int (cuts the decimals), 7 % 2 = 1 (the remainder).",
  solution: `public static int Row(int index, int columns) => index / columns;
public static int Column(int index, int columns) => index % columns;` },

{ id: "seconds-to-clock", chapter: "1 · Datatypes", title: "HUD timer: mm:ss", kind: "code", level: 1,
  task: "You get seconds (float). Return a string `mm:ss` with 2 digits each. E.g. 75.8 → `\"01:15\"`.",
  starter: `public static class Solution
{
    public static string ToClock(float seconds)
    {
        return ""; // TODO
    }
}`,
  tests: [["75.8 → 01:15", `Eq("ToClock(75.8f)", "01:15", Solution.ToClock(75.8f));`],
          ["0 → 00:00", `Eq("ToClock(0)", "00:00", Solution.ToClock(0));`],
          ["600 → 10:00", `Eq("ToClock(600)", "10:00", Solution.ToClock(600));`]],
  hint: "Cast to int: `(int)seconds`. Then `/ 60` and `% 60`. Format with 2 digits: `{x:00}` or `x.ToString(\"00\")`.",
  solution: `public static string ToClock(float seconds)
{
    int total = (int)seconds;
    return $"{total / 60:00}:{total % 60:00}";
}` },

{ id: "tuple-minmax", chapter: "1 · Datatypes", title: "Tuple: min and max of a list", kind: "code", level: 2,
  task: "Return a tuple `(int min, int max)` with the smallest and the largest value in the list (the list has at least one element). No LINQ.",
  starter: `public static class Solution
{
    public static (int min, int max) MinMax(List<int> values)
    {
        return (0, 0); // TODO
    }
}`,
  tests: [["(3,9)", `Eq("MinMax", (3, 9), Solution.MinMax(new List<int> { 5, 3, 9, 4 }));`],
          ["one element", `Eq("MinMax single", (7, 7), Solution.MinMax(new List<int> { 7 }));`],
          ["negative", `Eq("MinMax neg", (-5, 0), Solution.MinMax(new List<int> { 0, -5, -1 }));`]],
  hint: "Start with min = max = values[0], then foreach and compare.",
  solution: `int min = values[0], max = values[0];
foreach (int v in values) { if (v < min) min = v; if (v > max) max = v; }
return (min, max);` },

// ------------------------------------------------------------ 2 methods
{ id: "area-overload", chapter: "2 · Methods", title: "Overloading + optional argument", kind: "code", level: 1,
  task: "Write two `Area` methods: one with `(int side)` for a square, one with `(int width, int height)` for a rectangle. And `Greeting(string name, string greeting = \"Hello\")` which returns `\"Hello, Pac!\"`.",
  starter: `public static class Solution
{
    // TODO: Area(int side)

    // TODO: Area(int width, int height)

    // TODO: Greeting(string name, string greeting = "Hello")
}`,
  tests: [["Area(4) == 16", `Eq("Area(4)", 16, Solution.Area(4));`],
          ["Area(3, 5) == 15", `Eq("Area(3,5)", 15, Solution.Area(3, 5));`],
          ["Greeting default", `Eq("Greeting(\\"Pac\\")", "Hello, Pac!", Solution.Greeting("Pac"));`],
          ["Greeting named", `Eq("Greeting named", "Hoi, Jef!", Solution.Greeting(greeting: "Hoi", name: "Jef"));`]],
  hint: "Same name, different signatures. The optional argument has a default value in the header.",
  solution: `public static int Area(int side) => side * side;
public static int Area(int width, int height) => width * height;
public static string Greeting(string name, string greeting = "Hello") => $"{greeting}, {name}!";` },

{ id: "index-to-rowcol", chapter: "2 · Methods", title: "A method that returns a tuple", kind: "code", level: 2,
  task: "`ToRowCol(index, columns)` returns `(int row, int col)`. `ToIndex(row, col, columns)` does the opposite. (Exactly what SpriteSheet.SourceRectangle does.)",
  starter: `public static class Solution
{
    public static (int row, int col) ToRowCol(int index, int columns)
    {
        return (0, 0); // TODO
    }

    public static int ToIndex(int row, int col, int columns)
    {
        return 0; // TODO
    }
}`,
  tests: [["ToRowCol(10,8)", `Eq("ToRowCol(10,8)", (1, 2), Solution.ToRowCol(10, 8));`],
          ["ToIndex(1,2,8)", `Eq("ToIndex(1,2,8)", 10, Solution.ToIndex(1, 2, 8));`],
          ["round trip", `Check("ToIndex(ToRowCol(i)) == i for 0..63", Enumerable.Range(0, 64).All(i => { var (r, c) = Solution.ToRowCol(i, 8); return Solution.ToIndex(r, c, 8) == i; }));`]],
  hint: "index = row × columns + col.",
  solution: `public static (int row, int col) ToRowCol(int index, int columns) => (index / columns, index % columns);
public static int ToIndex(int row, int col, int columns) => row * columns + col;` },

// ------------------------------------------------------------ 4 selections
{ id: "is-vowel", chapter: "4 · Selections", title: "IsVowel (the course example)", kind: "code", level: 1,
  task: "Return `true` if the letter is a vowel (a, e, i, o, u), lowercase or uppercase.",
  starter: `public static class Solution
{
    public static bool IsVowel(char c)
    {
        return false; // TODO
    }
}`,
  tests: [["'a'", `Eq("IsVowel('a')", true, Solution.IsVowel('a'));`],
          ["'E'", `Eq("IsVowel('E')", true, Solution.IsVowel('E'));`],
          ["'x'", `Eq("IsVowel('x')", false, Solution.IsVowel('x'));`],
          ["'u'", `Eq("IsVowel('u')", true, Solution.IsVowel('u'));`]],
  hint: "`char.ToLower(c)` and then a switch or `||`. The course shows 4 different solutions!",
  solution: `public static bool IsVowel(char c)
{
    switch (char.ToLower(c))
    {
        case 'a': case 'e': case 'i': case 'o': case 'u': return true;
        default: return false;
    }
}` },

{ id: "grade", chapter: "4 · Selections", title: "Grade from a score (if / else if)", kind: "code", level: 1,
  task: "score ≥ 90 → 'A', ≥ 75 → 'B', ≥ 50 → 'C', otherwise 'F'. Scores outside 0..100 throw `ArgumentOutOfRangeException`.",
  starter: `public static class Solution
{
    public static char Grade(int score)
    {
        return 'F'; // TODO
    }
}`,
  tests: [["95 → A", `Eq("Grade(95)", 'A', Solution.Grade(95));`],
          ["75 → B", `Eq("Grade(75)", 'B', Solution.Grade(75));`],
          ["50 → C", `Eq("Grade(50)", 'C', Solution.Grade(50));`],
          ["10 → F", `Eq("Grade(10)", 'F', Solution.Grade(10));`],
          ["101 → exception", `Check("Grade(101) throws an exception", Throws(() => Solution.Grade(101)));`]],
  hint: "Order matters: check >= 90 first.",
  solution: `if (score < 0 || score > 100) throw new ArgumentOutOfRangeException(nameof(score));
if (score >= 90) return 'A';
else if (score >= 75) return 'B';
else if (score >= 50) return 'C';
return 'F';` },

{ id: "rect-intersect", chapter: "4 · Selections", title: "Do the rectangles intersect?", kind: "code", level: 2,
  task: "Each rectangle is `(x, y, w, h)`. Return `true` if they overlap (exactly what `Rectangle.Intersects` does for the HitBox). If they only touch at the edge → `false`.",
  starter: `public static class Solution
{
    public static bool Intersects((int x, int y, int w, int h) a, (int x, int y, int w, int h) b)
    {
        return false; // TODO
    }
}`,
  tests: [["overlapping", `Eq("overlapping", true, Solution.Intersects((0, 0, 32, 32), (16, 16, 32, 32)));`],
          ["far apart", `Eq("far apart", false, Solution.Intersects((0, 0, 32, 32), (100, 0, 32, 32)));`],
          ["touching", `Eq("touching at the edge", false, Solution.Intersects((0, 0, 32, 32), (32, 0, 32, 32)));`],
          ["one inside the other", `Eq("one inside the other", true, Solution.Intersects((0, 0, 100, 100), (10, 10, 5, 5)));`]],
  hint: "They DON'T intersect if one is completely left of, right of, above or below the other. Negate that.",
  solution: `return a.x < b.x + b.w && b.x < a.x + a.w &&
       a.y < b.y + b.h && b.y < a.y + a.h;` },

{ id: "factorial", chapter: "4 · Selections", title: "Recursion: factorial", kind: "code", level: 2,
  task: "Recursive `Factorial(n)`: n! = n × (n-1)!, and 0! = 1.",
  starter: `public static class Solution
{
    public static long Factorial(int n)
    {
        return 0; // TODO
    }
}`,
  tests: [["0! = 1", `Eq("Factorial(0)", 1L, Solution.Factorial(0));`],
          ["5! = 120", `Eq("Factorial(5)", 120L, Solution.Factorial(5));`],
          ["10!", `Eq("Factorial(10)", 3628800L, Solution.Factorial(10));`]],
  hint: "The stop case: if (n == 0) return 1;",
  solution: `if (n == 0) return 1;
return n * Factorial(n - 1);` },

// ------------------------------------------------------------ 5 iterations
{ id: "sum-to-n", chapter: "5 · Iterations", title: "Sum 1..n (for) and Gauss", kind: "code", level: 1,
  task: "`SumLoop(n)` with a for. `SumGauss(n)` with the formula n(n+1)/2 (Top Down Analysis: Gauss summation).",
  starter: `public static class Solution
{
    public static int SumLoop(int n)
    {
        return 0; // TODO
    }

    public static int SumGauss(int n)
    {
        return 0; // TODO
    }
}`,
  tests: [["SumLoop(10)", `Eq("SumLoop(10)", 55, Solution.SumLoop(10));`],
          ["SumGauss(100)", `Eq("SumGauss(100)", 5050, Solution.SumGauss(100));`],
          ["same for 0..50", `Check("SumLoop == SumGauss for 0..50", Enumerable.Range(0, 51).All(n => Solution.SumLoop(n) == Solution.SumGauss(n)));`]],
  hint: "for (int i = 1; i <= n; i++) sum += i;",
  solution: `public static int SumLoop(int n) { int s = 0; for (int i = 1; i <= n; i++) s += i; return s; }
public static int SumGauss(int n) => n * (n + 1) / 2;` },

{ id: "count-vowels", chapter: "5 · Iterations", title: "Count the vowels (foreach)", kind: "code", level: 1,
  task: "Count the vowels in a string using `foreach`.",
  starter: `public static class Solution
{
    public static int CountVowels(string text)
    {
        return 0; // TODO
    }
}`,
  tests: [["PacMan → 2", `Eq("CountVowels(\\"PacMan\\")", 2, Solution.CountVowels("PacMan"));`],
          ["empty → 0", `Eq("CountVowels(\\"\\")", 0, Solution.CountVowels(""));`],
          ["AEIOU", `Eq("CountVowels(\\"AEIOU xyz\\")", 5, Solution.CountVowels("AEIOU xyz"));`]],
  hint: "foreach (char c in text) ... \"aeiou\".Contains(char.ToLower(c))",
  solution: `int count = 0;
foreach (char c in text) if ("aeiou".Contains(char.ToLower(c))) count++;
return count;` },

{ id: "fizzbuzz", chapter: "5 · Iterations", title: "FizzBuzz into a List<string>", kind: "code", level: 1,
  task: "Return the list for 1..n: multiple of 3 → \"Fizz\", of 5 → \"Buzz\", of both → \"FizzBuzz\", otherwise the number as a string.",
  starter: `public static class Solution
{
    public static List<string> FizzBuzz(int n)
    {
        var result = new List<string>();
        // TODO
        return result;
    }
}`,
  tests: [["n = 5", `EqSeq("FizzBuzz(5)", new[] { "1", "2", "Fizz", "4", "Buzz" }, Solution.FizzBuzz(5));`],
          ["15 → FizzBuzz", `Eq("FizzBuzz(15)[14]", "FizzBuzz", Solution.FizzBuzz(15)[14]);`],
          ["length", `Eq("FizzBuzz(30).Count", 30, Solution.FizzBuzz(30).Count);`]],
  hint: "Check % 15 first (or % 3 == 0 && % 5 == 0).",
  solution: `for (int i = 1; i <= n; i++)
    result.Add(i % 15 == 0 ? "FizzBuzz" : i % 3 == 0 ? "Fizz" : i % 5 == 0 ? "Buzz" : i.ToString());` },

{ id: "remove-inactive", chapter: "5 · Iterations", title: "Removing from a list correctly", kind: "code", level: 2,
  task: "You get a list of pellets (`true` = still active). Remove all inactive ones **from the same list** and return how many you removed. Careful: you can't remove inside a foreach!",
  starter: `public static class Solution
{
    public static int RemoveInactive(List<bool> pellets)
    {
        return 0; // TODO
    }
}`,
  tests: [["removes 3", `var l = new List<bool> { true, false, false, true, false }; int r = Solution.RemoveInactive(l); Eq("returns 3", 3, r); Eq("2 remain", 2, l.Count);`],
          ["consecutive false", `var l2 = new List<bool> { false, false }; Solution.RemoveInactive(l2); Eq("empty list", 0, l2.Count);`]],
  hint: "Loop backwards: for (int i = list.Count - 1; i >= 0; i--). Or `list.RemoveAll(p => !p)`.",
  solution: `int removed = 0;
for (int i = pellets.Count - 1; i >= 0; i--)
    if (!pellets[i]) { pellets.RemoveAt(i); removed++; }
return removed;` },

// ------------------------------------------------------------ 6 LINQ
{ id: "linq-top", chapter: "6 · LINQ", title: "Top 3 scores above a limit", kind: "code", level: 2,
  task: "Return the top 3 scores, descending, among those ≥ `minimum`. Only with LINQ: Where, OrderByDescending, Take, ToList.",
  starter: `public static class Solution
{
    public static List<int> Top3(List<int> scores, int minimum)
    {
        return new List<int>(); // TODO
    }
}`,
  tests: [["top 3", `EqSeq("Top3", new[] { 900, 500, 300 }, Solution.Top3(new List<int> { 100, 900, 300, 500, 50 }, 200));`],
          ["fewer than 3", `EqSeq("Top3 2 elem", new[] { 80 }, Solution.Top3(new List<int> { 10, 80 }, 50));`]],
  hint: "scores.Where(s => s >= minimum).OrderByDescending(s => s).Take(3).ToList()",
  solution: `return scores.Where(s => s >= minimum).OrderByDescending(s => s).Take(3).ToList();` },

// ------------------------------------------------------------ 8 classes
{ id: "fraction", chapter: "8 · Classes", title: "The Fraction class (the course example)", kind: "code", level: 2,
  task: "Class `Fraction` with `Numerator`, `Denominator` (the setter throws `ArgumentException` at 0), a constructor, a method `Add(Fraction other)` that returns a new fraction (no need to simplify) and `ToString()` → `\"1/2\"`.",
  starter: `public class Fraction
{
    // TODO: properties

    // TODO: constructor

    // TODO: Add

    // TODO: ToString
}`,
  tests: [["ToString", `Eq("new Fraction(1,2).ToString()", "1/2", new Fraction(1, 2).ToString());`],
          ["Add", `Eq("1/2 + 1/3", "5/6", new Fraction(1, 2).Add(new Fraction(1, 3)).ToString());`],
          ["denominator 0", `Check("new Fraction(1, 0) throws an exception", Throws(() => new Fraction(1, 0)));`]],
  hint: "a/b + c/d = (a·d + c·b) / (b·d). The validation goes in Denominator's setter.",
  solution: `private int _denominator;
public int Numerator { get; set; }
public int Denominator
{
    get => _denominator;
    set { if (value == 0) throw new ArgumentException("0"); _denominator = value; }
}
public Fraction(int n, int d) { Numerator = n; Denominator = d; }
public Fraction Add(Fraction o) => new Fraction(Numerator * o.Denominator + o.Numerator * Denominator, Denominator * o.Denominator);
public override string ToString() => $"{Numerator}/{Denominator}";` },

{ id: "counter-class", chapter: "8 · Classes", title: "Animation as an object: AnimationCounter", kind: "code", level: 2,
  task: "Class `AnimationCounter(int min, int max, int delay)` with the property `Index` (starts at min) and the method `Tick()` = one frame. Every `delay` frames, Index goes up; after max it goes back to min. (The logic from SpriteSheetAnimation.Update!)",
  starter: `public class AnimationCounter
{
    public int Index { get; private set; }

    // TODO: fields, constructor, Tick()
}`,
  tests: [["starts at min", `Eq("initial Index", 4, new AnimationCounter(4, 6, 2).Index);`],
          ["after 2 ticks", `var a = new AnimationCounter(4, 6, 2); a.Tick(); a.Tick(); Eq("after 2 Ticks", 5, a.Index);`],
          ["wraps to min", `var b = new AnimationCounter(4, 6, 1); b.Tick(); b.Tick(); b.Tick(); Eq("4→5→6→4", 4, b.Index);`]],
  hint: "You need a field _frameCounter that survives between Ticks (an instance variable, not a local!).",
  solution: `private readonly int _min, _max, _delay;
private int _frameCounter;
public AnimationCounter(int min, int max, int delay) { _min = min; _max = max; _delay = delay; Index = min; }
public void Tick()
{
    _frameCounter++;
    if (_frameCounter >= _delay) { _frameCounter = 0; Index = Index >= _max ? _min : Index + 1; }
}` },

{ id: "anim-counter", chapter: "MonoGame", title: "How many seconds does an animation last?", kind: "code", level: 1,
  task: "At `fps` frames per second, an animation with sprites min..max (inclusive) and `delay` frames per sprite. How many seconds does one full cycle take? (double)",
  starter: `public static class Solution
{
    public static double CycleSeconds(int min, int max, int delay, int fps = 60)
    {
        return 0; // TODO
    }
}`,
  tests: [["player 0..7, delay 8", `Eq("CycleSeconds(0,7,8)", 8 * 8 / 60.0, Solution.CycleSeconds(0, 7, 8));`],
          ["1 sprite per second", `Eq("CycleSeconds(0,3,60)", 4.0, Solution.CycleSeconds(0, 3, 60));`]],
  hint: "number of sprites = max - min + 1. Watch out for integer division: use 60.0 or cast to double.",
  solution: `return (max - min + 1) * delay / (double)fps;` },

{ id: "grid-to-pixel", chapter: "MonoGame", title: "From a maze cell to pixels", kind: "code", level: 1,
  task: "The maze has tiles of `tileSize` px and starts at `(offsetX, offsetY)` on screen. `ToPixel(row, col, ...)` → top-left `(x, y)`. `ToCell(x, y, ...)` → `(row, col)`, the other way round.",
  starter: `public static class Solution
{
    public static (int x, int y) ToPixel(int row, int col, int tileSize, int offsetX, int offsetY)
    {
        return (0, 0); // TODO
    }

    public static (int row, int col) ToCell(int x, int y, int tileSize, int offsetX, int offsetY)
    {
        return (0, 0); // TODO
    }
}`,
  tests: [["ToPixel", `Eq("ToPixel(2,3,32,100,50)", (196, 114), Solution.ToPixel(2, 3, 32, 100, 50));`],
          ["ToCell", `Eq("ToCell(200,120,32,100,50)", (2, 3), Solution.ToCell(200, 120, 32, 100, 50));`]],
  hint: "x = offsetX + col × tileSize. Careful: col goes on X, row on Y!",
  solution: `public static (int x, int y) ToPixel(int row, int col, int t, int ox, int oy) => (ox + col * t, oy + row * t);
public static (int row, int col) ToCell(int x, int y, int t, int ox, int oy) => ((y - oy) / t, (x - ox) / t);` },

// ------------------------------------------------------------ 9 inheritance
{ id: "shapes", chapter: "9 · Inheritance", title: "abstract Shape + polymorphism", kind: "code", level: 2,
  task: "`abstract class Shape` with `abstract double Area()`. `Circle(double radius)` and `Square(double side)` inherit and override. `TotalArea(List<Shape>)` adds the areas (polymorphism).",
  starter: `public abstract class Shape
{
    // TODO
}

// TODO: Circle, Square

public static class Solution
{
    public static double TotalArea(List<Shape> shapes)
    {
        return 0; // TODO
    }
}`,
  tests: [["Square(2)", `Eq("new Square(2).Area()", 4.0, new Square(2).Area());`],
          ["Circle(1)", `Check("new Circle(1).Area() ≈ π", Math.Abs(new Circle(1).Area() - Math.PI) < 1e-9);`],
          ["TotalArea", `Check("TotalArea ≈ 4 + π", Math.Abs(Solution.TotalArea(new List<Shape> { new Square(2), new Circle(1) }) - (4 + Math.PI)) < 1e-9);`],
          ["Shape is abstract", `Check("typeof(Shape).IsAbstract", typeof(Shape).IsAbstract);`]],
  hint: "public override double Area() => ...;",
  solution: `public abstract class Shape { public abstract double Area(); }
public class Circle : Shape { public double Radius { get; } public Circle(double r) { Radius = r; } public override double Area() => Math.PI * Radius * Radius; }
public class Square : Shape { public double Side { get; } public Square(double s) { Side = s; } public override double Area() => Side * Side; }
// TotalArea: return shapes.Sum(s => s.Area());` },

{ id: "ghost-behaviour", chapter: "9 · Inheritance", title: "3 ghosts, 3 behaviours", kind: "code", level: 3,
  task: "`abstract class Ghost` with `Position` (int) and `abstract int NextMove(int playerPos)` which returns -1, 0 or +1. `Chaser` moves towards the player, `Coward` runs away from the player, `Lazy` stays put. (Project requirement: different behaviour, not just a different image!)",
  starter: `public abstract class Ghost
{
    public int Position { get; set; }
    public abstract int NextMove(int playerPos);
}

// TODO: Chaser, Coward, Lazy
`,
  tests: [["Chaser to the right", `Eq("Chaser at 2, player at 5", 1, new Chaser { Position = 2 }.NextMove(5));`],
          ["Chaser to the left", `Eq("Chaser at 9, player at 5", -1, new Chaser { Position = 9 }.NextMove(5));`],
          ["Coward runs", `Eq("Coward at 2, player at 5", -1, new Coward { Position = 2 }.NextMove(5));`],
          ["Lazy", `Eq("Lazy", 0, new Lazy { Position = 2 }.NextMove(5));`],
          ["polymorphism", `var ghosts = new List<Ghost> { new Chaser { Position = 0 }, new Coward { Position = 0 }, new Lazy() }; EqSeq("NextMove for all (player at 3)", new[] { 1, -1, 0 }, ghosts.Select(g => g.NextMove(3)));`]],
  hint: "Math.Sign(playerPos - Position) gives -1, 0 or 1.",
  solution: `public class Chaser : Ghost { public override int NextMove(int p) => Math.Sign(p - Position); }
public class Coward : Ghost { public override int NextMove(int p) => -Math.Sign(p - Position); }
public class Lazy : Ghost { public override int NextMove(int p) => 0; }` },

// ------------------------------------------------------------ 10 enums, generics
{ id: "enum-direction", chapter: "10 · Enums", title: "enum Direction → movement", kind: "code", level: 1,
  task: "`enum Direction { Up, Down, Left, Right }`. `ToDelta(Direction d)` returns `(int dx, int dy)`. Careful: on screen Y grows DOWNWARDS.",
  starter: `public enum Direction { Up, Down, Left, Right }

public static class Solution
{
    public static (int dx, int dy) ToDelta(Direction d)
    {
        return (0, 0); // TODO: switch
    }

    public static Direction Opposite(Direction d)
    {
        return d; // TODO
    }
}`,
  tests: [["Up", `Eq("ToDelta(Up)", (0, -1), Solution.ToDelta(Direction.Up));`],
          ["Right", `Eq("ToDelta(Right)", (1, 0), Solution.ToDelta(Direction.Right));`],
          ["Opposite", `Eq("Opposite(Left)", Direction.Right, Solution.Opposite(Direction.Left));`]],
  hint: "switch expression: d switch { Direction.Up => (0, -1), ... }",
  solution: `public static (int dx, int dy) ToDelta(Direction d) => d switch
{
    Direction.Up => (0, -1), Direction.Down => (0, 1),
    Direction.Left => (-1, 0), _ => (1, 0)
};
public static Direction Opposite(Direction d) => d switch
{
    Direction.Up => Direction.Down, Direction.Down => Direction.Up,
    Direction.Left => Direction.Right, _ => Direction.Left
};` },

{ id: "dictionary-count", chapter: "10 · Generics", title: "Dictionary: how many pickups of each kind", kind: "code", level: 2,
  task: "You get a list of pickup names. Return a `Dictionary<string, int>` with how many of each there are.",
  starter: `public static class Solution
{
    public static Dictionary<string, int> Count(List<string> items)
    {
        var result = new Dictionary<string, int>();
        // TODO
        return result;
    }
}`,
  tests: [["coin x2", `var d = Solution.Count(new List<string> { "coin", "key", "coin" }); Eq("d[\\"coin\\"]", 2, d["coin"]); Eq("d[\\"key\\"]", 1, d["key"]);`],
          ["empty", `Eq("empty list", 0, Solution.Count(new List<string>()).Count);`]],
  hint: "if (result.ContainsKey(x)) result[x]++; else result[x] = 1;",
  solution: `foreach (string it in items)
    result[it] = result.TryGetValue(it, out int c) ? c + 1 : 1;` },

// ------------------------------------------------------------ 11 stack heap
{ id: "predict-stack", chapter: "11 · Stack & heap", title: "What does it print? (struct vs class)", kind: "quiz", level: 2,
  code: `struct PointS { public int X; }
class PointC { public int X; }

var a = new PointS { X = 1 };
var b = a;
b.X = 99;

var c = new PointC { X = 1 };
var d = c;
d.X = 99;

Console.WriteLine($"{a.X} {c.X}");`,
  options: ["1 1", "99 99", "1 99", "99 1"], answer: 2,
  explain: "`struct` is a value type: `b = a` makes a COPY, so a.X stays 1. `class` is a reference type: `d = c` only copies the reference, both point to the same object → c.X becomes 99. Same with Vector2 (struct) vs SpriteSheet (class)." },

{ id: "predict-string", chapter: "1 · Datatypes", title: "What does it print? (immutable string)", kind: "quiz", level: 1,
  code: `string name = "pacman";
name.ToUpper();
Console.WriteLine(name);`,
  options: ["PACMAN", "pacman", "Pacman", "compile error"], answer: 1,
  explain: "Strings are immutable: `ToUpper()` returns a NEW string, it doesn't change the old one. Correct: `name = name.ToUpper();`" },

{ id: "predict-intdiv", chapter: "1 · Datatypes", title: "What does it print? (int / int)", kind: "quiz", level: 1,
  code: `int eaten = 3;
int total = 4;
float percent = eaten / total * 100;
Console.WriteLine(percent);`,
  options: ["75", "0", "0.75", "75.0"], answer: 1,
  explain: "`eaten / total` is int/int = 0 (integer division), and only then becomes a float. Correct: `(float)eaten / total * 100` → 75." },

{ id: "predict-virtual", chapter: "9 · Inheritance", title: "What does it print? (virtual / override)", kind: "quiz", level: 2,
  code: `class GameObject { public virtual string Name() => "object"; }
class Ghost : GameObject { public override string Name() => "ghost"; }

GameObject g = new Ghost();
Console.WriteLine(g.Name());`,
  options: ["object", "ghost", "error: g is a GameObject", "objectghost"], answer: 1,
  explain: "Polymorphism: the variable's type is GameObject, but the real object is a Ghost, and Name is virtual/override → the Ghost version runs. That's exactly how `ActiveScreen.Update()` works." },

{ id: "swap-ref", chapter: "11 · Stack & heap", title: "Call by reference: Swap", kind: "code", level: 2,
  task: "Write `Swap(ref int a, ref int b)` which swaps the values of the caller's variables.",
  starter: `public static class Solution
{
    public static void Swap(ref int a, ref int b)
    {
        // TODO
    }
}`,
  tests: [["swap", `int x = 1, y = 2; Solution.Swap(ref x, ref y); Eq("x after swap", 2, x); Eq("y after swap", 1, y);`]],
  hint: "int temp = a; a = b; b = temp;  (or: (a, b) = (b, a);)",
  solution: `(a, b) = (b, a);` },

// ------------------------------------------------------------ 12 arrays
{ id: "maze-count", chapter: "12 · Arrays", title: "2D maze: count the pellets", kind: "code", level: 2,
  task: "The maze is a `char[,]`: `'#'` wall, `'.'` pellet, `'o'` power pellet, `' '` empty. Return how many pellets (`.` and `o`) there are. Bonus: `Parse(string[] lines)` builds the `char[,]` from lines.",
  starter: `public static class Solution
{
    public static int CountPellets(char[,] maze)
    {
        return 0; // TODO: GetLength(0) = rows, GetLength(1) = columns
    }

    public static char[,] Parse(string[] lines)
    {
        return new char[0, 0]; // TODO
    }
}`,
  tests: [["Parse dimensions", `var m = Solution.Parse(new[] { "#####", "#.o.#", "#####" }); Eq("rows", 3, m.GetLength(0)); Eq("columns", 5, m.GetLength(1));`],
          ["CountPellets", `var m2 = Solution.Parse(new[] { "#####", "#.o.#", "# . #", "#####" }); Eq("pellets", 4, Solution.CountPellets(m2));`]],
  hint: "new char[lines.Length, lines[0].Length]; then two nested fors.",
  solution: `public static int CountPellets(char[,] maze)
{
    int n = 0;
    for (int r = 0; r < maze.GetLength(0); r++)
        for (int c = 0; c < maze.GetLength(1); c++)
            if (maze[r, c] == '.' || maze[r, c] == 'o') n++;
    return n;
}
public static char[,] Parse(string[] lines)
{
    var m = new char[lines.Length, lines[0].Length];
    for (int r = 0; r < lines.Length; r++)
        for (int c = 0; c < lines[r].Length; c++) m[r, c] = lines[r][c];
    return m;
}` },

// ------------------------------------------------------------ 13-14 exceptions + file io
{ id: "safe-parse", chapter: "13 · Exceptions", title: "TryParse vs try/catch", kind: "code", level: 1,
  task: "`ParseOrDefault(text, fallback)` returns the number in the text, or `fallback` if the text isn't a valid int. Do it with `int.TryParse`.",
  starter: `public static class Solution
{
    public static int ParseOrDefault(string text, int fallback)
    {
        return fallback; // TODO
    }
}`,
  tests: [["\"42\"", `Eq("ParseOrDefault(\\"42\\", 0)", 42, Solution.ParseOrDefault("42", 0));`],
          ["\"abc\"", `Eq("ParseOrDefault(\\"abc\\", -1)", -1, Solution.ParseOrDefault("abc", -1));`],
          ["null", `Eq("ParseOrDefault(null, 7)", 7, Solution.ParseOrDefault(null, 7));`]],
  hint: "return int.TryParse(text, out int value) ? value : fallback;",
  solution: `return int.TryParse(text, out int value) ? value : fallback;` },

{ id: "parse-highscore", chapter: "14 · File IO", title: "One highscore line: name;score;date", kind: "code", level: 2,
  task: "Class `HighScore` with `Name`, `Score`, `Date` (DateTime). `static HighScore FromLine(string line)` from `\"Pac;1200;2026-12-03\"` and `string ToLine()` the other way round (date in `yyyy-MM-dd` format).",
  starter: `public class HighScore
{
    public string Name { get; set; }
    public int Score { get; set; }
    public DateTime Date { get; set; }

    // TODO: FromLine, ToLine
}`,
  tests: [["FromLine", `var h = HighScore.FromLine("Pac;1200;2026-12-03"); Eq("Name", "Pac", h.Name); Eq("Score", 1200, h.Score); Eq("Date.Day", 3, h.Date.Day);`],
          ["ToLine", `var h2 = new HighScore { Name = "Jef", Score = 50, Date = new DateTime(2027, 1, 4) }; Eq("ToLine", "Jef;50;2027-01-04", h2.ToLine());`]],
  hint: "line.Split(';') → p[0], int.Parse(p[1]), DateTime.Parse(p[2]). ToLine: $\"{Name};{Score};{Date:yyyy-MM-dd}\"",
  solution: `public static HighScore FromLine(string line)
{
    string[] p = line.Split(';');
    return new HighScore { Name = p[0], Score = int.Parse(p[1]), Date = DateTime.Parse(p[2]) };
}
public string ToLine() => $"{Name};{Score};{Date:yyyy-MM-dd}";` },

{ id: "top10", chapter: "14 · File IO", title: "Highscore top 10 (project requirement)", kind: "code", level: 3,
  task: "`AddScore(List<(string name, int score)> list, string name, int score)`: adds the score, sorts descending and keeps at most 10. Returns the new score's position (1..10) or 0 if it didn't make the top.",
  starter: `public static class Solution
{
    public static int AddScore(List<(string name, int score)> list, string name, int score)
    {
        return 0; // TODO
    }
}`,
  tests: [["first score", `var l = new List<(string name, int score)>(); Eq("position", 1, Solution.AddScore(l, "A", 100));`],
          ["sorting", `var l2 = new List<(string name, int score)> { ("A", 300), ("B", 100) }; Eq("position 2", 2, Solution.AddScore(l2, "C", 200)); EqSeq("order", new[] { 300, 200, 100 }, l2.Select(x => x.score));`],
          ["max 10", `var l3 = Enumerable.Range(1, 10).Select(i => ("P" + i, i * 100)).ToList(); Eq("doesn't get in", 0, Solution.AddScore(l3, "low", 5)); Eq("still 10", 10, l3.Count);`]],
  hint: "Add → Sort((a, b) => b.score.CompareTo(a.score)) → RemoveRange if > 10 → IndexOf.",
  solution: `var entry = (name, score);
list.Add(entry);
list.Sort((a, b) => b.score.CompareTo(a.score));
if (list.Count > 10) list.RemoveRange(10, list.Count - 10);
int i = list.IndexOf(entry);
return i < 0 ? 0 : i + 1;` },

// ------------------------------------------------------------ C# from zero: works or error?
{ id: "q-index", chapter: "0 · C# from zero", title: "Which index does the sprite have?", kind: "quiz", level: 1,
  code: `// spritesheet with 8 columns, counting from 0
int row = 3;
int col = 5;
int index = row * 8 + col;
Console.WriteLine(index);`,
  options: ["21", "29", "30", "35"], answer: 1,
  explain: "3 × 8 + 5 = 29. Careful: row 3 / column 5 are INDEXES (from 0), i.e. the 4th row and the 6th column for a human. \"The 3rd row, the 5th column\" would be indexes 2 and 4 → 2 × 8 + 4 = 20." },

{ id: "q-private-set", chapter: "0 · C# from zero", title: "Works or error? (private set)", kind: "quiz", level: 1,
  code: `public class Anim
{
    public int MinSpriteIndex { get; private set; }
    public void SetAnimation(int min) { MinSpriteIndex = min; }   // (A)
}

var a = new Anim();
a.SetAnimation(3);          // (B)
a.MinSpriteIndex = 5;       // (C)
int x = a.MinSpriteIndex;   // (D)`,
  options: ["all of them work", "only (C) is an error", "(A) and (C) are errors", "only (D) is an error"], answer: 1,
  explain: "private set = only code INSIDE the Anim class can write. (A) is in the class → works. (B) calls a public method → works. (C) writes from outside → error CS0272. (D) reads, and get is public → works." },

{ id: "q-getonly", chapter: "0 · C# from zero", title: "Works or error? ({ get; } without set)", kind: "quiz", level: 2,
  code: `public class Sheet
{
    public int Rows { get; }

    public Sheet(int rows) { Rows = rows; }   // (A) in the constructor

    public void Reset() { Rows = 0; }         // (B) in another method of the class
}`,
  options: ["both work", "only (A) works, (B) is an error", "only (B) works", "both are errors"], answer: 1,
  explain: "{ get; } without set = can be written ONLY in the constructor (or at initialization). Not even other methods of the same class can (error CS0200). The difference from private set: there, any method of the class can write." },

{ id: "q-protected", chapter: "0 · C# from zero", title: "Works or error? (protected)", kind: "quiz", level: 2,
  code: `public abstract class GameObject
{
    public SpriteSheet Visualization { get; protected set; }
}
public class Player : GameObject
{
    public Player(SpriteSheet s) { Visualization = s; }   // (A) the child
}
public class PlayScreen
{
    public void Test(Player p, SpriteSheet s)
    {
        p.Visualization = s;                               // (B) another class
    }
}`,
  options: ["both work", "(A) works, (B) is an error", "(A) is an error, (B) works", "both are errors"], answer: 1,
  explain: "protected = the class itself + its children. Player inherits from GameObject → it's allowed (A). PlayScreen isn't a child → it's not allowed to write (B), only to read (get is public)." },

{ id: "q-arrow", chapter: "0 · C# from zero", title: "What does it print? (= vs =>)", kind: "quiz", level: 3,
  code: `public class Box
{
    static int n = 0;
    static int Next() => ++n;          // increases n and returns it

    public int A { get; } = Next();    // "="  : only once, at creation
    public int B => Next();            // "=>" : on EVERY read
}

var b = new Box();
Console.WriteLine($"{b.A} {b.A} {b.B} {b.B}");`,
  options: ["1 1 1 1", "1 1 2 3", "1 2 3 4", "0 0 1 2"], answer: 1,
  explain: "A gets its value only once, at new (n becomes 1) → 1 1. B is recalculated on every read → Next() gives 2, then 3. Exactly the difference between Tint { get; set; } = Color.White and SpriteCount => Rows * Columns." },

{ id: "q-ctor-order", chapter: "0 · C# from zero", title: "What does it print? (order with : this)", kind: "quiz", level: 2,
  code: `public class Sheet
{
    public Sheet(int rows, int size)
    {
        Console.Write("A ");
    }
    public Sheet(int rows) : this(rows, 0)
    {
        Console.Write("B ");
    }
}

new Sheet(8);`,
  options: ["A", "B", "A B", "B A"], answer: 2,
  explain: ": this(...) runs the called constructor FIRST (A), then the body of the short one (B). Same as in SpriteSheet: first the full constructor with Vector2.Zero, then Size = SpriteSize." },

{ id: "q-base-order", chapter: "0 · C# from zero", title: "What does it print? (order with : base)", kind: "quiz", level: 2,
  code: `public class SpriteSheet
{
    public SpriteSheet() { Console.Write("parent "); }
}
public class SpriteSheetAnimation : SpriteSheet
{
    public SpriteSheetAnimation() : base() { Console.Write("child "); }
}

new SpriteSheetAnimation();`,
  options: ["child", "parent child", "child parent", "parent"], answer: 1,
  explain: "The parent is always built FIRST (base), and only then does the child add its part. If you don't write : base(), C# calls the parameterless one anyway." },

{ id: "health", chapter: "0 · C# from zero", title: "The Health class: encapsulation + constructors", kind: "code", level: 2,
  task: `Write the class \`Health\`:
- \`Max\` — **get-only** (\`{ get; }\`), set in the constructor, must be > 0 (otherwise \`ArgumentOutOfRangeException\`).
- \`Current\` — anyone can read it, but it's written **only from inside the class** (\`private set\`).
- A constructor \`Health(int max, int current)\` and a short one \`Health(int max)\` which calls the first with \`: this(max, max)\`.
- \`TakeDamage(int amount)\` — decreases, but not below 0. \`Heal(int amount)\` — increases, but not above Max.
- \`IsDead => Current == 0\`.`,
  starter: `public class Health
{
    // TODO: Max, Current, constructors, TakeDamage, Heal, IsDead
}`,
  tests: [["short constructor", `var h = new Health(100); Eq("Current after new Health(100)", 100, h.Current);`],
          ["damage not below 0", `var h = new Health(50); h.TakeDamage(80); Eq("Current", 0, h.Current); Eq("IsDead", true, h.IsDead);`],
          ["heal not above max", `var h = new Health(100, 90); h.Heal(50); Eq("Current", 100, h.Current);`],
          ["invalid max", `Check("new Health(0) throws an exception", Throws(() => new Health(0)));`],
          ["Current has private set", `var m = typeof(Health).GetProperty("Current").SetMethod; Check("Current's setter is private", m != null && m.IsPrivate);`],
          ["Max is get-only", `Check("Max has no setter", typeof(Health).GetProperty("Max").SetMethod == null || !typeof(Health).GetProperty("Max").SetMethod.IsPublic);`]],
  hint: "Validate max in the full constructor. Math.Max(0, Current - amount) and Math.Min(Max, Current + amount).",
  solution: `public int Max { get; }
public int Current { get; private set; }
public bool IsDead => Current == 0;

public Health(int max, int current)
{
    if (max <= 0) throw new ArgumentOutOfRangeException(nameof(max));
    Max = max;
    Current = Math.Clamp(current, 0, max);
}
public Health(int max) : this(max, max) { }

public void TakeDamage(int amount) => Current = Math.Max(0, Current - amount);
public void Heal(int amount) => Current = Math.Min(Max, Current + amount);` },

];
