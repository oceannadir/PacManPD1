using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public class StartScreen : Screen
    {
        #region Fields

        private SpriteSheetAnimation _logo;

        #endregion

        #region Methods

        public override void Initialize()
        {
            _logo = new SpriteSheetAnimation(GameSettings.SpriteSheetTexture,
                GameSettings.SHEETROWS, GameSettings.SHEETCOLUMNS,
                new Vector2((GameSettings.TARGETWINDOWWIDTH - GameSettings.STARTLOGOSIZE) / 2f, GameSettings.STARTLOGOY), new Vector2(GameSettings.STARTLOGOSIZE, GameSettings.STARTLOGOSIZE),
                0, 7, 0, 10);
        }

        public override void Update(GameTime gameTime)
        {
            _logo.Update(gameTime);

            if (UserInput.IsKeyRelease(Keys.Enter))
            {
                GameSettings.StartSound.Play();
                GameSettings.ChangeScreen(new PlayScreen());
            }
        }

        public override void Draw(SpriteBatch spriteBatch)
        {
            _logo.Draw(spriteBatch);

            DrawCentered(spriteBatch, "PAC-MAN", GameSettings.STARTTITLEY, Color.Yellow);
            DrawCentered(spriteBatch, "Arrow keys : move", GameSettings.STARTFIRSTLINEY + 0 * GameSettings.STARTLINEHEIGHT, Color.White);
            DrawCentered(spriteBatch, "ENTER : start", GameSettings.STARTFIRSTLINEY + 1 * GameSettings.STARTLINEHEIGHT, Color.White);
            DrawCentered(spriteBatch, "ESC : quit", GameSettings.STARTFIRSTLINEY + 2 * GameSettings.STARTLINEHEIGHT, Color.White);
        }

        #endregion
    }
}
