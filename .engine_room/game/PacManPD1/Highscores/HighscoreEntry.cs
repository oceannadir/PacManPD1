using System;
using System.Globalization;

namespace PacManPD1
{
    public class HighscoreEntry
    {
        private const string DATEFORMAT = "yyyy-MM-dd";
        private const char SEPARATOR = ';';

        public string Name { get; }
        public int Score { get; }
        public DateTime Date { get; }

        public HighscoreEntry(string name, int score, DateTime date)
        {
            Name = name;
            Score = score;
            Date = date;
        }

        public string ToLine()
        {
            return Name + SEPARATOR + Score + SEPARATOR + Date.ToString(DATEFORMAT, CultureInfo.InvariantCulture);
        }

        public static HighscoreEntry FromLine(string line)
        {
            string[] parts = line.Split(SEPARATOR);
            if (parts.Length != 3)
                return null;

            int score;
            DateTime date;
            if (!int.TryParse(parts[1], out score))
                return null;
            if (!DateTime.TryParseExact(parts[2], DATEFORMAT, CultureInfo.InvariantCulture, DateTimeStyles.None, out date))
                return null;

            return new HighscoreEntry(parts[0], score, date);
        }
    }
}
