using System;
using System.Linq;
using HollowCrown.Client;
public static class DistrictCommuteTests
{
    public static void Run()
    {
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("Commute: "+label);}
        var people=new[]{new ResidentFrame(new(22,70),"merchant","a","work","market","A"),new ResidentFrame(new(30,70),"farm","b","work","market","B"),new ResidentFrame(new(22,80),"guard","c","work","hall","C")};
        var frame=new DistrictFrame(180,180,false,new(6,64),new[]{new BuildingFrame(new(48,24),58,46,3,"market","Market","market")},people,Array.Empty<StationFrame>(),4,null,1,"fixture");
        var props=new[]{new DistrictProp(new(130,100),"stall_food",6),new DistrictProp(new(154,100),"stall_goods",6)};
        var assignments=DistrictCommute.Assign(frame,props);
        Check(assignments.Count==2,"two workers assigned");Check(assignments.Select(a=>a.ResidentId).Distinct().Count()==2,"unique");
        Check(assignments.Single(a=>a.Stall.Kind=="stall_food").ResidentId=="b","role preference");
        Check(DistrictCommute.Assign(frame with {Phase=3},props).Count==0,"night closes");
        Check(DistrictCommute.Assign(frame with {Residents=Array.Empty<ResidentFrame>()},props).Count==0,"no invented workers");
        Check(DistrictCommute.Assign(frame,props).SequenceEqual(assignments),"deterministic assignment");
        var a=new RenderPoint(20,40);var b=new RenderPoint(140,40);
        var path=DistrictCommute.Route(frame,props,a,b);Check(path!=null&&path.Count>61,"detour around market");
        Check(path[0]==a&&path[^1]==b,"endpoints");
        var j=new ResidentJourney("a",path,14);
        for(double t=0;t<DistrictCommute.Duration(j);t+=.05){
            var pose=DistrictCommute.Sample(j,t);Check(DistrictLife.Clear(frame,pose.Position),"wall clearance");
        }
        Check(DistrictCommute.Sample(j,DistrictCommute.Duration(j)+1).Position==b,"arrival");
        Check(DistrictCommute.Route(frame,props,a,new(50,40))==null,"reject blocked endpoint");
        Console.WriteLine($"District commute checks: {n} passed");
    }
}
