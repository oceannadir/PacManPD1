Tools for working on the dashboard (used by Claude in the cloud workspace).
start_src/   C# source of START.exe. Build (Linux, mono-devel):
             mcs -target:winexe -nostdlib -r:/usr/lib/mono/4.5-api/mscorlib.dll -r:/usr/lib/mono/4.5-api/System.dll -r:/usr/lib/mono/4.5-api/System.Core.dll -out:START.exe Start.cs Json.cs Zip.cs Http.cs
xnastub/     fake MonoGame types to compile the generated game with mcs (Xna.cs + gamestub.cs)
gt2.js       node gt2.js <project.json|default> <outdir>  -> generates the game C# (uses dashboard/web/gen.js; edit the require path)
compile.sh   compile.sh <outdir>  -> mcs against the stubs (Program.cs excluded)
stress*.js   test projects that use every block / class feature
