using System;
using System.Linq;
using HollowCrown.Client;
public static class InteriorSceneTests
{
    public static void Run()
    {
        int n=0;void Check(bool ok,string label){n++;if(!ok)throw new Exception("Room: "+label);}
        var stations=new[]{new StationFrame(new(44,58),"Anvil",new(18,24),52,26,"anvil","a"),new StationFrame(new(156,58),"Rack",new(130,24),52,26,"rack","b")};
        var people=new[]{new ResidentFrame(new(0,0),"smith","a","work","forge","A"),new ResidentFrame(new(0,0),"smith","b","work","forge","B")};
        var room=new DistrictFrame(200,144,true,new(100,132),Array.Empty<BuildingFrame>(),Array.Empty<ResidentFrame>(),stations,4,null,1,"room","forge","Forge",new(100,132),people);
        var lamps=InteriorScene.Lamps(room);Check(lamps.Count==3,"hearth and candles");
        Check(InteriorScene.Ambient(3)>InteriorScene.Ambient(1),"night dark");
        foreach(var lamp in lamps)for(int i=0;i<100;i++){var value=InteriorScene.Intensity(lamp,3,i*.1);Check(value>=0&&value<=1,"light bound");}
        var occupants=InteriorScene.Occupants(room);Check(occupants.Count==2,"two unique workers");Check(occupants.Select(o=>o.Resident.Id).Distinct().Count()==2,"identity");
        Check(occupants.SequenceEqual(InteriorScene.Occupants(room)),"deterministic");
        foreach(var o in occupants)foreach(var s in stations)Check(Math.Abs(o.Stand.X-s.Approach.X)+Math.Abs(o.Stand.Y-s.Approach.Y)>12,"clear approach");
        Check(InteriorScene.Occupants(room with {RoomOccupants=Array.Empty<ResidentFrame>()}).Count==0,"no invented workers");
        Check(InteriorScene.Lamps(room with {Indoor=false}).Count==0,"outdoor unaffected");
        Console.WriteLine($"Interior scene checks: {n} passed");
    }
}
