using System.Text.RegularExpressions;

internal static class DocumentName
{
    static readonly char[] Invalid = Path.GetInvalidFileNameChars();

    // Transform only the suggestion. The scene keeps the original title.
    internal static string Suggest(string title, string extension)
    {
        var stem = new string(title.Select(c =>
            char.IsControl(c) || Invalid.Contains(c) ? '_' : c).ToArray()).Trim();
        if (stem.Length > 100)
            stem = stem[..(char.IsHighSurrogate(stem[99]) ? 99 : 100)];

        stem = stem.TrimEnd(' ', '.');
        while (Path.GetExtension(stem).ToLowerInvariant() is ".png" or ".svg" or ".excalidraw" or ".json")
            stem = Path.GetFileNameWithoutExtension(stem).TrimEnd(' ', '.');

        if (string.IsNullOrWhiteSpace(stem)) stem = "Mon idée";
        var firstPart = stem.Split('.', 2)[0].TrimEnd();
        if (Regex.IsMatch(firstPart, @"^(CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|(?:COM|LPT)[1-9¹²³])$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant))
            stem = "_" + stem;
        return $"{stem}.{extension}";
    }
}
