using System;
using System.Linq;

namespace JunkyardGarage.Portable {
    public static class Id {
        // Persist these keys verbatim. Display names and collection order may change.
        public const string Player="jg.player.mechanic";
        public const string Truck="jg.vehicle.shop-truck.001";
        public const string Part="jg.part.alternator.001";
        public const string Pack="jg.inventory.mechanic";
        public const string Bench="jg.world.bench.001";
        public const string Yard="jg.world.yard.001";
        public static string[] All(){return new[]{Player,Truck,Part,Pack,Bench,Yard};}
    }
    public sealed class Session {
        public int version=1;
        public string[] ids=Id.All();
        public string holder=Id.Bench;
        public double x=0,y=.91,z=4;
        public double yaw=0,pitch=.36;
        public bool Valid(){
            return version==1 && ids!=null && ids.Length==Id.All().Length &&
                Id.All().All(k=>ids.Contains(k)) &&
                (holder==Id.Bench || holder==Id.Pack || holder==Id.Truck) &&
                Math.Abs(x)<=10 && z>=-10 && z<=16 && y>=0 && y<=6 &&
                Math.Abs(yaw)<100000 && Math.Abs(pitch)<=1.6;
        }
        // Ownership transfer is exclusive. A single instance cannot occupy two slots.
        public bool Transfer(string target) {
            if(target!=Id.Bench && target!=Id.Truck)return false;
            if(holder==target)holder=Id.Pack;
            else if(holder==Id.Pack)holder=target;
            else return false;
            return true;
        }
    }
}
