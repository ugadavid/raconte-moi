using System.Diagnostics;
using System.Text;
using System.Text.Json;

static class Storage
{
    internal const int Limit = 48 * 1024 * 1024;

    internal static byte[] Read(string path)
    {
        using var stream = File.OpenRead(path);
        if (stream.Length is 0 or > Limit) throw new InvalidDataException();
        var data = new byte[stream.Length];
        stream.ReadExactly(data);
        return data;
    }

    // Same volume, checked before and after the atomic rename. Never claim an
    // adjacent .bak file belonging to the user as our own.
    internal static void Write(string path, byte[] bytes, bool internalFile = false)
    {
        if (bytes.Length is 0 or > Limit) throw new InvalidDataException();
        var temp = path + "." + Guid.NewGuid().ToString("N") + ".tmp";
        var backup = internalFile ? path + ".previous" : temp + ".previous";
        var replacing = File.Exists(path);
        try
        {
            using (var stream = new FileStream(temp, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                stream.Write(bytes);
                stream.Flush(true);
            }
            void Check(string target)
            {
                if (!Read(target).AsSpan().SequenceEqual(bytes)) throw new IOException();
            }
            Check(temp);
            if (replacing) File.Replace(temp, path, backup);
            else File.Move(temp, path);
            try { Check(path); }
            catch
            {
                if (replacing) File.Replace(backup, path, null);
                throw;
            }
            if (replacing && !internalFile) File.Delete(backup);
        }
        finally { File.Delete(temp); }
    }
}

sealed class Journal(string directory, string version)
{
    internal readonly string Folder = directory;
    readonly string session = Guid.NewGuid().ToString("N");
    readonly Queue<(DateTime utc, string json)> recent = new();
    string verified = "initialisation";
    string Current => Path.Combine(Folder, "atelier.jsonl");
    string Previous => Path.Combine(Folder, "atelier.1.jsonl");
    bool degraded;

    public void Add(string operation, string step, long start, string expected, string actual, bool success)
    {
        var utc = DateTime.UtcNow;
        if (success) verified = step;
        var line = JsonSerializer.Serialize(new {
            utc, session, operation, version, severity = success ? "info" : "error",
            component = "atelier", step, durationMs = (long)Stopwatch.GetElapsedTime(start).TotalMilliseconds,
            expected, actual, lastVerified = verified
        });
        recent.Enqueue((utc, line));
        if (recent.Count > 512) recent.Dequeue();
        try
        {
            Directory.CreateDirectory(Folder);
            if (File.Exists(Current) && new FileInfo(Current).Length + Encoding.UTF8.GetByteCount(line) + 2 > 512 * 1024)
                File.Move(Current, Previous, true);
            File.AppendAllText(Current, line + "\n");
        }
        catch { degraded = true; }
    }

    public string View(bool freeze)
    {
        if (!freeze && !degraded)
        {
            try { return string.Concat(new[] { Previous, Current }.Where(File.Exists).Select(File.ReadAllText)); }
            catch { degraded = true; }
        }
        var from = DateTime.UtcNow.AddMinutes(-2);
        return string.Join("\n", recent.Where(x => !freeze || x.utc >= from).Select(x => x.json));
    }
}
