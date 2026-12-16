using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public class SpriteSheet
    {
        #region Properties

        public Texture2D Texture { get; }

        public int Rows { get; }

        public int Columns { get; }

        public Vector2 TopLeftPosition { get; set; }

        public Vector2 Size { get; set; }

        private int _spriteIndex;
        public int SpriteIndex
        {
            get => _spriteIndex;
            set
            {
                if (value < 0 || value >= SpriteCount)
                    throw new ArgumentOutOfRangeException(nameof(SpriteIndex),
                        $"SpriteIndex must be between 0 and {SpriteCount - 1}.");
                _spriteIndex = value;
            }
        }

        public int SpriteCount => Rows * Columns;

        public Point SpriteSize => new Point(Texture.Width / Columns, Texture.Height / Rows);

        public Rectangle SourceRectangle => new Rectangle(
            (SpriteIndex % Columns) * SpriteSize.X,
            (SpriteIndex / Columns) * SpriteSize.Y,
            SpriteSize.X,
            SpriteSize.Y);

        public Rectangle DestinationRectangle => new Rectangle(
            (int)TopLeftPosition.X, (int)TopLeftPosition.Y, (int)Size.X, (int)Size.Y);

        public float Rotation { get; set; }

        public float RotationSpeed { get; set; }

        public Color Tint { get; set; } = Color.White;

        #endregion

        #region Constructors

        public SpriteSheet(Texture2D texture, int rows, int columns, int spriteIndex,
                           Vector2 topLeftPosition, Vector2 size)
        {
            Texture = texture ?? throw new ArgumentNullException(nameof(texture));
            if (rows <= 0) throw new ArgumentOutOfRangeException(nameof(rows), "rows must be > 0");
            if (columns <= 0) throw new ArgumentOutOfRangeException(nameof(columns), "columns must be > 0");

            Rows = rows;
            Columns = columns;
            SpriteIndex = spriteIndex;
            TopLeftPosition = topLeftPosition;
            Size = size;
        }

        public SpriteSheet(Texture2D texture, int rows, int columns, int spriteIndex, Vector2 topLeftPosition)
            : this(texture, rows, columns, spriteIndex, topLeftPosition, Vector2.Zero)
        {
            Size = SpriteSize.ToVector2();
        }

        #endregion

        #region Methods

        public virtual void Update(GameTime gameTime)
        {
            Rotation += RotationSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;
        }

        public virtual void Draw(SpriteBatch spriteBatch)
        {
            Vector2 origin = new Vector2(SpriteSize.X / 2f, SpriteSize.Y / 2f);
            Rectangle centeredDestination = new Rectangle(
                (int)(TopLeftPosition.X + Size.X / 2f),
                (int)(TopLeftPosition.Y + Size.Y / 2f),
                (int)Size.X,
                (int)Size.Y);

            spriteBatch.Draw(Texture, centeredDestination, SourceRectangle, Tint,
                             Rotation, origin, SpriteEffects.None, 0f);
        }

        #endregion
    }
}
