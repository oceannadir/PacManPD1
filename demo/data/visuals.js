// =====================================================================
//  Drawings and concrete examples added to the lessons of learn c#.
//  Each entry goes into the lesson after its first section.
//  :::fig name  = a drawing from figures.js
// =====================================================================
window.LESSON_EXTRA = {
  "b-vars": `## Picture it
:::fig vars
In the game: [[int _score]] is a box that holds a whole number, [[float MovementSpeed]] one with a comma number, [[bool IsScared]] one with true or false.
:::fig casting
:::fig division`,
  "c-types": `## Picture it
:::fig vars
:::fig casting
Try the exam question **7 / 2** below: change one of the types to float and watch the answer change.
:::fig division`,
  "b-zero": `## Try it: division and counting
:::fig division
The exam loves questions like “what does this loop print?”. Change the numbers and follow the rounds one by one:
:::fig looptrace`,
  "b-methods": `## Picture it: a method is a machine
:::fig method
In the game: [[Grid.PointToGrid(position)]] goes in with pixels and comes out with a cell. [[HighscoreList.IsHighscore(score)]] goes in with a score and comes out with true or false.
:::fig ref`,
  "c-methods": `## Picture it
:::fig method
:::fig ref`,
  "c-scope": `## Picture it: boxes inside boxes
:::fig scope
A variable lives in the box where it is declared, and every box inside it can see it. Outside its box it doesn't exist.`,
  "b-if": `## Picture it: two roads
:::fig if
In the game, the event “A ghost catches you” with 3 lives is exactly this: [[if (_lives == 0)]] end the game, else everyone goes back to the start.`,
  "c-select": `## Picture it
:::fig if`,
  "b-loops": `## Follow a loop round by round
:::fig looptrace
:::fig list
In the game: [[foreach (Pellet pellet in _pellets)]] visits every pellet once per frame and asks [[_player.IsCollidingWith(pellet)]].`,
  "c-iter": `## Follow a loop round by round
:::fig looptrace
:::fig list`,
  "c-arrays": `## Picture it
:::fig list
The maze is a 2D array: [[CellType[,] _cells]]. [[_cells[x, y]]] is one cell; [[GetLength(0)]] is the width.`,
  "c-linq": `## Watch a LINQ query step by step
:::fig linq
In the game: [[_pellets.RemoveAll(pellet => !pellet.IsActive)]] and the high scores: [[Entries.Sort((a, b) => b.Score.CompareTo(a.Score))]].`,
  "b-arrow": `## Watch a lambda work
:::fig linq`,
  "b-class": `## Picture it: one blueprint, many objects
:::fig class`,
  "c-classes": `## Picture it
:::fig class
:::fig access
:::fig static`,
  "b-access": `## Picture it
:::fig access`,
  "b-ctor": `## Picture it: who runs first
:::fig ctor`,
  "b-static": `## Picture it
:::fig static`,
  "b-inherit": `## The family tree of your game
:::fig inherit`,
  "c-inherit": `## The family tree of your game
:::fig inherit
:::fig poly`,
  "b-poly": `## Watch polymorphism
:::fig poly`,
  "b-ref": `## Picture it: copy or the same object?
:::fig stackheap
Exam trap: a [[struct]] (Vector2, Point, Rectangle) is copied; a [[class]] (Player, Ghost, List) is shared.`,
  "c-stack": `## Picture it
:::fig stackheap`,
  "b-exc": `## Picture it
:::fig trycatch`,
  "c-exc": `## Picture it
:::fig trycatch`,
  "c-file": `## What happens when the file is broken
:::fig trycatch`,
  "mg-loop": `## Picture it
:::fig loop`,
  "mg-coords": `## Drag it
:::fig coords
y goes **down** on the screen. One cell is 32 pixels: the player at pixel (96, 96) stands in cell (3, 3).`,
  "b-comp": `## Picture it
:::fig class
A Ghost **has** a SpriteSheet (composition) and **is** a GameObject (inheritance).`
};
