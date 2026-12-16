namespace PacManPD1
{
    public static class Hud
    {
        #region Properties

        public static string Message { get; private set; }

        public static float SecondsLeft { get; private set; }

        public static bool IsShowing
        {
            get { return SecondsLeft > 0; }
        }

        #endregion

        #region Methods

        public static void Show(string message, float seconds)
        {
            Message = message;
            SecondsLeft = seconds;
        }

        public static void Update(float seconds)
        {
            if (SecondsLeft > 0)
                SecondsLeft -= seconds;
        }

        public static void Clear()
        {
            Message = "";
            SecondsLeft = 0;
        }

        #endregion
    }
}
