using System;
using System.IO;
using System.Text;
using System.Web.Script.Serialization;
namespace JunkyardGarage.Portable {
    public sealed class Store {
        readonly JavaScriptSerializer json=new JavaScriptSerializer();
        readonly string file;
        public bool Recovered {get;private set;}
        public Store(string folder){
            Directory.CreateDirectory(folder);
            file=Path.Combine(folder,"session.json");
        }
        Session Read(string path){
            if(!File.Exists(path))return null;
            try{
                var text=File.ReadAllText(path);
                var raw=json.DeserializeObject(text) as System.Collections.Generic.Dictionary<string,object>;
                if(raw==null)return null;
                foreach(var k in new[]{"version","ids","holder","x","y","z","yaw","pitch"})
                    if(!raw.ContainsKey(k)||raw[k]==null)return null;
                var s=json.Deserialize<Session>(text);
                if(s.version>1)throw new NotSupportedException("This save requires a newer game build.");
                return s.Valid()?s:null;
            }catch(ArgumentException){return null;}
             catch(InvalidOperationException){return null;}
             catch(FormatException){return null;}
             catch(OverflowException){return null;}
        }
        public Session Load(){
            Recovered=false;
            var s=Read(file);
            if(s!=null)return s;
            s=Read(file+".bak");
            if(s!=null){Recovered=true;return s;}
            if(File.Exists(file)||File.Exists(file+".bak"))throw new InvalidDataException("Both saves are unreadable. Original files preserved.");
            return new Session();
        }
        public void Save(Session s){
            if(!s.Valid())throw new InvalidDataException("Invalid game state");
            var bytes=Encoding.UTF8.GetBytes(json.Serialize(s));
            using(var stream=new FileStream(file+".tmp",FileMode.Create,FileAccess.Write,FileShare.None)){
                stream.Write(bytes,0,bytes.Length);stream.Flush(true);
            }
            if(!File.Exists(file))File.Move(file+".tmp",file);
            else File.Replace(file+".tmp",file,Read(file)==null?null:file+".bak");
        }
    }
}
