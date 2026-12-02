using System;
using System.Linq;
using HollowCrown.Client;
public static class DistrictAtmosphereTests
{
    public static void Run()
    {
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("Atmosphere: "+label);}
        var buildings=Enumerable.Range(0,20).Select(i=>new BuildingFrame(new(i*60,10),58,46,3,"house","House")).ToArray();
        var frame=new DistrictFrame(1300,200,false,new(6,64),buildings,Array.Empty<ResidentFrame>(),Array.Empty<StationFrame>());
        var sources=DistrictAtmosphere.Plan(frame);
        Check(sources.Count==12,"budget");
        Check(sources.SequenceEqual(DistrictAtmosphere.Plan(frame)),"deterministic");
        Check(DistrictAtmosphere.Plan(frame with {Indoor=true}).Count==0,"interior");
        Check(DistrictAtmosphere.Plan(frame with {Buildings=new[]{buildings[0] with {Stage=1}}}).Count==0,"unfinished");
        foreach(var source in sources)for(int i=0;i<5;i++)for(int t=0;t<40;t++){
            var p=DistrictAtmosphere.Sample(source,i,t*.1);
            Check(p.Radius>=1.2f&&p.Radius<=4.4f&&p.Alpha>=0&&p.Alpha<=.171f,"particle envelope");
            Check(p.Position.Y<=source.Position.Y&&p.Position.Y>=source.Position.Y-16,"rise bounds");
        }
        Console.WriteLine($"District atmosphere checks: {n} passed");
    }
}
