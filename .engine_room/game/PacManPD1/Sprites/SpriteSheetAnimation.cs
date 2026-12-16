using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public class SpriteSheetAnimation : SpriteSheet
    {
        #region Properties

        public int MinSpriteIndex { get; private set; }

        public int MaxSpriteIndex { get; private set; }

        public int IdleSpriteIndex { get; private set; }

        private int _animationDelayInFrames;
        public int AnimationDelayInFrames
        {
            get => _animationDelayInFrames;
            set
            {
                if (value < 1)
                    throw new ArgumentOutOfRangeException(nameof(AnimationDelayInFrames), "must be >= 1");
                _animationDelayInFrames = value;
            }
        }

        private bool _isAnimationStopped;
        public bool IsAnimationStopped
        {
            get => _isAnimationStopped;
            set
            {
                _isAnimationStopped = value;
                if (_isAnimationStopped) SpriteIndex = IdleSpriteIndex;
            }
        }

        private int _frameCounter;

        #endregion

        #region Constructors

        public SpriteSheetAnimation(Texture2D texture, int rows, int columns,
                                    Vector2 topLeftPosition, Vector2 size,
                                    int minSpriteIndex, int maxSpriteIndex, int idleSpriteIndex,
                                    int animationDelayInFrames)
            : base(texture, rows, columns, minSpriteIndex, topLeftPosition, size)
        {
            SetAnimation(minSpriteIndex, maxSpriteIndex, idleSpriteIndex);
            AnimationDelayInFrames = animationDelayInFrames;
        }

        public SpriteSheetAnimation(Texture2D texture, int rows, int columns, Vector2 topLeftPosition,
                                    int minSpriteIndex, int maxSpriteIndex, int animationDelayInFrames)
            : this(texture, rows, columns, topLeftPosition, Vector2.Zero,
                   minSpriteIndex, maxSpriteIndex, minSpriteIndex, animationDelayInFrames)
        {
            Size = SpriteSize.ToVector2();
        }

        #endregion

        #region Methods

        public void SetAnimation(int minSpriteIndex, int maxSpriteIndex, int idleSpriteIndex)
        {
            if (minSpriteIndex < 0 || maxSpriteIndex >= SpriteCount || minSpriteIndex > maxSpriteIndex)
                throw new ArgumentOutOfRangeException(nameof(minSpriteIndex),
                    $"Need 0 <= min <= max <= {SpriteCount - 1}.");
            if (idleSpriteIndex < 0 || idleSpriteIndex >= SpriteCount)
                throw new ArgumentOutOfRangeException(nameof(idleSpriteIndex));

            MinSpriteIndex = minSpriteIndex;
            MaxSpriteIndex = maxSpriteIndex;
            IdleSpriteIndex = idleSpriteIndex;
            _frameCounter = 0;
            SpriteIndex = IsAnimationStopped ? IdleSpriteIndex : MinSpriteIndex;
        }

        public override void Update(GameTime gameTime)
        {
            base.Update(gameTime);

            if (IsAnimationStopped) return;

            _frameCounter++;
            if (_frameCounter >= AnimationDelayInFrames)
            {
                _frameCounter = 0;
                SpriteIndex = (SpriteIndex < MinSpriteIndex || SpriteIndex >= MaxSpriteIndex)
                    ? MinSpriteIndex
                    : SpriteIndex + 1;
            }
        }

        #endregion
    }
}
