#if RECETTE
using Microsoft.Web.WebView2.Core;
using System.Text.Json;

sealed partial class Atelier
{
    static string Target(string ext)=>Path.GetFullPath(".test/tableau."+ext);
    FileStream? locked;
    async void Test(int id, string command)
    {
        try {
            object result = true;
            switch(command){
                case "names":
                    CheckDocumentNames();
                    break;
                case "repair":
                    using(var doc = JsonDocument.Parse(Storage.Read(Draft))) {
                        result = doc.RootElement.GetProperty("elements").GetArrayLength()==4 &&
                            Storage.Read(Draft+".previous").SequenceEqual(Storage.Read("tests/lune.json"));
                    }
                    break;
                case "memory":
                    var buffer = new Journal(Target("excalidraw"), "test");
                    for(int i=0;i<530;i++)
                        buffer.Add(i.ToString(),"test",System.Diagnostics.Stopwatch.GetTimestamp(),"test","test",true);
                    result = buffer.View(true).Split('\n').Length;
                    break;
                case "small": WindowState=FormWindowState.Normal;Size=new Size(1080,720);break;
                case "max": WindowState=FormWindowState.Maximized;break;
                case "lock": locked=File.Open(Target("excalidraw"),FileMode.Open,FileAccess.Read,FileShare.None);break;
                case "unlock": locked!.Dispose();break;
                case "svg": result=Convert.ToBase64String(Storage.Read(Target("svg")));break;
                case "done": Finish();return;
                default:
                    if(command.StartsWith("log ")) File.AppendAllText(".test/verdict.txt",command[4..]+"\n");
                    else if(command.StartsWith("raster ")) Storage.Write(Target("svg.png"),Convert.FromBase64String(command[7..]));
                    else if(command.All(char.IsAsciiLetter)){
                        await using var file=File.Create(Path.GetFullPath(".test/"+command+".png"));
                        await web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
                    }
                    break;
            }
            web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new {id,result}));
        } catch(Exception e) {File.AppendAllText(".test/verdict.txt",e.GetType().Name);Finish();}
    }
}
#endif
