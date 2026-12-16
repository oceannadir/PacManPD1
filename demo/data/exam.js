// =====================================================================
//  The PD1 final exam quiz: the question bank (PD1.pdf), every question
//  with the bank's answer, a short why, and wrong options for practice.
//  kind: "tf" (true / false), "mc" (pick one), "code" (write it, then compare)
// =====================================================================
window.EXAM_TOPICS = {
  types:   "Types, casting, strings",
  methods: "Methods and parameters",
  scope:   "Variables and scope",
  flow:    "if, switch and loops",
  linq:    "LINQ and lambdas",
  oop:     "Classes, inheritance, polymorphism",
  memory:  "Memory, arrays, collections",
  errors:  "Exceptions, files, namespaces",
  game:    "MonoGame code reading"
};
(function () {
  const Q = [];
  const tf = (topic, q, a, why) => Q.push({ topic, kind: "tf", q, a, why });
  const mc = (topic, q, a, wrong, why) => Q.push({ topic, kind: "mc", q, a, wrong, why });
  const code = (topic, q, a, why) => Q.push({ topic, kind: "code", q, a, why });

  /* ---------------- types, casting, strings ---------------- */
  mc("types", "What is the content of the list `values`?\n```\nList<int> values = Enumerable.Range(4, 6).ToList();\n```", "{4, 5, 6, 7, 8, 9}", ["{4, 5, 6}", "{4, 5, 6, 7, 8, 9, 10}", "{6, 7, 8, 9}"], "`Range(start, count)`: start at 4 and give **6** numbers: 4, 5, 6, 7, 8, 9. The second number is how many, not where to stop.");
  tf("types", "Is this code correct?\n```\ndouble d = 3.14f;\n```", true, "A float fits in a double without losing anything, so C# converts it by itself (implicit).");
  tf("types", "Is this code correct?\n```\nfloat f = 3;\n```", true, "An int fits in a float: implicit conversion.");
  tf("types", "Is this code correct?\n```\nfloat f = (int)3.14;\n```", true, "`(int)3.14` is an explicit cast: 3. Then the int 3 goes into the float by itself: 3.0f.");
  mc("types", "Which character before a string turns on string interpolation?", "$", ["@", "#", "%"], "`$\"Score: {score}\"`. The `@` is for verbatim strings (no escape sequences).");
  mc("types", "`Enumerable.Range(from, count)` returns what?", "An IEnumerable<int> of consecutive integers starting at from", ["A List<int> from `from` up to `count`", "An array of `count` random numbers", "An int: the number of elements between from and count"], "It is a sequence (IEnumerable<int>), not yet a List: add `.ToList()` for that.");
  mc("types", "What does a datatype say about a variable?", "Which values it can hold and which operations you can do on it", ["Only how much memory it uses", "Only whether it is public or private", "Where in the file it must be declared"], "`int`: whole numbers, and you can add, compare, divide them…");
  mc("types", "C# is statically typed. What does that mean?", "The type belongs to the variable itself; once declared, it can't change", ["Every variable must be static", "Types are checked only while the program runs", "A variable can hold any type of value"], "`int score = 5;` and then `score = \"five\";` does not compile.");
  mc("types", "What happens in memory when you call `s.ToUpper()` on a string?", "The original string is not changed: a new string is made", ["The original string is changed in place", "The string is copied to the stack", "Nothing: ToUpper only changes how it is printed"], "Strings are **immutable**. That's why you write `s = s.ToUpper();`.");
  mc("types", "How do you tell the compiler to ignore escape sequences like `\\n` in a string literal?", "Put @ before the string: @\"c:\\temp\"", ["Put $ before the string", "Write the string between single quotes", "Use \\\\n instead"], "A verbatim string: every backslash is just a backslash.");
  mc("types", "How do you put a variable `name` inside a string?", "$\"Hello {name}\"", ["\"Hello {name}\"", "@\"Hello {name}\"", "\"Hello \" + {name}"], "The `$` turns `{name}` into the value of the variable.");
  mc("types", "Which suffix does a float literal need?", "f, like 3.5f", ["d, like 3.5d", "Nothing, 3.5 is a float", "F only for negative numbers"], "Without the `f`, `3.5` is a double, and a double does not fit in a float by itself.");
  mc("types", "What is the result of `7 / 2` in C#?", "3", ["3.5", "4", "3.0"], "int / int = int: the part after the comma is cut off (truncated). `7 / 2.0` gives 3.5.");
  mc("types", "When can one number type be converted to another implicitly (by itself)?", "From a smaller to a bigger type, where nothing can be lost (int → float)", ["Always, C# converts everything", "Only from double to int", "Never, you always need a cast"], "int → long → float → double: by itself. The other way you must cast.");
  mc("types", "How do you force a double into an int, and what is the risk?", "(int)myDouble; you lose the part after the comma", ["int.Parse(myDouble); none", "myDouble.ToInt(); it rounds", "(double)myInt; overflow"], "`(int)3.99` is 3: it cuts, it does not round.");
  mc("types", "How do you declare a tuple with an int and a string?", "(int, string) myTuple = (5, \"Hello\");", ["Tuple myTuple = 5, \"Hello\";", "[int, string] myTuple = [5, \"Hello\"];", "var myTuple = {5, \"Hello\"};"], "Round brackets for the types and for the values.");
  mc("types", "Which are the valid bool values?", "true and false", ["0 and 1", "true, false and null", "\"true\" and \"false\""], "In C# a bool is never a number.");
  mc("types", "Why not use `==` to sort strings?", "== only checks if they are equal; use CompareTo for alphabetical order", ["== is slower than CompareTo", "== compares the lengths", "Strings can't be compared at all"], "`a.CompareTo(b)` gives < 0, 0 or > 0: before, equal, after.");
  mc("types", "Why is `myFloat == 3.5f` dangerous?", "Rounding errors of floating point can make exact equality fail", ["== does not work on floats", "3.5f is a double", "It changes myFloat"], "0.1f + 0.2f is not exactly 0.3f. Compare with a small margin instead.");
  code("types", "Define a constant that holds the float 3.14.", "const float MyPi = 3.14f;", "`const` + the type + a name. The `f` makes 3.14 a float.");
  code("types", "Make a Random variable and a random number from 1 to 10 (10 included).", "Random rnd = new Random();\nint value = rnd.Next(1, 11);", "`Next(min, max)`: the max itself is **not** included, so 11.");
  code("types", "Declare an int with value 13 and use string interpolation to print: your variable has value 13", "int value = 13;\nConsole.WriteLine($\"your variable has value {value}\");", "");
  code("types", "Define two ints (1 and 2) and print `1 + 2 = 3` with string interpolation.", "int a = 1, b = 2;\nConsole.WriteLine($\"{a} + {b} = {a + b}\");", "Between `{ }` you can write any expression, also `a + b`.");
  code("types", "Declare a string that holds: hello \"public\"", "string s = \"hello \\\"public\\\"\";", "`\\\"` is a quote inside a string.");
  code("types", "Declare a string that holds exactly: c:\\temp", "string path = @\"c:\\temp\";", "With `@` the backslash is just a backslash. Without it: `\"c:\\\\temp\"`.");
  code("types", "Two strings \"11\" and \"2\": turn them into ints and put their sum in an int.", "int sum = int.Parse(\"11\") + int.Parse(\"2\");", "13. Without Parse, \"11\" + \"2\" is the string \"112\".");
  code("types", "Two ints 11 and 2: make the string \"112\" from them.", "int a = 11, b = 2;\nstring s = a.ToString() + b.ToString();", "string + string glues them together.");
  code("types", "Declare a string that prints as `a`, then `b` on the next line.", "string s = \"a\\nb\";", "`\\n` is a new line.");
  code("types", "Two ints 3 and 2: put their division in a float. The result must be 1.5.", "int a = 3, b = 2;\nfloat result = (float)a / b;", "Cast **before** dividing. `(float)(a / b)` is 1.0: the int division already cut it.");
  mc("types", "With string interpolation, how do you write the variable `xp` in the string?", "{xp}", ["$xp", "[xp]", "%xp%"], "`$\"XP: {xp}\"`.");

  /* ---------------- methods ---------------- */
  tf("methods", "A function call can be on the left side of an assignment if its return type matches. (e.g. `Sum(1, 1) = 2;`)", false, "A method gives back a value, not a place to store one. Only variables, fields, properties go on the left of `=`.");
  tf("methods", "Recursion happens when a method is called more than once.", false, "Recursion = a method that calls **itself**.");
  tf("methods", "A method that returns a value is called a function.", true, "In the course: void method = procedure, method with a return value = function.");
  tf("methods", "If the formal parameter is a float, the actual parameter must also be a float.", false, "An int works too: C# converts int → float by itself.");
  tf("methods", "The value of a normal (value) parameter can not be changed inside the method that defines it.", true, "The bank's answer. Strictly: you get a **copy**; whatever you do with it, the caller's variable stays the same.");
  tf("methods", "When you overload a method, the compiler uses the parameter types to pick which one runs.", true, "Same name, different parameter types or count: the call's arguments decide.");
  tf("methods", "When a function changes a global variable (a field), it has a side effect.", true, "It does more than return a value: something outside changes.");
  mc("methods", "What are the two main parts of a method definition?", "The header (signature, return type) and the body (the code block)", ["The name and the return", "The parameters and the arguments", "The public part and the private part"], "`int Sum(int a, int b)` is the header, `{ return a + b; }` the body.");
  mc("methods", "A method does something but returns nothing. Its return type?", "void", ["null", "empty", "it has none, you leave it out"], "Only constructors have no return type at all.");
  mc("methods", "Formal vs actual parameters?", "Formal: the variables in the method definition. Actual: the values you pass when you call it", ["Formal: public ones. Actual: private ones", "Formal: the first parameter. Actual: the others", "They are two names for the same thing"], "`void Print(string text)` → text is formal. `Print(\"hi\")` → \"hi\" is actual.");
  mc("methods", "Where must optional parameters go?", "At the end, after all required parameters", ["At the start", "Anywhere", "In a separate method"], "`void Spawn(int x, int y, int count = 1)`.");
  mc("methods", "What is part of a method's signature?", "The name and the types of the parameters", ["The name, the return type and the parameter names", "Only the name", "The return type and the parameter types"], "Not the return type, not the parameter names. That's why you can't overload on return type alone.");
  mc("methods", "What is method overloading?", "Several methods with the same name but different parameters", ["A method that calls itself", "A child class replacing a method of the parent", "A method with too many parameters"], "`Add(int, int)` and `Add(float, float)`.");
  mc("methods", "Does changing a value-type parameter inside a method change the caller's variable?", "No: C# passes a copy by default", ["Yes, always", "Only for ints", "Only when the method is static"], "Pass by value.");
  mc("methods", "How do you let a method change the caller's variable?", "With ref, in the definition and in the call", ["With static", "With return", "With out only in the call"], "`void Double(ref int x)` and `Double(ref score);`.");
  mc("methods", "What can a static method call directly?", "Only other static members", ["Every member of the class", "Only private members", "Nothing, static methods can't call anything"], "There is no object (`this`) in a static method, so instance members need an object.");
  mc("methods", "Casing for method names?", "PascalCasing, like CalculateScore", ["camelCasing, like calculateScore", "UPPERCASE", "_underscorePrefix"], "Private fields get `_camelCase`, constants UPPERCASE.");
  mc("methods", "A method returns bool. What must be true about its if/else?", "Every path must end in a return", ["Only the if needs a return", "It must have an else if", "It must return true at the end"], "Otherwise: “not all code paths return a value”.");
  mc("methods", "What is Top-Down Analysis?", "Splitting a big problem into smaller sub-tasks you can solve", ["Reading code from the top of the file", "Testing the last method first", "Drawing the class diagram"], "Big task → steps → methods.");
  mc("methods", "What should a functional description contain?", "The inputs needed, the outputs/effects, and how the information is obtained", ["Only the method name", "The C# code", "The class diagram"], "What goes in, what comes out, how.");
  code("methods", "A function with 3 ints that returns their average.", "double Average(int a, int b, int c)\n{\n    return (a + b + c) / 3.0;\n}", "`3.0`, not `3`: otherwise int division.");
  code("methods", "A method with an int, a float and a double: add them and return the result.", "double Add(int a, float b, double c)\n{\n    return a + b + c;\n}", "The result is a double, the biggest of the three.");
  code("methods", "A method with one int that prints whether it is positive (≥ 0) or not.", "void PrintPositiveInfo(int x)\n{\n    Console.WriteLine(x >= 0 ? \"positive\" : \"not positive\");\n}", "");
  code("methods", "A method with two bools: true if the first is true and the second is false.", "bool FirstTrueSecondFalse(bool a, bool b)\n{\n    return a && !b;\n}", "");
  code("methods", "A method with two bools: true if at least one is true.", "bool AtLeastOneTrue(bool a, bool b)\n{\n    return a || b;\n}", "");
  code("methods", "A method that returns the BMI = WEIGHT / (LENGTH × LENGTH).", "double ComputeBMI(double length, double weight)\n{\n    return weight / (length * length);\n}", "");
  code("methods", "A method with a float and an int: true if the integer part of the float equals the int.", "bool IntegerPartEquals(float x, int y)\n{\n    return (int)x == y;\n}", "`(int)x` cuts off the decimals.");
  code("methods", "A method with 3 ints: true if the first is less than the second or greater than the third.", "bool CheckThree(int a, int b, int c)\n{\n    return a < b || a > c;\n}", "");
  code("methods", "A method that takes a radius and returns the circumference (2 × r × π). Use Math.", "double Circumference(double r)\n{\n    return 2 * Math.PI * r;\n}", "");
  code("methods", "A method that returns the sum of two ints.", "int Sum(int a, int b)\n{\n    return a + b;\n}", "");
  code("methods", "A method that takes a string and writes it to the console.", "void PrintString(string text)\n{\n    Console.WriteLine(text);\n}", "");
  code("methods", "A method with two strings: true if the first comes alphabetically before or equal to the second. Use CompareTo.", "bool IsLessOrEqual(string a, string b)\n{\n    return a.CompareTo(b) <= 0;\n}", "");

  /* ---------------- scope ---------------- */
  tf("scope", "If two methods both have a local variable with the same name, there must be a global variable with that name too.", false, "Each local variable lives only in its own method: they don't know about each other.");
  tf("scope", "All global variables (fields) must be written at the top or the bottom of the class.", false, "It's a good habit (#region Fields), not a rule.");
  tf("scope", "When a global and a local variable have the same name, they must have the same type.", false, "They are two different variables; the local one hides (shadows) the field.");
  mc("scope", "A variable is declared inside the body of a for loop. Its scope?", "The body of the for loop", ["The whole method", "The whole class", "Only the line where it is declared"], "After the `}` of the loop it no longer exists.");
  mc("scope", "A variable defined inside a method is…", "a local variable", ["a field", "a static variable", "a property"], "");
  mc("scope", "The scope of an instance variable (field)?", "The whole class: every method can use it", ["Only the constructor", "Only the method that set it", "The whole project"], "");
  mc("scope", "The scope of a local variable?", "The block where it is declared, from that line on", ["The whole method, also above its declaration", "The whole class", "Until the program ends"], "");
  mc("scope", "A local variable has the same name as a field. Which one is used?", "The local one (it shadows the field)", ["The field", "Neither: it doesn't compile", "The one declared first"], "Use `this.name` for the field.");
  mc("scope", "When does a local variable's lifetime end?", "When its method or block ends", ["When the program ends", "When you set it to null", "When the garbage collector runs"], "");
  mc("scope", "The default value of a local variable you never assigned?", "It has none: using it is a compile error", ["0", "null", "Whatever was in memory"], "Fields get a default (0, null, false); locals don't.");
  mc("scope", "How do you use a field that is hidden by a local variable with the same name?", "this.variableName", ["base.variableName", "global.variableName", "You can't"], "Typical in a constructor: `this.speed = speed;`.");
  mc("scope", "Naming convention for private fields?", "An underscore first: _radius", ["UPPERCASE", "PascalCase", "A capital R: Radius"], "");
  mc("scope", "Declaration vs initialization?", "Declaration gives the type and the name; initialization is the first value", ["They are the same", "Initialization gives the type", "Declaration happens at runtime only"], "`int score;` declares. `score = 0;` initializes. `int score = 0;` does both.");

  /* ---------------- if, switch, loops ---------------- */
  tf("flow", "In C#, every if must have an else.", false, "`else` is optional.");
  tf("flow", "When nested if-else tests are mutually exclusive, the order of the tests doesn't matter.", true, "Only one of them can ever be true, so it doesn't matter which you check first.");
  tf("flow", "An assignment is an expression.", true, "`x = 5` has a value (5): that's why `a = b = 0;` works.");
  tf("flow", "It is not allowed to have both break and continue in the body of a for loop.", false, "Both are allowed in the same loop.");
  tf("flow", "Every while loop can be rewritten as a for loop.", true, "`for (; condition; )` is a while.");
  tf("flow", "Every for loop can be rewritten as a while loop.", true, "");
  tf("flow", "In `if (A() && B())`, B() is only called when A() is true.", true, "Short-circuit: if A is false, the && is false anyway.");
  tf("flow", "This code writes `between`:\n```\nint i = 3;\nif (0 < i && i < 10) Console.Write(\"between\");\n```", true, "");
  mc("flow", "What does `break` do in a for loop?", "It leaves the loop at once; the code after the loop runs", ["It skips to the next round", "It stops the whole program", "It restarts the loop"], "`continue` is the one that skips to the next round.");
  mc("flow", "What does this write?\n```\nint i = 3;\nif (i == 3 || i > 2 && i < 2)\n    Console.WriteLine(\"success\");\n```", "success", ["nothing", "it doesn't compile", "success success"], "`&&` goes before `||`: `i == 3 || (false)` → true.");
  mc("flow", "Is this valid C#?\n```\nint i = 3;\nif (0 < i < 10) …\n```", "No: it doesn't compile", ["Yes, it is true", "Yes, it is false", "Only with i as a float"], "`0 < i` is a bool, and bool < 10 makes no sense. Write `0 < i && i < 10`.");
  mc("flow", "What does this print?\n```\nint i = 3;\nif (0 < i && i < 10) Console.WriteLine(\"between\");\n```", "between", ["nothing", "it doesn't compile", "3"], "");
  mc("flow", "Output?\n```\nfor (int i = 0; i < 5; i++)\n{\n    if (i == 3) continue;\n    if (i == 1) break;\n    Console.Write(i);\n}\n```", "0", ["0124", "012", "nothing"], "i = 0: prints 0. i = 1: break, the loop is over.");
  mc("flow", "Output?\n```\nfor (int i = 0; i < 5; i++)\n{\n    if (i == 1) continue;\n    if (i == 3) break;\n    Console.Write(i);\n}\n```", "02", ["0", "024", "0234"], "0 printed, 1 skipped, 2 printed, 3 stops it.");
  mc("flow", "Output?\n```\nfor (int i = 3; i > -3; i--)\n    Console.Write(i);\n```", "3210-1-2", ["3210-1-2-3", "210-1-2", "321"], "From 3 down while i > -3: -3 itself is not printed.");
  mc("flow", "Given `int i = sum;`, what do you know about sum?", "It is an int value: a variable, a constant or a property of type int", ["It is a method", "It is a string", "It is a class"], "");
  mc("flow", "Rewrite `if (x > 0) y = 1; else y = -1;` with the ternary operator.", "y = (x > 0) ? 1 : -1;", ["y = x > 0 : 1 ? -1;", "y = if (x > 0) 1 else -1;", "y = (x > 0) && 1 || -1;"], "condition ? value if true : value if false.");
  mc("flow", "Which keyword stops falling through in a switch case?", "break", ["stop", "return only", "continue"], "");
  mc("flow", "Which loop always runs at least once?", "do-while", ["while", "for", "foreach"], "The test is at the end.");
  mc("flow", "The parts of a for header?", "Initialization; test condition; increment", ["Start; end; step size only", "Type; name; value", "Condition; body; return"], "`for (int i = 0; i < 10; i++)`.");
  mc("flow", "What if a while condition never becomes false?", "An infinite loop: the program hangs", ["The compiler stops it", "It runs 1000 times and stops", "An exception after one second"], "");
  mc("flow", "&& vs ||?", "&& needs both true; || needs at least one true", ["&& needs at least one; || needs both", "They are the same", "&& is for ints, || for bools"], "");
  code("flow", "Rewrite as a for loop:\n```\nint j = 5;\nwhile (j <= 10)\n{\n    Console.WriteLine(j);\n    j += 2;\n}\n```", "for (int j = 5; j <= 10; j += 2)\n{\n    Console.WriteLine(j);\n}", "Start; test; step: the same three parts.");
  code("flow", "A while loop that computes 10! (factorial) and prints it after the loop.", "long fact = 1;\nint n = 1;\nwhile (n <= 10)\n{\n    fact *= n;\n    n++;\n}\nConsole.WriteLine(fact);", "3628800. `long` because factorials grow fast.");
  code("flow", "The same with a for loop.", "long fact = 1;\nfor (int i = 1; i <= 10; i++)\n{\n    fact *= i;\n}\nConsole.WriteLine(fact);", "");
  code("flow", "A for loop that prints every odd number from 99 down to 1.", "for (int i = 99; i >= 1; i -= 2)\n{\n    Console.WriteLine(i);\n}", "");
  code("flow", "A while loop that prints the odd numbers from 99 down to 1.", "int i = 99;\nwhile (i >= 1)\n{\n    Console.WriteLine(i);\n    i -= 2;\n}", "");
  code("flow", "A for loop that prints all even numbers up to 100, ascending.", "for (int i = 0; i <= 100; i += 2)\n{\n    Console.WriteLine(i);\n}", "");
  code("flow", "A bool function IsEndReached() ends a loop when it returns true; the loop prints \"unfinished\" every round.", "while (!IsEndReached())\n{\n    Console.WriteLine(\"unfinished\");\n}", "");
  code("flow", "A nested for loop over every cell of a grid of 6 rows and 3 columns.", "for (int r = 0; r < 6; r++)\n{\n    for (int c = 0; c < 3; c++)\n    {\n    }\n}", "Exactly how MazeRenderer walks through the maze.");

  /* ---------------- LINQ ---------------- */
  tf("linq", "LINQ methods work on every collection type, not only on Range.", true, "Every IEnumerable: List, array, Dictionary…");
  tf("linq", "When you filter a collection, the lambda must return a bool.", true, "`Where(n => n > 5)`: for every element, keep it or not.");
  mc("linq", "Which LINQ method sorts ascending?", "OrderBy", ["Sort", "OrderByAscending", "SortBy"], "Descending: `OrderByDescending`.");
  mc("linq", "Which LINQ method sorts descending?", "OrderByDescending", ["OrderBy(x => -x) only", "Reverse", "SortDescending"], "");
  mc("linq", "LINQ supports the fluent interface. What does that mean?", "Method chaining: one call after the other, with dots", ["It works in every language", "It doesn't need a using", "The code reads like English sentences"], "`list.Where(…).OrderBy(…).ToList()`.");
  mc("linq", "What does `Enumerable.Range(5, 3)` give?", "5, 6, 7", ["5, 6, 7, 8", "3, 4, 5", "5, 8"], "Start at 5, three numbers.");
  mc("linq", "Which LINQ method is for projection (turning every element into something else)?", "Select", ["Where", "OrderBy", "Count"], "`names.Select(n => n.ToUpper())`.");
  mc("linq", "Which LINQ method is for filtering?", "Where", ["Select", "Filter", "Find"], "");
  mc("linq", "Why `.ToList()` after a LINQ query?", "To run the query now and get a List", ["To sort it", "To make it faster", "Because LINQ only works on lists"], "Without it, the query is only a recipe (lazy), run every time you use it.");
  mc("linq", "How do you sort a list of heroes by kills?", "heroes.OrderBy(h => h.Kills)", ["heroes.Sort(Kills)", "heroes.OrderBy(Kills)", "heroes.Where(h => h.Kills)"], "");
  mc("linq", "How do you add up the items of an inventory with LINQ?", "inventory.Sum(item => item.Count)", ["inventory.Count()", "inventory.Add(item.Count)", "inventory.Select(item => item.Count)"], "");
  mc("linq", "What is `=>` for?", "It makes a lambda: a small function without a name", ["Greater than or equal", "Assigning a reference", "Inheritance"], "`x => x * 2`: “take x, give back x times 2”.");
  code("linq", "From the list mixedNumbers, select every number that is a multiple of 4 or 6, into a list fourSixMultiples.", "var fourSixMultiples = mixedNumbers.Where(n => n % 4 == 0 || n % 6 == 0).ToList();", "");
  code("linq", "From a list of words fruits, every word that starts with L, into a list LFruits.", "var LFruits = fruits.Where(w => w.StartsWith(\"L\")).ToList();", "");
  code("linq", "Use LINQ to print how many elements a list has.", "int count = numbers.Count();\nConsole.WriteLine(count);", "");
  code("linq", "Sort a list of names ascending with LINQ.", "var ascending = names.OrderBy(n => n).ToList();", "");
  code("linq", "Sort a list of names descending with LINQ.", "var descending = names.OrderByDescending(n => n).ToList();", "");
  code("linq", "A list purchases: print how much money was made in total, with LINQ.", "double total = purchases.Sum();\nConsole.WriteLine(total);", "");

  /* ---------------- OOP ---------------- */
  tf("oop", "A static class can only contain static members.", true, "There is never an object of it, so instance members would make no sense.");
  tf("oop", "When a class has an abstract method, the class must be abstract.", true, "A method without a body can't belong to a class you can make objects of.");
  tf("oop", "P is an abstract class with a constructor without parameters. Is `P p = new P();` valid?", false, "Never `new` an abstract class. `P p = new ChildOfP();` is fine.");
  tf("oop", "The `this` keyword can not be used in the body of a static method.", true, "A static method has no object, so there is no `this`.");
  mc("oop", "When we talk about the members of a class, we mean…", "its fields, methods, properties…", ["only its methods", "the objects made from it", "the classes that inherit from it"], "");
  mc("oop", "Which is a correct example of encapsulation (the bank's answer)?", "Adding a Motor field to a Car class, so Car objects can use the Motor logic", ["Making every field public", "Copying the Motor code into Car", "Making Car inherit from Motor"], "The bank's answer. (A Car that **has** a Motor is also called composition.)");
  mc("oop", "A inherits from B; A has a constructor without parameters. Output?\n```\nobject o = new B();\nif (o is A)\n    Console.WriteLine(\"test is true\");\nelse\n    Console.WriteLine(\"test is false\");\n```", "test is false", ["test is true", "it doesn't compile", "an exception"], "o is a B. Every A is a B, but not every B is an A.");
  mc("oop", "The fully qualified name of the root class of every .NET class?", "System.Object", ["System.Root", "Object.Base", "System.Class"], "Every class inherits from it, also the ones you write.");
  mc("oop", "`this` in a constructor header (`: this(…)`) refers to…", "another constructor of the same class", ["the parent's constructor", "the object being made", "a static method"], "`: base(…)` is the parent's.");
  mc("oop", "Class A is a specialization of class B (A inherits from B). Which is true?", "B is the parent class, A is the child class", ["A is the parent class, B the child", "They are sibling classes", "A and B are the same class"], "");
  mc("oop", "What is a class?", "A blueprint of a datatype: data (fields) and behaviour (methods)", ["An object in memory", "A method with fields", "A file"], "");
  mc("oop", "How do you make an instance of a class?", "With new: new Hero()", ["Hero.Create()", "With static", "By declaring Hero h;"], "`Hero h;` only declares a variable; it is null until `new`.");
  mc("oop", "The return type of a constructor?", "It has none, not even void", ["void", "The class itself", "object"], "");
  mc("oop", "What is a property in C#?", "A member with get/set that reads or writes a (private) field", ["A public field", "A static method", "A constant"], "`public int Score { get; private set; }`.");
  mc("oop", "Why make fields private?", "Encapsulation: hide the inside so other code can't break it", ["To make the program faster", "Because public isn't allowed", "So they can be static"], "");
  mc("oop", "A static field: how many copies exist?", "One, shared by all objects", ["One per object", "None until you call it", "Two: one public, one private"], "");
  mc("oop", "`class Dog : Animal`. Which is the base class?", "Animal", ["Dog", "Both", "object only"], "");
  mc("oop", "Who can use a protected member?", "The class itself and every class that inherits from it", ["Everyone", "Only the class itself", "Only classes in the same file"], "");
  mc("oop", "Which keyword lets a child class replace a method of its parent?", "override (the parent's must be virtual or abstract)", ["new", "virtual", "base"], "");
  mc("oop", "Can you make an object of an abstract class directly?", "No: inherit from it and make the child", ["Yes, with new", "Yes, if it has a constructor", "Only in a static method"], "");
  mc("oop", "What lets a List<Item> hold both Weapon and Armor objects?", "Polymorphism (is-a): both inherit from Item", ["Encapsulation", "Overloading", "Generics only"], "Like `List<Ghost>` holding Chaser, Ambush and Random ghosts.");
  mc("oop", "The ultimate base class of every .NET type?", "System.Object", ["System.Base", "GameObject", "System.Type"], "");
  mc("oop", "Which keyword marks the first parameter of an extension method?", "this", ["base", "ref", "static"], "`static int Double(this int x)`.");
  mc("oop", "Where must extension methods be written?", "In a static class", ["In the class they extend", "In Program.cs", "In an abstract class"], "");
  tf("oop", "The class GameSettings has no methods or properties yet, but it is possible to add static methods and/or properties to it.", true, "A static class can hold static methods and properties.");
  tf("oop", "Because of the keyword static on the class header line of GameSettings, it is impossible to define methods and properties in it.", false, "Static methods and properties are fine; only instance members are not allowed.");

  /* ---------------- memory, arrays, collections ---------------- */
  tf("memory", "When a formal parameter is an array, you must give the length in the type, like `public void M(int[5] ints) { }`.", false, "`int[] ints`: the length belongs to the array object, not to the type.");
  tf("memory", "You can write a foreach loop over the elements of an array:\n```\nint[] ints = { 1, 2, 3 };\nforeach (int i in ints) { }\n```", true, "foreach works on every collection, arrays too.");
  mc("memory", "Can you change a List while a foreach goes through it?", "No: InvalidOperationException", ["Yes, always", "Only adding, not removing", "Only in a for loop inside"], "That's why the game sets `IsActive = false` and removes later with `RemoveAll`.");
  mc("memory", "What is `<T>` in `List<T>`?", "A type parameter: the list works with any type you fill in", ["A template file", "The number of elements", "A tuple"], "");
  mc("memory", "Which two types does a `Dictionary<TKey, TValue>` need?", "A type for the key and a type for the value", ["A type for the index and the count", "Only the value type", "Two value types"], "`Dictionary<char, List<Point>>`: letter → cells.");
  mc("memory", "What is an enum?", "A value type that gives names to a fixed set of numbers", ["A list that can't change", "A static class", "A kind of string"], "`enum CellType { Wall, Path, House, Door }`.");
  mc("memory", "The default underlying type of an enum?", "int, starting at 0", ["byte, starting at 1", "string", "float"], "");
  mc("memory", "Where are value types (int, struct) stored?", "Usually on the stack", ["Always on the heap", "In the file", "In a static class"], "");
  mc("memory", "Where are reference types (class) stored?", "The object on the heap; the variable (the reference) on the stack", ["Everything on the stack", "Everything on the heap, also the variable", "In the GPU"], "");
  mc("memory", "What is in a stack frame?", "The local variables and parameters of the current method call", ["All the objects", "The static fields", "The code of the method"], "");
  mc("memory", "The default value of a reference-type variable?", "null", ["0", "An empty object", "undefined"], "");
  mc("memory", "What does `a ?? b` do?", "Gives a if a is not null; otherwise b", ["Gives true if both are null", "Compares a and b", "Gives a if b is null"], "");
  mc("memory", "Can an array change its length after it is made?", "No, arrays have a fixed size", ["Yes, with Add", "Yes, with Length = …", "Only arrays of ints"], "Need a growing one? List<T>.");
  mc("memory", "`int[,]` vs `int[][]`?", "[,] is one rectangular grid (matrix); [][] is an array of arrays (jagged)", ["They are the same", "[,] is jagged, [][] is a grid", "[][] can't hold ints"], "`CellType[,] _cells` in Maze is a grid.");
  mc("memory", "The index of the first element of an array?", "0", ["1", "-1", "It depends on the type"], "");
  mc("memory", "A question shows code with a **struct** Vector2Struct (A is made with X = 1, Y = 1, …). The bank's answer for the output?", "the program doesn't compile", ["Same", "Different", "1, 1"], "The code is cut off in the bank; remember the answer. Why it matters: a struct is a **value type** (copied); some changes to copies are refused by the compiler.");
  mc("memory", "The same question with a **class** Vector2Ref (a reference type). The bank's answer?", "Different", ["Same", "the program doesn't compile", "an exception"], "The code is cut off in the bank. A class is a **reference type**: two variables can point to the same object, or to different ones.");

  /* ---------------- errors, files, namespaces ---------------- */
  mc("errors", "Why namespaces?", "To organize code and avoid two classes with the same name clashing", ["To make the code faster", "To hide classes from the compiler", "Because every file needs one class"], "");
  mc("errors", "What does `using` at the top of a file do?", "You can use the classes of that namespace without writing the full name", ["It copies the namespace into the file", "It imports a file", "It makes the classes static"], "`using System;` → `Console` instead of `System.Console`.");
  mc("errors", "What goes in the try block?", "The code that might throw an exception", ["The code that handles the error", "The code that always runs", "Only file code"], "");
  mc("errors", "When does the finally block run?", "Always, with or without an exception", ["Only when there was an exception", "Only when there was none", "Only after catch"], "");
  mc("errors", "Which class reads a text file line by line?", "StreamReader", ["StreamWriter", "File.Write", "TextBox"], "In the game: `File.ReadAllLines` reads all lines at once.");
  mc("errors", "Why relative paths (./data.txt)?", "So the program finds the file wherever it is installed", ["They are faster", "Windows requires them", "Absolute paths can't hold dots"], "highscores.txt lives next to the .exe.");
  mc("errors", "A question shows (correct) code with try/catch dividing by zero in a loop (the code is cut off in the bank). The bank's answer for the output?", "divide by zero6divide by zero2divide by zero3", ["6 2 3", "divide by zero", "it crashes"], "Remember the answer. The pattern: each time the division fails, catch writes “divide by zero”, then the code goes on and writes a number.");

  /* ---------------- MonoGame code reading ---------------- */
  tf("game", "In a working GameObject class (with `public virtual void Update(GameTime gameTime)`), a class that inherits from GameObject can override Update.", true, "`virtual` = children may override it.");
  tf("game", "A working class Bullet (inherits GameObject) overrides the property HitBox (`public override Rectangle HitBox`). A class inheriting from Bullet can override HitBox once more.", true, "An `override` stays overridable for the next child, unless it is `sealed override`.");

  window.EXAM = Q.map((x, i) => Object.assign({ id: "q" + i }, x));
})();
