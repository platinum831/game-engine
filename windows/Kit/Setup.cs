using System;
using System.IO;
using System.Windows.Forms;
class Installer {
 [STAThread]static int Main(string[] args){
  Application.EnableVisualStyles();
  try {
   string source=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Game");
   string title=new DirectoryInfo(AppDomain.CurrentDomain.BaseDirectory).Name;
   string target=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Programs","Relay Games",title);
   bool check=args.Length==2&&args[0]=="--test";
   if(check)target=Path.GetFullPath(args[1]);
   if(!check&&MessageBox.Show("Install this game for the current user?\n\n"+target+"\n\nTo uninstall, delete this game folder.","Install "+title,MessageBoxButtons.OKCancel)!=DialogResult.OK)return 0;
   if(Directory.Exists(target))throw new IOException("Destination already exists. Choose a different build name.");
   if(!File.Exists(Path.Combine(source,"Game.exe")))throw new IOException("Keep Setup.exe beside the Game folder.");
   Directory.CreateDirectory(target);
   foreach(var file in Directory.GetFiles(source))File.Copy(file,Path.Combine(target,Path.GetFileName(file)),false);
   if(!check){MessageBox.Show("Installed. Open Game.exe in the folder that follows.");System.Diagnostics.Process.Start("explorer.exe","\""+target+"\"");}
   return 0;
  }catch(Exception ex){MessageBox.Show(ex.Message);return 1;}
 }
}
