using System.Collections.Generic;
using System.IO;

namespace PacManPD1
{
    public static class HighscoreList
    {
        public static List<HighscoreEntry> Entries { get; private set; } = new List<HighscoreEntry>();

        public static int Best
        {
            get { return Entries.Count > 0 ? Entries[0].Score : 0; }
        }

        public static void Load()
        {
            Entries = new List<HighscoreEntry>();
            if (!File.Exists(GameSettings.HIGHSCOREFILE))
                return;

            foreach (string line in File.ReadAllLines(GameSettings.HIGHSCOREFILE))
            {
                HighscoreEntry entry = HighscoreEntry.FromLine(line);
                if (entry != null)
                    Entries.Add(entry);
            }
            SortAndTrim();
        }

        public static bool IsHighscore(int score)
        {
            if (score <= 0)
                return false;
            if (Entries.Count < GameSettings.MAXHIGHSCORES)
                return true;
            return score > Entries[Entries.Count - 1].Score;
        }

        public static void Add(HighscoreEntry entry)
        {
            Entries.Add(entry);
            SortAndTrim();
            Save();
        }

        private static void SortAndTrim()
        {
            Entries.Sort((a, b) => b.Score.CompareTo(a.Score));
            if (Entries.Count > GameSettings.MAXHIGHSCORES)
                Entries.RemoveRange(GameSettings.MAXHIGHSCORES, Entries.Count - GameSettings.MAXHIGHSCORES);
        }

        private static void Save()
        {
            List<string> lines = new List<string>();
            foreach (HighscoreEntry entry in Entries)
                lines.Add(entry.ToLine());
            File.WriteAllLines(GameSettings.HIGHSCOREFILE, lines);
        }
    }
}
