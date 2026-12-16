// What a single C# line means. The first rule that matches wins, so specific rules come first.
// m = the regex match: m[1], m[2]... are the parts between ( ) in the pattern.
const c = s => `<code>${String(s).replace(/[&<>]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[x]))}</code>`;

const CS_LINES = [
  [/^$/, "An empty line. C# ignores it; it is there so your eyes can rest between blocks."],
  [/^\/\//, "A comment: text for humans. C# skips everything after <code>//</code> on that line."],
  [/^using ([\w.]+);$/, m => `Lets this file use the classes in ${c(m[1])} by their short name. Without it you would write ${c(m[1] + ".ClassName")} every time.`],
  [/^namespace (\w+)/, m => `Everything inside these braces belongs to the ${c(m[1])} family. Classes in the same namespace can use each other without a <code>using</code>.`],
  [/^#(region|endregion)/, "A region: a fold-able label for Visual Studio. It changes nothing in the game."],
  [/^\{$/, "Opens a block: everything until the matching <code>}</code> belongs to the line above."],
  [/^\}$/, "Closes the block opened by the matching <code>{</code>."],
  [/^\};?$/, "Closes a block or a list of values."],

  [/^public abstract class (\w+)(?: : (\w+))?/, m => `${c(m[1])} is an <b>abstract</b> class: a template. You can never write ${c("new " + m[1] + "(...)")}; only classes that inherit from it can be created.${m[2] ? ` It inherits everything from ${c(m[2])} itself.` : ""}`],
  [/^public static (?:partial )?class (\w+)/, m => `${c(m[1])} is a <b>static</b> class: there is exactly one, for the whole game. You use it through its name (${c(m[1] + ".Something")}), never with <code>new</code>.${/partial/.test(m[0]) ? " <b>partial</b>: the class is split over several files, C# glues them together." : ""}`],
  [/^public class (\w+) : (\w+)/, m => `A new class ${c(m[1])} that <b>inherits</b> from ${c(m[2])}: it gets all of ${c(m[2])}'s fields and methods for free and only adds or changes what is different. Read it as: “${m[1]} is a ${m[2]}”.`],
  [/^public class (\w+)/, m => `A class called ${c(m[1])}: a blueprint. Every ${c("new " + m[1] + "(...)")} makes one object from it.`],
  [/^public enum (\w+)/, m => `${c(m[1])} is an <b>enum</b>: a fixed list of names. Safer than numbers, because a typo is a compile error.`],

  [/^(?:public|private|protected) const (\w+) (\w+) = (.+);$/, m => `A <b>constant</b> ${c(m[2])} of type ${c(m[1])}, always ${c(m[3])}. It can never change while the game runs. CAPITALS are the course's naming rule for constants.`],
  [/^(?:private |public |protected )?static readonly (.+?) (\w+) =/, m => `${c(m[2])} is created once, when the program starts, and can never be replaced (<b>readonly</b>). <b>static</b>: one for the whole class, not one per object.`],
  [/^private readonly (.+?) (_\w+);$/, m => `A private field ${c(m[2])} of type ${c(m[1])}. <b>readonly</b>: it is set in the constructor and never changes after that. The underscore means “private field”.`],
  [/^private (.+?) (_\w+)(?: = (.+))?;$/, m => `A private field ${c(m[2])} of type ${c(m[1])}${m[3] ? `, starting at ${c(m[3])}` : ""}. Only this class can see it; every object has its own copy.`],

  [/^public (?:static )?(?:virtual |override |abstract )?([\w<>\[\],]+) (\w+) \{ get; private set; \}/, m => `A <b>property</b> ${c(m[2])}: everyone can read it, only this class can change it (<code>private set</code>).`],
  [/^public (?:static )?(?:virtual |override |abstract )?([\w<>\[\],]+) (\w+) \{ get; set; \}/, m => `A <b>property</b> ${c(m[2])} of type ${c(m[1])}: a field with a get (read) and a set (write). Everyone can read and change it.`],
  [/^public (?:static )?(?:virtual |override |abstract )?([\w<>\[\],]+) (\w+) \{ get; \}/, m => `A <b>property</b> ${c(m[2])} that can only be read. It gets its value once, in the constructor.`],
  [/^public (?:static )?(?:virtual |override )?([\w<>\[\],]+) (\w+) =>/, m => `A <b>property</b> ${c(m[2])} that is <b>calculated</b> every time you read it: <code>=&gt;</code> means “is”.`],
  [/^(?:public|protected) (virtual |override |abstract )?([\w<>\[\],]+) (\w+)$/, m => `A <b>property</b> ${c(m[3])}${m[1] ? ` (<b>${m[1].trim()}</b>${m[1].trim() === "override" ? ": this class replaces the parent's version" : m[1].trim() === "virtual" ? ": children may replace it" : ": children must write it"})` : ""}. The <code>get</code> below says what it returns.`],
  [/^get \{ return (.+); \}$/, m => `When someone reads this property, the answer is ${c(m[1])}.`],
  [/^get$/, "The part that runs when someone reads the property."],
  [/^return (.+) \? (.+) : (.+);$/, m => `Gives back ${c(m[2])} if ${c(m[1])} is true, otherwise ${c(m[3])}. <code>? :</code> is a short if/else.`],

  [/^public (\w+)\((.*)\) : base\((.*)$/, m => `The <b>constructor</b> of ${c(m[1])}: runs once at ${c("new " + m[1] + "(...)")}. <code>: base(...)</code> first runs the parent's constructor and gives it what it needs.`],
  [/^(?:public|protected|private) (\w+)\((.*)\) : this\(/, m => `A constructor that first calls another constructor of the same class (<code>: this(...)</code>).`],
  [/^(?:public|protected|private) (\w+)\((.*)\)$/, m => `The <b>constructor</b> of ${c(m[1])}: the code that runs once, the moment someone writes ${c("new " + m[1] + "(...)")}.${m[2] ? ` It needs: ${c(m[2])}.` : ""}`],

  [/^protected abstract (\S+) (\w+)\((.*)\);$/, m => `An <b>abstract method</b>: no body. Every class that inherits from this one <b>must</b> write its own ${c(m[2])}. This is how each child gets its own behaviour.`],
  [/^public abstract (\S+) (\w+)\((.*)\);$/, m => `An <b>abstract method</b>: no body. Every child class must write its own ${c(m[2])} with <code>override</code>.`],
  [/^(?:public|protected) override (\S+) (\w+)\((.*)\)$/, m => `<b>override</b>: this class replaces the parent's ${c(m[2])} with its own version. When the game calls ${c(m[2])} on this object, this version runs (polymorphism).`],
  [/^(?:public|protected) virtual (\S+) (\w+)\((.*)\)$/, m => `<b>virtual</b> method ${c(m[2])}: it has a default version here, and child classes <b>may</b> replace it with <code>override</code>.`],
  [/^(?:public |private |protected )?static (\S+) (\w+)\((.*)\)$/, m => `A <b>static method</b> ${c(m[2])}: it belongs to the class, not to an object. Call it as ${c("ClassName." + m[2] + "(...)")}.${m[1] !== "void" ? ` It gives back a ${c(m[1])}.` : ""}`],
  [/^(public|private|protected) (\S+) (\w+)\((.*)\)$/, m => `A <b>method</b> ${c(m[3])}${m[4] ? ` that needs ${c(m[4])}` : ""}${m[2] === "void" ? " and gives nothing back (<code>void</code>)" : ` and gives back a ${c(m[2])}`}. <b>${m[1]}</b>: ${m[1] === "public" ? "every class can call it" : m[1] === "private" ? "only this class can call it" : "this class and its children can call it"}.`],

  [/^base\.(\w+)\((.*)\);$/, m => `Also run the <b>parent's</b> ${c(m[1])}. Without this line, what the parent did (moving, animating...) would not happen.`],
  [/^foreach \((\S+) (\w+) in (.+)\)$/, m => `For every ${c(m[1])} in ${c(m[3])}: the block below runs once per item, and ${c(m[2])} is the current one.`],
  [/^for \(int (\w+) = (.+); \1 (.+); \1(\+\+|--)\)$/, m => `A <b>for loop</b>: ${c(m[1])} starts at ${c(m[2])}, the block runs while ${c(m[1] + " " + m[3])}, and after each round ${c(m[1])} goes ${m[4] === "++" ? "up" : "down"} by 1.${m[4] === "--" ? " Counting backwards is the safe way to remove items from a list while you go through it." : ""}`],
  [/^for \((\w+) (\w+) = (.+); (.+); (.+)\)$/, m => `A <b>for loop</b> over ${c(m[2])}: starts at ${c(m[3])}, runs while ${c(m[4])}, then ${c(m[5])}.`],
  [/^while \((.+)\)$/, m => `Repeats the block below as long as ${c(m[1])} is true.`],
  [/^if \(UserInput\.IsKey(Pressed|Release|Down)\(Keys\.(\w+)\)\)$/, m => `If the ${c(m[2])} key ${m[1] === "Pressed" ? "was just pressed (only the first frame)" : m[1] === "Release" ? "was just let go" : "is held down (every frame)"}, the next line or block runs.`],
  [/^if \((.+)\)$/, m => `Only if ${c(m[1])} is true, the next line or block runs.`],
  [/^else if \((.+)\)$/, m => `Otherwise, if ${c(m[1])} is true...`],
  [/^else$/, "Otherwise (when the if above was false)..."],
  [/^return;$/, "Stops this method right here. Nothing below it runs this time."],
  [/^return (.+);$/, m => `Stops the method and gives back ${c(m[1])}.`],
  [/^break;$/, "Leaves the loop immediately."],
  [/^continue;$/, "Skips the rest of this round and goes to the next item of the loop."],

  [/^GameSettings\.ChangeScreen\(new (\w+)\((.*)\)\);$/, m => `Switches to a brand new ${c(m[1])}${m[2] ? ` and gives it ${c(m[2])}` : ""}. The old screen is forgotten and cleaned up by the garbage collector.`],
  [/^GameSettings\.(\w+Sound)\.Play\(\);$/, m => `Plays the ${c(m[1])} sound. The game does not wait for it to finish.`],
  [/^(\w+)\.SetAnimation\((.+), (.+), (.+)\);$/, m => `The animation now loops from sprite ${c(m[2])} to ${c(m[3])}, and shows ${c(m[4])} when it stands still.`],
  [/^(_?\w+(?:\.\w+)*)\.Add\((.+)\);$/, m => `Adds ${c(m[2])} to the list ${c(m[1])}.`],
  [/^(_?\w+)\.RemoveAt\((\w+)\);$/, m => `Removes the item at position ${c(m[2])} from ${c(m[1])}. Everything after it moves one place forward.`],
  [/^(\S+) = new (List<.+>)\(\);$/, m => `${c(m[1])} becomes a new, empty ${c(m[2])}.`],
  [/^(\S+) (\w+) = new (\w+)\((.*)\);$/, m => `Makes a new ${c(m[3])} object and keeps it in the variable ${c(m[2])}.`],
  [/^(\S+(?:\.\S+)?) = new (\w+)\((.*)\);$/, m => `Makes a new ${c(m[2])} object and stores it in ${c(m[1])}.`],
  [/^(\S+) \+= (.+);$/, m => `Adds ${c(m[2])} to ${c(m[1])}. Short for ${c(m[1] + " = " + m[1] + " + " + m[2])}.`],
  [/^(\S+) -= (.+);$/, m => `Subtracts ${c(m[2])} from ${c(m[1])}.`],
  [/^(\S+)\+\+;$/, m => `Adds 1 to ${c(m[1])}.`],
  [/^(\w+(?:<.+>)?) (\w+) = (.+);$/, m => `A new local variable ${c(m[2])} of type ${c(m[1])}, set to ${c(m[3])}. It only exists until the closing brace of this block.`],
  [/^(\S+) = (.+);$/, m => `${c(m[1])} now becomes ${c(m[2])}.`],
  [/^(\w+)\.Draw\(spriteBatch\);$/, m => `Asks ${c(m[1])} to draw itself with the sprite batch.`],
  [/^spriteBatch\.Draw(String)?\(/, m => m[1] ? "Draws text with the font, at a position, in a color." : "Draws (part of) a texture at a position. This is the lowest level of drawing in MonoGame."],
  [/^(\w+)\.Update\(gameTime\);$/, m => `Lets ${c(m[1])} do its work for this frame. <code>gameTime</code> tells it how much time passed.`],
  [/^(\w[\w.]*)\((.*)\);$/, m => `Calls ${c(m[1])}${m[2] ? ` with ${c(m[2])}` : ""}.`]
];

function explainCsLine(text) {
  const t = text.trim();
  for (const [re, fn] of CS_LINES) {
    const m = t.match(re);
    if (m) return typeof fn === "function" ? fn(m) : fn;
  }
  return "";
}
