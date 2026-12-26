using System;
using System.Linq;
using JunkyardGarage.Portable;

class Check {
    static void Require(bool ok){if(!ok)throw new Exception("Garage check failed");}
    public static void Main(){
        string dir=System.IO.Path.Combine(System.IO.Path.GetTempPath(),"jg-test-"+Guid.NewGuid().ToString("N"));
        var store=new Store(dir);
        Session test=store.Load();test.x=1.75;test.Transfer(Id.Bench);
        store.Save(test);test.x=2.25;test.Transfer(Id.Truck);store.Save(test);
        Require(store.Load().holder==Id.Truck&&store.Load().x==2.25);
        string path=System.IO.Path.Combine(dir,"session.json");
        System.IO.File.WriteAllText(path,"{");
        var previous=store.Load();
        Require(store.Recovered&&previous.x==1.75&&previous.holder==Id.Pack);
        store.Save(previous);Require(store.Load().Valid());
        System.IO.File.WriteAllText(path,System.IO.File.ReadAllText(path).Replace("\"version\":1","\"version\":2"));
        bool blocked=false;
        try{store.Load();}catch(NotSupportedException){blocked=true;}
        Require(blocked);
        Console.WriteLine("Reload, backup recovery and newer-version protection passed");
        Session s=new Session();
        Require(s.Valid() && s.ids.Distinct().Count()==6);
        Array.Reverse(s.ids);
        Require(s.Valid() && !s.Transfer(Id.Truck));
        Require(s.Transfer(Id.Bench)&&s.holder==Id.Pack);
        Require(s.Transfer(Id.Truck)&&s.holder==Id.Truck);
        Require(!s.Transfer(Id.Yard));
        s.ids[0]=s.ids[1];Require(!s.Valid());
        Console.WriteLine("Stable IDs and exclusive inventory transfers passed");
    }
}

