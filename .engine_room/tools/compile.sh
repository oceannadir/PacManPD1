#!/bin/bash
# compile a generated game folder with the XNA stubs
cd "$1" && mcs -nologo -target:library -out:/tmp/game_test.dll -r:System.Core.dll /home/claude/xnastub/Xna.cs /tmp/gamestub.cs $(find . -name "*.cs" | grep -v DebugTools | grep -v Program.cs) 2>&1 | grep -v "^Compilation succeeded" | head -30
