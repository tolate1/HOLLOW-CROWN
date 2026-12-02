using System;
using System.Collections.Generic;
using System.Linq;
namespace HollowCrown.Client
{
    public sealed record MarketAssignment(string ResidentId,DistrictProp Stall,RenderPoint Stand);
    public sealed record ResidentJourney(string Id,IReadOnlyList<RenderPoint> Path,float Speed);
    public static class DistrictCommute
    {
        static float Distance(RenderPoint a,RenderPoint b)=>Math.Abs(a.X-b.X)+Math.Abs(a.Y-b.Y);
        static bool PropClear(RenderPoint p,IReadOnlyList<DistrictProp> props)=>props.All(q=>Math.Pow(p.X-q.Position.X,2)+Math.Pow(p.Y-q.Position.Y,2)>Math.Pow(q.Radius+2,2));
        static RenderPoint Snap(RenderPoint p)=>new(MathF.Round(p.X/2)*2,MathF.Round(p.Y/2)*2);
        // All destinations are display-only; the kernel's schedule is never mutated.
        public static IReadOnlyList<MarketAssignment> Assign(DistrictFrame frame,IReadOnlyList<DistrictProp> props)
        {
            if(frame.Indoor||frame.Phase is not (1 or 2))return Array.Empty<MarketAssignment>();
            var market=frame.Buildings.FirstOrDefault(b=>b.Type=="market"&&b.Stage==3&&!string.IsNullOrEmpty(b.Id));
            if(market==null)return Array.Empty<MarketAssignment>();
            var workers=frame.Residents.Where(r=>r.Activity=="work"&&r.Site==market.Id&&r.Job is "merchant" or "bake" or "farm" or "wood" or "mason").OrderBy(r=>r.Id,StringComparer.Ordinal).ToList();
            var assigned=new List<MarketAssignment>();
            int Preference(ResidentFrame r,string kind)=>kind=="stall_food"&&r.Job is "bake" or "farm"?0:kind=="stall_cloth"&&r.Job=="wood"?0:kind=="stall_goods"&&r.Job=="merchant"?0:1;
            foreach(var stall in props.Where(p=>p.Kind.StartsWith("stall")).OrderBy(p=>p.Position.Y).ThenBy(p=>p.Position.X)){
                var worker=workers.OrderBy(r=>Preference(r,stall.Kind)).ThenBy(r=>Distance(r.Position,stall.Position)).FirstOrDefault();
                if(worker==null)break;
                var point=Snap(new(stall.Position.X,stall.Position.Y+stall.Radius+4));
                if(!DistrictLife.Clear(frame,point)||!PropClear(point,props)||frame.Residents.Any(r=>r.Id!=worker.Id&&Distance(r.Position,point)<4)||assigned.Any(a=>Distance(a.Stand,point)<4))continue;
                if(Route(frame,props,worker.Position,point)==null)continue;
                assigned.Add(new(worker.Id,stall,point));workers.Remove(worker);
            }
            return Array.AsReadOnly(assigned.ToArray());
        }
        public static IReadOnlyList<RenderPoint> Route(DistrictFrame frame,IReadOnlyList<DistrictProp> props,RenderPoint start,RenderPoint end)
        {
            if(!float.IsFinite(start.X)||!float.IsFinite(start.Y)||!float.IsFinite(end.X)||!float.IsFinite(end.Y)||frame.Width>2048||frame.Height>2048)return null;
            var a=Snap(start);var b=Snap(end);
            bool Clear(RenderPoint p)=>DistrictLife.Clear(frame,p)&&PropClear(p,props);
            if(!DistrictLife.Clear(frame,a)||!Clear(b))return null;
            if(a==b)return new[]{b};
            var q=new Queue<RenderPoint>();var previous=new Dictionary<RenderPoint,RenderPoint>{{a,a}};q.Enqueue(a);
            var dirs=new[]{new RenderPoint(2,0),new RenderPoint(0,2),new RenderPoint(-2,0),new RenderPoint(0,-2)};
            while(q.Count>0){
                var p=q.Dequeue();
                foreach(var d in dirs){
                    var n=new RenderPoint(p.X+d.X,p.Y+d.Y);
                    if(previous.ContainsKey(n)||!Clear(n))continue;
                    previous[n]=p;
                    if(n==b){
                        var result=new List<RenderPoint>{b};
                        while(result[^1]!=a)result.Add(previous[result[^1]]);
                        result.Reverse();return Array.AsReadOnly(result.ToArray());
                    }
                    q.Enqueue(n);
                }
            }
            return null;
        }
        public static ResidentPose Sample(ResidentJourney journey,double elapsed)
        {
            var path=journey.Path;
            if(path.Count==1)return new(path[0],3,false,0);
            var distance=Math.Max(0,elapsed)*journey.Speed;
            int index=(int)Math.Min(path.Count-1,Math.Floor(distance/2));
            if(index>=path.Count-1)return new(path[^1],3,false,0);
            var a=path[index];var b=path[index+1];float t=(float)(distance/2-index);
            int dir=b.X>a.X?0:b.X<a.X?1:b.Y>a.Y?3:2;
            return new(new(a.X+(b.X-a.X)*t,a.Y+(b.Y-a.Y)*t),dir,true,CharacterVisual.WalkFrame(elapsed));
        }
        public static double Duration(ResidentJourney j)=>(j.Path.Count-1)*2.0/j.Speed;
    }
}
