using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public class GameOverScreen : Screen
    {
        private const float TITLEY = 120;
        private const float LINEHEIGHT = 40;

        private readonly int _score;
        private readonly bool _won;
        private string _name;
        private bool _enteringName;

        public GameOverScreen(int score, bool won)
        {
            _score = score;
            _won = won;
        }

        public override void Initialize()
        {
            _name = "";
            _enteringName = HighscoreList.IsHighscore(_score);
        }

        public override void Update(GameTime gameTime)
        {
            if (_enteringName)
            {
                UpdateNameInput();
                return;
            }

            if (UserInput.IsKeyRelease(Keys.Enter))
                GameSettings.ChangeScreen(new StartScreen());
        }

        private void UpdateNameInput()
        {
            for (Keys key = Keys.A; key <= Keys.Z; key++)
            {
                if (UserInput.IsKeyPressed(key) && _name.Length < GameSettings.MAXNAMELENGTH)
                    _name += key.ToString();
            }

            if (UserInput.IsKeyPressed(Keys.Back) && _name.Length > 0)
                _name = _name.Substring(0, _name.Length - 1);

            if (UserInput.IsKeyRelease(Keys.Enter))
            {
                string name = _name.Length > 0 ? _name : GameSettings.DEFAULTPLAYERNAME;
                HighscoreList.Add(new HighscoreEntry(name, _score, DateTime.Now));
                _enteringName = false;
            }
        }

        public override void Draw(SpriteBatch spriteBatch)
        {
            DrawCentered(spriteBatch, _won ? "YOU WIN!" : "GAME OVER", TITLEY, _won ? Color.Yellow : Color.Red);
            DrawCentered(spriteBatch, "SCORE: " + _score, TITLEY + LINEHEIGHT, Color.White);

            if (_enteringName)
            {
                DrawCentered(spriteBatch, "NEW HIGHSCORE! Type your name:", TITLEY + 3 * LINEHEIGHT, Color.Yellow);
                DrawCentered(spriteBatch, _name + "_", TITLEY + 4 * LINEHEIGHT, Color.White);
                DrawCentered(spriteBatch, "ENTER : save", TITLEY + 6 * LINEHEIGHT, Color.Gray);
                return;
            }

            DrawCentered(spriteBatch, "HIGHSCORES", TITLEY + 3 * LINEHEIGHT, Color.Yellow);
            for (int i = 0; i < HighscoreList.Entries.Count; i++)
            {
                HighscoreEntry entry = HighscoreList.Entries[i];
                string line = string.Format("{0,2}. {1,-8} {2,6}  {3:yyyy-MM-dd}", i + 1, entry.Name, entry.Score, entry.Date);
                DrawCentered(spriteBatch, line, TITLEY + (4 + i) * LINEHEIGHT, Color.White);
            }

            DrawCentered(spriteBatch, "ENTER : back to start", TITLEY + (5 + GameSettings.MAXHIGHSCORES) * LINEHEIGHT, Color.Gray);
        }
    }
}
