using System;
using System.Linq;
using JunkyardGarage.Portable;

class Check {
    static void Require(bool ok){if(!ok)throw new Exception("Garage check failed");}
    public static void Main(){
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
