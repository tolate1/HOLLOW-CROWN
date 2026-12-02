using System;
using System.Linq;
using HollowCrown.Client;
public static class DistrictLifeTests
{
    public static void Run()
    {
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("Life: "+label);}
        var people=new[]{new ResidentFrame(new(40,70),"guard","a","work"),new ResidentFrame(new(80,70),"smith","b","work"),new ResidentFrame(new(110,90),"child","c","home"),new ResidentFrame(new(20,100),"merchant","d","street")};
        var frame=new DistrictFrame(160,160,false,new(6,64),new[]{new BuildingFrame(new(40,10),58,46,3,"house","House")},people,Array.Empty<StationFrame>(),4,null,1,"fixture");
        var props=new[]{new DistrictProp(new(56,70),"tree",6)};
        var loops=DistrictLife.Plan(frame,props);
        Check(loops.Count==people.Length,"resident count");
        Check(loops.SequenceEqual(DistrictLife.Plan(frame,props)),"deterministic");
        Check(loops.Any(l=>l.End!=l.Resident.Position),"moving");
        Check(loops.Single(l=>l.Resident.Id=="c").End==people[2].Position,"home stays");
        Check(DistrictLife.Plan(frame with {Phase=3},props).All(l=>l.End==l.Resident.Position),"night quiet");
        Check(DistrictLife.Plan(frame with {Indoor=true},props).Count==0,"interior");
        foreach(var loop in loops)
        for(int i=0;i<200;i++){
            var pose=DistrictLife.Sample(loop,i*.1);
            Check(DistrictLife.Clear(frame,pose.Position),"no wall crossing");
            Check(props.All(p=>Math.Pow(p.Position.X-pose.Position.X,2)+Math.Pow(p.Position.Y-pose.Position.Y,2)>Math.Pow(p.Radius+2,2)),"prop clearance");
            Check(pose.Direction>=0&&pose.Direction<=3&&pose.Frame>=0&&pose.Frame<=8,"pose range");
        }
        Console.WriteLine($"District life checks: {n} passed");
    }
}
