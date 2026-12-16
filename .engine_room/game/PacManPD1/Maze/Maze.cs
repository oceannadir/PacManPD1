using System.Collections.Generic;
using Microsoft.Xna.Framework;

namespace PacManPD1
{
    public class Maze
    {
        #region Fields

        private readonly CellType[,] _cells;
        private readonly Dictionary<char, List<Point>> _spawnCells = new Dictionary<char, List<Point>>();

        #endregion

        #region Properties

        public int Width { get; }
        public int Height { get; }
        public Point Door { get; set; }

        #endregion

        #region Constructors

        public Maze(int width, int height)
        {
            Width = width;
            Height = height;
            _cells = new CellType[width, height];
        }

        #endregion

        #region Methods

        public static Maze FromText(string[] rows)
        {
            Maze maze = new Maze(rows[0].Length, rows.Length);
            for (int y = 0; y < maze.Height; y++)
            {
                for (int x = 0; x < maze.Width; x++)
                {
                    char c = rows[y][x];
                    Point cell = new Point(x, y);
                    maze.SetCell(cell, GroundOf(c));
                    if (c == '-')
                        maze.Door = cell;
                    if (IsSpawn(c))
                        maze.AddSpawn(c, cell);
                }
            }
            return maze;
        }

        private static CellType GroundOf(char c)
        {
            switch (c)
            {
                case '#':
                    return CellType.Wall;
                case '_':
                    return CellType.Wall;
                case '-':
                    return CellType.Door;
                case 'H':
                    return CellType.House;
                case 'C':
                    return CellType.House;
                case 'A':
                    return CellType.House;
                case 'R':
                    return CellType.House;
                default:
                    return CellType.Path;
            }
        }

        private static bool IsSpawn(char c)
        {
            return c == '.' || c == 'P' || c == 'C' || c == 'A' || c == 'R';
        }

        private void AddSpawn(char c, Point cell)
        {
            if (!_spawnCells.ContainsKey(c))
                _spawnCells[c] = new List<Point>();
            _spawnCells[c].Add(cell);
        }

        public List<Point> SpawnCells(char c)
        {
            if (!_spawnCells.ContainsKey(c))
                return new List<Point>();
            return _spawnCells[c];
        }

        public bool IsInside(Point cell)
        {
            return cell.X >= 0 && cell.X < Width && cell.Y >= 0 && cell.Y < Height;
        }

        public CellType GetCell(Point cell)
        {
            if (!IsInside(cell))
                return CellType.Wall;
            return _cells[cell.X, cell.Y];
        }

        public void SetCell(Point cell, CellType type)
        {
            _cells[cell.X, cell.Y] = type;
        }

        public bool IsWalkable(Point cell)
        {
            return GetCell(cell) == CellType.Path;
        }

        public Point DoorExit()
        {
            Point[] neighbours = { new Point(0, -1), new Point(1, 0), new Point(0, 1), new Point(-1, 0) };
            foreach (Point offset in neighbours)
            {
                if (IsWalkable(Door + offset))
                    return Door + offset;
            }
            return Door;
        }

        #endregion
    }
}
