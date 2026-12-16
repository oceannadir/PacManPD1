using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public class PlayScreen : Screen
    {
        #region Fields

        private MazeRenderer _mazeRenderer;
        private Player _player;
        private List<Pellet> _pellets;
        private List<Ghost> _ghosts;
        private int _score;
        private float _elapsedSeconds;
        private bool _gameEnded;

        private bool _allPelletsEatenWasTrue;
        private bool _newEventWasTrue;

        #endregion

        #region Methods

        public override void Initialize()
        {
            GameSettings.CurrentMaze = Maze.FromText(GameSettings.MazeText);
            _mazeRenderer = new MazeRenderer(GameSettings.CurrentMaze);
            _player = new Player(GameSettings.CurrentMaze.SpawnCells('P')[0]);

            _pellets = new List<Pellet>();
            foreach (Point cell in GameSettings.CurrentMaze.SpawnCells('.'))
                _pellets.Add(new Pellet(cell));

            _ghosts = new List<Ghost>();
            foreach (Point cell in GameSettings.CurrentMaze.SpawnCells('C'))
                _ghosts.Add(new ChaserGhost(cell, _player));
            foreach (Point cell in GameSettings.CurrentMaze.SpawnCells('A'))
                _ghosts.Add(new AmbushGhost(cell, _player));
            foreach (Point cell in GameSettings.CurrentMaze.SpawnCells('R'))
                _ghosts.Add(new RandomGhost(cell, _player));

            _score = 0;
            _elapsedSeconds = 0;
            _gameEnded = false;

            Hud.Clear();

            _allPelletsEatenWasTrue = false;
            _newEventWasTrue = false;
        }

        public override void Update(GameTime gameTime)
        {
            if (UserInput.IsKeyRelease(Keys.G))
            {
                EndGame(false);
                return;
            }

            float seconds = (float)gameTime.ElapsedGameTime.TotalSeconds;
            _elapsedSeconds += seconds;
            Hud.Update(seconds);
            _player.Update(gameTime);
            foreach (Ghost ghost in _ghosts)
                ghost.Update(gameTime);

            EatAPellet();
            if (_gameEnded)
                return;
            AllPelletsEaten();
            if (_gameEnded)
                return;
            AGhostCatchesYou();
            if (_gameEnded)
                return;
            NewEvent();
            if (_gameEnded)
                return;

            _pellets.RemoveAll(pellet => !pellet.IsActive);
            _ghosts.RemoveAll(ghost => !ghost.IsActive);
        }

        private void EatAPellet()
        {
            foreach (Pellet pellet in _pellets)
            {
                if (_player.IsCollidingWith(pellet))
                {
                    _score += GameSettings.PELLETPOINTS;
                    GameSettings.EatSound.Play();
                    pellet.IsActive = false;
                }
            }
        }

        private void AllPelletsEaten()
        {
            bool wasTrue = _allPelletsEatenWasTrue;
            _allPelletsEatenWasTrue = _pellets.Count == 0;
            if (!_allPelletsEatenWasTrue || wasTrue)
                return;

            GameSettings.WinSound.Play();
            EndGame(true);
        }

        private void AGhostCatchesYou()
        {
            foreach (Ghost ghost in _ghosts)
            {
                if (_player.IsCollidingWith(ghost))
                {
                    GameSettings.DeathSound.Play();
                    EndGame(false);
                    return;
                }
            }
        }

        private void NewEvent()
        {
            bool wasTrue = _newEventWasTrue;
            _newEventWasTrue = UserInput.IsKeyPressed(Keys.Space);
            if (!_newEventWasTrue || wasTrue)
                return;

            Hud.Show("Bonus!", 2);
        }

        private void EndGame(bool won)
        {
            _gameEnded = true;
            GameSettings.ChangeScreen(new GameOverScreen(_score, won));
        }

        public override void Draw(SpriteBatch spriteBatch)
        {
            _mazeRenderer.Draw(spriteBatch);

            foreach (Pellet pellet in _pellets)
                pellet.Draw(spriteBatch);

            _player.Draw(spriteBatch);

            foreach (Ghost ghost in _ghosts)
                ghost.Draw(spriteBatch);

            DrawHud(spriteBatch);
        }

        private void DrawHud(SpriteBatch spriteBatch)
        {
            DrawHudLine(spriteBatch, new Vector2(GameSettings.HUDSCOREX, GameSettings.HUDSCOREY), "SCORE", _score.ToString(), Color.Yellow, Color.White);
            DrawHudLine(spriteBatch, new Vector2(GameSettings.HUDHIGHSCOREX, GameSettings.HUDHIGHSCOREY), "HIGHSCORE", Math.Max(HighscoreList.Best, _score).ToString(), Color.Yellow, Color.White);
            DrawHudLine(spriteBatch, new Vector2(GameSettings.HUDTIMEX, GameSettings.HUDTIMEY), "TIME", TimeSpan.FromSeconds(_elapsedSeconds).ToString(@"mm\:ss"), Color.Yellow, Color.White);

            if (Hud.IsShowing)
            {
                Vector2 size = GameSettings.Font.MeasureString(Hud.Message);
                Vector2 center = new Vector2(GameSettings.HUDMESSAGEX, GameSettings.HUDMESSAGEY) * GameSettings.CELLSIZE;
                spriteBatch.DrawString(GameSettings.Font, Hud.Message, center - size / 2f, Color.Yellow);
            }
        }

        private static void DrawHudLine(SpriteBatch spriteBatch, Vector2 cell, string label, string value, Color labelColor, Color valueColor)
        {
            Vector2 position = cell * GameSettings.CELLSIZE;
            spriteBatch.DrawString(GameSettings.Font, label, position, labelColor);
            spriteBatch.DrawString(GameSettings.Font, value, position + new Vector2(0, GameSettings.CELLSIZE), valueColor);
        }

        #endregion
    }
}
