using Microsoft.Xna.Framework;

namespace PacManPD1
{
    public static class Grid
    {
        public static Point PointToGrid(Vector2 coordonates)
        {
            return new Point((int)coordonates.X / GameSettings.CELLSIZE, (int)coordonates.Y / GameSettings.CELLSIZE);
        }
        public static Point PointToGrid(Point coordonates)
        {
            return new Point(coordonates.X / GameSettings.CELLSIZE, coordonates.Y / GameSettings.CELLSIZE);
        }

        public static Vector2 GridToPoint(Point cell)
        {
            return new Vector2(cell.X * GameSettings.CELLSIZE, cell.Y * GameSettings.CELLSIZE);
        }
    }
}
