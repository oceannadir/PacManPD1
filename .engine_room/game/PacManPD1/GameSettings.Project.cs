using Microsoft.Xna.Framework.Audio;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public static partial class GameSettings
    {
        #region Constants

        public const int SHEETROWS = 8;
        public const int SHEETCOLUMNS = 8;

        public const int TILESIZE = 32;
        public const int GAMESCALE = 1;
        public const int CELLSIZE = TILESIZE * GAMESCALE;
        public const int HUDWIDTH = 6 * CELLSIZE;

        public const int PLAYERSPRITE = 0;
        public const float PLAYERMOVEMENTSPEED = 100f;
        public const float PLAYERSCALE = 1.5f;

        public const int PELLETSPRITE = 56;

        public const int CHASERGHOSTSPRITE = 16;
        public const float CHASERGHOSTMOVEMENTSPEED = 90f;
        public const float CHASERGHOSTRELEASEDELAY = 0f;

        public const int AMBUSHGHOSTSPRITE = 40;
        public const float AMBUSHGHOSTMOVEMENTSPEED = 90f;
        public const float AMBUSHGHOSTRELEASEDELAY = 3f;
        public const int AMBUSHGHOSTAHEADCELLS = 4;

        public const int RANDOMGHOSTSPRITE = 24;
        public const float RANDOMGHOSTMOVEMENTSPEED = 90f;
        public const float RANDOMGHOSTRELEASEDELAY = 6f;

        public const int GHOSTSCAREDSPRITE = 48;

        public const int PELLETPOINTS = 10;

        public const float HUDSCOREX = 28.5f;
        public const float HUDSCOREY = 1f;
        public const float HUDHIGHSCOREX = 28.5f;
        public const float HUDHIGHSCOREY = 4f;
        public const float HUDTIMEX = 28.5f;
        public const float HUDTIMEY = 7f;
        public const float HUDMESSAGEX = 21f;
        public const float HUDMESSAGEY = 24.5f;

        public const float STARTLOGOSIZE = 128f;
        public const float STARTLOGOY = 150f;
        public const float STARTTITLEY = 320f;
        public const float STARTFIRSTLINEY = 420f;
        public const float STARTLINEHEIGHT = 40f;

        public const string HIGHSCOREFILE = "highscores.txt";
        public const int MAXHIGHSCORES = 10;
        public const int MAXNAMELENGTH = 8;
        public const string DEFAULTPLAYERNAME = "PLAYER";

        #endregion

        #region Resources

        public static Texture2D SpriteSheetTexture { get; set; }
        public static Texture2D WallsTexture { get; set; }
        public static SpriteFont Font { get; set; }

        public static SoundEffect StartSound { get; set; }
        public static SoundEffect EatSound { get; set; }
        public static SoundEffect DeathSound { get; set; }
        public static SoundEffect WinSound { get; set; }

        #endregion
    }
}
