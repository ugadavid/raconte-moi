#if RECETTE
using System.Text.Json;

sealed partial class Atelier
{
    static void CheckDocumentNames()
    {
        (string title,string expected)[] cases = [
            ("", "Mon idée"), ("   ...", "Mon idée"), ("Été à Orléans...", "Été à Orléans"),
            ("Clé : a/b\\c?*<>|\"\t", "Clé _ a_b_c_______"),
            ("a\u0085b\u0001", "a_b_"), ("CON", "_CON"), ("prn.txt", "_prn.txt"),
            ("aux.jpg", "_aux.jpg"), ("Nul.abc.png", "_Nul.abc"), ("COM1 .plan", "_COM1 .plan"),
            ("Lpt9...", "_Lpt9"), ("COM²", "_COM²"), ("LPT10", "LPT10"),
            ("Bilan.svg.PNG.excalidraw", "Bilan"), ("Bilan. .JSON... ", "Bilan"),
            (new string('a',99)+"🎈fin", new string('a',99))
        ];
        foreach (var (title,expected) in cases) {
            foreach (var ext in new[]{"excalidraw","png","svg"}) {
                if (DocumentName.Suggest(title,ext) != expected+"."+ext) throw new InvalidDataException();
            }
            var path = Path.Combine(".test",DocumentName.Suggest(title,"excalidraw"));
            Write(path,JsonSerializer.Serialize(new { name = title, elements = Array.Empty<object>() }),false);
            using var saved = JsonDocument.Parse(Storage.Read(path));
            if (saved.RootElement.GetProperty("name").GetString()!=title) throw new InvalidDataException();
        }
    }
}
#endif
