// Writes a .zip file (deflate) with only what Windows always has (System.dll).
using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Text;

class ZipWriter : IDisposable
{
    class Entry { public string Name; public uint Crc; public long Size, Packed, Offset; }

    readonly FileStream _out;
    readonly List<Entry> _entries = new List<Entry>();
    static uint[] _table;

    public ZipWriter(string path) { _out = new FileStream(path, FileMode.Create, FileAccess.Write); }

    static uint Crc32(byte[] data)
    {
        if (_table == null)
        {
            _table = new uint[256];
            for (uint i = 0; i < 256; i++)
            {
                uint c = i;
                for (int k = 0; k < 8; k++) c = (c & 1) != 0 ? 0xEDB88320 ^ (c >> 1) : c >> 1;
                _table[i] = c;
            }
        }
        uint crc = 0xFFFFFFFF;
        foreach (byte b in data) crc = _table[(crc ^ b) & 0xFF] ^ (crc >> 8);
        return crc ^ 0xFFFFFFFF;
    }

    public void Add(string name, byte[] data)
    {
        byte[] packed;
        using (var ms = new MemoryStream())
        {
            using (var ds = new DeflateStream(ms, CompressionMode.Compress, true)) ds.Write(data, 0, data.Length);
            packed = ms.ToArray();
        }
        var e = new Entry { Name = name, Crc = Crc32(data), Size = data.Length, Packed = packed.Length, Offset = _out.Position };
        byte[] nameBytes = Encoding.UTF8.GetBytes(name);
        var w = new BinaryWriter(_out, Encoding.UTF8, true);
        w.Write(0x04034b50u); w.Write((ushort)20); w.Write((ushort)0x0800); w.Write((ushort)8);
        w.Write(DosTime()); w.Write(e.Crc); w.Write((uint)e.Packed); w.Write((uint)e.Size);
        w.Write((ushort)nameBytes.Length); w.Write((ushort)0); w.Write(nameBytes); w.Write(packed);
        w.Flush();
        _entries.Add(e);
    }

    public void AddFile(string name, string path) { Add(name, File.ReadAllBytes(path)); }

    static uint DosTime()
    {
        DateTime t = DateTime.Now;
        return (uint)(((t.Year - 1980) << 25) | (t.Month << 21) | (t.Day << 16) | (t.Hour << 11) | (t.Minute << 5) | (t.Second / 2));
    }

    public void Dispose()
    {
        long start = _out.Position;
        var w = new BinaryWriter(_out, Encoding.UTF8, true);
        uint time = DosTime();
        foreach (var e in _entries)
        {
            byte[] nameBytes = Encoding.UTF8.GetBytes(e.Name);
            w.Write(0x02014b50u); w.Write((ushort)20); w.Write((ushort)20); w.Write((ushort)0x0800); w.Write((ushort)8);
            w.Write(time); w.Write(e.Crc); w.Write((uint)e.Packed); w.Write((uint)e.Size);
            w.Write((ushort)nameBytes.Length); w.Write((ushort)0); w.Write((ushort)0); w.Write((ushort)0); w.Write((ushort)0);
            w.Write(0u); w.Write((uint)e.Offset); w.Write(nameBytes);
        }
        long size = _out.Position - start;
        w.Write(0x06054b50u); w.Write((ushort)0); w.Write((ushort)0);
        w.Write((ushort)_entries.Count); w.Write((ushort)_entries.Count);
        w.Write((uint)size); w.Write((uint)start); w.Write((ushort)0);
        w.Flush();
        _out.Dispose();
    }
}
