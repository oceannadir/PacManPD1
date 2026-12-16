using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public abstract class GameObject
    {
        #region Properties

        public SpriteSheet Visualization { get; protected set; }

        public Vector2 TopLeftPosition
        {
            get => Visualization.TopLeftPosition;
            set => Visualization.TopLeftPosition = value;
        }

        public Vector2 Size
        {
            get => Visualization.Size;
            set => Visualization.Size = value;
        }

        public Rectangle DestinationRectangle => Visualization.DestinationRectangle;

        public virtual Rectangle HitBox => DestinationRectangle;

        public bool IsActive { get; set; } = true;

        public Vector2 Velocity { get; set; }

        public virtual bool IsOutOfBounds =>
            HitBox.Right < 0 || HitBox.Left > GameSettings.TARGETWINDOWWIDTH ||
            HitBox.Bottom < 0 || HitBox.Top > GameSettings.TARGETWINDOWHEIGHT;

        public float InitialRotation { get; set; }

        public Vector2 Forward
        {
            get
            {
                float angle = Visualization.Rotation - InitialRotation;
                return new Vector2((float)Math.Cos(angle), (float)Math.Sin(angle));
            }
        }

        #endregion

        #region Constructors

        protected GameObject(SpriteSheet visualization)
        {
            Visualization = visualization ?? throw new ArgumentNullException(nameof(visualization));
        }

        #endregion

        #region Methods

        public virtual void Update(GameTime gameTime)
        {
            if (!IsActive) return;

            MoveGameObject(gameTime);
            if (IsOutOfBounds) IsActive = false;
            Visualization.Update(gameTime);
        }

        public virtual void MoveGameObject(GameTime gameTime)
        {
            TopLeftPosition += Velocity * (float)gameTime.ElapsedGameTime.TotalSeconds;
        }

        public virtual void Draw(SpriteBatch spriteBatch)
        {
            if (!IsActive) return;
            Visualization.Draw(spriteBatch);
        }

        public bool IsCollidingWith(GameObject other)
        {
            if (other == null || !IsActive || !other.IsActive) return false;
            return HitBox.Intersects(other.HitBox);
        }

        #endregion
    }
}
