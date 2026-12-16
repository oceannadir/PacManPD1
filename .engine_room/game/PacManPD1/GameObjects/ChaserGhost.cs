using System.Collections.Generic;
using Microsoft.Xna.Framework;

namespace PacManPD1
{
    public class ChaserGhost : Ghost
    {
        #region Constructors

        public ChaserGhost(Point startCell, Player pacMan)
            : base(startCell, pacMan, GameSettings.CHASERGHOSTSPRITE, GameSettings.CHASERGHOSTMOVEMENTSPEED, GameSettings.CHASERGHOSTRELEASEDELAY)
        {
        }

        #endregion

        #region Methods

        protected override Point ChooseDirection(List<Point> options)
        {
            return DirectionTowards(options, PacMan.CurrentCell);
        }

        #endregion
    }
}
