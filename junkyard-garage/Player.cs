using System;
using System.IO;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

namespace JunkyardGarage.Portable {
 public class Request {
    public string action,target;
    public double x,y,z,yaw,pitch;
 }
 public class Player:Form {
    readonly JavaScriptSerializer json=new JavaScriptSerializer();
    readonly WebView2 view=new WebView2();
    readonly Timer watchdog=new Timer{Interval=30000};
    readonly string mode,folder;
    Session s;
    Store store;
    int result=1;
    Player(string check,string profile){
        mode=check;folder=profile;
        Text="Junkyard Garage  /  Salvage yard";Width=1280;Height=840;
        Controls.Add(view);view.Dock=DockStyle.Fill;
        Shown+=Launch;watchdog.Tick+=(a,b)=>Close();
    }
    void Fail(Exception error){
        if(mode=="play")MessageBox.Show(error.Message,"Garage");
        else File.WriteAllText(Path.Combine(folder,"error.txt"),error.ToString());
        result=2;Close();
    }
    async void Launch(object sender,EventArgs args){
        try{
            if(mode!="play")watchdog.Start();
            store=new Store(folder);s=store.Load();
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(folder,"Browser"));
            await view.EnsureCoreWebView2Async(env);
            var web=view.CoreWebView2;
            string url=new Uri(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Game.html")).AbsoluteUri;
            web.NavigationStarting+=(a,b)=>{if(b.Uri!=url)b.Cancel=true;};
            web.NewWindowRequested+=(a,b)=>b.Handled=true;
            web.Settings.AreHostObjectsAllowed=false;
            var initial=new {state=s,mode=mode,recovered=store.Recovered,bench=Id.Bench,truck=Id.Truck,pack=Id.Pack,part=Id.Part};
            await web.AddScriptToExecuteOnDocumentCreatedAsync("window.garageStart="+json.Serialize(initial)+";");
            web.WebMessageReceived+=(a,b)=>{
                if(b.Source!=url)return;
                try{
                    var m=json.Deserialize<Request>(b.WebMessageAsJson);
                    if(m.action=="verified"&&mode!="play"){
                        var disk=store.Load();
                        result=(disk.holder==Id.Pack&&Math.Abs(disk.x+2.8)<.01&&Math.Abs(disk.z-1.4)<.01&&disk.Valid())?0:3;
                        BeginInvoke(new Action(Close));return;
                    }
                    if(m.action!="save"&&m.action!="transfer")return;
                    var next=new Session{x=m.x,y=m.y,z=m.z,yaw=m.yaw,pitch=m.pitch,holder=s.holder};
                    if(!next.Valid())return;
                    bool changed=m.action=="transfer"&&next.Transfer(m.target);
                    store.Save(next);s=next;
                    web.PostWebMessageAsJson(json.Serialize(new {holder=s.holder,saved=true,changed=changed}));
                }catch(Exception ex){Fail(ex);}
            };
            web.Navigate(url);
        }catch(Exception ex){Fail(ex);}
    }
    [STAThread] public static int Main(string[] args){
        string mode=args.Length==2?args[0]:"play";
        string folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"JunkyardGarage-Relay","JG01");
        if(mode!="play"){
            Guid test;
            if((mode!="create"&&mode!="reload")||!Guid.TryParse(args[1],out test))return 5;
            folder=Path.Combine(Path.GetTempPath(),"jg-run-"+test.ToString("N"));
        }
        Application.EnableVisualStyles();
        using(var p=new Player(mode,folder)){
            Application.Run(p);
            return mode=="play"?0:p.result;
        }
    }
 }
}
