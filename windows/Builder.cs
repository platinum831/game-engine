using System;
using System.IO;
using System.Windows.Forms;
using System.Linq;
using Microsoft.CSharp;
using System.CodeDom.Compiler;
class Builder {
 static string kit=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Kit");
 static void Compile(string file,string source,string[] mods,bool game){
  var compiler=new CSharpCodeProvider();var opt=new CompilerParameters();
  opt.GenerateExecutable=true;opt.GenerateInMemory=false;opt.OutputAssembly=file;
  opt.CompilerOptions="/target:winexe /platform:x64 /optimize+ /main:"+(game?"Relay.Game":"Installer");
  opt.ReferencedAssemblies.AddRange(new[]{"System.dll","System.Core.dll","System.Drawing.dll","System.Windows.Forms.dll","System.Web.Extensions.dll","Microsoft.CSharp.dll"});
  if(game)foreach(string f in Directory.GetFiles(kit,"Microsoft.Web.WebView2.*.dll"))opt.ReferencedAssemblies.Add(f);
  var files=new[]{Path.Combine(kit,source)}.Concat(mods).ToArray();
  var result=compiler.CompileAssemblyFromFile(opt,files);
  if(result.Errors.HasErrors)throw new Exception(string.Join("\n",result.Errors.Cast<CompilerError>().Select(x=>x.ToString()).ToArray()));
 }
 [STAThread]static int Main(string[] args){
  Application.EnableVisualStyles();
  bool cli=args.Length>=2;
  try {
   string html,dest;string[] plugins=new string[0];
   if(cli){html=Path.GetFullPath(args[0]);dest=Path.GetFullPath(args[1]);plugins=args.Skip(2).Select(x=>Path.GetFullPath(x)).ToArray();}
   else{
    var pick=new OpenFileDialog{Title="Select your exported Relay HTML game",Filter="Relay HTML game|*.html"};
    if(pick.ShowDialog()!=DialogResult.OK)return 0;
    html=pick.FileName;
    var dir=new FolderBrowserDialog{Description="Select a parent folder for the new Windows build"};
    if(dir.ShowDialog()!=DialogResult.OK)return 0;
    dest=Path.Combine(dir.SelectedPath,Path.GetFileNameWithoutExtension(html)+" Windows");
    if(MessageBox.Show("Include your own C# scripts? Only use trusted source. These scripts have full Windows permissions when your game runs.","Optional C# plug-ins",MessageBoxButtons.YesNo)==DialogResult.Yes){
     var cs=new OpenFileDialog{Title="Choose trusted Relay plugins",Filter="C# source|*.cs",Multiselect=true};
     if(cs.ShowDialog()!=DialogResult.OK)return 0;plugins=cs.FileNames;
    }
   }
   string text=File.ReadAllText(html);
   bool locked=text.Contains("<meta name=\"relay-protected\" content=\"1\">")&&text.Contains("const payload=\"");
   if(!locked&&(!text.Contains("id=\"data\"")||!text.Contains("id=\"telemetry\"")||text.Contains("application/json\">null</script>")))throw new Exception("Select a Relay HTML or protected export.");
   if(Directory.Exists(dest))throw new IOException("Choose a new output folder. No files were replaced.");
   string game=Path.Combine(dest,"Game");Directory.CreateDirectory(game);
   foreach(string f in Directory.GetFiles(kit))if(f.EndsWith(".dll")||f.EndsWith(".txt"))File.Copy(f,Path.Combine(game,Path.GetFileName(f)));
   File.Copy(html,Path.Combine(game,"Game.html"));
   Compile(Path.Combine(game,"Game.exe"),"Game.cs",plugins,true);
   Compile(Path.Combine(dest,"Setup.exe"),"Setup.cs",new string[0],false);
   if(!cli)MessageBox.Show("Build complete. Keep Setup.exe beside Game.\n"+dest);return 0;
  }catch(Exception e){if(cli)Console.Error.WriteLine(e.ToString());else MessageBox.Show(e.Message);return 1;}
 }
}
