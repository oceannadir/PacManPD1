using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public abstract class Screen
    {
        public abstract void Initialize();
        public abstract void Update(GameTime gameTime);
        public abstract void Draw(SpriteBatch spriteBatch);

        protected static void DrawCentered(SpriteBatch spriteBatch, string text, float y, Color color)
        {
            Vector2 size = GameSettings.Font.MeasureString(text);
            spriteBatch.DrawString(GameSettings.Font, text,
                new Vector2((GameSettings.TARGETWINDOWWIDTH - size.X) / 2f, y), color);
        }
    }
}
