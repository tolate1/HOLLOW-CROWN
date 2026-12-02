using System;
using System.Linq;
using HollowCrown.Client;
public static class DistrictSceneryTests
{
    public static void Run()
    {
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("Scenery: "+label);}
        var frame=new DistrictFrame(300,300,false,new(6,64),new[]{new BuildingFrame(new(40,40),58,46,3,"house","House")},Array.Empty<ResidentFrame>(),Array.Empty<StationFrame>(),4,new[]{new DistrictRoad(new(0,100),300,14,"street")},0,"test-seed");
        var props=DistrictScenery.Plan(frame);
        Check(props.Count>0,"nonempty props");
        Check(props.SequenceEqual(DistrictScenery.Plan(frame)),"deterministic");
        foreach(var p in props){
            Check(p.Position.X-p.Radius>=4&&p.Position.X+p.Radius<=296&&p.Position.Y-p.Radius>=4&&p.Position.Y+p.Radius<=296,"bounds");
            Check(p.Position.Y+p.Radius<100||p.Position.Y-p.Radius>114,"road clear");
            Check(p.Position.X+p.Radius<36||p.Position.X-p.Radius>102||p.Position.Y+p.Radius<36||p.Position.Y-p.Radius>90,"building clear");
        }
        Check(DistrictScenery.Plan(frame with {Indoor=true}).Count==0,"interior no props");
        Check(DistrictScenery.Light(3).Alpha>DistrictScenery.Light(2).Alpha&&DistrictScenery.Light(2).Alpha>DistrictScenery.Light(1).Alpha,"light progression");
        Check(DistrictScenery.Light(3).LampAlpha>DistrictScenery.Light(0).LampAlpha,"lamps");
        var market=frame with {Buildings=Array.Empty<BuildingFrame>(),Roads=new[]{
            new DistrictRoad(new(40,60),154,48,"square"),
            new DistrictRoad(new(90,4),32,292,"avenue"),
            new DistrictRoad(new(4,60),292,14,"street")}};
        var stalls=DistrictScenery.Plan(market).Where(p=>p.Kind.StartsWith("stall")).ToArray();
        Check(stalls.Length>0&&stalls.Length<=6,"market stall budget");
        Check(stalls.SequenceEqual(DistrictScenery.Plan(market with {Phase=3}).Where(p=>p.Kind.StartsWith("stall"))),"phase stable furniture");
        foreach(var p in stalls){
            Check(p.Position.X-p.Radius>=40&&p.Position.X+p.Radius<=194&&p.Position.Y-p.Radius>=60&&p.Position.Y+p.Radius<=108,"within plaza");
            Check(p.Position.X+p.Radius<90||p.Position.X-p.Radius>122,"avenue clear");
            Check(p.Position.Y-p.Radius>74,"street clear");
        }
        Console.WriteLine($"District scenery checks: {n} passed");
    }
}
