using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Diagnostics;
using System.Reflection;
using System.Text;
using System.Text.Json;
using System.Xml.Linq;

sealed partial class Atelier : Form
{
    const string Home = "https://atelier.invalid/";
    static readonly Assembly Assembly = typeof(Atelier).Assembly;
    static readonly string Version = "alpha-" + Assembly.GetName().Version;
    static readonly string Revision = Assembly.GetCustomAttributes<AssemblyMetadataAttribute>().Single(x => x.Key == "Source").Value!;
    readonly WebView2 web = new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(24,25,28) };
    readonly Dictionary<string,string> resources = Assembly.GetManifestResourceNames()
        .Where(x => x.StartsWith("web/")).ToDictionary(x => x[4..].Replace('\\','/'));
    readonly Journal journal;
    readonly string data;
    string Draft => Path.Combine(data, "session.json");
    string Theme => Path.Combine(data, "theme");
    bool ready, closing;

    [STAThread]
    static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        bool test = args.SequenceEqual(new[]{"--recette"});
        using var mutex = new Mutex(true, @"Local\McSkys.RaconteMoi" + (test ? ".tests" : ""), out var first);
        if (!first) { MessageBox.Show("Un atelier est déjà ouvert.", "Raconte-moi !"); return; }
        var local = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "McSkys");
        // The per-user opt-in is independent of the working directory. Inno and
        // the Start menu both launch the normal binary without arguments.
        var isolated = Path.Combine(local, "Recette-Raconte-moi");
        var vm = !test && Environment.MachineName.Equals("CODEX-VM", StringComparison.OrdinalIgnoreCase)
            && Directory.Exists(isolated);
        var root = test ? Path.GetFullPath(".test/session") : vm ? Path.Combine(isolated, ".test", "session") : local;
        using var iconStream = Assembly.GetManifestResourceStream("Corail.ico")!;
        using var icon = new Icon(iconStream, SystemInformation.IconSize);
        Application.Run(new Atelier(root) { Icon = icon });
    }

    Atelier(string root)
    {
#if RECETTE
        if (root != Path.GetFullPath(".test/session")) throw new InvalidOperationException();
#endif
        data = Path.Combine(root, "Raconte-moi");
        journal = new(Path.Combine(root, "Logs", "Raconte-moi"), Version);
        Text = $"Raconte-moi ! — {Version}";
        WindowState = FormWindowState.Maximized;
        MinimumSize = new(850, 580);
        Controls.Add(web);
        Shown += async (_,_) => {
            try { await Start(); }
            catch (Exception ex) { MessageBox.Show("Démarrage impossible. Vérifiez WebView2 Evergreen et le profil local.\n" + ex.GetType().Name, Text); Close(); }
        };
        FormClosing += async (_,e) => {
            if (!ready || closing || e.CloseReason != CloseReason.UserClosing) return;
            e.Cancel = true;
            try {
                await web.CoreWebView2.ExecuteScriptAsync("window.finish()");
            } catch { ready = false; Close(); }
        };
    }

    async Task Start()
    {
        Directory.CreateDirectory(data);
        var environment = await CoreWebView2Environment.CreateAsync(null, Path.Combine(data, "WebView"));
        await web.EnsureCoreWebView2Async(environment);
        var core = web.CoreWebView2;
        core.Settings.AreDevToolsEnabled = false;
        core.Settings.AreDefaultContextMenusEnabled = false;
        core.Settings.AreBrowserAcceleratorKeysEnabled = false;
        core.Settings.IsZoomControlEnabled = false;
        core.Settings.IsPinchZoomEnabled = false;
        core.Settings.IsStatusBarEnabled = false;
        core.Settings.AreHostObjectsAllowed = false;
        core.NavigationStarting += (_,e) => e.Cancel = e.Uri != Home;
        core.NewWindowRequested += (_,e) => e.Handled = true;
        core.DownloadStarting += (_,e) => e.Cancel = true;
        core.PermissionRequested += (_,e) => e.State = CoreWebView2PermissionState.Deny;
        core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All,
            CoreWebView2WebResourceRequestSourceKinds.All);
        core.WebResourceRequested += (_,e) => {
            var uri = new Uri(e.Request.Uri);
            var file = uri.AbsolutePath.TrimStart('/');
            if (file == "") file = "index.html";
            if (!e.Request.Uri.StartsWith(Home, StringComparison.Ordinal) || !resources.TryGetValue(file, out var key)) {
                e.Response = environment.CreateWebResourceResponse(null, 403, "Blocked", "");
                return;
            }
            var mime = Path.GetExtension(file) switch {
                ".html" => "text/html", ".css" => "text/css", ".js" => "text/javascript",
                ".woff2" => "font/woff2", ".png" => "image/png", ".json" => "application/json", _ => "text/plain"
            };
            e.Response = environment.CreateWebResourceResponse(Assembly.GetManifestResourceStream(key), 200, "OK",
                "Content-Type: " + mime + "\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
        };
        core.WebMessageReceived += (_,e) => {
            if (e.Source != Home) return;
            using var message = JsonDocument.Parse(e.WebMessageAsJson);
            var m = message.RootElement;
            if (!m.TryGetProperty("id",out var id) || !id.TryGetInt32(out int request)) return;
            var action = m.GetProperty("action").GetString()!;
            var payload = m.GetProperty("data").GetString()!;
            var title = m.GetProperty("title").GetString() ?? "";
#if RECETTE
            if (action == "test") { Test(request, payload); return; }
#endif
            // Native modal dialogs must run outside the WebView event callback.
            BeginInvoke(() => Respond(request, action, payload, title));
        };
        core.Navigate(Home);
        web.Focus();
    }

    void Respond(int id, string action, string input, string title)
    {
        long start = Stopwatch.GetTimestamp();
        string expected = action switch {
            "save" or "png" or "svg" or "editable" or "draft" or "repair" => "écriture et relecture identiques",
            "image" or "copy" => "presse-papiers relu",
            "open" => "lecture JSON",
            "new" => "aucun objet après création",
            "restored" or "opened" or "example" => "scène relue dans le moteur",
            "failed" => "validation de la scène ou du rendu",
            _ => "opération terminée"
        };
        object? result = null;
        string? error = null;
        try {
            result = action switch {
                "init" => new { version = Version, revision = Revision,
                    theme = File.Exists(Theme) && File.ReadAllText(Theme) == "light" ? "light" : "dark",
                    draft = Recover(Draft), previous = Recover(Draft + ".previous") },
                "theme" when input is "light" or "dark" => Write(Theme, input, true),
                "draft" => Write(Draft, input, true),
                // Keep the known-good .previous while replacing a damaged primary.
                "repair" => Write(Draft, input, false),
                "save" or "editable" or "png" or "svg" => Save(action, input, title),
                "image" => CopyImage(Convert.FromBase64String(input)),
                "copy" => CopyText(input),
                "open" => Open(),
                "journal" => journal.View(false),
                "freeze" => journal.View(true),
                "folder" => ShowFolder(),
                "close" => Finish(),
                "ready" => ready = true,
                "failed" when input is "open" or "new" or "export" or "restore" or "draft" =>
                    throw new InvalidDataException(),
                "opened" or "new" or "example" or "restored" => true,
                _ => throw new InvalidOperationException()
            };
            journal.Add(id.ToString(), action, start, expected, result == null ? "annulé" : expected, result != null);
        }
        catch (Exception ex) {
            error = ex is InvalidDataException or JsonException ? "Contenu invalide ou trop volumineux." : "Opération impossible. Vérifiez les droits et la destination.";
            journal.Add(id.ToString(), action == "failed" && input is ("open" or "new" or "export" or "restore" or "draft") ? input : "io-" + (action switch {
                "save" or "open" or "draft" or "repair" or "png" or "svg" or "image" or "copy" or "editable" => action, _ => "atelier"
            }), start, expected, ex.GetType().Name, false);
        }
        if (!closing) web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new { id, result, error }));
    }

    bool Finish() { closing = true; BeginInvoke(Close); return true; }
    bool ShowFolder()
    {
        Directory.CreateDirectory(journal.Folder);
        Process.Start(new ProcessStartInfo(journal.Folder){ UseShellExecute = true });
        return true;
    }
    static string? Recover(string path)
    {
        if (!File.Exists(path)) return null;
        try { return Encoding.UTF8.GetString(Storage.Read(path)); } catch { return ""; }
    }
    static bool Write(string path, string value, bool local)
    {
        if (value is not ("light" or "dark")) {
            using var doc = JsonDocument.Parse(value);
            if (doc.RootElement.GetProperty("elements").ValueKind != JsonValueKind.Array) throw new InvalidDataException();
        }
        Storage.Write(path, Encoding.UTF8.GetBytes(value), local);
        return true;
    }
    string? Open()
    {
#if RECETTE
        var target = Target("excalidraw");
#else
        using var dialog = new OpenFileDialog { Filter = "Tableau|*.excalidraw;*.json;*.previous", RestoreDirectory = true };
        LocalDialog(dialog);
        if (dialog.ShowDialog(this) != DialogResult.OK) return null;
        var target = dialog.FileName;
#endif
        var json = Encoding.UTF8.GetString(Storage.Read(target)).TrimStart('\uFEFF');
        using var doc = JsonDocument.Parse(json);
        return json;
    }
    bool? Save(string kind, string input, string title)
    {
        var ext = kind is "png" or "svg" ? kind : "excalidraw";
#if RECETTE
        var target = Target(ext);
#else
        using var dialog = new SaveFileDialog { Filter = $"Tableau (*.{ext})|*.{ext}", DefaultExt = ext,
            FileName = DocumentName.Suggest(title, ext), OverwritePrompt = true, RestoreDirectory = true };
        LocalDialog(dialog);
        if (dialog.ShowDialog(this) != DialogResult.OK) return null;
        var target = dialog.FileName;
#endif
        if (!Path.GetExtension(target).Equals("." + ext, StringComparison.OrdinalIgnoreCase)) throw new InvalidDataException();
        if (ext == "excalidraw") return Write(target, input, false);
        var bytes = ext == "png" ? Convert.FromBase64String(input) : Encoding.UTF8.GetBytes(input);
        if (ext == "png") { using var image = Decode(bytes); }
        else if (XDocument.Parse(input).Root?.Name.LocalName != "svg") throw new InvalidDataException();
        Storage.Write(target, bytes);
        return true;
    }
    void LocalDialog(FileDialog dialog)
    {
        dialog.AddToRecent = false;
        var work = Directory.GetParent(data)!.Parent!;
        if (work.Name == ".test") dialog.InitialDirectory = work.FullName;
    }
    static Bitmap Decode(byte[] png)
    {
        using var stream = new MemoryStream(png);
        using var image = Image.FromStream(stream, false, true);
        if (image.Width > 4096 || image.Height > 4096) throw new InvalidDataException();
        return new Bitmap(image);
    }
    static bool CopyImage(byte[] png)
    {
        using var image = Decode(png);
        using var stream = new MemoryStream(png);
        var item = new DataObject();
        item.SetData("PNG", false, stream);
        item.SetImage(image);
        Clipboard.SetDataObject(item, true);
        Clipboard.TryGetData<MemoryStream>("PNG", out var check);
        if (check == null || !check.ToArray().AsSpan().SequenceEqual(png)) throw new IOException();
        return true;
    }
    static bool CopyText(string text)
    {
        Clipboard.SetText(text);
        if (Clipboard.GetText() != text) throw new IOException();
        return true;
    }
}
