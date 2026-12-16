using Microsoft.Xna.Framework;

namespace PacManPD1
{
    public class Pellet : GameObject
    {
        #region Properties

        public override Rectangle HitBox
        {
            get { return new Rectangle((int)TopLeftPosition.X + GameSettings.CELLSIZE / 4, (int)TopLeftPosition.Y + GameSettings.CELLSIZE / 4, GameSettings.CELLSIZE / 2, GameSettings.CELLSIZE / 2); }
        }

        #endregion

        #region Constructors

        public Pellet(Point cell) : base(new SpriteSheet(
            GameSettings.SpriteSheetTexture,
            GameSettings.SHEETROWS,
            GameSettings.SHEETCOLUMNS,
            GameSettings.PELLETSPRITE,
            Grid.GridToPoint(cell),
            new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE)))
        {
        }

        #endregion
    }
}
