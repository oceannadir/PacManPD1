using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public class Player : GameObject
    {
        #region Fields

        private static readonly Point[] DIRECTIONS =
        {
            new Point(1, 0),
            new Point(-1, 0),
            new Point(0, -1),
            new Point(0, 1)
        };
        private static readonly Keys[] DIRECTIONKEYS = { Keys.Right, Keys.Left, Keys.Up, Keys.Down };

        private readonly SpriteSheetAnimation _animation;
        private readonly Point _startCell;
        private Point _currentCell;
        private Point _targetCell;
        private Point _direction;
        private Point _wantedDirection;

        #endregion

        #region Properties

        public float MovementSpeed { get; set; }

        public Point CurrentCell
        {
            get { return _currentCell; }
        }

        public Point Direction
        {
            get { return _direction; }
        }

        public override Rectangle HitBox
        {
            get { return new Rectangle((int)TopLeftPosition.X, (int)TopLeftPosition.Y, GameSettings.CELLSIZE, GameSettings.CELLSIZE); }
        }

        #endregion

        #region Constructors

        public Player(Point startCell) : base(new SpriteSheetAnimation(
            GameSettings.SpriteSheetTexture,
            GameSettings.SHEETROWS,
            GameSettings.SHEETCOLUMNS,
            Grid.GridToPoint(startCell),
            GameSettings.PLAYERSPRITE, GameSettings.PLAYERSPRITE + 1, 8))
        {
            _animation = (SpriteSheetAnimation)Visualization;
            MovementSpeed = GameSettings.PLAYERMOVEMENTSPEED;
            Size = new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE) * GameSettings.PLAYERSCALE;
            _startCell = startCell;
            ResetToStart();
        }

        #endregion

        #region Methods

        public void ResetToStart()
        {
            _currentCell = _startCell;
            _targetCell = _startCell;
            _direction = Point.Zero;
            _wantedDirection = Point.Zero;
            TopLeftPosition = Grid.GridToPoint(_startCell);
        }

        public override void Update(GameTime gameTime)
        {
            for (int i = 0; i < DIRECTIONS.Length; i++)
            {
                if (UserInput.IsKeyPressed(DIRECTIONKEYS[i]))
                {
                    int first = GameSettings.PLAYERSPRITE + 2 * i;
                    _animation.SetAnimation(first, first + 1, first);
                    _wantedDirection = DIRECTIONS[i];
                }
            }

            _animation.IsAnimationStopped = _targetCell == _currentCell;
            base.Update(gameTime);
        }

        public override void MoveGameObject(GameTime gameTime)
        {
            float step = MovementSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;

            while (step > 0)
            {
                Vector2 target = Grid.GridToPoint(_targetCell);
                Vector2 toTarget = target - TopLeftPosition;
                float distance = toTarget.Length();
                if (distance > step)
                {
                    TopLeftPosition += toTarget / distance * step;
                    return;
                }

                TopLeftPosition = target;
                step -= distance;
                _currentCell = _targetCell;

                if (GameSettings.CurrentMaze.IsWalkable(_currentCell + _wantedDirection))
                    _direction = _wantedDirection;

                if (GameSettings.CurrentMaze.IsWalkable(_currentCell + _direction))
                    _targetCell = _currentCell + _direction;

                if (_targetCell == _currentCell)
                    return;
            }
        }

        public override void Draw(SpriteBatch spriteBatch)
        {
            Vector2 cellPosition = TopLeftPosition;
            Vector2 centerOffset = (Size - new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE)) / 2f;
            TopLeftPosition = cellPosition - centerOffset;
            base.Draw(spriteBatch);
            TopLeftPosition = cellPosition;
        }

        #endregion
    }
}
