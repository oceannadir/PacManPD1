using System.Collections.Generic;
using Microsoft.Xna.Framework;

namespace PacManPD1
{
    public class AmbushGhost : Ghost
    {
        #region Constructors

        public AmbushGhost(Point startCell, Player pacMan)
            : base(startCell, pacMan, GameSettings.AMBUSHGHOSTSPRITE, GameSettings.AMBUSHGHOSTMOVEMENTSPEED, GameSettings.AMBUSHGHOSTRELEASEDELAY)
        {
        }

        #endregion

        #region Methods

        protected override Point ChooseDirection(List<Point> options)
        {
            Point ahead = new Point(PacMan.Direction.X * GameSettings.AMBUSHGHOSTAHEADCELLS, PacMan.Direction.Y * GameSettings.AMBUSHGHOSTAHEADCELLS);
            return DirectionTowards(options, PacMan.CurrentCell + ahead);
        }

        #endregion
    }
}
