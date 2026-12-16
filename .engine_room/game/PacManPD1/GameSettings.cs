namespace PacManPD1
{
    public static partial class GameSettings
    {
        public const int TARGETWINDOWWIDTH = MAZEWIDTH * CELLSIZE + HUDWIDTH;
        public const int TARGETWINDOWHEIGHT = MAZEHEIGHT * CELLSIZE;


        public static Screen ActiveScreen { get; set; }

        public static void ChangeScreen(Screen screen)
        {
            screen.Initialize();
            ActiveScreen = screen;
        }
    }
}
