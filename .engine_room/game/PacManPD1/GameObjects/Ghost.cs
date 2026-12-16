using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public abstract class Ghost : GameObject
    {
        #region Fields

        private static readonly Point[] DIRECTIONS =
        {
            new Point(1, 0),
            new Point(-1, 0),
            new Point(0, -1),
            new Point(0, 1)
        };

        private readonly SpriteSheetAnimation _animation;
        private readonly int _firstSprite;
        private readonly Point _startCell;
        private readonly float _releaseDelay;
        private Point _currentCell;
        private Point _targetCell;
        private Point _direction;
        private bool _insideHouse;
        private float _secondsUntilRelease;
        private float _scaredSeconds;

        #endregion

        #region Properties

        protected Player PacMan { get; private set; }

        public float MovementSpeed { get; set; }

        public bool IsScared
        {
            get { return _scaredSeconds > 0; }
        }

        public override Rectangle HitBox
        {
            get
            {
                int quarter = GameSettings.CELLSIZE / 4;
                return new Rectangle((int)TopLeftPosition.X + quarter, (int)TopLeftPosition.Y + quarter,
                    GameSettings.CELLSIZE / 2, GameSettings.CELLSIZE / 2);
            }
        }

        #endregion

        #region Constructors

        protected Ghost(Point startCell, Player pacMan, int firstSprite, float movementSpeed, float releaseDelay) : base(new SpriteSheetAnimation(
            GameSettings.SpriteSheetTexture,
            GameSettings.SHEETROWS,
            GameSettings.SHEETCOLUMNS,
            Grid.GridToPoint(startCell),
            firstSprite, firstSprite + 1, 8))
        {
            _animation = (SpriteSheetAnimation)Visualization;
            Size = new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE);
            PacMan = pacMan;
            MovementSpeed = movementSpeed;
            _firstSprite = firstSprite;
            _startCell = startCell;
            _releaseDelay = releaseDelay;
            ResetToStart();
        }

        #endregion

        #region Methods

        protected abstract Point ChooseDirection(List<Point> options);

        public void ResetToStart()
        {
            _currentCell = _startCell;
            _targetCell = _startCell;
            _direction = Point.Zero;
            _insideHouse = true;
            _secondsUntilRelease = _releaseDelay;
            _scaredSeconds = 0;
            TopLeftPosition = Grid.GridToPoint(_startCell);
            UpdateAnimation();
        }

        public void Scare(float seconds)
        {
            _scaredSeconds = seconds;
            UpdateAnimation();
        }

        public override void Update(GameTime gameTime)
        {
            float seconds = (float)gameTime.ElapsedGameTime.TotalSeconds;
            if (_scaredSeconds > 0)
            {
                _scaredSeconds -= seconds;
                if (_scaredSeconds <= 0)
                    UpdateAnimation();
            }

            if (_secondsUntilRelease > 0)
            {
                _secondsUntilRelease -= seconds;
                Visualization.Update(gameTime);
                return;
            }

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

                if (GameSettings.CurrentMaze.GetCell(_currentCell) == CellType.Path)
                    _insideHouse = false;

                Point newDirection = PickDirection();
                if (newDirection != _direction)
                {
                    _direction = newDirection;
                    UpdateAnimation();
                }
                _targetCell = _currentCell + _direction;

                if (_targetCell == _currentCell)
                    return;
            }
        }

        private void UpdateAnimation()
        {
            int first;
            if (IsScared)
                first = GameSettings.GHOSTSCAREDSPRITE;
            else
                first = _firstSprite + 2 * System.Math.Max(0, System.Array.IndexOf(DIRECTIONS, _direction));
            _animation.SetAnimation(first, first + 1, first);
        }

        private Point PickDirection()
        {
            Point back = new Point(-_direction.X, -_direction.Y);
            List<Point> options = new List<Point>();
            foreach (Point direction in DIRECTIONS)
            {
                if (direction != back && CanWalk(_currentCell + direction))
                    options.Add(direction);
            }

            if (options.Count == 0)
                return back;

            if (_insideHouse)
                return DirectionTowards(options, GameSettings.CurrentMaze.DoorExit());

            if (IsScared)
                return DirectionAwayFrom(options, PacMan.CurrentCell);

            return ChooseDirection(options);
        }

        private bool CanWalk(Point cell)
        {
            CellType type = GameSettings.CurrentMaze.GetCell(cell);
            if (type == CellType.Path)
                return true;
            return _insideHouse && (type == CellType.House || type == CellType.Door);
        }

        protected Point DirectionTowards(List<Point> options, Point targetCell)
        {
            Point best = options[0];
            float bestDistance = float.MaxValue;
            foreach (Point direction in options)
            {
                Point next = _currentCell + direction;
                float distance = Vector2.DistanceSquared(next.ToVector2(), targetCell.ToVector2());
                if (distance < bestDistance)
                {
                    bestDistance = distance;
                    best = direction;
                }
            }
            return best;
        }

        protected Point DirectionAwayFrom(List<Point> options, Point dangerCell)
        {
            Point best = options[0];
            float bestDistance = -1;
            foreach (Point direction in options)
            {
                Point next = _currentCell + direction;
                float distance = Vector2.DistanceSquared(next.ToVector2(), dangerCell.ToVector2());
                if (distance > bestDistance)
                {
                    bestDistance = distance;
                    best = direction;
                }
            }
            return best;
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
