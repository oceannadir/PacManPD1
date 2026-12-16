using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Audio;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public class Game1 : Game
    {
        #region Fields

        private GraphicsDeviceManager _graphics;
        private SpriteBatch _spriteBatch;

        #endregion

        #region Constructors

        public Game1()
        {
            _graphics = new GraphicsDeviceManager(this);
            _graphics.PreferredBackBufferWidth = GameSettings.TARGETWINDOWWIDTH;
            _graphics.PreferredBackBufferHeight = GameSettings.TARGETWINDOWHEIGHT;
            Content.RootDirectory = "Content";
            IsMouseVisible = true;
            Window.Title = "PAC-MAN - Platform Development 1";
        }

        #endregion

        #region Methods

        protected override void Initialize()
        {
            base.Initialize();
        }

        protected override void LoadContent()
        {
            _spriteBatch = new SpriteBatch(GraphicsDevice);

            GameSettings.SpriteSheetTexture = Content.Load<Texture2D>("maze_chase_spritesheet");
            GameSettings.WallsTexture = Content.Load<Texture2D>("maze_chase_walls");
            GameSettings.Font = Content.Load<SpriteFont>("Font");

            GameSettings.StartSound = Content.Load<SoundEffect>("start");
            GameSettings.EatSound = Content.Load<SoundEffect>("eat");
            GameSettings.DeathSound = Content.Load<SoundEffect>("death");
            GameSettings.WinSound = Content.Load<SoundEffect>("win");

            HighscoreList.Load();

            GameSettings.ChangeScreen(new StartScreen());
        }

        protected override void Update(GameTime gameTime)
        {
            if (Keyboard.GetState().IsKeyDown(Keys.Escape))
                Exit();

            UserInput.Update();
            GameSettings.ActiveScreen.Update(gameTime);

            base.Update(gameTime);
        }

        protected override void Draw(GameTime gameTime)
        {
            GraphicsDevice.Clear(Color.Black);

            _spriteBatch.Begin(samplerState: SamplerState.PointClamp);
            GameSettings.ActiveScreen.Draw(_spriteBatch);
            _spriteBatch.End();

            base.Draw(gameTime);
        }

        #endregion
    }
}
