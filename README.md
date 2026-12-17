# pacman pd1.

**The Platform Development 1 PacMan project in C# and MonoGame, a C# masterclass of the whole course, a block editor that writes the C# for you, and the PD1 exam quiz. Learn it in 3 days.**

Landing page: https://oceannadir.github.io/PacManPD1/
Try it in the browser, nothing to install: https://oceannadir.github.io/PacManPD1/demo/

## Download

[**PacManPD1.zip**](https://github.com/oceannadir/PacManPD1/raw/main/PacManPD1.zip)

1. Right-click the zip, **Extract All**, into a folder with no spaces in its name.
2. Open `PacManPD1`, double-click **START.exe**.
3. "Windows protected your PC"? Click **More info**, then **Run anyway**. Once is enough.
4. The dashboard opens. Start with **read me**.
5. Done? Press **Export for LEHO** (top right). You get a clean zip with the `.sln` and your game, no dashboard, named the way the assignment asks.

The dashboard works right away. To build and play the real game you need the free [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) (Visual Studio 2022 with the .NET workload already has it). The MonoGame tools install themselves on the first build.

## What is inside

- A finished PacMan that meets every mandatory specification of the assignment, written the way the course asks: regions, constants, no magic numbers, an abstract GameObject, three ghosts with their own brain.
- **Build**: blocks like Scratch that write C#: events, loops with waits, conditions, variables, your own classes (fields, properties with get/set, constructors, methods, virtual/override), ghost brains and movement, the HUD and the start screen.
- **Play**: a browser mirror of your game that restarts on every change, with the events, variables and objects shown live, and the real game built with dotnet.
- **The code**: every .cs file explained part by part.
- **Architecture**: a live map of which class sends what to which.
- **Learn C#**: 45 lessons with drawings and 40 exercises that compile and test your code.
- **Exam quiz**: the 175 questions of the PD1 question bank, with mock exams and your mistakes to practise again.
- **Undo/redo** over the whole project, named **copies**, **revert to the original**, and every version of every .cs file in **history**.

## For developers

```
START.exe                     the dashboard server (source in .engine_room/tools/start_src)
.engine_room/
  game/PacManPD1.sln          the MonoGame project
  dashboard/web/              the dashboard (block editor, C# generator, mirror, lessons, quiz)
  dashboard/project.json      the game, as blocks and settings
  tools/                      START.exe source, test scripts, make_site.py
index.html, img/              the landing page
demo/                         the browser demo (made by make_site.py)
PacManPD1.zip                 the download (made by make_site.py)
```

After changing the dashboard or the game, run `python .engine_room/tools/make_site.py` to rebuild `demo/` and `PacManPD1.zip`.

## Contact

Made by Ocean. ocean.nadir@gmail.com · +32 451 01 53 93 · instagram [@nadirocean](https://www.instagram.com/nadirocean/)

Not an official Howest project.
