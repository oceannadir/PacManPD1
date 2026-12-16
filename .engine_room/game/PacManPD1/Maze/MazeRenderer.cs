using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public class MazeRenderer
    {
        private const int WALLSHEETROWS = 3;
        private const int WALLSHEETCOLUMNS = 8;
        private const int FLOORTILE = 21;
        private const int DOORTILEHORIZONTAL = 16;
        private const int DOORTILEVERTICAL = 18;

        private readonly Maze _maze;
        private readonly SpriteSheet _tile;

        public MazeRenderer(Maze maze)
        {
            _maze = maze;
            _tile = new SpriteSheet(GameSettings.WallsTexture, WALLSHEETROWS, WALLSHEETCOLUMNS, FLOORTILE,
                Vector2.Zero, new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE));
        }

        public void Draw(SpriteBatch spriteBatch)
        {
            for (int y = 0; y < _maze.Height; y++)
            {
                for (int x = 0; x < _maze.Width; x++)
                {
                    Point cell = new Point(x, y);
                    DrawTile(spriteBatch, cell, FLOORTILE);

                    CellType type = _maze.GetCell(cell);
                    if (type == CellType.Wall)
                        DrawTile(spriteBatch, cell, WallTile(cell));
                    else if (type == CellType.Door)
                        DrawTile(spriteBatch, cell, DoorTile(cell));
                }
            }
        }

        private void DrawTile(SpriteBatch spriteBatch, Point cell, int index)
        {
            _tile.SpriteIndex = index;
            _tile.TopLeftPosition = Grid.GridToPoint(cell);
            _tile.Draw(spriteBatch);
        }

        private bool IsSolid(Point cell)
        {
            if (!_maze.IsInside(cell))
                return false;
            CellType type = _maze.GetCell(cell);
            return type == CellType.Wall || type == CellType.Door;
        }

        private int WallTile(Point cell)
        {
            int index = 0;
            if (IsSolid(cell + new Point(0, -1))) index += 1;
            if (IsSolid(cell + new Point(1, 0))) index += 2;
            if (IsSolid(cell + new Point(0, 1))) index += 4;
            if (IsSolid(cell + new Point(-1, 0))) index += 8;
            return index;
        }

        private int DoorTile(Point cell)
        {
            bool houseAboveOrBelow = _maze.GetCell(cell + new Point(0, 1)) == CellType.House
                || _maze.GetCell(cell + new Point(0, -1)) == CellType.House;
            return houseAboveOrBelow ? DOORTILEHORIZONTAL : DOORTILEVERTICAL;
        }
    }
}
