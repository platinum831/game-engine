using System;
using System.IO;
using System.Windows.Forms;
using System.Collections.Generic;
using System.Linq;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
#if WHEEL25
using System.Numerics;
using Windows.Gaming.Input;
using Windows.Gaming.Input.ForceFeedback;
#endif
namespace Relay {
 public class State {public double dt,time,x,y,z,score,damage;public int level;}
 public class Output {public string message,item;public double points;public bool next,win;}
 public abstract class Plugin {public abstract void Tick(State s,Output output);}
 class Game:Form {
  [System.Runtime.InteropServices.DllImport("steam_api64.dll", CallingConvention=System.Runtime.InteropServices.CallingConvention.Cdecl)]
  [return:System.Runtime.InteropServices.MarshalAs(System.Runtime.InteropServices.UnmanagedType.I1)]
  static extern bool SteamAPI_Init();
  [System.Runtime.InteropServices.DllImport("steam_api64.dll", CallingConvention=System.Runtime.InteropServices.CallingConvention.Cdecl)]
  static extern void SteamAPI_RunCallbacks();
  [System.Runtime.InteropServices.DllImport("steam_api64.dll", CallingConvention=System.Runtime.InteropServices.CallingConvention.Cdecl)]
  static extern void SteamAPI_Shutdown();
  // Only an explicit developer launch may select a local C# file.
  // Project JSON, browser messages and installed mods cannot select source.
  Plugin livePlugin;
  Timer reloadTimer;
  void WatchPlugin(){
   var args=Environment.GetCommandLineArgs();
   int index=Array.IndexOf(args,"--dev-plugin");
   if(index<0)return;
   if(index+1>=args.Length)throw new ArgumentException("Choose a trusted local .cs file.");
   string file=Path.GetFullPath(args[index+1]);
   if(!String.Equals(Path.GetExtension(file),".cs",StringComparison.OrdinalIgnoreCase)
      ||new Uri(file).IsUnc||!File.Exists(file))throw new ArgumentException("Expected a local .cs file.");
   if(!test&&MessageBox.Show("Compile this trusted C# source and reload it whenever saved? It runs with your Windows permissions.\n"+file,"Relay developer mode",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
   string previous=null;
   Action reload=()=>{
    try{
     string source=File.ReadAllText(file);
     if(previous==source)return;
     previous=source;
     using(var compiler=new Microsoft.CSharp.CSharpCodeProvider()){
      var opt=new System.CodeDom.Compiler.CompilerParameters();
      opt.GenerateInMemory=true;
      opt.ReferencedAssemblies.AddRange(new[]{"System.dll","System.Core.dll",typeof(Plugin).Assembly.Location});
      var result=compiler.CompileAssemblyFromSource(opt,source);
      if(result.Errors.HasErrors)throw new Exception(result.Errors.Cast<System.CodeDom.Compiler.CompilerError>().First(err=>!err.IsWarning).ToString());
      var type=result.CompiledAssembly.GetTypes().Single(t=>!t.IsAbstract&&typeof(Plugin).IsAssignableFrom(t));
      var next=(Plugin)Activator.CreateInstance(type);
      livePlugin=next;
      Text="Relay · Reloaded "+Path.GetFileName(file);
     }
    }catch(Exception error){Text="Reload failed · "+error.Message;}
   };
   reload();
   reloadTimer=new Timer{Interval=750};
   reloadTimer.Tick+=(sender,e)=>reload();
   FormClosed+=(sender,e)=>reloadTimer.Dispose();
   reloadTimer.Start();
  }
  WebView2 view=new WebView2();
  JavaScriptSerializer json=new JavaScriptSerializer();
  List<Plugin> mods=new List<Plugin>();
  bool test; bool expectScore;
  string url;
#if WHEEL25
  ConstantForceEffect wheel;
  bool requested;
  async void LoadWheel(){
   try{
    var device=RacingWheel.RacingWheels.FirstOrDefault(w=>w.WheelMotor!=null);
    if(device==null)return;
    var effect=new ConstantForceEffect();
    effect.SetParameters(Vector3.Zero,TimeSpan.FromMilliseconds(80));
    var result=await device.WheelMotor.LoadEffectAsync(effect);
    if(result==ForceFeedbackLoadEffectResult.Succeeded)wheel=effect;
   }catch(Exception){wheel=null;}
  }
  void Torque(double value){
   if(wheel==null)return;
   try{
    if(!ContainsFocus||Double.IsNaN(value)||Math.Abs(value)<.001){wheel.Stop();return;}
    float safe=(float)Math.Max(-.18,Math.Min(.18,value));
    wheel.SetParameters(new Vector3(safe,0,0),TimeSpan.FromMilliseconds(80));
    wheel.Start();
   }catch(Exception){wheel=null;}
  }
#endif
  public Game(bool check){
#if WHEEL25
   requested=Environment.GetCommandLineArgs().Contains("--wheel");
   if(requested){
    Shown+=(sender,e)=>LoadWheel();
    Deactivate+=(sender,e)=>Torque(0);
    FormClosing+=(sender,e)=>Torque(0);
   }
#endif
   test=check;expectScore=Environment.GetCommandLineArgs().Contains("--expect-score");Text="Relay Game";Width=1200;Height=760;
   view.KeyDown+=(sender,e)=>{
    if(e.KeyCode==Keys.F11){
     bool enter=FormBorderStyle!=FormBorderStyle.None;
     WindowState=FormWindowState.Normal;
     FormBorderStyle=enter?FormBorderStyle.None:FormBorderStyle.Sizable;
     if(enter)WindowState=FormWindowState.Maximized;
     e.Handled=true;
    }
   };
   view.Dock=DockStyle.Fill;Controls.Add(view);Shown+=Launch;
  }
  async void Launch(object sender, EventArgs args){
   try{
    string folder=AppDomain.CurrentDomain.BaseDirectory;
    url=new Uri(Path.Combine(folder,"Game.html")).AbsoluteUri;
    foreach(var t in typeof(Game).Assembly.GetTypes().Where(t=>!t.IsAbstract&&typeof(Plugin).IsAssignableFrom(t)))mods.Add((Plugin)Activator.CreateInstance(t));
    view.CreationProperties=new CoreWebView2CreationProperties{UserDataFolder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Relay Workshop","Browser")};
    await view.EnsureCoreWebView2Async(null);
    view.CoreWebView2.NavigationStarting+=(s,e)=>{if(!String.Equals(e.Uri,url,StringComparison.OrdinalIgnoreCase))e.Cancel=true;};
    view.CoreWebView2.NewWindowRequested+=(s,e)=>e.Handled=true;
    view.CoreWebView2.DocumentTitleChanged+=(s,e)=>Text=view.CoreWebView2.DocumentTitle;
    view.CoreWebView2.WebMessageReceived+=(s,e)=>{
     if(!String.Equals(e.Source,url,StringComparison.OrdinalIgnoreCase))return;
     try{
#if WHEEL25
      if(e.WebMessageAsJson.StartsWith("{\"wheel25\":",StringComparison.Ordinal)){
       if(requested)Torque(json.Deserialize<Dictionary<string,double>>(e.WebMessageAsJson)["wheel25"]);
       return;
      }
#endif
      var state=json.Deserialize<State>(e.WebMessageAsJson);var output=new Output();
      foreach(var mod in mods)mod.Tick(state,output);
      if(livePlugin!=null){
       try{livePlugin.Tick(state,output);}catch(Exception problem){livePlugin=null;Text="Developer plugin · "+problem.Message;}
      }
      if(output.message!=null||output.item!=null||output.next||output.points!=0||output.win)view.CoreWebView2.PostWebMessageAsJson(json.Serialize(output));
      if(test&&state.time>.12&&(!expectScore||state.score==25)){Environment.ExitCode=0;BeginInvoke(new Action(Close));}
     }catch(Exception ex){mods.Clear();Text="Plugin error - "+ex.Message;}
    };
    WatchPlugin();
    view.CoreWebView2.Navigate(url);
    if(test){
     var timer=new Timer{Interval=12000};timer.Tick+=(s,e)=>{timer.Stop();Close();};timer.Start();
    }
   }catch(Exception ex){if(!test)MessageBox.Show(ex.Message);Close();}
  }
  [STAThread] static void Main(string[] args){
   bool check=args.Contains("--test");Environment.ExitCode=check?5:0;
   Application.EnableVisualStyles();
   bool steam=false;
   using(var pump=new Timer{Interval=16}){
    try{
     if(args.Contains("--steam")){
      if(!File.Exists(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"steam_api64.dll")))throw new Exception("Missing Steamworks runtime.");
      steam=SteamAPI_Init();
      if(!steam)throw new Exception("Steam initialization failed. Launch through Steam.");
      pump.Tick+=(s,e)=>SteamAPI_RunCallbacks();pump.Start();
     }
     Application.Run(new Game(check));
    }catch(Exception ex){Environment.ExitCode=2;if(!check)MessageBox.Show(ex.Message);}
    finally{pump.Stop();if(steam)SteamAPI_Shutdown();}
   }
  }
 }
}

