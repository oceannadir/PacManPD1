// A tiny web server on a plain TCP socket (127.0.0.1 only), so START.exe needs no admin rights and no Windows URL setup.
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;

class Ctx
{
    public string Method = "GET", Path = "/", BodyText = "";
    public Dictionary<string, string> Query = new Dictionary<string, string>();
    public NetworkStream Stream;
    bool _sent;

    public static Ctx Read(TcpClient client)
    {
        var c = new Ctx { Stream = client.GetStream() };
        client.ReceiveTimeout = 15000;
        var head = new MemoryStream();
        int b, last4 = 0;
        while ((b = c.Stream.ReadByte()) >= 0)
        {
            head.WriteByte((byte)b);
            last4 = (last4 << 8) | b;
            if (last4 == 0x0D0A0D0A) break;
            if (head.Length > 65536) return null;
        }
        string[] lines = Encoding.ASCII.GetString(head.ToArray()).Split(new[] { "\r\n" }, StringSplitOptions.None);
        string[] first = lines[0].Split(new[] { ' ' });
        if (first.Length < 2) return null;
        c.Method = first[0];
        string target = first[1];
        int q = target.IndexOf('?');
        c.Path = Uri.UnescapeDataString(q >= 0 ? target.Substring(0, q) : target);
        if (q >= 0)
            foreach (string pair in target.Substring(q + 1).Split(new[] { '&' }))
            {
                int e = pair.IndexOf('=');
                if (e > 0) c.Query[Uri.UnescapeDataString(pair.Substring(0, e))] = Uri.UnescapeDataString(pair.Substring(e + 1).Replace('+', ' '));
            }
        int length = 0;
        foreach (string l in lines)
            if (l.StartsWith("Content-Length:", StringComparison.OrdinalIgnoreCase)) int.TryParse(l.Substring(15).Trim(), out length);
        if (length > 0)
        {
            byte[] body = new byte[length];
            int read = 0;
            while (read < length)
            {
                int n = c.Stream.Read(body, read, length - read);
                if (n <= 0) break;
                read += n;
            }
            c.BodyText = new UTF8Encoding(false).GetString(body, 0, read);
        }
        return c;
    }

    public void Send(int status, string type, byte[] bytes)
    {
        if (_sent) return;
        _sent = true;
        string reason = status == 200 ? "OK" : status == 404 ? "Not Found" : "Error";
        string head = "HTTP/1.1 " + status + " " + reason + "\r\nContent-Type: " + type + "\r\nContent-Length: " + bytes.Length +
                      "\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n";
        byte[] h = Encoding.ASCII.GetBytes(head);
        Stream.Write(h, 0, h.Length);
        Stream.Write(bytes, 0, bytes.Length);
        Stream.Flush();
    }

    public void NotFound() { Send(404, "text/plain", Encoding.ASCII.GetBytes("not found")); }
}
