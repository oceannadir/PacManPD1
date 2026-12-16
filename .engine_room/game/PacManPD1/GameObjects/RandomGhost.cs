using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework;

namespace PacManPD1
{
    public class RandomGhost : Ghost
    {
        #region Fields

        private static readonly Random _random = new Random();

        #endregion

        #region Constructors

        public RandomGhost(Point startCell, Player pacMan)
            : base(startCell, pacMan, GameSettings.RANDOMGHOSTSPRITE, GameSettings.RANDOMGHOSTMOVEMENTSPEED, GameSettings.RANDOMGHOSTRELEASEDELAY)
        {
        }

        #endregion

        #region Methods

        protected override Point ChooseDirection(List<Point> options)
        {
            return options[_random.Next(options.Count)];
        }

        #endregion
    }
}
